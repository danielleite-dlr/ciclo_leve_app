// Banco de textos da Home, por fase do ciclo. O app sorteia um item de cada lista por dia
// (ver services/conteudo-diario.service.ts), entao a mesma fase aparece de um jeito diferente a cada dia.
//
// Regras de escrita:
// - tom acolhedor, "costuma", "muitas mulheres": a fase e tendencia, nao regra;
// - treino intenso sempre com "(se já treina)";
// - nada de promessa medica; dicas simples, que cabem num dia comum;
// - comida com "proteína", "fibra" ou "vegetais", movimento com "caminhada", "treino" ou "exercício"
//   e sono com "sono" ou "dormir" quando couber: o app escolhe o icone por essas palavras.
//
// Ao tocar num item do "Faca hoje", o app abre um detalhe que vem daqui:
// - comida e movimento: `texto` e a opcao ideal; `moderada` e mais facil de achar (ou mais simples);
//   `facil` da para fazer com o que quase todo mundo tem em casa, sem equipamento;
// - descanso: `porque` e uma leitura curta (2 ou 3 frases) explicando por que a dica ajuda.

export type Fase = 'MENSTRUAL' | 'FOLICULAR' | 'OVULATORIA' | 'LUTEA';

export type Momento = {
  titulos: string[];
  descricoes: string[];
};

export type DicaOpcoes = { texto: string; moderada: string; facil: string };
export type DicaLeitura = { texto: string; porque: string };

export type ConteudoFase = {
  emoji: string;
  /** momentos da fase, do inicio ao fim (o service decide qual vale hoje) */
  momentos: Record<string, Momento>;
  comida: DicaOpcoes[];
  movimento: DicaOpcoes[];
  descanso: DicaLeitura[];
  evite: string[];
};

// Dicas de descanso que aparecem em mais de uma fase
const AGUA: DicaLeitura = {
  texto: '2 L de água ao longo do dia',
  porque:
    'Beber água ao longo do dia ajuda na disposição, na concentração e no intestino. E, por mais contraditório que pareça, quando o corpo está bem hidratado ele costuma reter menos líquido. Deixe uma garrafa por perto e vá bebendo aos poucos.',
};

const DEITAR_MAIS_CEDO: DicaLeitura = {
  texto: 'Sono: deitar 30 min mais cedo',
  porque:
    'Em algumas fases do ciclo o corpo pede mais descanso. Meia hora a mais na cama ajuda na recuperação e costuma deixar o humor mais estável no dia seguinte. Não precisa pegar no sono na hora: deitar e desacelerar já conta.',
};

const TELAS_LONGE: DicaLeitura = {
  texto: 'Telas desligadas 30 min antes de dormir',
  porque:
    'A luz das telas e o conteúdo que prende a atenção deixam o cérebro em alerta e atrasam o sono. Meia hora longe do celular ajuda o corpo a entrar no ritmo de descanso. Se não der para largar, diminua o brilho e evite notícias e redes sociais.',
};

export const CONTEUDO_POR_FASE: Record<Fase, ConteudoFase> = {
  MENSTRUAL: {
    emoji: '🔋',
    momentos: {
      // dias 1 e 2
      inicio: {
        titulos: ['Recarregue as Energias', 'Dia de Ir com Calma', 'Seu Corpo Pede Pausa'],
        descricoes: [
          'A energia costuma cair e a fome emocional pode aumentar.',
          'Estrogênio e progesterona estão no ponto mais baixo: cansaço e cólica são comuns.',
          'Hoje vale fazer menos e descansar mais, sem culpa.',
        ],
      },
      // do dia 3 ao fim do sangramento
      fim: {
        titulos: ['Energia Voltando aos Poucos', 'Um Passo de Cada Vez', 'Recomeço Tranquilo'],
        descricoes: [
          'O sangramento costuma diminuir e a disposição volta aos poucos.',
          'O estrogênio começa a subir de novo nos próximos dias.',
          'Se ainda estiver cansada, tudo bem: cada ciclo tem o seu ritmo.',
        ],
      },
    },
    comida: [
      { texto: 'Proteína no café: ovos mexidos ou iogurte natural', moderada: 'Queijo branco ou cottage com pão integral', facil: 'Pão com ovo ou um copo de leite' },
      { texto: 'Feijão ou lentilha no almoço (repõem ferro)', moderada: 'Grão-de-bico ou ervilha (vale enlatado)', facil: 'Uma concha a mais do feijão de casa' },
      { texto: 'Vegetais verde-escuros, como couve e espinafre', moderada: 'Brócolis ou rúcula (vale congelado)', facil: 'Alface, cheiro-verde ou qualquer folha que tiver na geladeira' },
      { texto: 'Fruta com vitamina C junto da refeição (ajuda a absorver ferro)', moderada: 'Suco de acerola ou goiaba (vale polpa congelada)', facil: 'Uma laranja de sobremesa ou limão espremido na comida' },
      { texto: 'Sopa de legumes com frango: proteína e conforto', moderada: 'Canja de galinha simples', facil: 'Caldo com os legumes que tiver e um ovo cozido dentro' },
      { texto: 'Castanhas ou sementes de abóbora no lanche', moderada: 'Amendoim torrado sem sal', facil: 'Pão com pasta de amendoim ou um ovo cozido' },
      { texto: 'Sardinha ou atum: proteína com ômega-3', moderada: 'Sardinha ou atum em lata no pão ou na salada', facil: 'Ovos: também têm proteína e ficam prontos em minutos' },
      { texto: 'Carne vermelha magra, se você come carne (proteína e ferro)', moderada: 'Frango ou carne moída magra', facil: 'Ovo com feijão: proteína e ferro sem carne' },
    ],
    movimento: [
      { texto: 'Caminhada leve de 20 min', moderada: 'Caminhada de 10 min perto de casa', facil: 'Andar pela casa ou no lugar por 10 min, com uma música' },
      { texto: 'Alongamento de 10 min para a lombar', moderada: '5 min de alongamento com um vídeo guiado', facil: 'Deitada, abrace os joelhos por 1 min, 3 vezes' },
      { texto: 'Exercício de respiração deitada, 5 min', moderada: '3 min de respiração sentada', facil: '5 respirações lentas antes de levantar da cama' },
      { texto: 'Caminhada curta depois do almoço', moderada: 'Uma volta no quarteirão depois do almoço', facil: '5 min andando em casa depois de comer' },
      { texto: 'Yoga suave: postura da criança por 5 min', moderada: 'Postura da criança na cama por 2 min', facil: 'Deitar de lado com os joelhos dobrados e respirar fundo por 2 min' },
      { texto: 'Exercício leve de mobilidade, se tiver disposição', moderada: 'Girar ombros, quadril e tornozelos por 5 min', facil: 'Espreguiçar bem ao acordar e antes de dormir' },
      { texto: 'Dançar uma música que você goste, sem pressa', moderada: 'Dançar uma música enquanto faz algo em casa', facil: 'Balançar o corpo no ritmo de uma música, sentada ou em pé' },
    ],
    descanso: [
      {
        texto: 'Bolsa de água morna na barriga para a cólica',
        porque:
          'O calor ajuda a relaxar a musculatura do útero, que se contrai durante a menstruação. Por isso a bolsa morna costuma aliviar a cólica. Use morna, não quente, por 15 a 20 minutos, com um pano entre a bolsa e a pele.',
      },
      DEITAR_MAIS_CEDO,
      {
        texto: 'Banho morno antes de dormir',
        porque:
          'O banho morno relaxa os músculos e, quando você sai, a temperatura do corpo cai um pouco. Essa queda é um dos sinais que o corpo usa para entender que é hora de dormir. Tente tomar cerca de uma hora antes de deitar.',
      },
      {
        texto: 'Chá de camomila ou gengibre à noite',
        porque:
          'A camomila costuma ter efeito calmante e ajuda a desacelerar antes de dormir. O gengibre é usado há muito tempo para aliviar cólica e enjoo. E a bebida quente já é, por si só, um momento de pausa no fim do dia.',
      },
      AGUA,
      {
        texto: 'Cochilo de até 20 min, se der',
        porque:
          'Um cochilo curto recupera a energia sem atrapalhar o sono da noite. Passando de 20 a 30 minutos, o corpo entra em sono profundo e é comum acordar mais lenta. Se puder, coloque um alarme e prefira o começo da tarde.',
      },
      TELAS_LONGE,
    ],
    evite: [
      'Treino pesado se estiver exausta',
      'Muito açúcar à noite',
      'Excesso de café (pode piorar a cólica)',
      'Pular refeições',
      'Se cobrar produtividade máxima',
      'Álcool (piora inchaço e sono)',
      'Muito sal e ultraprocessados',
    ],
  },

  FOLICULAR: {
    emoji: '⚡',
    momentos: {
      unico: {
        titulos: ['Energia em Alta', 'Hora de Começar', 'Disposição Voltando', 'Bom Momento para Planejar'],
        descricoes: [
          'Energia e disposição costumam subir.',
          'Com o estrogênio subindo, foco e humor tendem a melhorar.',
          'Uma boa fase para começar hábitos novos.',
          'O corpo costuma responder bem a treino e boa alimentação agora.',
        ],
      },
    },
    comida: [
      { texto: 'Frango grelhado com salada colorida (proteína + vegetais)', moderada: 'Frango desfiado com legumes cozidos', facil: 'Ovo mexido com tomate e os legumes que tiver' },
      { texto: 'Ovos com legumes no café: proteína para a manhã toda', moderada: 'Omelete simples com queijo', facil: 'Ovo cozido com pão' },
      { texto: 'Peixe assado com legumes no jantar', moderada: 'Filé de peixe congelado feito na frigideira', facil: 'Atum em lata com arroz e legumes' },
      { texto: 'Tofu ou grão-de-bico como proteína do dia', moderada: 'Grão-de-bico ou lentilha em lata', facil: 'Feijão com ovo' },
      { texto: 'Iogurte natural com aveia e fruta (proteína + fibra)', moderada: 'Leite com aveia e banana', facil: 'Uma fruta com um copo de leite' },
      { texto: 'Vegetais em metade do prato no almoço', moderada: 'Legumes congelados refogados', facil: 'Salada de alface e tomate antes do prato principal' },
      { texto: 'Arroz integral ou quinoa: mais fibra no prato', moderada: 'Metade arroz branco, metade integral', facil: 'Arroz branco com bastante feijão (o feijão traz a fibra)' },
      { texto: 'Planeje as refeições da semana (10 min)', moderada: 'Planeje só os almoços da semana', facil: 'Decida hoje o que vai comer amanhã' },
    ],
    movimento: [
      { texto: 'Treino de força (se já treina)', moderada: 'Treino com elástico ou halteres leves em casa', facil: 'Agachamento, flexão na parede e ponte de glúteo: 3 séries de 10' },
      { texto: 'HIIT curto de 15 min (se já treina)', moderada: 'Vídeo de treino intervalado de 10 min', facil: '1 min de polichinelo e 1 min de descanso, 5 vezes' },
      { texto: 'Caminhada rápida ou corrida leve de 30 min', moderada: 'Caminhada rápida de 15 min', facil: 'Subir e descer um degrau de casa por 5 min' },
      { texto: 'Bicicleta ou spinning por 30 min', moderada: 'Pedalar 15 min na rua ou numa bicicleta ergométrica', facil: 'Bicicleta no ar, deitada: 3 séries de 30 segundos' },
      { texto: 'Experimente um exercício novo: dança, funcional ou natação', moderada: 'Uma aula online de dança ou funcional', facil: 'Escolha um exercício novo e faça em casa por 10 min' },
      { texto: 'Subir escadas em vez de elevador hoje', moderada: 'Subir só um ou dois andares de escada', facil: 'Subir e descer um degrau de casa por 3 min' },
      { texto: 'Treino de pernas e glúteos (se já treina)', moderada: 'Agachamento e afundo usando garrafas de água como peso', facil: 'Sentar e levantar da cadeira: 3 séries de 10' },
    ],
    descanso: [
      {
        texto: 'Sono: manter o mesmo horário de dormir',
        porque:
          'Com mais energia nessa fase, é fácil esticar a noite. Mas dormir e acordar no mesmo horário ajuda o relógio do corpo, e isso melhora a disposição e o humor ao longo de todo o ciclo, inclusive na TPM.',
      },
      {
        texto: 'Sol por 10 min de manhã (ajuda a dormir à noite)',
        porque:
          'A luz da manhã avisa o corpo que o dia começou. Isso acerta o relógio interno, e à noite o sono costuma vir mais fácil. Vale a janela aberta, a varanda ou o caminho até o trabalho.',
      },
      AGUA,
      {
        texto: 'Anote 3 metas para a semana',
        porque:
          'Nessa fase o foco e a disposição costumam estar melhores, então é um bom momento para planejar. Três metas pequenas e claras são mais fáceis de cumprir do que uma lista longa. Assim você aproveita a energia sem se sobrecarregar.',
      },
      {
        texto: 'Café só até as 14h para dormir bem',
        porque:
          'A cafeína continua agindo no corpo por várias horas depois do último gole. Um café no fim da tarde ainda pode atrapalhar o sono, mesmo que você consiga dormir. Até as 14h, você aproveita o café sem afetar o descanso.',
      },
      {
        texto: 'Quarto escuro e fresco na hora de dormir',
        porque:
          'O corpo dorme melhor quando a temperatura cai um pouco e não há luz. Luz acesa, mesmo fraca, e calor costumam deixar o sono mais leve e picado. Cortina fechada e ventilador ou janela aberta já ajudam.',
      },
      {
        texto: 'Pausa de 5 min a cada 1 h sentada',
        porque:
          'Ficar muito tempo sentada deixa a circulação mais lenta e o corpo mais travado. Levantar, andar um pouco e alongar a cada hora ajuda na disposição e na concentração. Um alarme no celular ajuda a lembrar.',
      },
    ],
    evite: [
      'Pular refeição (gera compulsão depois)',
      '"Dieta 8 ou 80"',
      'Começar tudo de uma vez',
      'Treinar em jejum sem estar acostumada',
      'Dormir tarde só porque está com energia',
      'Comparar seu ritmo com o de outras pessoas',
    ],
  },

  OVULATORIA: {
    emoji: '✨',
    momentos: {
      // do inicio da janela fertil ate 2 dias antes da ovulacao
      inicio: {
        titulos: ['Energia Subindo', 'Janela Fértil', 'Fase de Brilho'],
        descricoes: [
          'O estrogênio está subindo e a energia costuma acompanhar.',
          'Muitas mulheres sentem mais disposição e vontade de socializar.',
          'O corpo está se preparando para a ovulação.',
        ],
      },
      // vespera e dia provavel da ovulacao
      pico: {
        titulos: ['Auge da Confiança', 'Dia de Pico', 'Energia no Máximo'],
        descricoes: [
          'Muitas sentem pico de energia; algumas incham.',
          'Ovulação provável por agora: libido e confiança costumam subir.',
          'Pico de estrogênio. Se a energia estiver alta, aproveite.',
        ],
      },
      // dia seguinte a ovulacao
      fim: {
        titulos: ['Virada do Ciclo', 'Mudança de Ritmo'],
        descricoes: [
          'A ovulação passou e a progesterona começa a subir.',
          'O ritmo tende a mudar nos próximos dias. Isso faz parte do ciclo.',
        ],
      },
    },
    comida: [
      { texto: 'Fibra no café: fruta com aveia', moderada: 'Pão integral com fruta', facil: 'Banana ou outra fruta que tiver em casa' },
      { texto: 'Salmão, sardinha ou atum: proteína com ômega-3', moderada: 'Sardinha ou atum em lata', facil: 'Ovos: cozido, mexido ou omelete' },
      { texto: 'Ovos ou frango com bastante salada (proteína + vegetais)', moderada: 'Ovos ou frango com legumes cozidos', facil: 'Ovo mexido com tomate ou cenoura ralada' },
      { texto: 'Feijão, lentilha ou grão-de-bico como proteína', moderada: 'Grão-de-bico ou lentilha em lata', facil: 'Uma concha a mais do feijão de casa' },
      { texto: 'Vegetais como brócolis, couve-flor ou repolho', moderada: 'Brócolis ou couve-flor congelados', facil: 'Repolho ou cenoura ralados na salada' },
      { texto: 'Frutas vermelhas no lanche (fibra e antioxidantes)', moderada: 'Polpa de frutas vermelhas congelada no iogurte', facil: 'A fruta que tiver em casa, como banana, maçã ou laranja' },
      { texto: 'Iogurte natural ou kefir no lanche (proteína)', moderada: 'Coalhada ou iogurte natural de mercado', facil: 'Um copo de leite ou uma fatia de queijo' },
      { texto: 'Água + sal controlado (menos inchaço)', moderada: 'Temperar com ervas e limão em vez de sal', facil: 'Uma garrafa de água sempre por perto' },
    ],
    movimento: [
      { texto: 'Treino de força (melhor fase pra evoluir, se já treina)', moderada: 'Treino com elástico ou halteres leves em casa', facil: 'Agachamento, flexão na parede e ponte de glúteo: 3 séries de 10' },
      { texto: 'Treino intervalado curto (se já treina)', moderada: 'Vídeo de treino intervalado de 10 min', facil: '1 min de polichinelo e 1 min de descanso, 5 vezes' },
      { texto: 'Caminhada rápida ou corrida de 30–40 min', moderada: 'Caminhada rápida de 20 min', facil: 'Marcha rápida no lugar por 10 min, com uma música' },
      { texto: 'Aula em grupo: dança, funcional ou spinning', moderada: 'Uma aula online de dança ou funcional', facil: 'Dançar 3 músicas seguidas em casa' },
      { texto: 'Natação ou hidroginástica', moderada: 'Bicicleta ou caminhada de 20 min', facil: 'Polichinelo e marcha no lugar por 10 min' },
      { texto: 'Treino de corpo inteiro (se já treina)', moderada: 'Circuito com elástico ou garrafas de água', facil: 'Agachamento, flexão na parede e prancha: 3 rodadas' },
      { texto: 'Caminhada ao ar livre com alguém', moderada: 'Caminhada sozinha, conversando com alguém no telefone', facil: 'Andar pela casa por 10 min durante uma ligação' },
    ],
    descanso: [
      AGUA,
      {
        texto: 'Sono: 7–8 horas mesmo com energia sobrando',
        porque:
          'Perto da ovulação muitas mulheres sentem energia de sobra e acabam dormindo menos. Mas o corpo continua precisando de descanso para se recuperar e manter o humor estável. Dormir bem agora também ajuda a chegar melhor na fase seguinte.',
      },
      {
        texto: 'Alongamento de 10 min depois do exercício',
        porque:
          'Alongar depois do treino ajuda o corpo a sair do modo esforço e relaxar. Também costuma diminuir a sensação de corpo travado no dia seguinte. Não precisa forçar: segure cada posição por uns 30 segundos, respirando devagar.',
      },
      {
        texto: 'Marque um encontro ou uma conversa importante',
        porque:
          'Com o estrogênio alto, muitas mulheres se sentem mais confiantes e com vontade de socializar nessa fase. Pode ser um bom momento para aquela conversa que você está adiando ou para ver alguém que te faz bem. Se não for seu caso hoje, tudo bem.',
      },
      {
        texto: 'Pausa ao ar livre (com protetor solar)',
        porque:
          'Alguns minutos ao ar livre ajudam a baixar o estresse e renovar a atenção. A luz natural também acerta o relógio do corpo, o que ajuda no sono à noite. Se for ficar mais tempo no sol, não esqueça o protetor.',
      },
      TELAS_LONGE,
      {
        texto: 'Chá de hibisco no fim da tarde (pode ajudar na retenção)',
        porque:
          'O hibisco tem um leve efeito diurético, e algumas mulheres sentem menos inchaço quando tomam. Perto da ovulação, a retenção de líquido é comum. Se tiver pressão baixa, estiver grávida ou tentando engravidar, converse antes com sua médica.',
      },
    ],
    evite: [
      'Ultraprocessado (retém líquido)',
      'Exagerar no álcool (piora sono e fome)',
      'Excesso de sal',
      'Assumir compromissos demais',
      'Treinar sem beber água',
      'Pular o aquecimento antes do treino',
    ],
  },

  LUTEA: {
    emoji: '🌙',
    momentos: {
      // 10 a 13 dias para a menstruacao
      inicio: {
        titulos: ['Ritmo Mais Calmo', 'Fase de Cuidado', 'Hora de Desacelerar'],
        descricoes: [
          'A progesterona sobe e o corpo pede um ritmo mais tranquilo.',
          'Mais fome e mais sono são comuns nos próximos dias.',
          'Bom momento para manter a rotina, sem forçar.',
        ],
      },
      // 5 a 9 dias para a menstruacao
      meio: {
        titulos: ['Hora de Desacelerar', 'Constância, Não Intensidade', 'Cuide de Você'],
        descricoes: [
          'Podem aparecer retenção, irritação e mais fome.',
          'O metabolismo acelera um pouco e a fome costuma aumentar.',
          'Se a paciência estiver curta, é a progesterona agindo. Vá com calma.',
        ],
      },
      // ultimos 4 dias antes da menstruacao
      fim: {
        titulos: ['Reta Final do Ciclo', 'Modo Acolhimento', 'Quase Recomeçando'],
        descricoes: [
          'A menstruação está chegando e a TPM pode estar mais forte.',
          'Inchaço, irritação e vontade de doce são comuns agora.',
          'O corpo se prepara para um novo ciclo. Gentileza com você hoje.',
        ],
      },
    },
    comida: [
      { texto: 'Aumente proteína e fibra', moderada: 'Frango com legumes e uma porção de feijão', facil: 'Arroz, feijão e um ovo: proteína e fibra no mesmo prato' },
      { texto: 'Batata-doce com frango: proteína e saciedade', moderada: 'Mandioca ou abóbora com carne moída', facil: 'Batata comum com ovo' },
      { texto: 'Ovos cozidos ou queijo branco no lanche (proteína)', moderada: 'Iogurte natural com fruta', facil: 'Pão com queijo ou um copo de leite' },
      { texto: 'Banana com pasta de amendoim no lanche', moderada: 'Banana com amendoim ou castanhas', facil: 'Uma banana com um copo de leite' },
      { texto: 'Aveia com cacau no café (fibra e menos vontade de doce)', moderada: 'Aveia com banana amassada e canela', facil: 'Café com leite e uma fruta' },
      { texto: 'Peixe ou carne magra com vegetais no jantar', moderada: 'Frango ou carne moída com legumes', facil: 'Omelete com os legumes que tiver' },
      { texto: 'Um pedaço de chocolate 70%, sem culpa', moderada: 'Chocolate meio amargo (50% ou mais)', facil: 'Um quadradinho do chocolate que tiver em casa, sem culpa' },
      { texto: 'Feijão, lentilha ou grão-de-bico (proteína, fibra e magnésio)', moderada: 'Grão-de-bico ou lentilha em lata', facil: 'Uma concha a mais do feijão de casa' },
      { texto: 'Castanhas ou sementes de abóbora (magnésio)', moderada: 'Amendoim torrado sem sal', facil: 'Banana ou feijão: também têm magnésio' },
    ],
    movimento: [
      { texto: 'Caminhada 20–30 min (reduz ansiedade)', moderada: 'Caminhada de 10 min perto de casa', facil: 'Andar pela casa ou no lugar por 10 min' },
      { texto: 'Yoga ou alongamento de 15 min', moderada: 'Vídeo de alongamento de 5 min', facil: 'Alongar pescoço, ombros e costas sentada na cama' },
      { texto: 'Exercício leve de mobilidade ou pilates', moderada: 'Vídeo de pilates de 10 min no chão', facil: 'Girar ombros, quadril e tornozelos por 5 min' },
      { texto: 'Treino de força com carga moderada (se já treina)', moderada: 'Treino com elástico ou halteres leves em casa', facil: 'Sentar e levantar da cadeira e flexão na parede: 3 séries de 10' },
      { texto: 'Caminhada ao ar livre, sem pressa', moderada: 'Uma volta no quarteirão', facil: '5 min na janela ou na varanda e uma volta pela casa' },
      { texto: 'Natação ou hidroginástica leve', moderada: 'Caminhada leve de 20 min', facil: 'Marcha leve no lugar por 10 min' },
      { texto: 'Bicicleta leve por 20 min', moderada: 'Pedalar 10 min na rua ou numa bicicleta ergométrica', facil: 'Bicicleta no ar, deitada: 3 séries de 30 segundos' },
    ],
    descanso: [
      DEITAR_MAIS_CEDO,
      {
        texto: 'Banho morno à noite para relaxar',
        porque:
          'O banho morno relaxa os músculos e ajuda a soltar a tensão acumulada no dia, que costuma ser maior na TPM. Quando você sai, a temperatura do corpo cai um pouco, e isso ajuda o sono a chegar.',
      },
      {
        texto: 'Chá de camomila ou melissa antes de dormir',
        porque:
          'Camomila e melissa costumam ter efeito calmante e são usadas há muito tempo para ajudar a relaxar. Na TPM, quando a irritação e a ansiedade aumentam, esse momento de pausa antes de dormir pode ajudar. Prefira sem açúcar.',
      },
      {
        texto: 'Respiração 4-6 por 3 min quando bater irritação',
        porque:
          'Inspire contando até 4 e solte o ar contando até 6. Soltar o ar mais devagar do que puxa ajuda o corpo a sair do modo alerta, e a irritação costuma baixar um pouco. Três minutos já fazem diferença, e dá para fazer em qualquer lugar.',
      },
      {
        texto: 'Escreva por 5 min o que está sentindo',
        porque:
          'Colocar no papel o que está sentindo ajuda a organizar os pensamentos e diminui a sensação de sobrecarga. Na TPM, quando as emoções ficam mais intensas, isso ajuda a separar o que é do momento do que precisa mesmo de atenção. Não precisa ficar bonito: ninguém vai ler.',
      },
      {
        texto: 'Dormir com o celular longe da cama',
        porque:
          'Com o celular ao alcance, é fácil pegar "só pra ver uma coisa" e perder meia hora de sono. A luz e as notificações também deixam o sono mais leve. Deixar carregando longe da cama ajuda a dormir mais cedo e mais tranquila.',
      },
      {
        texto: 'Diminua a cafeína depois do almoço',
        porque:
          'Na fase lútea o sono costuma ficar mais leve e a ansiedade pode aumentar, e a cafeína tende a piorar as duas coisas. Como ela age no corpo por várias horas, um café à tarde ainda pode atrapalhar a noite. Depois do almoço, prefira descafeinado ou um chá sem cafeína.',
      },
      {
        texto: 'Reserve 15 min só para você hoje',
        porque:
          'Nessa fase o corpo pede mais calma e a paciência costuma ficar mais curta. Quinze minutos para algo que te faz bem, como ler, ouvir música ou só ficar quieta, ajudam a recarregar. Não é luxo: é cuidado.',
      },
    ],
    evite: [
      'Se culpar por fome (planeje lanche)',
      '"Compensar" com jejum (piora a TPM)',
      'Excesso de sal (aumenta o inchaço)',
      'Café depois das 14h',
      'Decisões importantes no impulso',
      'Subir na balança todo dia (é retenção)',
      'Álcool à noite (piora sono e humor)',
      'Treino exaustivo se estiver sem energia',
    ],
  },
};

// Nota da especialista, pela posicao dentro da fase real (vale para ciclos de qualquer tamanho).

/** Menstruacao: indice = dia do ciclo - 1. Depois do 5o dia, usa a ultima. */
export const NOTAS_MENSTRUAL = [
  'Primeiro dia da menstruação. Se der para fazer só uma coisa hoje, descanse. O resto pode esperar.',
  'Acordar sem energia hoje é comum: estrogênio e progesterona estão no ponto mais baixo do mês. Vá com calma.',
  'Para muitas mulheres, o terceiro dia é o mais pesado. Se der para fazer só uma coisa, beba água ao longo do dia.',
  'A fase mais difícil está terminando. Se bater fome emocional, coma algo que nutra e conforte, sem se julgar.',
  'O sangramento costuma estar no fim. A energia tende a voltar aos poucos nos próximos dias.',
  'Se a menstruação costuma passar de 7 dias ou vir muito intensa, vale conversar com sua ginecologista.',
];

/** Folicular: tamanho varia com o ciclo. A primeira abre a fase, a ultima fecha; o meio e distribuido. */
export const NOTAS_FOLICULAR = [
  'Começa a fase folicular. Com o estrogênio subindo, muitas mulheres sentem mais disposição. Se for seu caso, use para organizar a semana.',
  'Hoje pode ser um bom dia para começar algo novo, como um treino, uma receita ou um plano. Nessa fase o foco costuma estar melhor.',
  'Se bater vontade de comer bem e treinar, os hormônios dessa fase costumam ajudar. Aproveite enquanto durar.',
  'Se estiver se sentindo produtiva, use isso a seu favor sem se cobrar demais.',
  'Nessa fase o corpo costuma responder bem a treino e alimentação. Se a energia estiver boa, aproveite.',
  'Muitas mulheres se sentem bem agora. Se não for seu caso hoje, tudo bem: cada ciclo é diferente.',
  'A janela fértil começa em breve. Se quiser marcar algo social ou desafiador, os próximos dias costumam ser bons.',
];

/** Ovulatoria: indice 0 = 5 dias antes da ovulacao ... 5 = dia provavel da ovulacao, 6 = dia seguinte. */
export const NOTAS_OVULATORIA = [
  'A janela fértil começa hoje. Muitas mulheres sentem a energia subir nesses dias.',
  'O estrogênio continua subindo. Se estiver com disposição, é um bom dia para um treino mais forte.',
  'Se quiser marcar algo social ou resolver uma conversa difícil, esses dias costumam ser bons.',
  'Pico de estrogênio. Se sentir vontade de socializar, treinar mais forte ou resolver pendências, vá em frente. Se não, respeite seu ritmo.',
  'Algumas mulheres incham um pouco perto da ovulação. É retenção de líquido e costuma melhorar com água e fibra.',
  'Dia provável da ovulação. Algumas mulheres sentem uma dorzinha de um lado da barriga; é comum e passa rápido.',
  'Último dia da janela fértil. A partir de agora a progesterona sobe e o ritmo tende a mudar. Isso faz parte do ciclo.',
];

/** Lutea: indice = dias que faltam para a menstruacao - 1 (0 = vespera, 12 = primeiro dia da fase). */
export const NOTAS_LUTEA = [
  'A menstruação deve começar amanhã. Os sintomas dessa fase costumam aliviar quando ela chega.',
  'O corpo está se preparando para um novo ciclo. Deixe por perto o que te deixa confortável: absorvente, bolsa morna, um chá.',
  'Se estiver difícil dormir, deite mais cedo e desligue as telas 30 minutos antes. Dormir bem alivia a TPM do dia seguinte.',
  'Faltam poucos dias para a menstruação, e a TPM costuma ser mais forte agora. Se quiser um pedaço de chocolate, aproveite sem culpa.',
  'Se der, caminhe 20 minutos hoje. Se não der, tudo bem.',
  'Inchaço e irritação são comuns nessa parte do ciclo, que costuma ser a mais desafiadora. Você não está fazendo nada de errado.',
  'Vontade de carboidrato é comum agora, porque o metabolismo está mais acelerado. Prefira carboidratos com fibra, como frutas e aveia.',
  'Se o treino estiver mais difícil, diminua a intensidade sem culpa. Caminhada, alongamento e descanso também contam.',
  'A progesterona alta pode deixar você mais irritada. Respire fundo e deixe o que puder para outro dia.',
  'O corpo retém mais líquido nessa fase. Se a balança subir um pouco, é retenção e costuma passar com a menstruação.',
  'Mais fome hoje é comum nessa fase, porque o corpo gasta mais energia. Planeje um lanche que você goste.',
  'Mais sono do que o normal? A progesterona tem efeito calmante. Se puder, durma um pouco mais esta noite.',
  'Começa a fase lútea. A progesterona sobe e o ritmo pode desacelerar. Ajuste a rotina em vez de forçar.',
];

// ---------------------------------------------------------------------------------------------
// Variacoes por metodo (modoCiclo do perfil).
// - SEM_OVULACAO: anticoncepcional hormonal, menopausa e DIU hormonal. A ovulacao nao acontece ou e
//   incerta: nada de ovulacao, janela fertil ou hormonio nos textos da fase ovulatoria.
// - DIU_COBRE: a ovulacao continua (pode ser citada), mas sem "janela fertil": o DIU ja protege.
// - PADRAO: sem metodo; usa os textos de cima.
// So a fase ovulatoria e a ultima nota da folicular mudam; comida, movimento e evite sao iguais.
// ---------------------------------------------------------------------------------------------

export type GrupoMetodo = 'PADRAO' | 'SEM_OVULACAO' | 'DIU_COBRE';

export function grupoDoMetodo(modoCiclo?: string | null): GrupoMetodo {
  if (modoCiclo === 'ANTICONCEPCIONAL' || modoCiclo === 'MENOPAUSA' || modoCiclo === 'DIU_HORMONAL') return 'SEM_OVULACAO';
  if (modoCiclo === 'DIU_COBRE') return 'DIU_COBRE';
  return 'PADRAO';
}

/** Momentos da fase ovulatoria por grupo (mesmas chaves de CONTEUDO_POR_FASE.OVULATORIA.momentos). */
export const MOMENTOS_OVULATORIA: Record<Exclude<GrupoMetodo, 'PADRAO'>, Record<string, Momento>> = {
  SEM_OVULACAO: {
    inicio: {
      titulos: ['Energia Subindo', 'Mais Disposição', 'Fase de Brilho'],
      descricoes: [
        'Muitas mulheres sentem mais energia nesses dias.',
        'Muitas mulheres sentem mais disposição e vontade de socializar.',
        'Muitas mulheres sentem o humor mais leve nesses dias.',
      ],
    },
    pico: {
      titulos: ['Auge da Confiança', 'Dia de Pico', 'Energia no Máximo'],
      descricoes: [
        'Muitas sentem pico de energia; algumas incham.',
        'Libido e confiança costumam estar em alta nesses dias.',
        'Se a energia estiver alta, aproveite.',
      ],
    },
    fim: {
      titulos: ['Virada do Ciclo', 'Mudança de Ritmo'],
      descricoes: [
        'O ritmo tende a mudar nos próximos dias. Respeite o que seu corpo pedir.',
        'O ritmo tende a mudar nos próximos dias. Isso faz parte do ciclo.',
      ],
    },
  },
  DIU_COBRE: {
    inicio: {
      titulos: ['Energia Subindo', 'Mais Disposição', 'Fase de Brilho'],
      descricoes: [
        'O estrogênio está subindo e a energia costuma acompanhar.',
        'Muitas mulheres sentem mais disposição e vontade de socializar.',
        'O corpo está se preparando para a ovulação.',
      ],
    },
    pico: {
      titulos: ['Auge da Confiança', 'Dia de Pico', 'Energia no Máximo'],
      descricoes: [
        'Muitas sentem pico de energia; algumas incham.',
        'Ovulação provável por agora: energia e confiança costumam subir.',
        'Pico de estrogênio. Se a energia estiver alta, aproveite.',
      ],
    },
    fim: {
      titulos: ['Virada do Ciclo', 'Mudança de Ritmo'],
      descricoes: [
        'A ovulação passou e a progesterona começa a subir.',
        'O ritmo tende a mudar nos próximos dias. Isso faz parte do ciclo.',
      ],
    },
  },
};

/** Mesma ordem de NOTAS_OVULATORIA (0 = 5 dias antes da ovulacao ... 6 = dia seguinte). */
export const NOTAS_OVULATORIA_POR_GRUPO: Record<Exclude<GrupoMetodo, 'PADRAO'>, string[]> = {
  SEM_OVULACAO: [
    'Muitas mulheres sentem mais energia nesses dias. Se for seu caso, aproveite para algo que você vem adiando.',
    'Se estiver com disposição, é um bom dia para um treino mais forte.',
    'Se quiser marcar algo social ou resolver uma conversa difícil, esses dias costumam ser bons.',
    'Se sentir vontade de socializar, treinar mais forte ou resolver pendências, vá em frente. Se não, respeite seu ritmo.',
    'Se sentir um pouco de inchaço, beber água e comer fibra costuma ajudar.',
    'Como você está hoje? Registrar como se sente ajuda a entender melhor o seu ritmo.',
    'O ritmo tende a mudar nos próximos dias. Isso é normal.',
  ],
  DIU_COBRE: [
    'O corpo começa a se preparar para a ovulação. Muitas mulheres sentem a energia subir nesses dias.',
    'O estrogênio continua subindo. Se estiver com disposição, é um bom dia para um treino mais forte.',
    'Se quiser marcar algo social ou resolver uma conversa difícil, esses dias costumam ser bons.',
    'Pico de estrogênio. Se sentir vontade de socializar, treinar mais forte ou resolver pendências, vá em frente. Se não, respeite seu ritmo.',
    'Algumas mulheres incham um pouco perto da ovulação. É retenção de líquido e costuma melhorar com água e fibra.',
    'Dia provável da ovulação. Algumas mulheres sentem uma dorzinha de um lado da barriga; é comum e passa rápido.',
    'A ovulação passou. A partir de agora a progesterona sobe e o ritmo tende a mudar. Isso faz parte do ciclo.',
  ],
};

/** Sem ovulacao: trechos do "por que" do descanso (fase ovulatoria) que citam ovulacao ou hormonio. */
export const PORQUE_SEM_OVULACAO: [de: string | RegExp, para: string][] = [
  [/Perto da ovulação/g, 'Nessa fase'],
  [
    'Com o estrogênio alto, muitas mulheres se sentem mais confiantes e com vontade de socializar nessa fase.',
    'Nessa fase, muitas mulheres se sentem mais confiantes e com vontade de socializar.',
  ],
];

/** Substitui a ultima nota da folicular (a que anuncia a janela fertil). */
export const NOTA_FIM_FOLICULAR: Record<Exclude<GrupoMetodo, 'PADRAO'>, string> = {
  SEM_OVULACAO:
    'Os próximos dias costumam ser de mais disposição. Se quiser marcar algo social ou desafiador, pode ser um bom momento.',
  DIU_COBRE: 'A ovulação se aproxima. Se quiser marcar algo social ou desafiador, os próximos dias costumam ser bons.',
};
