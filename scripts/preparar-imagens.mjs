#!/usr/bin/env node
/**
 * npm run imagens -- "<pasta do pacote de imagens>"
 *
 * Prepara as imagens da página a partir do pacote `imagens-pagina/` entregue
 * pelo design (01-hero-desktop ... 13-favicon, em PNG + WebP, e a subpasta fontes/).
 *
 * - Cópias: usa o WebP do pacote (o PNG fica como reserva, como pede o README do pacote).
 * - Recortes: parte do PNG (sem perda) quando existe; senão, do WebP. Saída em WebP.
 *   Ex.: a foto do hero sem o painel de texto, a capa tirada do mockup, as fotos
 *   sem a faixa de legenda (texto pequeno embutido fica ilegível no celular).
 * - Grava em src/assets/images com o número da peça no nome (fica fácil saber de
 *   onde veio cada imagem). No build, a página gera AVIF/WebP em vários tamanhos.
 * - Ícones (favicon) vão para public/.
 *
 * Os recortes usam as coordenadas da versão de 25/12/2026 do pacote. Se o design
 * mudar a composição de uma imagem, ajuste a tabela RECORTES e rode de novo.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pack = process.argv[2];
const outImages = process.argv[3] ?? path.join(root, 'src/assets/images');
const outPublic = process.argv[4] ?? path.join(root, 'public');

if (!pack || !existsSync(pack)) {
  console.error('Uso: npm run imagens -- "<pasta do pacote de imagens>"');
  process.exit(1);
}

/** Peça numerada do pacote: prefere o PNG (sem perda) para recortar; aceita o WebP. */
function peca(nome) {
  for (const ext of ['.png', '.webp']) {
    const p = path.join(pack, nome + ext);
    if (existsSync(p)) return p;
  }
  throw new Error(`Não achei ${nome}.png nem ${nome}.webp no pacote`);
}

/** Foto sem texto da subpasta fontes/, achada pelo final do nome (os nomes gerados são longos). */
function fonte(sufixo) {
  const dir = path.join(pack, 'fontes');
  const f = existsSync(dir) ? readdirSync(dir).find((n) => n.endsWith(sufixo)) : undefined;
  if (!f) throw new Error(`Não achei fontes/*${sufixo}`);
  return path.join(dir, f);
}

/** Recortes: origem, destino (em src/assets/images) e área { left, top, width, height }. Sem área = só converte. */
const RECORTES = [
  // Hero: só a foto do 01, sem o painel verde com texto (o título da página já está ao lado, em HTML).
  { de: peca('01-hero-desktop'), para: '01-hero-desktop-foto.webp', area: { left: 1060, top: 0, width: 1340, height: 1350 } },
  // Capa do produto, tirada do mockup 03 (capa flutuante no hero e miniatura no cartão da oferta).
  { de: peca('03-mockup-principal'), para: '03-mockup-principal-capa.webp', area: { left: 386, top: 334, width: 826, height: 1024 } },
  // Versão quadrada do 03 (selo + capa), para a imagem de compartilhamento quadrada.
  { de: peca('03-mockup-principal'), para: '03-mockup-principal-quadrada.webp', area: { left: 0, top: 0, width: 1600, height: 1600 } },
  // Passo 1: página do cardápio da Semana 1 (05).
  { de: peca('05-semana-1-aberta'), para: '05-semana-1-cardapio.webp', area: { left: 120, top: 124, width: 888, height: 666 } },
  // Passo 2: foto da lista de compras sem texto (fonte da 06), em 4:3 pelo lado da prancheta.
  { de: fonte('8d290e2f-b51c-492a-9af1-94a9f8ee1e17.webp'), para: '06-lista-de-compras-foto.webp', area: { left: 820, top: 0, width: 1451, height: 1088 } },
  // Passo 3: foto do preparo principal sem texto (fonte da 07).
  { de: fonte('8bf43335-70c0-4119-a632-17a07ae2b8cd.webp'), para: '07-preparo-principal-foto.webp' },
  // Passo 4: geladeira com potes etiquetados (08 sem a faixa de legenda), em 4:3.
  { de: peca('08-freezer-geladeira-etiquetas'), para: '08-freezer-geladeira-etiquetas-foto.webp', area: { left: 270, top: 0, width: 1461, height: 1096 } },
  // Plano B: foto do macarrão sem texto (fonte da 09).
  { de: fonte('2008aa96-5404-4a97-adc9-0fdfd9990ede.webp'), para: '09-plano-b-30-minutos-foto.webp' },
];

/** Cópias sem alteração, no formato WebP do pacote. */
const COPIAS = [
  '03-mockup-principal.webp', // CTA final
  '04-mockup-principal-mais-bump.webp', // seção do adicional (order bump)
  '11-garantia-e-confianca.webp', // lateral das perguntas frequentes (computador)
  '12-open-graph.webp', // banner da área de membros e compartilhamento largo (opcional)
  '13-favicon.webp', // marca "M" no cabeçalho e no rodapé
];

/** Ícones servidos direto de public/ (PNG/ICO, como recomenda o README do pacote). */
const ICONES = [
  ['favicon.ico', 'favicon.ico'],
  ['13-favicon.png', 'icon-512.png'],
  ['13-apple-touch-icon.png', 'apple-touch-icon.png'],
];

mkdirSync(outImages, { recursive: true });
mkdirSync(outPublic, { recursive: true });

for (const r of RECORTES) {
  let img = sharp(r.de);
  if (r.area) img = img.extract(r.area);
  const info = await img.webp({ quality: 92, effort: 6 }).toFile(path.join(outImages, r.para));
  console.log(`recorte  ${r.para.padEnd(42)} ${info.width}×${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}
for (const nome of COPIAS) {
  const de = path.join(pack, nome);
  if (!existsSync(de)) throw new Error(`Não achei ${nome} no pacote`);
  copyFileSync(de, path.join(outImages, nome));
  console.log(`cópia    ${nome}`);
}
for (const [de, para] of ICONES) {
  copyFileSync(path.join(pack, de), path.join(outPublic, para));
  console.log(`ícone    public/${para}`);
}
console.log('\nPronto. Rode npm run build para gerar as versões otimizadas.');
