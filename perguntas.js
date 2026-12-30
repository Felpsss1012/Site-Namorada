// =========================================================
// PERGUNTAS DO QUIZ DA ABA "SEGREDO" 🔒
// =========================================================
// COMO ADICIONAR UMA PERGUNTA:
// 1. Copie um bloco { pergunta: '...', opcoes: [...], certa: 0, respostaFofa: '...' }
//    e cole dentro da lista abaixo (antes do ];), separando por vírgula.
// 2. "pergunta": o texto que aparece no topo.
// 3. "opcoes": a lista de respostas. Pode ter quantas você quiser.
// 4. "certa": qual opção está correta. A contagem começa em 0:
//    0 = primeira opção, 1 = segunda, 2 = terceira, e assim por diante.
// 5. "respostaFofa": mensagem que aparece quando ela acerta.
// Pode ter qualquer quantidade de perguntas e de opções.
// =========================================================

window.PERGUNTAS = [
  {
    pergunta: 'Onde tiramos a nossa primeira foto juntos?',
    opcoes: ['No shopping', 'Numa rede', 'Na praia'],
    certa: 1,
    respostaFofa: 'Numa rede! E eu todo desajeitado tentando não cair enquanto olhava pra você.'
  },
  {
    pergunta: 'Onde vivemos várias das nossas aventuras?',
    opcoes: ['Na faculdade', 'Na academia', 'No trabalho'],
    certa: 0,
    respostaFofa: 'Na faculdade! Entre uma aula e outra, o melhor intervalo era sempre com você.'
  },
  {
    pergunta: 'Quem ama mais?',
    opcoes: ['Eu', 'Você', 'Eu, e nem discuto'],
    certa: 2,
    respostaFofa: 'Do jeito que você é teimosa, eu já sabia que ia escolher essa. E eu amo mais, sim. Pronto, falei. 💗'
  }
];
