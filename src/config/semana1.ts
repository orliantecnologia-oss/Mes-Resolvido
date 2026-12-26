/**
 * ============================================================================
 *  PRÉVIA DA SEMANA 1 — conteúdo da seção "Semana 1 aberta"
 * ============================================================================
 *
 *  ATENÇÃO: o conteúdo abaixo é um EXEMPLO de estrutura. Ele mostra o formato
 *  (cardápio, lista, roteiro e etiquetas), mas os pratos, as bases e as
 *  quantidades NÃO são os do material real.
 *
 *  TODO(Rodrigo) — antes de publicar:
 *  1. Troque pratos, bases, itens e quantidades pelos da Semana 1 real.
 *  2. Mude `isExample` para false. Enquanto for true, a página mostra um
 *     selo "conteúdo de exemplo" em cima da prévia.
 *
 *  Não coloque tempo de preparo nem custo aqui: esses números ficam em
 *  src/config/offer.ts → kitchenTest, e só entram depois do teste na cozinha.
 * ============================================================================
 */

export type MealKind = 'base' | 'rapido' | 'livre';

export interface Meal {
  /** Nome curto do prato (cabe numa célula no celular). */
  name: string;
  /** Complemento opcional, em letra menor. Ex.: "com arroz e feijão". */
  side?: string;
  /** base = feito com as bases do preparo; rapido = prato rápido; livre = refeição livre. */
  kind: MealKind;
}

export interface ShoppingItem {
  name: string;
  /** Quantidade para a casa de 2. */
  q2: string;
  /** Quantidade para a casa de 4. */
  q4: string;
}

export const semana1 = {
  /** Mude para false quando o conteúdo abaixo for o da Semana 1 real. */
  isExample: true,

  /** As 7 bases feitas no dia do preparo principal. */
  bases: [
    'Arroz branco',
    'Feijão temperado',
    'Frango desfiado',
    'Carne moída refogada',
    'Molho de tomate',
    'Purê de mandioca',
    'Legumes salteados',
  ],

  /**
   * Segunda a domingo. 10 refeições com as bases, 2 pratos rápidos e 2 livres.
   * Os pratos seguem o cardápio da Semana 1 mostrado na arte 05 do pacote de imagens.
   */
  menu: [
    {
      day: 'Seg',
      dayFull: 'Segunda',
      lunch: { name: 'Frango desfiado', side: 'com arroz, feijão e legumes', kind: 'base' },
      dinner: { name: 'Canja', side: 'com frango, arroz e legumes', kind: 'base' },
    },
    {
      day: 'Ter',
      dayFull: 'Terça',
      lunch: { name: 'Carne moída', side: 'com arroz e feijão', kind: 'base' },
      dinner: { name: 'Macarrão à bolonhesa', kind: 'base' },
    },
    {
      day: 'Qua',
      dayFull: 'Quarta',
      lunch: { name: 'Frango e farofa', side: 'com arroz e feijão', kind: 'base' },
      dinner: { name: 'Escondidinho de carne', kind: 'base' },
    },
    {
      day: 'Qui',
      dayFull: 'Quinta',
      lunch: { name: 'Bases do freezer', side: 'arroz, feijão e proteína congelados', kind: 'base' },
      dinner: { name: 'Sopa de feijão', side: 'com legumes', kind: 'base' },
    },
    {
      day: 'Sex',
      dayFull: 'Sexta',
      lunch: { name: 'Carne moída e vinagrete', side: 'com arroz e feijão', kind: 'base' },
      dinner: { name: 'Escondidinho de frango', kind: 'base' },
    },
    {
      day: 'Sáb',
      dayFull: 'Sábado',
      lunch: { name: 'Macarrão com atum e brócolis', side: 'prato rápido', kind: 'rapido' },
      dinner: { name: 'Livre', side: 'pizza, visita, o que der vontade', kind: 'livre' },
    },
    {
      day: 'Dom',
      dayFull: 'Domingo',
      lunch: { name: 'Cuscuz com ovos e queijo', side: 'prato rápido', kind: 'rapido' },
      dinner: { name: 'Livre', side: 'sobras, lanche, o que der vontade', kind: 'livre' },
    },
  ] satisfies { day: string; dayFull: string; lunch: Meal; dinner: Meal }[],

  /** Lista de compras por setor do mercado (quantidades de EXEMPLO). */
  shopping: [
    {
      sector: 'Hortifrúti',
      items: [
        { name: 'Cebola', q2: '4 un.', q4: '7 un.' },
        { name: 'Alho', q2: '1 cabeça', q4: '2 cabeças' },
        { name: 'Tomate', q2: '6 un.', q4: '10 un.' },
        { name: 'Pimentão', q2: '1 un.', q4: '2 un.' },
        { name: 'Cenoura', q2: '3 un.', q4: '5 un.' },
        { name: 'Abobrinha', q2: '2 un.', q4: '3 un.' },
        { name: 'Mandioca', q2: '1 kg', q4: '2 kg' },
        { name: 'Limão', q2: '2 un.', q4: '3 un.' },
        { name: 'Cheiro-verde', q2: '1 maço', q4: '2 maços' },
      ],
    },
    {
      sector: 'Açougue e proteínas',
      items: [
        { name: 'Peito de frango', q2: '1 kg', q4: '2 kg' },
        { name: 'Carne moída', q2: '800 g', q4: '1,6 kg' },
      ],
    },
    {
      sector: 'Congelados',
      items: [{ name: 'Brócolis congelado', q2: '300 g', q4: '600 g' }],
    },
    {
      sector: 'Mercearia',
      items: [
        { name: 'Arroz', q2: '1 kg', q4: '2 kg' },
        { name: 'Feijão carioca', q2: '500 g', q4: '1 kg' },
        { name: 'Macarrão espaguete', q2: '250 g', q4: '500 g' },
        { name: 'Macarrão penne', q2: '250 g', q4: '500 g' },
        { name: 'Atum em lata', q2: '1 lata', q4: '2 latas' },
        { name: 'Farinha de mandioca', q2: '250 g', q4: '500 g' },
        { name: 'Flocão de milho', q2: '250 g', q4: '500 g' },
        { name: 'Polpa de tomate', q2: '1 caixa', q4: '2 caixas' },
      ],
    },
    {
      sector: 'Laticínios e ovos',
      items: [
        { name: 'Ovos', q2: '6 un.', q4: '12 un.' },
        { name: 'Queijo muçarela', q2: '200 g', q4: '400 g' },
        { name: 'Leite', q2: '500 ml', q4: '1 L' },
        { name: 'Manteiga', q2: '100 g', q4: '200 g' },
      ],
    },
  ] satisfies { sector: string; items: ShoppingItem[] }[],

  /** O que normalmente já tem em casa (fica fora da lista principal). */
  pantry: 'sal, óleo ou azeite, pimenta-do-reino, louro e colorau',

  /** Roteiro do preparo principal, na ordem. Sem tempos: o tempo real entra em offer.kitchenTest. */
  prepSteps: [
    { station: 'Bancada', text: 'Separe potes e etiquetas. Descasque a mandioca e corte cebola, alho, cenoura e abobrinha.' },
    { station: 'Fogão', text: 'Coloque o feijão na pressão e o frango para cozinhar.' },
    { station: 'Fogão', text: 'Cozinhe a mandioca para o purê. Enquanto isso, faça o arroz.' },
    { station: 'Fogão', text: 'Refogue a carne moída e prepare o molho de tomate.' },
    { station: 'Fogão', text: 'Salteie cenoura e abobrinha para os legumes da semana.' },
    { station: 'Bancada', text: 'Desfie o frango e amasse a mandioca com leite e manteiga.' },
    { station: 'Geladeira', text: 'Deixe amornar, porcione nos potes e etiquete. Geladeira para o começo da semana, freezer para o fim.' },
  ],

  /** Etiquetas de exemplo (as reais vêm em formato para imprimir). */
  labels: ['Frango desfiado', 'Carne moída refogada', 'Feijão temperado', 'Molho de tomate', 'Purê de mandioca', 'Legumes salteados'],
};

export type Semana1 = typeof semana1;
