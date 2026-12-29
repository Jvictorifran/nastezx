# Nastezx Game Studios

Site do estúdio, com uma área para cada jogo e o blog.

É HTML, CSS e JavaScript puro, sem build. Para ver no computador:

```bash
python3 -m http.server 8000
```

Depois abra http://localhost:8000.

## Estrutura

- `index.html`: o estúdio, com os dois jogos, o blog e o contato.
- `newcode.html`: a página do NewCode, com o puzzle jogável.
- `jogo2.html`: o segundo jogo, que ainda não foi anunciado.
- `post-newcode.html`: o primeiro post do blog.
- `css/site.css` e `js/site.js`: estilos e scripts de todas as páginas.
- `img/`: logo, prints do jogo (`g_*.jpg`), cenas do NewCode em alta (`hist_*`, com `-m` para telas pequenas), artes do NewCode (`nc_*`) e a intro do estúdio.

O topo e o rodapé se repetem em cada página: ao mudar um, mude nas quatro.
Ao mudar o CSS ou os scripts, aumente o `?v=6` no fim dos links deles, para ninguém ver a versão antiga guardada.

## Falta preencher

Tudo em `js/dados.js`. O que estiver vazio não aparece no site:

- `newcode.baixar`: link da beta (faz surgir os botões de baixar)
- `jogo2`: nome, resumo, gênero, plataforma, lançamento e história
- `contato`: e-mail, WhatsApp e redes sociais

O nome do segundo jogo troca nos textos e no menu. O letreiro de pixels é o `data-palavra` em `jogo2.html`, e as
letras que ele conhece ficam na constante `L` de `js/site.js`.

## Animações

O site segue a opção "reduzir movimento" do sistema: quem usa essa opção vê as páginas sem animação.