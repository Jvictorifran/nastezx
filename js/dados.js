// Tudo que muda com o tempo fica aqui. Campo vazio ('') não aparece no site, ou aparece como "ainda não contamos".
const DADOS = {
  newcode: {
    versao: '0.5.3',
    baixar: 'https://github.com/Jvictorifran/nastezx/releases/download/newcode-v0.5.3/NewCode-0.5.3-windows.zip',   // link direto do zip (fica nas versões do GitHub)
  },
  jogo2: {
    nome: '',              // quando preencher, troca "Jogo 2" no site todo
    resumo: '',            // uma ou duas frases sobre o jogo
    genero: '',
    plataforma: '',
    lancamento: '',
    historia: [],          // um texto por parágrafo: ['Primeiro...', 'Depois...']
  },
  contato: [               // ['Texto do botão', 'link'], por exemplo ['E-mail', 'mailto:...']
    ['conastezx@gmail.com', 'mailto:conastezx@gmail.com'],
  ],
};
