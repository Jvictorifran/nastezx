{
const $=i=>document.getElementById(i),$$=q=>[...document.querySelectorAll(q)];
const mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
const limita=(v,a,b)=>Math.max(a,Math.min(b,v));

// ---- rolagem suave feita aqui: a do navegador some quando a pessoa desliga as animações do sistema
const desliza=(el,eixo,ate,fim)=>{
  const de=el[eixo],t0=performance.now(),dur=limita(Math.abs(ate-de)*.6,350,900);let vivo=true;cancelAnimationFrame(el._d);
  const para=()=>{vivo=false;cancelAnimationFrame(el._d);solta();if(fim)fim()},ev=['wheel','touchstart','pointerdown'],solta=()=>ev.forEach(n=>removeEventListener(n,para,true));
  if(el._para)el._para();el._para=()=>{vivo=false;solta()};ev.forEach(n=>addEventListener(n,para,{passive:true,capture:true}));
  const f=ms=>{if(!vivo)return;const k=limita((ms-t0)/dur,0,1);el[eixo]=de+(ate-de)*(1-(1-k)**4);if(k<1)el._d=requestAnimationFrame(f);else{el._para=null;para()}};el._d=requestAnimationFrame(f)};
addEventListener('click',e=>{
  const a=e.target.closest('a[href*="#"]');if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||a.pathname!==location.pathname||a.hash.length<2)return;
  const alvo=$(a.hash.slice(1));if(!alvo)return;e.preventDefault();
  const r=document.scrollingElement;desliza(r,'scrollTop',limita(r.scrollTop+alvo.getBoundingClientRect().top-64,0,r.scrollHeight-innerHeight));
  if(a.hash!==location.hash)history.pushState(null,'',a.hash);alvo.tabIndex=-1;alvo.focus({preventScroll:true})});

// ---- dados.js preenche o site
const J=DADOS.jogo2,N=DADOS.newcode;
$$('[data-versao]').forEach(x=>x.textContent=N.versao);
if(J.nome){$$('[data-j2=nome]').forEach(x=>x.textContent=J.nome);document.title=document.title.replace('Jogo 2',J.nome)}
if(J.resumo)$$('[data-j2=resumo]').forEach(x=>x.textContent=J.resumo);
$$('dd[data-j2]').forEach(x=>{const v=J[x.dataset.j2];if(v){x.textContent=v;x.parentElement.hidden=false;if($('j2resto'))$('j2resto').hidden=true}});
if($('j2hist')&&J.historia.length){$('j2hist').hidden=false;J.historia.forEach(t=>{const p=document.createElement('p');p.className='lead';p.textContent=t;$('j2txt').append(p)})}
if(N.baixar){$$('[data-baixar]').forEach(x=>{x.href=N.baixar;x.hidden=false});$$('[data-sem]').forEach(x=>x.hidden=true)}
// no computador o e-mail abre no Gmail, porque muita gente não tem programa de e-mail; no celular abre o app
if($('canais')&&DADOS.contato.length)$('canais').replaceChildren(...DADOS.contato.flatMap(([t,u])=>{
  const a=document.createElement('a');a.className='btn';a.href=u;a.textContent=t;
  if(!u.startsWith('mailto:'))return[a];
  const end=u.slice(7).split('?')[0];
  if(mouse){a.href='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(end);a.target='_blank';a.rel='noopener'}
  const b=document.createElement('button');b.type='button';b.className='btn alt';b.textContent='Copiar e-mail';b.setAttribute('aria-live','polite');
  b.onclick=async()=>{try{await navigator.clipboard.writeText(end);b.textContent='Copiado!'}catch{b.textContent=end}setTimeout(()=>b.textContent='Copiar e-mail',2500)};
  return[a,b]}));

// ---- entrada suave das seções
const olhoRv=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');olhoRv.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
$$('.rv').forEach(x=>olhoRv.observe(x));

// ---- profundidade: as camadas seguem o ponteiro com atraso
if(mouse){
  let ax=0,ay=0,x=0,y=0,anda=false;const r=document.documentElement.style;
  const passo=()=>{x+=(ax-x)*.07;y+=(ay-y)*.07;r.setProperty('--mx',x.toFixed(4));r.setProperty('--my',y.toFixed(4));
    if(Math.abs(ax-x)+Math.abs(ay-y)>.002)requestAnimationFrame(passo);else anda=false};
  if(document.querySelector('.bon,.hero>img'))addEventListener('pointermove',e=>{ax=limita(e.clientX/innerWidth*2-1,-1,1);ay=limita(e.clientY/innerHeight*2-1,-1,1);if(!anda){anda=true;requestAnimationFrame(passo)}},{passive:true});
}

// ---- piso de pixels: o ladrilho encolhe onde o ponteiro passa e mostra o que há por trás
const L={N:'10001110011010110011100011000110001',A:'01110100011000111111100011000110001',S:'01111100001000001110000010000111110',T:'11111001000010000100001000010000100',E:'11111100001000011110100001000011111',Z:'11111000010001000100010001000011111',X:'10001100010101000100010101000110001',J:'00111000100001000010000101001001100',O:'01110100011000110001100011000101110',G:'01110100011000010111100011000101110','2':'01110100010000100010001000100011111','?':'01110100010000100010001000000000100',' ':'0'.repeat(35)};
const tons=[[5,13,51],[7,18,63],[10,24,79],[14,32,104],[24,50,150]];
const piso=cv=>{
  const c=cv.getContext('2d'),t=cv.dataset.palavra,folga=+cv.dataset.folga||4;
  let W=0,H=0,s=20,cols=0,rows=0,alvo,calor,letra,ondas=[],ve=true,mexeu=-9,ant=null;
  const medir=()=>{
    const w=cv.clientWidth,h=cv.clientHeight;if(!w||(w===W&&h===H))return;
    const d=Math.min(devicePixelRatio||1,2);W=w;H=h;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);
    const larg=t.length*6-1;s=Math.min(W/(larg+folga*(W<720?1:2)),H*.52/9);
    cols=Math.ceil(W/s);rows=Math.ceil(H/s);alvo=new Float32Array(cols*rows);calor=new Float32Array(cols*rows);letra=new Uint8Array(cols*rows);
    const x0=Math.round((W/s-larg)/2),y0=Math.max(1,Math.round(rows*.36-3.5));
    [...t].forEach((k,i)=>{for(let j=0;j<35;j++)if(L[k][j]==='1'){const x=x0+i*6+j%5,y=y0+(j/5|0);if(x>=0&&x<cols&&y<rows)letra[y*cols+x]=1}});
    // contorno escuro que nunca abre, para o nome ficar sempre legível
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(letra[y*cols+x]===1)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const X=x+b,Y=y+a;if(X>=0&&Y>=0&&X<cols&&Y<rows&&!letra[Y*cols+X])letra[Y*cols+X]=2}
    pinta(0);
  };
  const pinta=a=>{
    c.clearRect(0,0,W,H);ondas=ondas.filter(o=>a-o.t<1.6);
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const i=y*cols+x;
      for(const o of ondas){const k=a-o.t,d=Math.abs(Math.hypot(x-o.x,y-o.y)-k*16);if(d<2.5)alvo[i]=Math.max(alvo[i],(1-d/2.5)*(1-k/1.6)*1.2)}
      alvo[i]*=.958;const q=calor[i]+=(alvo[i]-calor[i])*.13;
      const v=(Math.sin(x*.31+a*.7)+Math.sin(y*.43-a*.5)+Math.sin((x+y)*.19+a*.4)+3)/6*3.999,n=v|0,f=v-n,A=tons[n],B=tons[n+1],m=limita(q*2.4,0,1),ab=limita((q-.3)/.4,0,1);
      let z,cor;
      if(letra[i]===1){z=1;cor=`rgb(${255-m*60|0},${255-m*42|0},255)`}
      else if(letra[i]){z=1;cor=`rgb(${A[0]+m*8|0},${A[1]+m*14|0},${A[2]+m*50|0})`}
      else{z=1-ab*ab*(3-2*ab);if(z<.03)continue;const g=k=>A[k]+(B[k]-A[k])*f;cor=`rgb(${g(0)+(47-g(0))*m|0},${g(1)+(85-g(1))*m|0},${g(2)+(255-g(2))*m|0})`}
      if(letra[i]||q<.3){c.fillStyle=`rgba(3,9,40,${letra[i]?1:1-q/.3})`;c.fillRect(x*s,y*s,s+.6,s+.6)}
      const w=s*z-1;if(w<=0)continue;c.fillStyle=cor;c.fillRect(x*s+(s-w)/2,y*s+(s-w)/2,w,w);
    }
  };
  const cel=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/s-.5,(e.clientY-r.top)/s-.5]};
  const toca=(x,y,R=Math.max(4.6,96/s))=>{for(let Y=Math.max(0,Math.ceil(y-R));Y<=y+R&&Y<rows;Y++)for(let X=Math.max(0,Math.ceil(x-R));X<=x+R&&X<cols;X++){const d=Math.hypot(X-x,Y-y);if(d<R){const i=Y*cols+X;alvo[i]=Math.max(alvo[i],1.25*(1-d/R*.75))}}};
  {
    const area=cv.closest('a')||cv;
    area.addEventListener('pointermove',e=>{if(!W)return;mexeu=performance.now()/1000;const p=cel(e),q=ant||p,n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/2)||1;for(let k=1;k<=n;k++)toca(q[0]+(p[0]-q[0])*k/n,q[1]+(p[1]-q[1])*k/n);ant=p});
    area.addEventListener('pointerleave',()=>ant=null);
    area.addEventListener('pointerdown',e=>{const[x,y]=cel(e);mexeu=performance.now()/1000;toca(x,y);ondas.push({x,y,t:mexeu})});
    const olho=new IntersectionObserver(e=>{ve=e[0].isIntersecting});olho.observe(cv);
    let ult=0;
    const laco=ms=>{requestAnimationFrame(laco);if(!ve||!W||ms-ult<14)return;ult=ms;const a=ms/1000;
      
      if(a-mexeu>2.5)toca(cols*(.5+.4*Math.sin(a*.42)),rows*(.46+.26*Math.sin(a*.67+1)));   // sem ponteiro, um foco passeia sozinho
      pinta(a)};
    requestAnimationFrame(laco);
  }
  const tam=new ResizeObserver(medir);tam.observe(cv);medir();
};
$$('.piso').forEach(piso);

// ---- número que corre até o valor
const conta=(el,ate,de)=>{cancelAnimationFrame(el._r);const p=v=>el.textContent=Math.round(v).toLocaleString('pt-BR');el._v=ate;
  const t0=performance.now(),f=ms=>{const k=Math.min(1,Math.max(0,ms-t0)/700),e=1-(1-k)**4;el._v=de+(ate-de)*e;p(el._v);if(k<1)el._r=requestAnimationFrame(f)};el._r=requestAnimationFrame(f)};

// ---- puzzle das ruas: norte 0, leste 1, sul 2, oeste 3
if($('ruas')){
  const C=6,R=4,fim=2*C+C-1,viz=[-C,1,C,-1],g=$('ruas'),msg=$('msg'),cli=$('cli');let T=[],pronto=false;
  const sorteio=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  const pode=(i,d)=>d===0?i>=C:d===2?i<C*(R-1):d===1?i%C<C-1:i%C>0;
  const caminho=()=>{const ja=new Set(),acha=i=>{ja.add(i);if(i===fim)return[i];for(const d of sorteio([0,1,2,3]))if(pode(i,d)&&!ja.has(i+viz[d])){const r=acha(i+viz[d]);if(r)return[i,...r]}return null};let p;do{ja.clear();p=acha(0)}while(!p||p.length<9||p.length>16);return p};
  const lados=t=>t.k==='I'?[t.r%4,(t.r+2)%4]:[t.r%4,(t.r+1)%4];
  const segue=()=>{const p=[];let i=0,vem=3;while(true){const t=T[i];if(t.k==='A'||p.includes(i))break;const l=lados(t);if(!l.includes(vem))break;p.push(i);const sai=l[0]===vem?l[1]:l[0];if(i===fim&&sai===1)return[p,true];if(!pode(i,sai))break;i+=viz[sai];vem=(sai+2)%4}return[p,false]};
  const mostra=()=>{const[p,ok]=segue();T.forEach((t,i)=>t.b.classList.toggle('on',p.includes(i)));if(ok&&!pronto){pronto=true;msg.textContent='O cliente chegou na loja! Mapa pronto pra entrar no site.';
    {const pos=[[-.5,.5],...p.map(i=>[i%C+.5,(i/C|0)+.5]),[C+.2,2.5]],w=g.clientWidth/C,h=g.clientHeight/R;cli.animate(pos.map(([x,y])=>({transform:`translate(${x*w}px,${y*h}px)`,opacity:1})),{duration:pos.length*170,easing:'ease-in-out'})}}};
  const novo=()=>{
    pronto=false;msg.textContent='Clique nas ruas para girar e leve o cliente da casa até a loja.';
    const p=caminho();T=Array.from({length:C*R},(_,i)=>{const n=p.indexOf(i);let k;
      if(n<0)k=Math.random()<.45?'A':Math.random()<.5?'I':'L';
      else{const e=n?viz.indexOf(p[n-1]-i):3,s=n<p.length-1?viz.indexOf(p[n+1]-i):1;k=(e+2)%4===s?'I':'L'}
      return{k,r:Math.random()*4|0}});
    if(segue()[1])return novo();
    g.querySelectorAll('button').forEach(b=>b.remove());
    T.forEach((t,i)=>{const b=t.b=document.createElement('button');b.type='button';
      const d=t.k==='I'?'M50 0V100':'M50 0V50H100';
      b.innerHTML=t.k==='A'?'<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="52" cy="66" rx="30" ry="16" fill="#284f35"/><circle cx="40" cy="50" r="19" fill="#5fae62"/><circle cx="60" cy="42" r="22" fill="#7cc974"/></svg>':`<svg viewBox="0 0 100 100" aria-hidden="true"><path class="r" d="${d}"/><path class="f" d="${d}"/></svg>`;
      b.setAttribute('aria-label',`${t.k==='A'?'Árvore':t.k==='I'?'Rua reta':'Curva'}, linha ${(i/C|0)+1}, coluna ${i%C+1}`);
      const v=b.firstChild;if(t.k!=='A')v.style.transform=`rotate(${t.r*90}deg)`;else b.disabled=true;
      b.onclick=()=>{if(pronto)return;t.r++;v.style.transform=`rotate(${t.r*90}deg)`;mostra()};g.append(b)});
    mostra();
  };
  $('novo').onclick=novo;novo();
}

// ---- comparar os dois lados
if($('lado')){
  const i=$('lado'),m=i.parentElement,co=$$('.cores h3');let a=50,x=50,anda=false;
  const f=()=>{x+=(a-x)*.16;m.style.setProperty('--x',x+'%');if(Math.abs(a-x)>.05)requestAnimationFrame(f);else anda=false};
  const vai=v=>{a=v;co[0].style.setProperty('--z',.85+v/333);co[1].style.setProperty('--z',1.15-v/333);if(!anda){anda=true;requestAnimationFrame(f)}};
  i.oninput=()=>vai(+i.value);
  if(mouse)m.addEventListener('pointermove',e=>{const r=m.getBoundingClientRect(),v=limita((e.clientX-r.left)/r.width*100,0,100);i.value=v;vai(v)});
}

// ---- níveis
if($('nv')){
  const nv=[['Iniciante',110,'É por aqui que todo mundo começa.'],['Aprendiz',360,'Estude Layout responsivo, entregue 2 sites e passe na prova.'],['Júnior',680,'Estude Componentes, Lógica e Teoria das cores. São 5 sites entregues.'],['Pleno',1680,'Estude Acessibilidade, Banco de dados e Git. São 9 sites entregues.'],['Sênior',4680,'Estude Pagamentos online, Testes e UX. São 14 sites entregues.'],['Especialista',6550,'Estude Arquitetura e Identidade visual. São 20 sites entregues.']],i=$('nv'),v=$('nval');
  const f=()=>{const[n,p,t]=nv[i.value];$('nn').textContent=n;$('nt').textContent=t;i.style.setProperty('--p',i.value*20);i.setAttribute('aria-valuetext',`${n}, até R$ ${p}`);conta(v,p,v._v??110)};
  i.oninput=f;f();
}

// ---- galeria: setas, teclado e arrastar
if($('car')){
  const car=$('car'),fs=[...car.children];let at=0;
  const olho=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){at=fs.indexOf(e.target);fs.forEach(f=>f.classList.toggle('v',f===e.target))}}),{root:car,threshold:.6});
  fs.forEach(f=>olho.observe(f));fs[0].classList.add('v');
  const para=n=>{const f=fs[(n+fs.length)%fs.length];car.classList.add('pega');desliza(car,'scrollLeft',f.offsetLeft-car.offsetLeft-(car.clientWidth-f.offsetWidth)/2,()=>car.classList.remove('pega'))};
  $('ant').onclick=()=>para(at-1);$('prox').onclick=()=>para(at+1);
  car.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();para(at+d)}});
  let x0=null,s0=0,a0=0;
  car.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return;x0=e.clientX;s0=car.scrollLeft;a0=at;car.classList.add('pega');car.setPointerCapture(e.pointerId)});
  car.addEventListener('pointermove',e=>{if(x0!==null)car.scrollLeft=s0-(e.clientX-x0)});
  const solta=e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;const c=car.scrollLeft+car.clientWidth/2;let n=0,m=1e9;fs.forEach((f,i)=>{const k=Math.abs(f.offsetLeft-car.offsetLeft+f.offsetWidth/2-c);if(k<m){m=k;n=i}});if(n===a0&&Math.abs(d)>60)n=limita(n-Math.sign(d),0,fs.length-1);para(n)};
  car.addEventListener('pointerup',solta);car.addEventListener('pointercancel',solta);
}
}
