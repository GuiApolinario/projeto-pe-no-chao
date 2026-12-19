// Fotos e vídeos dos stories e das publicações, preparados no próprio navegador antes de ir para o site:
// fotos reduzidas e sem dados escondidos (EXIF/GPS); vídeos conferidos (formato, tamanho, duração) e sem a localização gravada pelo celular.
import { ErroArquivo, prepararImagemSite } from '../prestacao/imagem';
import { apagarLocalizacaoVideo, LIMITES } from './historias';

export interface MidiaPronta { bytes: Uint8Array; tipo: string; ext: string; duracao?: number }

export const prepararFotoStory = (f: File): Promise<MidiaPronta> => prepararImagemSite(f, 1600, false);
export const prepararFotoFeed = (f: File): Promise<MidiaPronta> => prepararImagemSite(f, 1440, false);

export const ehArquivoDeVideo = (f: File) => f.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(f.name);

function tipoVideo(f: File): string | null {
  const t = f.type || (/\.webm$/i.test(f.name) ? 'video/webm' : /\.(mp4|m4v)$/i.test(f.name) ? 'video/mp4' : '');
  return t === 'video/mp4' || t === 'video/webm' ? t : null;
}

function lerDuracao(url: string): Promise<number> {
  return new Promise((res, rej) => {
    const v = document.createElement('video');
    const fim = setTimeout(() => rej(new ErroArquivo('Este vídeo demorou demais para abrir. Tente outro arquivo MP4.')), 20000);
    v.preload = 'metadata'; v.muted = true;
    v.onloadedmetadata = () => { clearTimeout(fim); res(Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 0); };
    v.onerror = () => { clearTimeout(fim); rej(new ErroArquivo('Não consegui abrir este vídeo. Use um arquivo MP4 (o formato que o Instagram baixa).')); };
    v.src = url;
  });
}

export async function prepararVideo(f: File): Promise<MidiaPronta> {
  const tipo = tipoVideo(f);
  if (!tipo) throw new ErroArquivo(`“${f.name}”: use vídeo MP4 (o formato que o Instagram baixa) ou WebM.`);
  if (f.size > LIMITES.videoBytes) throw new ErroArquivo(`“${f.name}” tem mais de ${LIMITES.videoBytes / 1024 / 1024} MB. Use um vídeo mais curto (até ${LIMITES.videoSegundos} segundos).`);
  const url = URL.createObjectURL(f);
  try {
    const duracao = await lerDuracao(url);
    if (duracao > LIMITES.videoSegundos + 0.5) throw new ErroArquivo(`“${f.name}” tem ${Math.round(duracao)} segundos. Cada vídeo pode ter até ${LIMITES.videoSegundos} segundos.`);
    const bytes = new Uint8Array(await f.arrayBuffer());
    apagarLocalizacaoVideo(bytes);
    return { bytes, tipo, ext: tipo === 'video/webm' ? 'webm' : 'mp4', duracao: duracao ? Math.round(duracao * 10) / 10 : undefined };
  } finally { URL.revokeObjectURL(url); }
}

/** Capa redonda do destaque: recorte quadrado (320 px) de uma foto ou de um quadro do vídeo. */
/** Capa do cartão da história: recorte em pé (3:4), um pouco acima do centro. */
export async function gerarCapa(url: string, video: boolean): Promise<Uint8Array> {
  const LARGURA = 360, ALTURA = 480;
  let fonte: CanvasImageSource, w: number, h: number, fechar = () => {};
  if (video) {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
    await new Promise<void>((res, rej) => { v.onloadeddata = () => res(); v.onerror = () => rej(new ErroArquivo('Não consegui usar este vídeo como capa.')); });
    await new Promise<void>((res) => { v.onseeked = () => res(); v.currentTime = Math.min(1, (v.duration || 0) / 3); setTimeout(res, 3000); });
    fonte = v; w = v.videoWidth; h = v.videoHeight;
  } else {
    const blob = await fetch(url).then((r) => { if (!r.ok) throw new ErroArquivo('Não consegui abrir a foto da capa.'); return r.blob(); });
    const bmp = await createImageBitmap(blob);
    fonte = bmp; w = bmp.width; h = bmp.height; fechar = () => bmp.close();
  }
  if (!w || !h) throw new ErroArquivo('Não consegui montar a capa com esta tela.');
  const proporcao = LARGURA / ALTURA;
  const cw = Math.min(w, h * proporcao), ch = cw / proporcao;
  const sx = (w - cw) / 2, sy = (h - ch) * 0.35; // em fotos em pé, rostos costumam ficar mais para cima
  const canvas = document.createElement('canvas');
  canvas.width = LARGURA; canvas.height = ALTURA;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FEF6DF'; ctx.fillRect(0, 0, LARGURA, ALTURA);
  ctx.drawImage(fonte, sx, sy, cw, ch, 0, 0, LARGURA, ALTURA);
  fechar();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.86));
  if (!blob) throw new ErroArquivo('Não foi possível preparar a capa.');
  return new Uint8Array(await blob.arrayBuffer());
}
