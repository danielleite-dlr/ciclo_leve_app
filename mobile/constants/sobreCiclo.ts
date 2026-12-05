// Textos das telas "Sobre a duração do ciclo" e "Sobre a duração da menstruação".
// Faixas e causas: FIGO 2018 (Munro et al.). Sinais de alerta: Mayo Clinic.
// Revisar com a especialista antes de mudar qualquer número.

export type TemaSobre = 'ciclo' | 'menstruacao';

export type Referencia = { texto: string; url: string };

export const REFERENCIAS: Record<'figo' | 'statpearls' | 'mayo' | 'owh', Referencia> = {
  figo: {
    texto:
      'Munro MG, Critchley HOD, Fraser IS; FIGO Menstrual Disorders Committee. The two FIGO systems for normal and abnormal uterine bleeding symptoms and classification of causes of abnormal uterine bleeding in the reproductive years: 2018 revisions. Int J Gynaecol Obstet. 2018;143(3):393-408.',
    url: 'https://doi.org/10.1002/ijgo.12666',
  },
  statpearls: {
    texto: 'Thiyagarajan DK, Basit H, Jeanmonod R. Physiology, Menstrual Cycle. StatPearls. Treasure Island (FL): StatPearls Publishing.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/29763196/',
  },
  mayo: {
    texto: "Mayo Clinic. Menstrual cycle: What's typical, what's not.",
    url: 'https://www.mayoclinic.org/healthy-lifestyle/womens-health/in-depth/menstrual-cycle/art-20047186',
  },
  owh: {
    texto: "Office on Women's Health (EUA). Your menstrual cycle.",
    url: 'https://www.womenshealth.gov/menstrual-cycle/your-menstrual-cycle',
  },
};

export type Secao = { titulo: string; paragrafos?: string[]; itens?: string[] };

export const SOBRE: Record<TemaSobre, { titulo: string; secoes: Secao[]; referencias: Referencia[] }> = {
  ciclo: {
    titulo: 'Duração do ciclo',
    secoes: [
      {
        titulo: 'O que é',
        paragrafos: [
          'O ciclo menstrual vai do primeiro dia de uma menstruação até o dia anterior à menstruação seguinte. A duração do ciclo é o número de dias desse intervalo.',
        ],
      },
      {
        titulo: 'O que é esperado',
        paragrafos: [
          'Em mulheres adultas, um ciclo de 24 a 38 dias é considerado dentro do esperado.',
          'Variar alguns dias de um mês para o outro é comum. O ciclo é considerado regular quando a diferença entre o mais curto e o mais longo é de até 7 a 9 dias, dependendo da idade.',
        ],
      },
      {
        titulo: 'O que pode alterar o ciclo',
        itens: [
          'Estresse físico ou emocional',
          'Mudanças grandes de peso, dietas muito restritivas ou exercício muito intenso',
          'Síndrome dos ovários policísticos (SOP)',
          'Alterações da tireoide ou da prolactina',
          'Amamentação e o período depois do parto',
          'Perimenopausa, a transição para a menopausa',
          'Anticoncepcionais hormonais, DIU e alguns medicamentos',
          'Gravidez, que interrompe a menstruação',
        ],
      },
      {
        titulo: 'Quando conversar com seu médico',
        paragrafos: [
          'Um ciclo fora do esperado de vez em quando costuma não ser motivo de preocupação. Converse com seu médico se isso se repetir, se a menstruação atrasar e houver chance de gravidez, ou se você ficar mais de 90 dias sem menstruar.',
        ],
      },
    ],
    referencias: [REFERENCIAS.figo, REFERENCIAS.statpearls, REFERENCIAS.mayo, REFERENCIAS.owh],
  },
  menstruacao: {
    titulo: 'Duração da menstruação',
    secoes: [
      {
        titulo: 'O que é',
        paragrafos: ['É o número de dias de sangramento, do primeiro ao último dia da menstruação.'],
      },
      {
        titulo: 'O que é esperado',
        paragrafos: [
          'A maioria das menstruações dura de 2 a 7 dias. Até 8 dias ainda é considerado dentro do esperado. Acima disso, a menstruação é considerada prolongada.',
        ],
      },
      {
        titulo: 'O que pode alterar a duração',
        itens: [
          'Miomas, pólipos ou adenomiose no útero',
          'Alterações hormonais, como SOP ou problemas de tireoide',
          'Perimenopausa, a transição para a menopausa',
          'DIU de cobre, que pode deixar a menstruação mais longa e intensa',
          'Anticoncepcionais hormonais, que costumam deixá-la mais curta',
          'Alterações da coagulação ou remédios anticoagulantes',
        ],
      },
      {
        titulo: 'Quando conversar com seu médico',
        itens: [
          'Menstruação que dura mais de 8 dias',
          'Sangramento que encharca o absorvente a cada 1 ou 2 horas',
          'Sangramento entre as menstruações ou depois da relação',
          'Cansaço, tontura ou falta de ar durante a menstruação',
        ],
      },
    ],
    referencias: [REFERENCIAS.figo, REFERENCIAS.mayo, REFERENCIAS.owh],
  },
};
