/**
 * ============================================================================
 *  CONFIGURAÇÃO CENTRAL DA OFERTA — Mês Resolvido
 * ============================================================================
 *
 *  Tudo o que muda na página sai daqui: preço, checkout, pixel, suporte,
 *  garantia, identidade do vendedor e os números do teste na cozinha.
 *
 *  REGRA DOS CAMPOS PENDENTES
 *  - Texto com "PREENCHER": aparece na página como um selo tracejado
 *    "PREENCHER", de propósito, para ninguém publicar sem ver.
 *  - null: o item some da página (use quando o dado não se aplica).
 *  - Antes de publicar, rode `npm run check:publish`. Ele lista o que falta.
 *
 *  NUNCA invente dado legal, número de alunos, depoimento, avaliação, tempo
 *  medido, custo ou resultado. Se não tem o dado real, deixe "PREENCHER".
 * ============================================================================
 */

export const offer = {
  productName: 'Mês Resolvido',
  subtitle: '48 almoços e jantares com lista e preparo',

  /** Preço numérico (usado no pixel da Meta) e o rótulo exibido na página. Mude os dois juntos. */
  price: 29.9,
  priceLabel: 'R$ 29,90',
  currency: 'BRL',
  /** Como aparece a forma de pagamento. */
  paymentLabel: 'Pix ou cartão à vista',

  /** Adicional oferecido no checkout da Cakto (order bump). */
  bumpName: 'Cafés e Lanches Sem Caos',
  bumpPriceLabel: 'R$ 12,90',
  /** Valor numérico do adicional: a página soma com o preço e mostra o total do pedido com ele (R$ 42,80). */
  bumpPrice: 12.9,

  /** Link do checkout. Os parâmetros da visita (UTMs, fbclid...) são somados automaticamente. */
  checkoutUrl: 'https://pay.cakto.com.br/ccny3fa_1549319',

  supportEmail: 'rodrigotechpro@gmail.com',
  guaranteeDays: 21,
  /** A garantia conta da data da compra. Confira se a Cakto está com o mesmo prazo (produto e adicional). */
  guaranteeStartsFrom: 'a partir da data da compra',
  metaPixelId: '1175075588266403',
  /** content_ids e content_name enviados no ViewContent e no CliqueCheckout. */
  pixelContentId: 'mes-resolvido-v2',
  pixelContentName: 'Mes Resolvido',

  /**
   * Taxa de serviço que a Cakto soma no checkout (informada na auditoria do checkout de 26/12/2026:
   * R$ 29,90 + R$ 0,99 = R$ 30,89). Se a Cakto mudar a taxa, mude aqui. null tira o aviso.
   */
  checkoutFee: 0.99 as number | null,

  // --- Identidade do vendedor (rodapé e páginas legais) -----------------------
  // Dados informados por Rodrigo em 26/12/2026. Se algum voltar a ser 'PREENCHER', o build trava.
  sellerLegalName: 'Rodrigo Gomes de Oliveira',
  /** Tipo do documento exibido antes do número: 'CPF' ou 'CNPJ'. */
  sellerDocumentLabel: 'CPF' as 'CPF' | 'CNPJ',
  sellerDocument: '129.683.557-08',
  /** Endereço físico completo (Decreto 7.962/2013): rua, número, bairro, cidade, UF e CEP. */
  sellerAddress: 'Rua Amado Cerqueira Bastos, 35, Centro, Itaperuna/RJ, CEP 28300-000',

  // --- LGPD ----------------------------------------------------------------------
  /**
   * Encarregado pelo tratamento de dados (LGPD, art. 41). Pequenos agentes (pessoa física,
   * MEI, ME, EPP) podem ser dispensados de indicar um nome (Resolução CD/ANPD nº 2/2022),
   * mas precisam manter um canal de contato. Use null para não mostrar a linha "Encarregado".
   */
  dpoName: null as string | null, // dispensado: pequeno agente de tratamento (Res. CD/ANPD nº 2/2022)
  /** Canal para pedidos sobre dados pessoais (acesso, correção, exclusão). */
  privacyEmail: 'rodrigotechpro@gmail.com',
  /**
   * Aviso de cookies do Pixel da Meta:
   * - 'opt-in' (padrão, mais seguro): o pixel só carrega depois de "Aceitar";
   * - 'opt-out': o pixel carrega e a pessoa pode recusar;
   * - 'off': sem aviso. Decida com a revisão jurídica.
   */
  cookieConsent: 'opt-in' as 'opt-in' | 'opt-out' | 'off',

  /** Em quanto tempo o estorno é pedido na Cakto depois do pedido de reembolso. Ex.: "até 2 dias úteis". */
  refundProcessing: 'até 7 dias úteis após a aprovação do reembolso',

  /** Por quanto tempo a compradora tem acesso à área de membros. Ex.: "12 meses" ou "acesso vitalício". */
  accessPeriod: '12 meses',

  /** Data da última revisão dos termos e políticas. Ex.: "26 de dezembro de 2026". */
  legalUpdatedAt: '26 de dezembro de 2026',

  // --- Entrega -----------------------------------------------------------------
  /**
   * Entrega completa e imediata: as 4 semanas, listas, etiquetas, planilha e, se comprado,
   * o adicional ficam disponíveis na área de membros da Cakto logo após a confirmação do pagamento.
   * O formato de entrega programada (liberação semana a semana, datas futuras) foi descartado
   * em 25/12/2026 (APROVAR A1): não volte a mencioná-lo na página nem nas políticas.
   */
  delivery: 'complete_immediate' as const,

  // --- Números do teste na cozinha --------------------------------------------
  /**
   * TODO(Rodrigo): nada foi medido ainda. Todos os itens estão null e a página não mostra
   * o bloco "Números do nosso teste" nem as frases do FAQ que dependem dele.
   * Depois de testar a Semana 1 numa cozinha de verdade, troque null pelo texto medido.
   * Até lá, a página não promete tempo de preparo (nem "em até 2h").
   */
  kitchenTest: {
    /** Ex.: "2h50 na casa de 2 e 3h30 na casa de 4" */
    prepTime: null as string | null,
    /** Ex.: "R$ 214 na casa de 2 e R$ 362 na casa de 4" */
    groceryCost: null as string | null,
    /** Ex.: "14 potes na casa de 2 e 22 na casa de 4" */
    containers: null as string | null,
    /** Porções que o preparo rendeu no teste. Ex.: "X porções na casa de 2 e Y na casa de 4" */
    portions: null as string | null,
    /** Onde e quando foi o teste. Ex.: "mercado de bairro em Campinas (SP), dezembro de 2026" */
    context: null as string | null,
  },

  // --- SEO ---------------------------------------------------------------------
  seo: {
    title: 'Mês Resolvido — 48 almoços e jantares com lista e preparo',
    description:
      'Cardápio de 4 semanas para casas de 2 a 4 pessoas: lista de compras por setor, quantidades para 2 ou 4 pessoas e um preparo principal por semana. R$ 29,90, pagamento único.',
    /**
     * Imagem de compartilhamento (WhatsApp, Facebook, X):
     * - 'quadrada': 1200×1200, tirada do mockup 03 (é o que o briefing pede);
     * - 'larga': 1200×630, a peça 12-open-graph do pacote. No WhatsApp e no Facebook a
     *   larga aparece como prévia grande; a quadrada, como miniatura ao lado do texto.
     */
    shareImage: 'quadrada' as 'quadrada' | 'larga',
  },

  // --- Vídeo do topo (VSL vertical) ---------------------------------------------
  /**
   * Arquivos em public/video/. A página usa só a versão web 720×1280; a mestre
   * 1080×1920 fica fora do site (anúncios). O vídeo nunca toca sozinho: carrega a
   * capa primeiro e só baixa o MP4 quando chega perto da tela (só os metadados)
   * ou quando a pessoa toca em "assistir". Para tirar o vídeo do topo: enabled: false.
   */
  video: {
    enabled: true,
    src: '/video/mes-resolvido-vsl-vertical-web-720x1280.mp4',
    poster: { small: '/video/capa-poster-480x854.webp', large: '/video/capa-poster-720x1280.webp' },
    /** Faixa de legendas opcional (as legendas grandes já estão gravadas na imagem). */
    captions: '/video/legendas.vtt',
    width: 720,
    height: 1280,
    durationLabel: '55 s',
  },
};

export type Offer = typeof offer;
