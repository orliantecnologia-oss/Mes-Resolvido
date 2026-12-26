# Mês Resolvido — página de vendas

Página de vendas do produto digital **Mês Resolvido — 48 almoços e jantares com lista e preparo**.

- Astro + TypeScript, saída 100% estática (sem backend, banco ou CMS).
- Node 24.x. CSS próprio, fontes locais, imagens locais em AVIF/WebP com `srcset`.
- Meta Pixel com PageView, ViewContent e o evento personalizado CliqueCheckout. InitiateCheckout e Purchase ficam com o checkout da Cakto.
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
│   └── video/              # vídeo do topo (MP4 720×1280), capas WebP e legendas.vtt
├── scripts/
│   ├── check-publish.mjs   # lista pendências (PREENCHER, Semana 1 de exemplo, domínio)
│   └── preparar-imagens.mjs# recorta/copia as imagens do pacote
└── src/
    ├── config/
    │   ├── offer.ts        # ← CONFIGURAÇÃO CENTRAL (preço, checkout, pixel, vendedor...)
    │   └── semana1.ts      # conteúdo da prévia da Semana 1
    ├── assets/images/      # imagens da página (otimizadas no build)
    ├── components/         # uma seção por arquivo (Hero, VslVideo, Pain, HowItWorks...)
    ├── layouts/            # BaseLayout (SEO, pixel) e LegalLayout (páginas legais)
    ├── lib/                # checkout.ts (UTMs), format.ts, pending.ts
    ├── pages/              # index, termos, privacidade, reembolso, 404, robots, sitemap
    ├── scripts/main.ts     # botões de compra, abas da Semana 1, animações
    └── styles/global.css   # cores, tipografia, botões
```

Ordem da página:
1. barra superior;
2. hero, com o vídeo vertical ao lado do texto (no celular, logo abaixo do botão);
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
- **Clique no botão:** dispara o evento personalizado `CliqueCheckout` no pixel e segue para o checkout sem atrasar a navegação.
- **Trocar o checkout:** mude só `checkoutUrl` em `offer.ts`.

## Meta Pixel — `src/components/MetaPixel.astro`

- Código base oficial da Meta no `<head>` de todas as rotas, com o ID escrito no código (sem variável de ambiente) e um único `fbq('init')`.
- Ao carregar: `PageView`. Em seguida, `ViewContent` com `content_ids: ['mes-resolvido-v2']`, `content_name: 'Mes Resolvido'`, `content_type: 'product'`, `value: 29.90` e `currency: "BRL"`. Um de cada por visita.
- Clique em botão de compra: `trackCustom('CliqueCheckout', { content_ids, value: 29.90, currency: 'BRL' })`.
- No clique de qualquer botão de compra: evento personalizado `CliqueCheckout` (mesmos dados do ViewContent + `num_items: 1`).
- **InitiateCheckout oficial: só a Cakto**, ao abrir o checkout. Assim cada clique conta uma vez.
- **Purchase nunca é disparado na página.** Configure o pixel 1175075588266403 no produto, dentro da Cakto, para ela disparar o Purchase depois do pagamento.
- **Aviso de cookies** (`cookieConsent` em `offer.ts`):
  - `'opt-in'` (padrão): o script da Meta carrega com a página, mas com `fbq('consent','revoke')` antes do `init` (API oficial de consentimento da Meta). Os eventos ficam retidos, sem envio e sem cookie, até "Aceitar", que chama `fbq('consent','grant')` e envia o PageView e o ViewContent retidos. Na visita seguinte, com a escolha salva, os eventos saem direto. A escolha fica no navegador (`mr:cookies`) e pode ser mudada em "Preferências de cookies", no rodapé. No celular, o aviso só aparece depois que a pessoa rola para além do botão do hero, para não cobrir preço e botão.
  - `'opt-out'`: o pixel carrega e a pessoa pode recusar. `'off'`: sem aviso.
  - Em `'opt-in'` o fallback `<noscript>` não entra, porque sem JavaScript não há como pedir consentimento. Ele volta em `'opt-out'` e `'off'`.
  - Com `'opt-in'`, a Meta recebe menos eventos (só de quem aceita). É o modo mais seguro; a decisão final é da revisão jurídica.
- **Por que CliqueCheckout:** a Cakto já dispara InitiateCheckout ao abrir o checkout. Se a página também disparasse, cada clique contaria 2 vezes. Para usar o clique como conversão no Gerenciador, crie uma conversão personalizada a partir do evento `CliqueCheckout`.
- **Pix pago depois:** só chega à Meta se o token da API de Conversões estiver colado na configuração do pixel na Cakto. Deixe desligado o "Purchase ao gerar Pix".
- O `fbevents.js` é `async`: não bloqueia a página.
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

## Vídeo do topo — `src/components/VslVideo.astro`

O hero é híbrido: título, subtítulo, preço e botão ficam no texto, visíveis antes do vídeo (celular) ou ao lado dele (computador). Nada da página depende do vídeo: a rolagem é livre e a oferta nunca fica escondida atrás de tempo de vídeo.

**Arquivos em `public/video/`** (endereços configurados em `offer.video`):

| Arquivo | Uso |
| --- | --- |
| `mes-resolvido-vsl-vertical-web-720x1280.mp4` | Vídeo da página. H.264 High 3.1, 30 fps, ~820 kbps, 5,7 MB, 56 s, com os metadados no início (toca enquanto baixa). |
| `capa-poster-480x854.webp` / `capa-poster-720x1280.webp` | Capa. Quadro de 0,8 s ("18h. E o jantar?"). O navegador escolhe pela tela. |
| `legendas.vtt` | Legendas opcionais (desligadas por padrão), para leitor de tela e para quem quiser ativar. As legendas grandes já estão gravadas na imagem. |

A versão 1080×1920 é o arquivo mestre para anúncios e **não vai para o site**. Guarde-a fora do repositório.

**Como carrega e toca**
- Na abertura, baixa só a capa (53 KB no celular).
- Quando o bloco chega perto da tela, baixa só os metadados do MP4.
- O vídeo toca quando a pessoa toca em "Assistir ao vídeo", já com som. Não há autoplay.
- Espaço reservado em 9:16: nada pula quando o vídeo carrega.
- Pausa sozinho ao sair totalmente da tela e não volta a tocar sozinho.
- Se o navegador bloquear a reprodução, a capa e o botão voltam ("Toque para assistir"). Se o arquivo falhar, aparece um link para abrir o vídeo.
- Sem JavaScript, um `<video controls>` comum assume.
- Com o vídeo na tela, a barra de compra fixa do celular fica escondida e não cobre as legendas. Abaixo do vídeo há um botão de compra (só no celular e no tablet; no computador o botão do hero já está ao lado).
- Para tirar o vídeo e voltar à foto do hero: `video.enabled: false`.

**Trocar o vídeo**
1. Substitua os arquivos em `public/video/` (ou mude os nomes em `offer.video`).
2. Gere a capa de novo, de um quadro com título legível:
   ```bash
   ffmpeg -ss 0.8 -i video.mp4 -frames:v 1 -c:v libwebp -quality 78 capa-poster-720x1280.webp
   ffmpeg -ss 0.8 -i video.mp4 -frames:v 1 -vf scale=480:854 -c:v libwebp -quality 76 capa-poster-480x854.webp
   ```
3. Atualize `durationLabel` e, se a narração mudar, os tempos e textos de `legendas.vtt`. Se houver um `.srt`, converta com `ffmpeg -i legendas.srt legendas.vtt`.

**Compressão futura** (a partir do mestre 1080×1920; alvo: até ~6 MB por minuto)
```bash
# Versão web H.264 (funciona em todo lugar). Ajuste -crf: 26 = menor, 22 = mais nítido.
ffmpeg -i mestre-1080x1920.mp4 -vf "scale=720:1280:flags=lanczos,format=yuv420p" \
  -c:v libx264 -profile:v high -level 3.1 -preset slow -crf 24 -maxrate 1200k -bufsize 2400k \
  -r 30 -g 60 -c:a aac -b:a 96k -ac 1 -movflags +faststart mes-resolvido-vsl-vertical-web-720x1280.mp4
```
- `-movflags +faststart` é obrigatório: sem ele o vídeo só começa depois de baixar inteiro.
- Legendas queimadas pedem nitidez: confira texto pequeno depois de comprimir.
- Uma versão AV1 ou HEVC pode cortar 30–50% do peso, mas exige um segundo `<source>` e teste no Safari. Por enquanto, o H.264 único é o mais seguro.

## Semana 1 — `src/config/semana1.ts`

A prévia da Semana 1 tem quatro abas: cardápio, lista, roteiro e etiquetas.
- O cardápio segue a peça 05.
- As quantidades da lista e o roteiro são **exemplo**.

Enquanto `isExample: true`, a página mostra uma faixa "EXEMPLO". Troque pelo conteúdo real e mude para `false`.

## Subir no GitHub

Repositório: `https://github.com/orliantecnologia-oss/Mes-Resolvido`

```bash
git init -b main
git add .
git commit -m "Página de vendas do Mês Resolvido"
git remote add origin https://github.com/orliantecnologia-oss/Mes-Resolvido.git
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

1. **Identidade legal do vendedor:** `sellerLegalName`, `sellerDocument` e `sellerAddress`. LGPD: `dpoName` (encarregado; `null` se for dispensado como pequeno agente) e `privacyEmail` (canal de dados pessoais). Reembolso: `refundProcessing` (em quanto tempo o estorno é pedido na Cakto).
2. **Números reais do teste na cozinha** (`kitchenTest`): tempo, valor da compra, potes, porções e onde foi o teste. Enquanto estiverem como `PREENCHER`, o bloco "Números do nosso teste" e as frases do FAQ que dependem deles **não aparecem** na página.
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
- [ ] **Botões de compra:** os 6 (cabeçalho, hero, abaixo do vídeo, oferta, final e barra fixa) levam ao mesmo checkout.
- [ ] **UTMs e `fbclid`:** abra a página com `?utm_source=teste&utm_medium=cpc&utm_campaign=c&utm_content=v&utm_term=t&fbclid=abc`.
  - O link dos botões deve ter todos esses parâmetros.
  - Se o link do checkout já tiver um parâmetro, ele não pode aparecer duplicado.
- [ ] **Pixel** (Meta Pixel Helper, no domínio publicado):
  - PageView e ViewContent (29.90, BRL) ao carregar;
  - antes de aceitar o aviso de cookies, nada é enviado;
  - depois de aceitar: 1 PageView e 1 ViewContent (29.90, BRL) por carregamento e 1 CliqueCheckout por clique;
  - nenhum Purchase na página (use o Test Events do Gerenciador de Eventos);
  - 1 InitiateCheckout vindo da Cakto ao abrir o checkout (depois da ativação);
  - nenhum InitiateCheckout disparado pela página.
- [ ] **Aviso de cookies:** Aceitar e Recusar funcionam; "Preferências de cookies" no rodapé reabre; o aviso não cobre o botão do hero no celular.
- [ ] **Taxa da Cakto:** perto do preço do hero e da oferta aparece "taxa de serviço de R$ 0,99 · total R$ 30,89". Confira no checkout ativo; se a taxa mudar, ajuste `checkoutFee` em `offer.ts`.
- [ ] **Complemento:** a página diz que custa R$ 12,90 e só entra se a pessoa marcar no checkout. Ela não promete total com o complemento.
- [ ] **Vídeo do topo:**
  - preço e botão aparecem antes do vídeo (celular) ou ao lado dele (computador);
  - nada toca sozinho; ao tocar em "Assistir", toca com som e mostra os controles;
  - pausar, retomar, avançar e tela cheia funcionam;
  - ao rolar para longe, o vídeo pausa;
  - a barra fixa não cobre o vídeo nem as legendas;
  - nenhum salto de layout quando o vídeo carrega.
- [ ] **Vídeo no Safari do iPhone e no Chrome do Android** (aparelhos reais): toca dentro da página (sem abrir em tela cheia sozinho), com som, e a tela cheia funciona.
- [ ] **Vídeo em rede lenta** (DevTools → Network → Slow 4G): a capa aparece primeiro, o texto e o botão não esperam o vídeo, e o play começa sem baixar o arquivo inteiro.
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
