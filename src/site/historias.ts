// Histórias (os stories do Instagram, guardados como “destaques”) e fotos das ações (as publicações).
// Ficam no site.json; as fotos e vídeos ficam em public/imagens/stories/ e public/imagens/feed/.
// Tudo o que vem do arquivo passa por aqui antes de aparecer: item mal formado é ignorado.

export type Fundo = 'sol' | 'creme' | 'terra' | 'entardecer' | 'folha' | 'ceu';

/** Fundos das telas de texto, nas cores do logotipo (e duas da natureza). `claro` = texto marrom por cima. */
export const FUNDOS: { id: Fundo; rotulo: string; css: string; claro: boolean }[] = [
  { id: 'sol', rotulo: 'Sol', css: 'radial-gradient(130% 85% at 50% 0%, #FBD052 0%, #F2B705 58%, #E9A800 100%)', claro: true },
  { id: 'creme', rotulo: 'Creme', css: 'linear-gradient(180deg, #FFFCF4 0%, #FEF6DF 55%, #FBEBC4 100%)', claro: true },
  { id: 'terra', rotulo: 'Terra', css: 'linear-gradient(170deg, #5E3420 0%, #4A2312 55%, #2A1208 100%)', claro: false },
  { id: 'entardecer', rotulo: 'Entardecer', css: 'linear-gradient(170deg, #FDE18A 0%, #F7B32B 50%, #EE8F35 100%)', claro: true },
  { id: 'folha', rotulo: 'Folha', css: 'linear-gradient(170deg, #4F7A2A 0%, #3F6A22 50%, #2C4D16 100%)', claro: false },
  { id: 'ceu', rotulo: 'Céu', css: 'linear-gradient(170deg, #2F7FB0 0%, #24679A 50%, #1A4C75 100%)', claro: false },
];
export const fundoDe = (f?: Fundo | null) => FUNDOS.find((x) => x.id === f) ?? FUNDOS[0];

export interface LinkStory { rotulo: string; url: string }

export interface ItemStory {
  id: string;
  tipo: 'foto' | 'video' | 'texto';
  /** foto ou vídeo */
  src?: string;
  /** texto grande (só nas telas de texto) */
  titulo?: string;
  /** texto sobre a foto/vídeo ou texto menor da tela de texto */
  legenda?: string;
  fundo?: Fundo;
  /** botão “link” do story */
  link?: LinkStory | null;
  /** vídeo: duração em segundos */
  duracao?: number;
  // ---- só para as histórias automáticas (não ficam no arquivo)
  lista?: string[];
  /** mostra o logotipo grande */
  logo?: boolean;
  progresso?: { valor: number; meta: number };
}

export interface Destaque { id: string; titulo: string; capa?: string | null; itens: ItemStory[] }

export type IconeAuto = 'quem' | 'doe' | 'precisamos' | 'voluntarios' | 'transparencia';
/** Destaque como aparece na página: os da equipe e os montados com o conteúdo do site. */
export interface DestaqueExibido extends Destaque {
  /** montado com os textos do site (não tem fotos) */
  auto?: IconeAuto;
  /** chave do texto do nome (destaques automáticos): apagar o nome esconde o destaque */
  chaveTitulo?: string;
  fundoCapa?: Fundo;
}

export interface Publicacao {
  id: string;
  /** 1 a 10 fotos (carrossel) */
  fotos: string[];
  legenda: string;
  /** link do post no Instagram (opcional) */
  link?: string | null;
  /** AAAA-MM-DD (opcional) */
  data?: string | null;
  /** descrição das fotos para quem usa leitor de tela */
  alt?: string | null;
}

export const LIMITES = {
  destaques: 30, itens: 30, tituloDestaque: 24, legenda: 300, tituloTela: 160, rotuloLink: 30, url: 300,
  publicacoes: 60, fotos: 10, legendaPost: 2200, alt: 300,
  /** vídeo: tamanho e duração máximos */
  videoBytes: 20 * 1024 * 1024, videoSegundos: 60,
} as const;

const reId = /^[a-z0-9-]{1,60}$/;
const reStory = /^\/imagens\/stories\/[a-z0-9-]{1,60}\/[a-z0-9-]{1,80}\.(jpg|jpeg|png|webp|mp4|webm)$/;
const reFeed = /^\/imagens\/feed\/[a-z0-9-]{1,80}\.(jpg|jpeg|png|webp)$/;
const reVideo = /\.(mp4|webm)$/;
const reData = /^\d{4}-\d{2}-\d{2}$/;

const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\r\n/g, '\n').trim().slice(0, max) : '');
const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null);

/** Endereço que pode ser aberto por um botão: caminho do próprio site (/doe) ou https://. */
export function linkSeguro(v: unknown): string | null {
  const u = texto(v, LIMITES.url);
  if (!u) return null;
  if (/^\/(?!\/)[^\s<>"'`\\]*$/.test(u)) return u;
  try {
    const url = new URL(u);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}
export const ehInterno = (url: string) => url.startsWith('/') && !url.startsWith('//');

export const midiaDeStory = (v: unknown) => (typeof v === 'string' && reStory.test(v) && !v.includes('..') ? v : null);
export const fotoDeFeed = (v: unknown) => (typeof v === 'string' && reFeed.test(v) && !v.includes('..') ? v : null);
export const ehVideo = (src: string) => reVideo.test(src);

function lerLink(v: unknown): LinkStory | null {
  const o = obj(v);
  if (!o) return null;
  const url = linkSeguro(o.url);
  const rotulo = texto(o.rotulo, LIMITES.rotuloLink);
  return url && rotulo ? { rotulo, url } : null;
}

function lerItem(v: unknown): ItemStory | null {
  const o = obj(v);
  if (!o || typeof o.id !== 'string' || !reId.test(o.id)) return null;
  const link = lerLink(o.link);
  const legenda = texto(o.legenda, LIMITES.legenda);
  if (o.tipo === 'foto' || o.tipo === 'video') {
    const src = midiaDeStory(o.src);
    if (!src || ehVideo(src) !== (o.tipo === 'video')) return null;
    const item: ItemStory = { id: o.id, tipo: o.tipo, src };
    if (legenda) item.legenda = legenda;
    if (link) item.link = link;
    const d = Number(o.duracao);
    if (o.tipo === 'video' && Number.isFinite(d) && d > 0) item.duracao = Math.min(LIMITES.videoSegundos, Math.round(d * 10) / 10);
    return item;
  }
  if (o.tipo === 'texto') {
    const titulo = texto(o.titulo, LIMITES.tituloTela);
    if (!titulo && !legenda) return null;
    const item: ItemStory = { id: o.id, tipo: 'texto', fundo: fundoDe(o.fundo as Fundo).id };
    if (titulo) item.titulo = titulo;
    if (legenda) item.legenda = legenda;
    if (link) item.link = link;
    return item;
  }
  return null;
}

/** Destaques gravados no site.json (o que estiver mal formado fica de fora). */
export function lerDestaques(v: unknown): Destaque[] {
  if (!Array.isArray(v)) return [];
  const vistos = new Set<string>();
  const r: Destaque[] = [];
  for (const x of v) {
    const o = obj(x);
    if (!o || typeof o.id !== 'string' || !reId.test(o.id) || vistos.has(o.id)) continue;
    const titulo = texto(o.titulo, LIMITES.tituloDestaque);
    const ids = new Set<string>();
    const itens = (Array.isArray(o.itens) ? o.itens : []).map(lerItem).filter((i): i is ItemStory => !!i && !ids.has(i.id) && !!ids.add(i.id)).slice(0, LIMITES.itens);
    if (!titulo || !itens.length) continue;
    const capa = midiaDeStory(o.capa);
    vistos.add(o.id);
    r.push({ id: o.id, titulo, capa: capa && !ehVideo(capa) ? capa : null, itens });
    if (r.length >= LIMITES.destaques) break;
  }
  return r;
}

/** Publicações gravadas no site.json. */
export function lerPublicacoes(v: unknown): Publicacao[] {
  if (!Array.isArray(v)) return [];
  const vistos = new Set<string>();
  const r: Publicacao[] = [];
  for (const x of v) {
    const o = obj(x);
    if (!o || typeof o.id !== 'string' || !reId.test(o.id) || vistos.has(o.id)) continue;
    const fotos = [...new Set((Array.isArray(o.fotos) ? o.fotos : []).map(fotoDeFeed).filter((f): f is string => !!f))].slice(0, LIMITES.fotos);
    if (!fotos.length) continue;
    const link = linkSeguro(o.link);
    const data = typeof o.data === 'string' && reData.test(o.data) ? o.data : null;
    vistos.add(o.id);
    r.push({ id: o.id, fotos, legenda: texto(o.legenda, LIMITES.legendaPost), link: link && !ehInterno(link) ? link : null, data, alt: texto(o.alt, LIMITES.alt) || null });
    if (r.length >= LIMITES.publicacoes) break;
  }
  return r;
}

/** Só os campos que ficam no arquivo, sem nada vazio. */
export function serializarDestaques(l: Destaque[]): Record<string, unknown>[] {
  return lerDestaques(l).map((d) => ({
    id: d.id, titulo: d.titulo, ...(d.capa ? { capa: d.capa } : {}),
    itens: d.itens.map((i) => ({
      id: i.id, tipo: i.tipo,
      ...(i.src ? { src: i.src } : {}), ...(i.titulo ? { titulo: i.titulo } : {}), ...(i.legenda ? { legenda: i.legenda } : {}),
      ...(i.tipo === 'texto' ? { fundo: i.fundo } : {}), ...(i.link ? { link: i.link } : {}), ...(i.duracao ? { duracao: i.duracao } : {}),
    })),
  }));
}

export function serializarPublicacoes(l: Publicacao[]): Record<string, unknown>[] {
  return lerPublicacoes(l).map((p) => ({ id: p.id, fotos: p.fotos, legenda: p.legenda, ...(p.link ? { link: p.link } : {}), ...(p.data ? { data: p.data } : {}), ...(p.alt ? { alt: p.alt } : {}) }));
}

/** Todas as fotos e vídeos usados (para saber o que apagar do repositório quando algo sai do site). */
export function midiasUsadas(destaques: Destaque[], publicacoes: Publicacao[]): Set<string> {
  const s = new Set<string>();
  for (const d of destaques) { if (d.capa) s.add(d.capa); for (const i of d.itens) if (i.src) s.add(i.src); }
  for (const p of publicacoes) for (const f of p.fotos) s.add(f);
  return s;
}

/** Arquivos que deixaram de ser usados (caminho no repositório). Só mexe nas pastas dos stories e do feed. */
export function midiasParaApagar(antes: Set<string>, depois: Set<string>): string[] {
  return [...antes].filter((m) => !depois.has(m) && (midiaDeStory(m) || fotoDeFeed(m))).map(caminhoNoRepositorio).sort();
}
export const caminhoNoRepositorio = (src: string) => `public${src}`;

export function slug(t: string): string {
  return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
}
function aleatorio(): string {
  const n = new Uint32Array(1);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(n); else n[0] = Math.floor(Math.random() * 2 ** 32);
  return n[0].toString(36).padStart(6, '0').slice(-6);
}
/** Identificador curto e legível: "natal-2026-k3x9q1". */
export const novoId = (base = '') => [slug(base), aleatorio()].filter(Boolean).join('-');

/** Quanto tempo cada tela fica na tela (ms). */
export function duracaoMs(i: ItemStory): number {
  if (i.tipo === 'video') return Math.round(Math.min(LIMITES.videoSegundos, i.duracao && i.duracao > 0 ? i.duracao : 15) * 1000);
  if (i.tipo === 'foto') return 5000 + Math.min(4000, (i.legenda?.length ?? 0) * 30);
  const letras = (i.titulo?.length ?? 0) + (i.legenda?.length ?? 0) + (i.lista ?? []).join('').length;
  return Math.max(5000, Math.min(12000, 3500 + letras * 45));
}

/** Muda quando o destaque ganha telas novas (para o anel voltar a ficar colorido). */
export const assinatura = (d: Destaque) => `${d.id}:${d.itens.length}:${d.itens[d.itens.length - 1]?.id ?? ''}`;

// ---------------------------------------------------------------- destaques automáticos
interface DadosAuto {
  texto_sobre?: string | null;
  necessidades?: { titulo: string; prioridade?: string | null }[] | null;
  campanha_titulo?: string | null; campanha_meta?: string | number | null; campanha_arrecadado?: string | number | null;
}

const paragrafos = (t: string) => t.replace(/\r\n/g, '\n').split(/\n{2,}/).map((p) => p.trim()).filter((p) => p && !p.startsWith('## '));
const comLink = (rotulo: string, url: string): LinkStory | null => (rotulo.trim() ? { rotulo: rotulo.trim().slice(0, LIMITES.rotuloLink), url } : null);

/**
 * Destaques montados com o conteúdo do site (quem somos, como doar, o que falta, voluntariado, transparência).
 * Mudou o texto no site, muda o story. Apagar o nome de um deles (modo edição) esconde o destaque.
 */
export function destaquesAutomaticos(c: DadosAuto | null | undefined, t: (k: string) => string, o: { prestacao: boolean }): { antes: DestaqueExibido[]; depois: DestaqueExibido[] } {
  const quem: ItemStory[] = [{ id: 'quem-1', tipo: 'texto', titulo: t('rodape.nome'), legenda: t('home.subtitulo'), fundo: 'sol', logo: true }];
  paragrafos(c?.texto_sobre || t('home.sobre_texto')).slice(0, 4).forEach((p, i) => quem.push({ id: `quem-p${i}`, tipo: 'texto', titulo: i === 0 ? t('home.sobre_titulo') : '', legenda: p.slice(0, 420), fundo: 'creme' }));
  const cartoes = ['home.cartao1', 'home.cartao2', 'home.cartao3', 'home.cartao4'].map(t).filter(Boolean);
  if (cartoes.length) quem.push({ id: 'quem-cartoes', tipo: 'texto', titulo: t('home.sobre_etiqueta'), lista: cartoes, fundo: 'terra' });

  const doe: ItemStory[] = [{ id: 'doe-1', tipo: 'texto', titulo: t('doe.titulo') || t('home.card1_titulo'), legenda: t('home.card1_texto'), fundo: 'terra', link: comLink(t('home.botao_doar'), '/doe') }];
  const meta = Number(c?.campanha_meta || 0), arrecadado = Number(c?.campanha_arrecadado || 0);
  if (c?.campanha_titulo && meta > 0) doe.push({ id: 'doe-campanha', tipo: 'texto', titulo: c.campanha_titulo, legenda: t('home.campanha_etiqueta'), progresso: { valor: arrecadado, meta }, fundo: 'sol', link: comLink(t('home.campanha_botao'), '/doe') });

  const nec = (c?.necessidades ?? []).filter((n) => n?.titulo?.trim());
  const precisamos: ItemStory[] = nec.length ? [{ id: 'precisamos-1', tipo: 'texto', titulo: t('home.necessidades_titulo'), lista: nec.slice(0, 10).map((n) => (n.prioridade === 'alta' ? `${n.titulo.trim()} · urgente` : n.titulo.trim())), fundo: 'creme', link: comLink(t('home.card2_titulo'), '/doe#bens') }] : [];

  const vol: ItemStory[] = [{ id: 'vol-1', tipo: 'texto', titulo: t('doe.vol_titulo'), legenda: t('doe.vol_texto'), fundo: 'entardecer', link: comLink(t('doe.vol_bloco'), '/doe#voluntario') }];

  const transp: ItemStory[] = o.prestacao ? [{ id: 'transp-1', tipo: 'texto', titulo: t('home.faixa_titulo'), legenda: t('home.faixa_texto'), fundo: 'folha', link: comLink(t('home.faixa_botao'), '/prestacao-de-contas') }] : [];

  const limpa = (l: ItemStory[]) => l.filter((i) => i.titulo || i.legenda || i.lista?.length);
  const d = (id: IconeAuto, chave: string, itens: ItemStory[], fundoCapa: Fundo): DestaqueExibido => ({ id: `auto-${id}`, titulo: t(chave), chaveTitulo: chave, auto: id, itens: limpa(itens), fundoCapa });
  return {
    antes: [d('quem', 'stories.quem', quem, 'sol')],
    depois: [d('doe', 'stories.doe', doe, 'terra'), d('precisamos', 'stories.precisamos', precisamos, 'creme'), d('voluntarios', 'stories.voluntarios', vol, 'entardecer'), d('transparencia', 'stories.transparencia', transp, 'folha')],
  };
}

/** Lista final: “Quem somos”, os destaques da equipe e os de como ajudar. Sem nome ou sem telas, não aparece (no modo edição, o nome vazio aparece para dar para preencher). */
export function montarDestaques(equipe: Destaque[], auto: { antes: DestaqueExibido[]; depois: DestaqueExibido[] }, editando = false): DestaqueExibido[] {
  return [...auto.antes, ...equipe, ...auto.depois].filter((d) => d.itens.length > 0 && (editando || d.titulo.trim()));
}

// ---------------------------------------------------------------- vídeo: sem localização
/**
 * Celulares gravam a localização dentro do vídeo (“+23.5015-047.4526/”).
 * Troca esses números por zeros, sem mudar o tamanho do arquivo (o vídeo continua igual).
 */
export function apagarLocalizacaoVideo(bytes: Uint8Array): number {
  const re = /[+-]\d{2}\.\d{2,}[+-]\d{3}\.\d{2,}(?:[+-]\d{1,5}(?:\.\d+)?)?(?:CRS[A-Za-z0-9:]*;)?\//g;
  let trocas = 0;
  const BLOCO = 1 << 20, SOBRA = 64;
  for (let ini = 0; ini < bytes.length; ini += BLOCO) {
    const fim = Math.min(bytes.length, ini + BLOCO + SOBRA);
    let s = '';
    for (let i = ini; i < fim; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, Math.min(fim, i + 0x8000)));
    for (const m of s.matchAll(re)) {
      const pos = ini + (m.index ?? 0);
      if (pos >= ini + BLOCO && fim < bytes.length) continue; // fica para o próximo bloco
      for (let k = 0; k < m[0].length; k++) if (bytes[pos + k] >= 0x31 && bytes[pos + k] <= 0x39) bytes[pos + k] = 0x30;
      trocas++;
    }
  }
  return trocas;
}

// ---------------------------------------------------------------- textos de apoio
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
/** "2026-12-05" → "5 de dezembro" (ou "5 de dezembro de 2025" se não for do ano de referência). */
export function dataPost(d: string | null | undefined, anoAtual = new Date().getFullYear()): string {
  if (!d || !reData.test(d)) return '';
  const [a, m, dia] = d.split('-').map(Number);
  if (m < 1 || m > 12 || dia < 1 || dia > 31) return '';
  return `${dia} de ${MESES[m - 1]}${a !== anoAtual ? ` de ${a}` : ''}`;
}

export const urlInstagram = (usuario?: string | null) => (usuario ? `https://www.instagram.com/${usuario.replace(/^@/, '')}/` : null);
