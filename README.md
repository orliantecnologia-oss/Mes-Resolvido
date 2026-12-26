# Mês Resolvido — página de vendas

Página de vendas do produto digital **Mês Resolvido — 48 almoços e jantares com lista e preparo**.

- Astro + TypeScript, saída 100% estática (sem backend, banco ou CMS).
- Node 24.x. CSS próprio, fontes locais, imagens locais em AVIF/WebP com `srcset`.
- Meta Pixel com PageView, ViewContent e InitiateCheckout. O Purchase fica com o checkout da Cakto.
- UTMs e `fbclid` preservados até o checkout, sem chave duplicada.
- Rotas legais: `/termos`, `/privacidade` e `/reembolso`, além de 404, `robots.txt` e `sitemap.xml`.

> **Status: pronta para revisão, não publicada.** O checkout da Cakto ainda está inativo e há campos
> marcados como `PREENCHER` (aparecem na página como um selo tracejado). Rode `npm run check:publish`
> para ver o que falta.

---

## Rodar localmente

Precisa do Node 24 (há um `.nvmrc`). Em versões mais novas o npm só mostra um aviso `EBADENGINE`.

```bash
npm install
npm run dev            # desenvolvimento em http://localhost:4321
npm run build          # gera o site em dist/
npm run preview        # serve o dist/ para conferir o build
npm run check          # checagem de tipos (astro check)
npm run check:publish  # lista o que falta antes de publicar (sai com erro se houver pendência)
npm run imagens -- "C:\caminho\imagens-pagina"   # recria as imagens a partir do pacote
```

## Estrutura

```
├── astro.config.mjs        # site estático; SITE_URL define o domínio
├── vercel.json             # URLs limpas, cache e cabeçalhos de segurança
├── .env.example            # modelo da variável SITE_URL
├── public/                 # favicon.ico, icon-512.png, apple-touch-icon.png, fontes
├── scripts/
│   ├── check-publish.mjs   # lista pendências (PREENCHER, Semana 1 de exemplo, domínio)
│   └── preparar-imagens.mjs# recorta/copia as imagens do pacote
└── src/
    ├── config/
    │   ├── offer.ts        # ← CONFIGURAÇÃO CENTRAL (preço, checkout, pixel, vendedor...)
    │   └── semana1.ts      # conteúdo da prévia da Semana 1
    ├── assets/images/      # imagens da página (otimizadas no build)
    ├── components/         # uma seção por arquivo (Hero, Pain, HowItWorks, WeekPreview...)
    ├── layouts/            # BaseLayout (SEO, pixel) e LegalLayout (páginas legais)
    ├── lib/                # checkout.ts (UTMs), format.ts, pending.ts
    ├── pages/              # index, termos, privacidade, reembolso, 404, robots, sitemap
    ├── scripts/main.ts     # botões de compra, abas da Semana 1, animações
    └── styles/global.css   # cores, tipografia, botões
```

Ordem da página:
1. barra superior;
2. hero;
3. números;
4. dor;
5. como funciona, com o Plano B;
6. Semana 1 aberta;
7. o que vem;
8. para quem é;
9. adicional;
10. oferta e garantia;
11. perguntas;
12. CTA final;
13. rodapé.

## Configuração central — `src/config/offer.ts`

Tudo o que muda na página sai daqui. Regras dos campos pendentes:
- texto com `PREENCHER` aparece como selo tracejado, para ninguém publicar sem ver;
- `null` esconde o item.

| Campo | Para que serve |
|---|---|
| `price` / `priceLabel` | 29.9 vai para o pixel; "R$ 29,90" aparece na página. Mude os dois juntos. |
| `bumpName` / `bumpPriceLabel` | Adicional do checkout: Cafés e Lanches Sem Caos, R$ 12,90. |
| `checkoutUrl` | Link da Cakto. Os parâmetros da visita são somados sozinhos. |
| `supportEmail` | E-mail de suporte (página, rodapé e políticas). |
| `guaranteeDays` / `guaranteeStartsFrom` | 21 dias, contados da data da compra. |
| `metaPixelId` | 1175075588266403. |
| `sellerLegalName` / `sellerDocument` / `sellerAddress` | Identidade do vendedor (rodapé e páginas legais). **PREENCHER.** |
| `delivery` | `complete_immediate`: entrega completa e imediata. Não reintroduza liberação programada (descartada em 25/12/2026). |
| `accessPeriod` | Por quanto tempo vale o acesso (termos de uso). **PREENCHER.** |
| `legalUpdatedAt` | Data da última revisão das políticas. **PREENCHER.** |
| `kitchenTest` | Números do teste na cozinha: tempo, compra, potes, porções e onde foi feito. **PREENCHER** depois do teste, ou `null` para esconder. |
| `seo.title` / `seo.description` | Título e descrição da página. |
| `seo.shareImage` | `'quadrada'` (padrão, como pede o briefing) ou `'larga'` (1200×630, peça 12). |

## Variável de ambiente

| Variável | Uso |
|---|---|
| `SITE_URL` | Domínio público, sem barra no final (ex.: `https://www.seudominio.com.br`). Vai no canonical, no Open Graph, no `sitemap.xml` e no `robots.txt`. Na Vercel, se ficar vazia, o build usa o domínio de produção do projeto (`*.vercel.app`). |

Para uso local, copie `.env.example` para `.env`.

## Checkout, UTMs e `fbclid` — `src/lib/checkout.ts` e `src/scripts/main.ts`

- Todos os botões de compra usam o mesmo componente (`CtaButton`) ou o atributo `data-checkout`. São 5: cabeçalho, hero, oferta, CTA final e barra fixa. Todos passam pela mesma função.
- **Parâmetros:** todos os da URL atual vão para o checkout, não só `utm_*` e `fbclid`. Eles também ficam guardados na sessão, para a origem não se perder.
- **Chaves repetidas:** se o link do checkout já tiver um parâmetro com o mesmo nome, vale o da visita. A chave nunca aparece duas vezes, e parâmetros vazios são ignorados.
- **Clique no botão:** dispara `InitiateCheckout` no pixel e segue para o checkout sem atrasar a navegação.
- **Trocar o checkout:** mude só `checkoutUrl` em `offer.ts`.

## Meta Pixel — `src/components/MetaPixel.astro`

- Ao carregar: `PageView`. Em seguida, `ViewContent` com `content_name`, `value: 29.90` e `currency: "BRL"`.
- No clique de qualquer botão de compra: `InitiateCheckout`.
- **Purchase nunca é disparado na página.** Configure o pixel 1175075588266403 no produto, dentro da Cakto, para ela disparar o Purchase depois do pagamento.
- Há fallback `<noscript>` (PageView).
- O script da Meta carrega depois da página, para não pesar na primeira dobra.
- **Em `localhost` o pixel não envia nada:** os eventos ficam em `window.__pixelLog`, para teste. Para enviar de verdade em localhost, abra com `?pixel=on`. Isso suja os dados do pixel; use só se precisar.

## Imagens — pacote `imagens-pagina/`

O build serve AVIF com fallback WebP, em vários tamanhos, com largura e altura definidas e `lazy` abaixo da dobra.
- As cópias usam o **WebP** do pacote; o PNG fica de reserva.
- Os recortes partem do PNG, que não tem perda.

| Onde aparece | Arquivo em `src/assets/images/` | Peça do pacote | Tratamento |
|---|---|---|---|
| Hero (foto) | `01-hero-desktop-foto.webp` | 01 | só a foto, sem o painel com texto (o título já está ao lado, em HTML) |
| Hero (capa flutuante) e cartão da oferta | `03-mockup-principal-capa.webp` | 03 | recorte da capa |
| CTA final | `03-mockup-principal.webp` | 03 | cópia |
| Imagem de compartilhamento quadrada | `03-mockup-principal-quadrada.webp` | 03 | recorte quadrado → JPEG 1200×1200 no build |
| Seção do adicional | `04-mockup-principal-mais-bump.webp` | 04 | cópia |
| Passo 1 | `05-semana-1-cardapio.webp` | 05 | recorte da página do cardápio |
| Passo 2 | `06-lista-de-compras-foto.webp` | `fontes/` da 06 | foto sem texto, em 4:3 |
| Passo 3 | `07-preparo-principal-foto.webp` | `fontes/` da 07 | foto sem texto |
| Passo 4 | `08-freezer-geladeira-etiquetas-foto.webp` | 08 | recorte acima da faixa de legenda |
| Plano B | `09-plano-b-30-minutos-foto.webp` | `fontes/` da 09 | foto sem texto |
| Lateral das perguntas (computador) | `11-garantia-e-confianca.webp` | 11 | cópia |
| Banner da área de membros e compartilhamento largo | `12-open-graph.webp` | 12 | cópia |
| Marca "M" (cabeçalho e rodapé) | `13-favicon.webp` | 13 | cópia |
| Favicon | `public/favicon.ico`, `icon-512.png`, `apple-touch-icon.png` | `favicon.ico`, `13-favicon.png`, `13-apple-touch-icon.png` | cópia |

**Por que foto sem texto nas peças 06, 07 e 09:** o texto embutido nessas artes fica ilegível no celular. Por isso a página usa a mesma foto, da subpasta `fontes/`, e escreve o texto em HTML.

**Peças não usadas:**
- **`02-hero-mobile`:** tem sobra de letras ("DO" e "ares") na borda esquerda da foto e repete o título que a página já mostra. No celular, o hero usa a mesma foto do 01. Se o design corrigir a 02, dá para reavaliar.
- **`10-cafes-e-lanches`:** a seção do adicional usa a 04, que mostra o adicional ao lado do produto principal, com o "+". Para usar a 10, copie `10-cafes-e-lanches.webp` para `src/assets/images/` e troque o import em `src/components/Bump.astro`.

**Como trocar imagens:**
- **Pacote novo inteiro:** rode `npm run imagens -- "C:\caminho\imagens-pagina"` e depois `npm run build`.
- **Uma imagem só:** substitua o arquivo de mesmo nome em `src/assets/images/`.

Se o design mudar a composição de uma peça recortada, ajuste as coordenadas na tabela `RECORTES` de `scripts/preparar-imagens.mjs`.

As fotos são ilustrativas: a página mostra a etiqueta "Imagem ilustrativa" em cada uma. Não são teste real nem foto de cliente.

## Semana 1 — `src/config/semana1.ts`

A prévia da Semana 1 tem quatro abas: cardápio, lista, roteiro e etiquetas.
- O cardápio segue a peça 05.
- As quantidades da lista e o roteiro são **exemplo**.

Enquanto `isExample: true`, a página mostra uma faixa "EXEMPLO". Troque pelo conteúdo real e mude para `false`.

## Subir no GitHub

Repositório: `https://github.com/orliantecnologia-oss/M-s-Resolvido`

```bash
git init -b main
git add .
git commit -m "Página de vendas do Mês Resolvido"
git remote add origin https://github.com/orliantecnologia-oss/M-s-Resolvido.git
git push -u origin main
```

O `.gitignore` já deixa de fora `node_modules/`, `dist/`, `.astro/`, `.vercel/` e `.env*` (menos o `.env.example`).

## Deploy na Vercel

> **Atenção:** um repositório conectado à Vercel publica sozinho a cada push na `main`. Conecte só
> quando `npm run check:publish` passar e o checkout estiver ativo.

1. Na Vercel: **Add New → Project → Import Git Repository** e escolha o repositório.
2. O preset **Astro** é detectado sozinho: build `npm run build`, saída `dist`.
3. **Settings → General → Node.js Version: 24.x** (o `package.json` já pede 24.x).
4. **Settings → Environment Variables:** `SITE_URL` com o domínio final. É opcional enquanto o site estiver no `*.vercel.app`.
5. Faça o deploy. Domínio próprio: **Settings → Domains**. Depois atualize o `SITE_URL` e faça um novo deploy.

## Antes de publicar — o que trocar

1. **Identidade legal do vendedor:** `sellerLegalName`, `sellerDocument` e `sellerAddress`.
2. **Números reais do teste na cozinha** (`kitchenTest`): tempo, valor da compra, potes, porções e onde foi o teste.
   - Tempo e porções **ainda não foram medidos**.
   - A página não promete tempo de preparo (nem "em até 2h") como garantido; mantenha assim.
3. **Semana 1 real** em `semana1.ts`, com `isExample: false`.
4. **`accessPeriod` e `legalUpdatedAt`.**
5. **Domínio:** `SITE_URL`.
6. **Ativação do checkout** (hoje inativo). Na Cakto, confira:
   - preço de R$ 29,90 e o adicional de R$ 12,90;
   - garantia de 21 dias, no produto e no adicional;
   - entrega completa e imediata, com as 4 semanas liberadas de uma vez na área de membros;
   - o pixel configurado para o Purchase.
7. **Revisão jurídica** dos termos, da privacidade e do reembolso. Avalie também se a página precisa de um aviso de consentimento de cookies para o pixel (guia de cookies da ANPD).
8. **Imagem de compartilhamento:** quadrada ou larga (`seo.shareImage`).
9. Rodar `npm run check:publish` até não sobrar pendência.

## Checklist de teste

- [ ] **Celular e computador** em 360, 390, 768 e 1440 px: sem rolagem lateral, texto legível e botões com pelo menos 48 px de altura.
- [ ] **Botões de compra:** os 5 (cabeçalho, hero, oferta, final e barra fixa) levam ao mesmo checkout.
- [ ] **UTMs e `fbclid`:** abra a página com `?utm_source=teste&utm_medium=cpc&utm_campaign=c&utm_content=v&utm_term=t&fbclid=abc`.
  - O link dos botões deve ter todos esses parâmetros.
  - Se o link do checkout já tiver um parâmetro, ele não pode aparecer duplicado.
- [ ] **Pixel** (Meta Pixel Helper, no domínio publicado):
  - PageView e ViewContent (29.90, BRL) ao carregar;
  - InitiateCheckout no clique;
  - nenhum Purchase na página.
- [ ] **Rotas legais:** `/termos`, `/privacidade` e `/reembolso` abrem; uma URL inexistente mostra a 404.
- [ ] **Preço:** R$ 29,90 em todos os lugares e o adicional a R$ 12,90. Sem preço riscado nem âncora.
- [ ] **Garantia:** 21 dias contados da compra, igual na página, nas políticas e na Cakto.
- [ ] **Entrega:** "completa e imediata" em todos os pontos. Nenhuma menção a liberação programada ou datas futuras.
- [ ] **Checkout ativo:**
  - abre a página certa da Cakto, com Pix e cartão à vista;
  - o adicional aparece como opcional;
  - o Purchase sai pela Cakto depois do pagamento.
- [ ] **Lighthouse mobile ≥ 90** em Performance, Acessibilidade, Boas Práticas e SEO. Meça no PageSpeed Insights depois do deploy.
- [ ] **Compartilhamento:** teste o link no WhatsApp e no Sharing Debugger da Meta.

## Dependências

O `npm audit` aponta 5 alertas: 3 moderados em `css-what` e 2 altos em `domutils`.
- **De onde vêm:** do `svgo`, usado pelo Astro só durante o build. Afetam apenas HTML/SVG malicioso e muito aninhado, que este projeto não processa.
- **Correção automática:** o `npm audit fix --force` rebaixaria o Astro para a 5.15.9 (mudança incompatível) e por isso não foi aplicado.
- **O que fazer:** atualize o Astro quando sair uma versão com o `svgo` corrigido.
