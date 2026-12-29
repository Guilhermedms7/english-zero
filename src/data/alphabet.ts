export interface Letter {
  letter: string;
  nameIpa: string;
  /** Aproximação do nome da letra para ouvidos brasileiros. */
  approxPt: string;
  example: string;
  examplePt: string;
  note?: string;
}

export const ALPHABET: Letter[] = [
  { letter: 'A', nameIpa: '/eɪ/', approxPt: 'êi', example: 'apple', examplePt: 'maçã', note: 'O nome da letra é "êi", mas em apple o som é /æ/, bem aberto.' },
  { letter: 'B', nameIpa: '/biː/', approxPt: 'bí', example: 'book', examplePt: 'livro' },
  { letter: 'C', nameIpa: '/siː/', approxPt: 'sí', example: 'cat', examplePt: 'gato' },
  { letter: 'D', nameIpa: '/diː/', approxPt: 'dí', example: 'dog', examplePt: 'cachorro', note: 'Não vira "djí": a língua toca atrás dos dentes e solta limpo.' },
  { letter: 'E', nameIpa: '/iː/', approxPt: 'í', example: 'egg', examplePt: 'ovo', note: 'O nome é "í" — é assim que se soletra e-mail: E-M-A-I-L.' },
  { letter: 'F', nameIpa: '/ef/', approxPt: 'éf', example: 'fish', examplePt: 'peixe' },
  { letter: 'G', nameIpa: '/dʒiː/', approxPt: 'djí', example: 'go', examplePt: 'ir', note: 'Confunde com o J! G = "djí", J = "djêi".' },
  { letter: 'H', nameIpa: '/eɪtʃ/', approxPt: 'êitch', example: 'house', examplePt: 'casa', note: 'O nome começa com vogal: "êitch". E o H tem som de sopro: house, hello.' },
  { letter: 'I', nameIpa: '/aɪ/', approxPt: 'ái', example: 'ice', examplePt: 'gelo', note: 'O nome é "ái" — igual à palavra I (eu).' },
  { letter: 'J', nameIpa: '/dʒeɪ/', approxPt: 'djêi', example: 'job', examplePt: 'emprego', note: 'J = "djêi", G = "djí". Soletrando nomes, essa troca é clássica.' },
  { letter: 'K', nameIpa: '/keɪ/', approxPt: 'kêi', example: 'key', examplePt: 'chave' },
  { letter: 'L', nameIpa: '/el/', approxPt: 'él', example: 'love', examplePt: 'amor' },
  { letter: 'M', nameIpa: '/em/', approxPt: 'ém', example: 'mother', examplePt: 'mãe' },
  { letter: 'N', nameIpa: '/en/', approxPt: 'én', example: 'name', examplePt: 'nome' },
  { letter: 'O', nameIpa: '/oʊ/', approxPt: 'ôu', example: 'open', examplePt: 'abrir' },
  { letter: 'P', nameIpa: '/piː/', approxPt: 'pí', example: 'people', examplePt: 'pessoas' },
  { letter: 'Q', nameIpa: '/kjuː/', approxPt: 'kiú', example: 'question', examplePt: 'pergunta' },
  { letter: 'R', nameIpa: '/ɑːr/', approxPt: 'ár', example: 'red', examplePt: 'vermelho', note: 'Nada de "érri": é "ár", com a língua puxada para trás, sem tocar o céu da boca.' },
  { letter: 'S', nameIpa: '/es/', approxPt: 'és', example: 'sun', examplePt: 'sol' },
  { letter: 'T', nameIpa: '/tiː/', approxPt: 'tí', example: 'time', examplePt: 'tempo/hora', note: 'Não vira "tchí" antes de vogal: time é /taɪm/, limpo.' },
  { letter: 'U', nameIpa: '/juː/', approxPt: 'iú', example: 'university', examplePt: 'universidade' },
  { letter: 'V', nameIpa: '/viː/', approxPt: 'ví', example: 'very', examplePt: 'muito' },
  { letter: 'W', nameIpa: '/ˈdʌbəl.juː/', approxPt: 'dâbol-iú', example: 'water', examplePt: 'água', note: 'O nome é longo: "dâbol-iú" (double U = U duplo).' },
  { letter: 'X', nameIpa: '/eks/', approxPt: 'éks', example: 'box', examplePt: 'caixa' },
  { letter: 'Y', nameIpa: '/waɪ/', approxPt: 'uái', example: 'yes', examplePt: 'sim', note: 'Y = "uái". Em yes, o som inicial é /j/, como o "i" de "iate".' },
  { letter: 'Z', nameIpa: '/ziː/', approxPt: 'zí', example: 'zoo', examplePt: 'zoológico', note: 'Nos EUA é "zí"; no Reino Unido, "zéd".' },
];

export interface SoundGroup {
  id: string;
  title: string;
  ipa: string;
  explainPt: string;
  mouthTip: string;
  pairs: { a: string; aPt: string; b: string; bPt: string }[];
  words: { en: string; pt: string }[];
}

export const SOUND_GROUPS: SoundGroup[] = [
  {
    id: 'th', title: 'O TH (think × this)', ipa: '/θ/ e /ð/',
    explainPt: 'O português não tem esse som. Em think, three, thank o TH é soprado (/θ/); em this, the, mother ele vibra (/ð/). Trocar por "t/d/f" é o erro mais comum: think vira "tink", this vira "dis".',
    mouthTip: 'Ponha a ponta da língua entre os dentes e sopre. Se a garganta vibrar, é o /ð/ de this; se for só ar, é o /θ/ de think.',
    pairs: [
      { a: 'think', aPt: 'pensar', b: 'this', bPt: 'este/esta' },
      { a: 'three', aPt: 'três', b: 'the', bPt: 'o/a' },
      { a: 'thank', aPt: 'agradecer', b: 'mother', bPt: 'mãe' },
    ],
    words: [
      { en: 'think', pt: 'pensar' }, { en: 'thank you', pt: 'obrigado(a)' },
      { en: 'this', pt: 'este' }, { en: 'the', pt: 'o/a' },
      { en: 'brother', pt: 'irmão' }, { en: 'birthday', pt: 'aniversário' },
    ],
  },
  {
    id: 'vogais-curtas', title: 'Vogais curtas × longas (ship × sheep)', ipa: '/ɪ/ × /iː/ · /ʊ/ × /uː/',
    explainPt: 'O português tem um "i" só; o inglês tem dois. O /ɪ/ de ship (navio) é curto e relaxado, quase um "ê" rápido. O /iː/ de sheep (ovelha) é longo e sorridente. O mesmo vale para full × fool.',
    mouthTip: 'Para /ɪ/, relaxe a boca e encurte. Para /iː/, sorria e segure o som.',
    pairs: [
      { a: 'ship', aPt: 'navio', b: 'sheep', bPt: 'ovelha' },
      { a: 'live', aPt: 'morar/viver', b: 'leave', bPt: 'sair/partir' },
      { a: 'full', aPt: 'cheio', b: 'fool', bPt: 'bobo' },
    ],
    words: [
      { en: 'sit', pt: 'sentar' }, { en: 'seat', pt: 'assento' },
      { en: 'good', pt: 'bom' }, { en: 'food', pt: 'comida' },
    ],
  },
  {
    id: 'ae', title: 'O A aberto (cat, bad, man)', ipa: '/æ/',
    explainPt: 'Em cat, bad, happy o A é bem aberto, entre o "é" e o "á" do português. Não é o "é" de bed nem o "á" de father: é um som próprio, com a boca bem aberta.',
    mouthTip: 'Abra a boca como para dizer "á", mas tente dizer "é". Sai o /æ/.',
    pairs: [
      { a: 'bad', aPt: 'ruim', b: 'bed', bPt: 'cama' },
      { a: 'man', aPt: 'homem', b: 'men', bPt: 'homens' },
      { a: 'cat', aPt: 'gato', b: 'cut', bPt: 'cortar' },
    ],
    words: [
      { en: 'happy', pt: 'feliz' }, { en: 'family', pt: 'família' },
      { en: 'thanks', pt: 'obrigado(a)' }, { en: 'apple', pt: 'maçã' },
    ],
  },
  {
    id: 'r-h', title: 'R inicial × H (red × head)', ipa: '/r/ × /h/',
    explainPt: 'O R inicial do português (rato, carro) soa como o H inglês. Se você disser red com esse R, um americano ouve head. O R inglês não toca o céu da boca: a língua fica puxada para trás, com os lábios levemente arredondados.',
    mouthTip: 'Faça biquinho leve, língua flutuando no meio da boca, voz ligada desde o começo: red, right, room.',
    pairs: [
      { a: 'red', aPt: 'vermelho', b: 'head', bPt: 'cabeça' },
      { a: 'right', aPt: 'direita/certo', b: 'height', bPt: 'altura' },
      { a: 'rat', aPt: 'rato', b: 'hat', bPt: 'chapéu' },
    ],
    words: [
      { en: 'room', pt: 'quarto/sala' }, { en: 'very', pt: 'muito' },
      { en: 'sorry', pt: 'desculpe' }, { en: 'work', pt: 'trabalho' },
    ],
  },
  {
    id: 'final', title: 'Consoante final sem "i" (help, stop, big)', ipa: 'fim de palavra',
    explainPt: 'Brasileiro tende a colocar um "i" depois de consoante final: help vira "hélpi", Facebook vira "feicibúqui". Em inglês a palavra termina seca na consoante. Isso vale também para o -ed: worked é uma sílaba só.',
    mouthTip: 'Termine a palavra e pare o ar. Sussurrar a consoante final ajuda: hel-p, sto-p.',
    pairs: [
      { a: 'help', aPt: 'ajuda/ajudar', b: 'happy', bPt: 'feliz' },
      { a: 'stop', aPt: 'parar', b: 'study', bPt: 'estudar' },
      { a: 'big', aPt: 'grande', b: 'busy', bPt: 'ocupado' },
    ],
    words: [
      { en: 'good', pt: 'bom' }, { en: 'hot dog', pt: 'cachorro-quente' },
      { en: 'worked', pt: 'trabalhou' }, { en: 'book', pt: 'livro' },
    ],
  },
  {
    id: 'l-final', title: 'L final de verdade (feel, hotel, Brazil)', ipa: '/l/',
    explainPt: 'No Brasil, L no fim da sílaba vira "u": Brasil soa "Brasiu". Em inglês, a ponta da língua encosta atrás dos dentes também no fim: feel, hotel, school, Brazil.',
    mouthTip: 'Segure o L final por um segundo sentindo a língua encostar: fee-l, hote-l.',
    pairs: [
      { a: 'feel', aPt: 'sentir', b: 'few', bPt: 'poucos' },
      { a: 'full', aPt: 'cheio', b: 'food', bPt: 'comida' },
    ],
    words: [
      { en: 'hotel', pt: 'hotel' }, { en: 'school', pt: 'escola' },
      { en: 'Brazil', pt: 'Brasil' }, { en: 'people', pt: 'pessoas' },
    ],
  },
  {
    id: 'ed-s', title: 'Os finais -ed e -s', ipa: '/t/ /d/ /ɪd/ · /s/ /z/ /ɪz/',
    explainPt: 'O -ed tem três sons: worked /t/, played /d/, wanted /ɪd/ (só depois de t/d ganha sílaba). O -s também: books /s/, dogs /z/, watches /ɪz/. Não leia letra por letra.',
    mouthTip: 'Regra prática do -ed: depois de som soprado (k, p, s) é /t/; depois de som vibrado é /d/; depois de t ou d, /ɪd/.',
    pairs: [
      { a: 'worked', aPt: 'trabalhou', b: 'wanted', bPt: 'quis' },
      { a: 'played', aPt: 'jogou/brincou', b: 'needed', bPt: 'precisou' },
      { a: 'books', aPt: 'livros', b: 'watches', bPt: 'relógios/assiste' },
    ],
    words: [
      { en: 'dogs', pt: 'cachorros' }, { en: 'classes', pt: 'aulas/classes' },
      { en: 'helped', pt: 'ajudou' }, { en: 'lived', pt: 'morou/viveu' },
    ],
  },
  {
    id: 'schwa', title: 'A vogal fraca e o ritmo (about, teacher)', ipa: '/ə/ (schwa)',
    explainPt: 'O inglês "engole" as vogais sem força: about é /əˈbaʊt/, teacher termina em /ər/, computer tem duas vogais fracas. Dar força igual a todas as sílabas é o que mais entrega o sotaque brasileiro — e cansa quem ouve.',
    mouthTip: 'Descubra a sílaba forte (HO-tel, TEA-cher, com-PU-ter) e deixe as outras curtinhas e fracas.',
    pairs: [
      { a: 'about', aPt: 'sobre/perto de', b: 'above', bPt: 'acima' },
      { a: 'teacher', aPt: 'professor(a)', b: 'computer', bPt: 'computador' },
    ],
    words: [
      { en: 'banana', pt: 'banana' }, { en: 'family', pt: 'família' },
      { en: 'important', pt: 'importante' }, { en: 'America', pt: 'América' },
    ],
  },
  {
    id: 'clusters', title: 'Começos difíceis (speak, student, three)', ipa: 'grupos de consoantes',
    explainPt: 'Brasileiro coloca um "i" antes de s + consoante: speak vira "ispíqui", student vira "istúdent". Em inglês, comece direto no S, sem vogal antes.',
    mouthTip: 'Segure o "sss" e emende: sss-peak, sss-tudent, sss-chool.',
    pairs: [
      { a: 'speak', aPt: 'falar', b: 'study', bPt: 'estudar' },
      { a: 'school', aPt: 'escola', b: 'street', bPt: 'rua' },
    ],
    words: [
      { en: 'sport', pt: 'esporte' }, { en: 'small', pt: 'pequeno' },
      { en: 'green', pt: 'verde' }, { en: 'tree', pt: 'árvore' },
    ],
  },
];
