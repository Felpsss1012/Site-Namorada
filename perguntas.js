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
    opcoes: ['Na sala', 'Numa rede', 'No restaurante'],
    certa: 1,
    respostaFofa: 'Numa rede! E eu todo desajeitado e careca tentando não cair enquanto olhava pra câmera.'
  },
  {
    pergunta: 'Onde vivemos várias dos nossos momentos?',
    opcoes: ['Na faculdade', 'Na academia', 'No trabalho'],
    certa: 0,
    respostaFofa: 'Na faculdade! Entre uma aula e outra, o melhor intervalo era sempre com você.'
  },
  {
    pergunta: 'Qual o nome da minha cachorra e gata?',
    opcoes: ['Rubi e Cat', 'Pretinha e Branquinha', 'Jade e Kitty'],
    certa: 2,
    respostaFofa: 'Jade e Kitty! Mesmo que pelo pouco que você veio aqui, acho que você ja pegou amor nelas KKKK.'
  },
  {
    pergunta: 'Qual o Hobby favorito da minha namorada?',
    opcoes: ['Dormir', 'Lavar Louça', 'Fazer Comprinhas'],
    certa: 2,
    respostaFofa: 'Fazer Comprinhas! E eu sempre fico de zoio pra te dar sem você saber.'
  },
  {
    pergunta: 'Qual a materia favorita da minha namorada na faculdade?',
    opcoes: ['Fisiologia', 'Fisioterapia', 'Fisionomia'],
    certa: 0,
    respostaFofa: 'Fisiologia! É a matéria que você mais estudou esse ano todo, eu sempre fico impressionado pela sua dedicação.'
  },
  {
    pergunta: 'Quem a minha namorada ama mais?',
    opcoes: ['Adonis', 'Luan Santana', 'Felipe'],
    certa: 1,
    respostaFofa: 'Eu sabia que você ia escolher o Luan Santana, mas tudo bem 😥'
  },
  {
    pergunta: 'Quem ama mais?',
    opcoes: ['Eu', 'Você'],
    certa: 0,
    respostaFofa: 'Do jeito que você é teimosa, eu já sabia que ia escolher essa. E eu que amo mais. 💗'
  }
];
