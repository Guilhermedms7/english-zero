import type { Section } from '../types';

/**
 * Projeto pequeno ao fim de cada seção: tarefa com objetivo concreto,
 * roteiro guiado e rubrica de AUTOAVALIAÇÃO honesta — sem correção
 * automática fingida. O modelo fica oculto até o aluno tentar.
 */
export interface SectionProject {
  section: Section;
  title: string;
  goal: string;
  steps: string[];
  prompts: string[];
  minWords: number;
  rubric: string[];
  modelEn: string;
  modelPt: string;
}

export const PROJECTS: Record<Section, SectionProject> = {
  A1: {
    section: 'A1',
    title: 'Apresente-se e conte sua rotina',
    goal: 'Escrever (e depois falar em voz alta) uma apresentação de você e do seu dia, como faria no primeiro dia de aula ou de trabalho.',
    steps: [
      'Diga seu nome, idade, cidade e profissão/estudos.',
      'Fale da sua família ou de quem mora com você.',
      'Conte sua rotina: que horas acorda, o que faz de manhã, à tarde e à noite.',
      'Diga duas coisas que você gosta e um plano para o fim de semana (going to).',
    ],
    prompts: ['My name is… I am from…', 'I live with…', 'I get up at… Then I…', 'I like… On Saturday, I am going to…'],
    minWords: 60,
    rubric: [
      'Usei am/is/are e have/has sem trocar.',
      'Verbos com he/she/it ganharam -s quando falei de outra pessoa.',
      'Falei do passado ou de planos com going to pelo menos uma vez.',
      'Li o texto em voz alta inteiro, sem parar em cada palavra.',
    ],
    modelEn: 'Hello! My name is Ana and I am from Brazil. I am a student and I live in a small apartment with my friend Maya. I get up at six every day. In the morning, I study English and drink coffee. In the afternoon, I work at a school. At night, I cook dinner and watch TV. I like music and soccer. On Saturday, I am going to visit the park with Tom.',
    modelPt: 'Olá! Meu nome é Ana e sou do Brasil. Sou estudante e moro num apartamento pequeno com minha amiga Maya. Acordo às seis todos os dias. De manhã, estudo inglês e tomo café. À tarde, trabalho numa escola. À noite, cozinho o jantar e assisto TV. Gosto de música e futebol. No sábado, vou visitar o parque com o Tom.',
  },
  A2: {
    section: 'A2',
    title: 'Planeje uma viagem de verdade',
    goal: 'Montar o plano completo de uma viagem: destino, transporte, hotel, orçamento, o que você já fez para se preparar e o que vai fazer se algo der errado.',
    steps: [
      'Escolha o destino e diga por que quer ir (experiências com present perfect valem ouro).',
      'Explique transporte e hotel: horários, preços, o que você precisa reservar.',
      'Monte um roteiro de 3 dias com will/going to.',
      'Feche com um plano B usando first conditional (If it rains, we will…).',
    ],
    prompts: ['I have never visited…', 'We are going to stay…', 'On the first day, we will…', 'If the weather is bad, we will…'],
    minWords: 110,
    rubric: [
      'Usei present perfect para experiências e past simple para fatos com data.',
      'Diferenciei plano (going to) de decisão/previsão (will).',
      'Usei have to/should para obrigações e conselhos da viagem.',
      'Fechei com uma condição real (first conditional) coerente.',
    ],
    modelEn: 'Next month, I am going to travel to Chicago with Tom. I have never visited the city, but I have read a lot about it. We are going to take the train on Friday morning and stay in a small hotel near the lake. We have to book the tickets this week because prices go up fast. On the first day, we will walk around the city and try the famous pizza. On Saturday, we are going to visit a museum. If it rains, we will stay inside and watch a movie. I think it will be a great trip. We should also buy a small gift for my sister before we go home on Sunday evening.',
    modelPt: 'No mês que vem, vou viajar para Chicago com o Tom. Nunca visitei a cidade, mas já li muito sobre ela. Vamos pegar o trem na sexta de manhã e ficar num hotel pequeno perto do lago. Temos que reservar as passagens esta semana, porque os preços sobem rápido. No primeiro dia, vamos passear pela cidade e provar a pizza famosa. No sábado, vamos visitar um museu. Se chover, ficaremos dentro e assistiremos a um filme. Acho que será uma viagem ótima.',
  },
  B1: {
    section: 'B1',
    title: 'Defenda uma opinião',
    goal: 'Escrever um texto de opinião sobre um tema real (trabalho remoto, redes sociais, transporte público…), com argumentos, exemplos e uma conclusão — e apresentar em voz alta.',
    steps: [
      'Apresente o tema e sua opinião em 1–2 frases claras.',
      'Dê dois argumentos com exemplos (histórias no passado e reported speech ajudam).',
      'Reconheça o outro lado com uma concessão honesta.',
      'Conclua reafirmando sua posição e uma proposta prática.',
    ],
    prompts: ['In my opinion…', 'For example, last year…', 'Some people say that…, but…', 'That is why I believe…'],
    minWords: 180,
    rubric: [
      'Minha opinião aparece no começo e na conclusão, sem contradição.',
      'Usei pelo menos um exemplo concreto no passado (past perfect se couber).',
      'Reconheci o outro lado antes de responder a ele.',
      'Usei conectores variados (because, however, for example, as a result).',
    ],
    modelEn: 'In my opinion, working from home is better for most people. First, it saves time and money. When I worked in an office, I had already spent two hours on the bus before my day really started. Second, people can organize their own routine. My manager said that our team became more productive after we started working from home. Of course, some people miss their coworkers, and meetings can be harder online. However, if companies plan regular days together, this problem gets smaller. That is why I believe remote work should be an option for everyone. Companies that trust their teams usually get better results, because people feel responsible for their own schedule. There is also an environmental benefit: fewer cars on the road means cleaner air in big cities. Of course, managers need clear goals and regular feedback, otherwise some workers may feel lost or invisible. In my team, we solved this problem with short daily meetings and one day together every two weeks. Nobody wants to return to the old routine now. Freedom, when it comes with trust and clear expectations, makes people do their best work.',
    modelPt: 'Na minha opinião, trabalhar de casa é melhor para a maioria das pessoas. Primeiro, economiza tempo e dinheiro. Quando eu trabalhava num escritório, já tinha passado duas horas no ônibus antes de o dia realmente começar. Segundo, as pessoas podem organizar a própria rotina. Minha gerente disse que nossa equipe ficou mais produtiva depois que começamos a trabalhar de casa. Claro, algumas pessoas sentem falta dos colegas, e reuniões podem ser mais difíceis online. No entanto, se as empresas planejarem dias regulares juntas, esse problema diminui. É por isso que acredito que o trabalho remoto deveria ser uma opção para todos. Empresas que confiam nas equipes costumam ter resultados melhores, porque as pessoas se sentem responsáveis pelo próprio horário. Há também um benefício ambiental: menos carros nas ruas significa ar mais limpo nas grandes cidades. Claro, gestores precisam de metas claras e feedback regular, senão alguns trabalhadores podem se sentir perdidos ou invisíveis. Na minha equipe, resolvemos isso com reuniões diárias curtas e um dia juntos a cada duas semanas. Ninguém quer voltar à rotina antiga agora. Liberdade, quando vem com confiança e expectativas claras, faz as pessoas darem o melhor de si.',
  },
  B2: {
    section: 'B2',
    title: 'Apresente uma proposta',
    goal: 'Escrever e apresentar uma proposta formal (para o trabalho, a cidade ou um projeto seu): problema, dados, solução, custos/benefícios e o que você pede de quem ouve.',
    steps: [
      'Abra com o problema e por que ele importa agora (dados ou exemplos).',
      'Apresente a proposta com registro formal e conectores (furthermore, consequently…).',
      'Antecipe objeções e responda com hedging honesto (tend to, somewhat, in most cases).',
      'Feche com o pedido concreto e o próximo passo.',
    ],
    prompts: ['The problem is clear: …', 'What we propose is…', 'Admittedly, … Nevertheless, …', 'Therefore, we ask you to…'],
    minWords: 250,
    rubric: [
      'Registro formal consistente, sem gírias nem contrações em excesso.',
      'Usei conectores formais e pelo menos uma estrutura de ênfase (cleft/inversão) natural.',
      'Antecipei uma objeção real e respondi sem exagerar nas promessas.',
      'O pedido final é concreto: quem faz o quê, até quando.',
    ],
    modelEn: 'The problem is clear: our team loses almost an hour a day looking for information in old messages. What we propose is a shared knowledge base, organized by project and updated every week. Furthermore, new employees would find answers on their own instead of interrupting senior staff. Admittedly, building the first version will take time, and some information will inevitably become outdated. Nevertheless, in most cases the cost of maintaining the base tends to be far lower than the cost of repeated questions. Therefore, we ask you to approve a four-week pilot with two projects. If the pilot saves time, we will expand it to the whole company. The budget we request is modest: a few hours per week from each team leader and a simple internal tool that we already pay for. What matters most is the habit of writing decisions down while they are still fresh. Had we started this practice two years ago, several costly mistakes would probably have been avoided. It is also worth noting that clients benefit indirectly, since answers become faster and more consistent. For these reasons, the proposal is not merely a convenience; it is an investment in the quality and reliability of our work. We are ready to begin next Monday and to report the first results within a month. The report will compare response times before and after the pilot, so the decision to expand will rest on evidence rather than enthusiasm. Should the results disappoint us, we will say so openly and close the project without further cost. That transparency, we believe, is exactly what this company expects from every proposal it approves.',
    modelPt: 'O problema é claro: nossa equipe perde quase uma hora por dia procurando informações em mensagens antigas. O que propomos é uma base de conhecimento compartilhada, organizada por projeto e atualizada toda semana. Além disso, funcionários novos encontrariam respostas sozinhos, em vez de interromper os mais experientes. É verdade que construir a primeira versão levará tempo e algumas informações inevitavelmente ficarão desatualizadas. No entanto, na maioria dos casos, o custo de manter a base tende a ser bem menor que o custo de perguntas repetidas. Portanto, pedimos que aprovem um piloto de quatro semanas com dois projetos. Se o piloto economizar tempo, expandiremos para a empresa toda. O orçamento que pedimos é modesto: algumas horas por semana de cada líder de equipe e uma ferramenta interna simples que já pagamos. O que mais importa é o hábito de registrar decisões enquanto ainda estão frescas. Se tivéssemos começado essa prática há dois anos, vários erros caros provavelmente teriam sido evitados. Vale notar também que os clientes se beneficiam indiretamente, já que as respostas ficam mais rápidas e consistentes. Por essas razões, a proposta não é apenas uma conveniência; é um investimento na qualidade e na confiabilidade do nosso trabalho. Estamos prontos para começar na próxima segunda e relatar os primeiros resultados em um mês. O relatório comparará os tempos de resposta antes e depois do piloto, para que a decisão de expandir se baseie em evidências, não em entusiasmo. Se os resultados nos decepcionarem, diremos isso abertamente e encerraremos o projeto sem custo adicional. Essa transparência, acreditamos, é exatamente o que esta empresa espera de cada proposta que aprova.',
  },
};
