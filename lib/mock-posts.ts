import type { Post } from "./types";

export const mockPosts: Post[] = [
  {
    id: "1",
    title: "Sobre o início desta jornada",
    slug: "sobre-o-inicio-desta-jornada",
    content: [
      {
        type: "lead",
        text: "Toda jornada começa com uma pergunta — e a minha começa aqui, neste pequeno reservatório de ideias.",
      },
      {
        type: "paragraph",
        text: "Theosofia nasce como um espaço para acompanhar, em texto, uma jornada de crescimento. Não é um diário, nem uma vitrine. É mais próximo de um caderno de campo: registros do que foi pensado, validado e considerado digno de retorno.",
      },
      { type: "heading", level: 2, text: "Por que escrever?" },
      {
        type: "paragraph",
        text: "Escrever é a forma mais honesta de pensar. Quando uma ideia precisa virar frase, ela revela o que tinha de vago. O que sobrevive ao processo costuma ser o que valia a pena guardar.",
      },
      {
        type: "quote",
        text: "Eu escrevo para descobrir o que penso.",
        source: "Joan Didion",
      },
      { type: "heading", level: 2, text: "O que vai aparecer aqui" },
      {
        type: "bullet_list",
        items: [
          "Filosofia, especialmente epistemologia e ética prática",
          "Tecnologia — sistemas, software, ferramentas",
          "Arte e suas interseções com as duas anteriores",
          "Eventualmente, alguma coisa que escape de qualquer categoria",
        ],
      },
      { type: "divider" },
      {
        type: "paragraph",
        text: "É isso. Bem-vindo ao começo.",
      },
    ],
    tags: ["filosofia", "pessoal"],
    status: "published",
    publishedAt: "2026-04-12T10:00:00Z",
    createdAt: "2026-04-12T10:00:00Z",
    updatedAt: "2026-04-12T10:00:00Z",
  },
  {
    id: "2",
    title: "Notas sobre tipos como linguagem",
    slug: "notas-sobre-tipos-como-linguagem",
    content: [
      {
        type: "lead",
        text: "Tipos não são apenas verificadores de erro — são uma forma de comunicar intenção.",
      },
      {
        type: "paragraph",
        text: "Quando bem usados, tipos descrevem o domínio antes mesmo da implementação. Eles dizem ao próximo leitor o que pode existir e o que está fora de questão.",
      },
      { type: "heading", level: 3, text: "Um exemplo" },
      {
        type: "paragraph",
        text: "Considere `type Status = 'draft' | 'published'`. Um booleano `isPublished` carregaria a mesma informação, mas o tipo soma diz mais: deixa espaço para um terceiro estado se ele aparecer, e o compilador exige que você lide com cada caso.",
      },
      {
        type: "code",
        language: "typescript",
        code: "type Status = 'draft' | 'published' | 'archived'\n\nfunction label(s: Status) {\n  switch (s) {\n    case 'draft': return 'Rascunho'\n    case 'published': return 'Publicado'\n    case 'archived': return 'Arquivado'\n  }\n}",
      },
      {
        type: "paragraph",
        text: "O switch acima é exaustivo. Adicionar um novo estado quebra o build em todo lugar que precisa de atualização — exatamente o que se quer.",
      },
    ],
    tags: ["tecnologia", "typescript"],
    status: "published",
    publishedAt: "2026-03-22T14:30:00Z",
    createdAt: "2026-03-22T14:30:00Z",
    updatedAt: "2026-03-22T14:30:00Z",
  },
  {
    id: "3",
    title: "A pergunta que fica",
    slug: "a-pergunta-que-fica",
    content: [
      {
        type: "paragraph",
        text: "Há perguntas que voltam. Não porque a gente esqueceu da resposta — mas porque a resposta de antes não cabe mais no que a gente virou.",
      },
      { type: "divider" },
      {
        type: "paragraph",
        text: "Talvez seja isso que filosofia significa, no fundo: prestar atenção em quais perguntas insistem.",
      },
    ],
    tags: ["filosofia"],
    status: "published",
    publishedAt: "2026-02-08T09:15:00Z",
    createdAt: "2026-02-08T09:15:00Z",
    updatedAt: "2026-02-08T09:15:00Z",
  },
  {
    id: "4",
    title: "Sobre limites e formas",
    slug: "sobre-limites-e-formas",
    content: [
      {
        type: "lead",
        text: "Toda forma é, antes de tudo, uma decisão sobre o que ficar de fora.",
      },
      {
        type: "paragraph",
        text: "Em arte, em código, em texto: dar forma é cortar. O bloco de mármore vira escultura porque sobra menos dele. Uma função vira útil porque resolve menos coisas.",
      },
      { type: "heading", level: 2, text: "Generalizar tarde" },
      {
        type: "paragraph",
        text: "Abstrair cedo demais é prender uma forma que ainda não amadureceu. Três casos parecidos não fazem um padrão — fazem três casos. Espere o quarto.",
      },
    ],
    tags: ["arte", "tecnologia"],
    status: "published",
    publishedAt: "2026-01-19T18:00:00Z",
    createdAt: "2026-01-19T18:00:00Z",
    updatedAt: "2026-01-19T18:00:00Z",
  },
  {
    id: "5",
    title: "Ler devagar",
    slug: "ler-devagar",
    content: [
      {
        type: "paragraph",
        text: "Quase tudo que importa pede leitura lenta. O texto que rende é o que resiste à pressa.",
      },
      {
        type: "quote",
        text: "Leia o melhor que puder, e leia o mais devagar que conseguir.",
        source: "Helen Vendler",
      },
      {
        type: "paragraph",
        text: "É contraintuitivo num tempo otimizado para volume. Mas a economia muda quando o objetivo deixa de ser passar pelo texto e passa a ser deixar o texto passar por mim.",
      },
    ],
    tags: ["leitura", "pessoal"],
    status: "published",
    publishedAt: "2025-11-03T20:00:00Z",
    createdAt: "2025-11-03T20:00:00Z",
    updatedAt: "2025-11-03T20:00:00Z",
  },
  {
    id: "6",
    title: "Pequena defesa do tédio",
    slug: "pequena-defesa-do-tedio",
    content: [
      {
        type: "lead",
        text: "O tédio é um intervalo necessário entre estímulo e pensamento.",
      },
      {
        type: "paragraph",
        text: "Não tenho muito a acrescentar a esse argumento que não tenha sido feito melhor por outras pessoas. Mas ando cada vez mais convencido de que não dá pra pensar bem sem ficar entediado de vez em quando.",
      },
      {
        type: "ordered_list",
        items: [
          "Tédio é o vazio onde a atenção se reorganiza",
          "Estímulo constante é o oposto disso",
          "O custo do estímulo constante é o que ninguém vê: as ideias que não chegaram a se formar",
        ],
      },
    ],
    tags: ["filosofia", "pessoal"],
    status: "published",
    publishedAt: "2025-09-14T11:30:00Z",
    createdAt: "2025-09-14T11:30:00Z",
    updatedAt: "2025-09-14T11:30:00Z",
  },
  {
    id: "7",
    title: "Configurando o ambiente",
    slug: "configurando-o-ambiente",
    content: [
      {
        type: "paragraph",
        text: "Um ambiente de trabalho bem montado é o equivalente, em código, a uma mesa arrumada antes de começar. Você não pensa nele depois que ele está bom — e é exatamente esse o ponto.",
      },
      { type: "heading", level: 3, text: "O essencial" },
      {
        type: "bullet_list",
        items: [
          "Editor com formatação automática ao salvar",
          "Terminal previsível, sem surpresas entre máquinas",
          "Atalhos para o que você faz mais de dez vezes por dia",
        ],
      },
      {
        type: "paragraph",
        text: "Tudo o mais é polimento. Mas esses três compostos resolvem 80% do atrito.",
      },
    ],
    tags: ["tecnologia", "ferramentas"],
    status: "published",
    publishedAt: "2025-06-28T08:45:00Z",
    createdAt: "2025-06-28T08:45:00Z",
    updatedAt: "2025-06-28T08:45:00Z",
  },
];

// Os helpers que antes ficavam aqui foram movidos para lib/repository.
// Este arquivo agora serve apenas como seed inicial do JSON file.
