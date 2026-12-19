// Histórias do projeto: cartões na página inicial e a história aberta em tela cheia
// (barrinhas de tempo, toque nas laterais para passar, segurar para pausar, arrastar para baixo para fechar).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowRight, ChartColumn, Check, ChevronLeft, ChevronRight, HandHeart, Heart, Package, Pause, Pencil, Play, Plus, Share2, Sun, Volume2, VolumeX, X, type LucideIcon } from 'lucide-react';
import { cx } from '../components/ui';
import { dinheiro } from '../lib/formato';
import { assinatura, duracaoMs, ehInterno, fundoDe, type DestaqueExibido, type IconeAuto, type ItemStory } from './historias';
import { Pe } from './marca';

export interface Perfil {
  nome: string;
  /** usuário do Instagram, sem @ */
  usuario?: string | null;
  /** logotipo (o sol com o pezinho) */
  logo: string;
  /** link do WhatsApp já pronto (ou null) */
  whatsapp?: (texto: string) => string | null;
  instagram?: string | null;
}

// ------------------------------------------------------------------ “já vi”
const CHAVE_VISTOS = 'pnc-stories-vistos';
function lerVistos(): string[] { try { const v = JSON.parse(localStorage.getItem(CHAVE_VISTOS) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; } }
const ouvintes = new Set<() => void>();
function marcarVisto(d: DestaqueExibido) {
  const a = assinatura(d);
  const l = lerVistos();
  if (l.includes(a)) return;
  try { localStorage.setItem(CHAVE_VISTOS, JSON.stringify([...l.filter((x) => !x.startsWith(`${d.id}:`)), a].slice(-120))); } catch { /* sem armazenamento */ }
  ouvintes.forEach((f) => f());
}
export function useVistos() {
  const [v, setV] = useState(lerVistos);
  useEffect(() => { const f = () => setV(lerVistos()); ouvintes.add(f); return () => { ouvintes.delete(f); }; }, []);
  return useMemo(() => new Set(v), [v]);
}

// ------------------------------------------------------------------ contexto: abrir de qualquer lugar da página
interface StoriesCtxValor { abrir: (lista: DestaqueExibido[], indice: number, perfil: Perfil) => void }
const StoriesCtx = createContext<StoriesCtxValor | null>(null);
export const useStories = () => useContext(StoriesCtx);

export function ProvedorStories({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<{ lista: DestaqueExibido[]; indice: number; perfil: Perfil } | null>(null);
  const valor = useMemo(() => ({ abrir: (lista: DestaqueExibido[], indice: number, perfil: Perfil) => setEstado({ lista, indice, perfil }) }), []);
  return (
    <StoriesCtx.Provider value={valor}>
      {children}
      {estado && <VisualizadorStories destaques={estado.lista} inicio={estado.indice} perfil={estado.perfil} onFechar={() => setEstado(null)} />}
    </StoriesCtx.Provider>
  );
}

// ------------------------------------------------------------------ cartões
const ICONES: Record<IconeAuto, LucideIcon> = { quem: Sun, doe: Heart, precisamos: Package, voluntarios: HandHeart, transparencia: ChartColumn };

/** Capa do cartão: a foto escolhida pela equipe ou, nas histórias montadas com o texto do site, um fundo com ícone. */
export function CapaHistoria({ d, logo }: { d: DestaqueExibido; logo: string }) {
  if (d.capa) return <img src={d.capa} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />;
  const primeira = d.itens.find((i) => i.tipo === 'foto' && i.src);
  if (primeira?.src) return <img src={primeira.src} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />;
  const texto = d.itens.find((i) => i.tipo === 'texto');
  const f = fundoDe(d.fundoCapa ?? texto?.fundo);
  const cor = f.claro ? 'text-terra-800' : 'text-creme-100';
  if (d.auto === 'quem') return (
    <span className="flex h-full w-full items-center justify-center" style={{ background: f.css }}>
      <img src={logo} alt="" className="aspect-square h-auto w-[64%] rounded-full bg-creme-100 object-contain shadow-[0_6px_0_rgba(74,35,18,0.85)]" />
    </span>
  );
  const Ic = d.auto ? ICONES[d.auto] : null;
  return (
    <span className={cx('relative flex h-full w-full items-center justify-center overflow-hidden p-3 text-center', cor)} style={{ background: f.css }}>
      <Pe cor="currentColor" espelhar className="absolute -bottom-3 -left-2 h-[46%] w-auto -rotate-[18deg] opacity-[0.14]" />
      {Ic ? <Ic className="relative h-[34%] w-[34%]" strokeWidth={2.2} /> : <span className="relative line-clamp-5 font-titulo text-[1.05rem] font-bold leading-tight">{texto?.titulo || texto?.legenda || d.titulo}</span>}
    </span>
  );
}

/** Histórias na página: cartões em pé, com selo “Nova” no que a pessoa ainda não viu. */
export function CartoesHistorias({ destaques, perfil, rotulo, editando, onEditar, onNovo }: {
  destaques: DestaqueExibido[]; perfil: Perfil; rotulo: (d: DestaqueExibido) => ReactNode;
  editando?: boolean; onEditar?: (id: string) => void; onNovo?: () => void;
}) {
  const st = useStories();
  const vistos = useVistos();
  if (!destaques.length && !editando) return null;
  return (
    <ul className="sem-barra -mx-4 flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 pb-3 pt-1 sm:gap-4 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-5 lg:overflow-visible lg:px-0" aria-label="Histórias" data-teste="destaques">
      {destaques.map((d, k) => {
        const visto = vistos.has(assinatura(d));
        return (
          <li key={d.id} className="w-[138px] shrink-0 snap-start sm:w-[160px] lg:w-auto">
            <div className="relative">
              <button type="button" onClick={() => st?.abrir(destaques, k, perfil)} aria-label={`Ver a história ${d.titulo || 'sem nome'}${visto ? '' : ' (nova)'}`} data-teste="abrir-destaque"
                className="group relative block aspect-[3/4] w-full overflow-hidden rounded-[1.4rem] bg-creme-200 shadow-[0_3px_0_rgba(74,35,18,0.18)] ring-1 ring-terra-700/10 transition duration-200 hover:-translate-y-1 hover:shadow-[0_12px_24px_-12px_rgba(74,35,18,0.5)]">
                <CapaHistoria d={d} logo={perfil.logo} />
                <span className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-creme-100/95 text-terra-800 shadow transition group-hover:scale-110" aria-hidden="true"><Play className="ml-0.5 h-4 w-4 fill-current" /></span>
                {!visto && <span className="absolute left-2.5 top-2.5 rounded-full bg-sol-500 px-2.5 py-1 text-[10px] font-extrabold uppercase leading-none tracking-wider text-terra-800 shadow-sm" data-teste="historia-nova">Nova</span>}
              </button>
              {editando && !d.auto && onEditar && (
                <button type="button" data-edicao-ui data-teste="editar-destaque" onClick={() => onEditar(d.id)} aria-label={`Editar a história ${d.titulo}`}
                  className="absolute -right-1.5 -top-1.5 rounded-full bg-sky-600 p-2 text-white shadow ring-2 ring-white hover:bg-sky-700"><Pencil className="h-4 w-4" /></button>
              )}
            </div>
            <p className="mt-2.5 px-1 font-titulo text-[1.05rem] font-bold leading-tight text-terra-800">{rotulo(d)}</p>
            <p className="px-1 text-xs font-medium text-terra-500">{d.itens.length} {d.itens.length === 1 ? 'tela' : 'telas'}</p>
          </li>
        );
      })}
      {editando && onNovo && (
        <li className="w-[138px] shrink-0 sm:w-[160px] lg:w-auto">
          <button type="button" data-edicao-ui data-teste="novo-destaque" onClick={onNovo} aria-label="Nova história"
            className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 rounded-[1.4rem] border-2 border-dashed border-sky-500 bg-sky-50 p-3 text-center text-sm font-bold text-sky-800 hover:bg-sky-100"><Plus className="h-8 w-8" />Nova história</button>
        </li>
      )}
    </ul>
  );
}

// ------------------------------------------------------------------ visualizador
function Midia({ item, onPronto, videoRef, mudo, perfil }: { item: ItemStory; onPronto: () => void; videoRef: React.RefObject<HTMLVideoElement>; mudo: boolean; perfil: Perfil }) {
  if (item.tipo === 'foto' && item.src) return (
    <div className="absolute inset-0 bg-terra-900">
      <img src={item.src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl" />
      <img src={item.src} alt={item.legenda || ''} onLoad={onPronto} onError={onPronto} className="relative h-full w-full object-contain" draggable={false} />
    </div>
  );
  if (item.tipo === 'video' && item.src) return (
    <div className="absolute inset-0 bg-terra-900">
      <video ref={videoRef} key={item.src} src={item.src} muted={mudo} playsInline autoPlay preload="auto" onLoadedData={onPronto} onError={onPronto} className="h-full w-full object-contain" aria-label={item.legenda || 'Vídeo'} />
    </div>
  );
  const f = fundoDe(item.fundo);
  return (
    <div className={cx('absolute inset-0 flex flex-col items-center justify-center overflow-hidden overflow-y-auto px-7 py-24 text-center', f.claro ? 'text-terra-800' : 'text-creme-50')} style={{ background: f.css }}>
      <Pe cor="currentColor" className="pointer-events-none absolute -bottom-10 -right-8 h-56 w-auto rotate-[20deg] opacity-[0.08]" />
      {item.logo && <img src={perfil.logo} alt="" className="relative mb-6 h-32 w-32 rounded-full bg-creme-100 object-contain shadow-[0_8px_0_rgba(74,35,18,0.85)]" />}
      {item.titulo && <p className="relative font-titulo text-[clamp(1.7rem,6.5vw,2.5rem)] font-extrabold leading-[1.08]">{item.titulo}</p>}
      {item.legenda && <p className={cx('relative mt-4 whitespace-pre-line font-medium leading-snug', item.titulo ? 'text-[1.06rem]' : 'text-[1.3rem] font-semibold')}>{item.legenda}</p>}
      {item.lista && (
        <ul className="relative mt-6 flex flex-wrap justify-center gap-2">
          {item.lista.map((x) => <li key={x} className={cx('rounded-full px-4 py-2 text-[0.95rem] font-bold shadow-sm', f.claro ? 'bg-terra-700 text-creme-50' : 'bg-creme-100 text-terra-800')}>{x}</li>)}
        </ul>
      )}
      {item.progresso && (
        <div className="relative mt-6 w-full max-w-[15rem]">
          <div className="h-4 overflow-hidden rounded-full bg-creme-50/70 ring-2 ring-terra-800"><div className="h-full rounded-full bg-terra-700" style={{ width: `${Math.min(100, (item.progresso.valor / item.progresso.meta) * 100)}%` }} /></div>
          <p className="mt-2 text-sm font-bold">{dinheiro(item.progresso.valor)} de {dinheiro(item.progresso.meta)}</p>
        </div>
      )}
    </div>
  );
}

function BotaoLink({ item, onSair }: { item: ItemStory; onSair: () => void }) {
  if (!item.link) return null;
  const cls = 'botao-chao inline-flex max-w-full items-center gap-2 rounded-full bg-sol-500 px-5 py-3 text-[0.95rem] font-extrabold text-terra-800 [--chao:#1E0D05]';
  const conteudo = <><span className="truncate">{item.link.rotulo}</span><ArrowRight className="h-4 w-4 shrink-0" /></>;
  return ehInterno(item.link.url)
    ? <Link to={item.link.url} onClick={onSair} className={cls} data-teste="link-story">{conteudo}</Link>
    : <a href={item.link.url} target="_blank" rel="noopener noreferrer" className={cls} data-teste="link-story">{conteudo}</a>;
}

export function VisualizadorStories({ destaques, inicio, perfil, onFechar, semCompartilhar }: { destaques: DestaqueExibido[]; inicio: number; perfil: Perfil; onFechar: () => void; semCompartilhar?: boolean }) {
  const [pos, setPos] = useState({ d: Math.min(Math.max(0, inicio), destaques.length - 1), i: 0 });
  const [pausado, setPausado] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [mudo, setMudo] = useState(true);
  const [progresso, setProgresso] = useState(0);
  const decorrido = useRef(0);
  const video = useRef<HTMLVideoElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const toque = useRef<{ x: number; y: number; segurou: boolean; timer: number } | null>(null);
  const destaque = destaques[pos.d];
  const item = destaque?.itens[pos.i];

  const fechar = useRef(onFechar);
  fechar.current = onFechar;

  const avancar = useCallback(() => setPos((p) => {
    const d = destaques[p.d];
    if (p.i < d.itens.length - 1) return { d: p.d, i: p.i + 1 };
    if (p.d < destaques.length - 1) return { d: p.d + 1, i: 0 };
    queueMicrotask(() => fechar.current());
    return p;
  }), [destaques]);
  const voltar = useCallback(() => setPos((p) => {
    if (p.i > 0) return { d: p.d, i: p.i - 1 };
    if (p.d > 0) return { d: p.d - 1, i: 0 };
    decorrido.current = 0; setProgresso(0);
    if (video.current) video.current.currentTime = 0;
    return p;
  }), []);
  const proximoDestaque = useCallback(() => setPos((p) => {
    if (p.d < destaques.length - 1) return { d: p.d + 1, i: 0 };
    queueMicrotask(() => fechar.current());
    return p;
  }), [destaques.length]);
  const destaqueAnterior = useCallback(() => setPos((p) => (p.d > 0 ? { d: p.d - 1, i: 0 } : p)), []);

  // nova tela: zera o tempo e espera a foto/vídeo carregar
  useEffect(() => { decorrido.current = 0; setProgresso(0); setPronto(item?.tipo === 'texto'); }, [pos.d, pos.i, item?.tipo]);
  useEffect(() => { if (destaque) marcarVisto(destaque); }, [destaque]);

  // relógio da tela (fotos e textos) e acompanhamento do vídeo
  useEffect(() => {
    if (!item || !pronto || pausado) return;
    let raf = 0;
    if (item.tipo === 'video') {
      const v = video.current;
      if (!v) return;
      v.play().catch(() => { /* o navegador pode bloquear; o toque retoma */ });
      const tick = () => { if (v.duration) setProgresso(v.currentTime / v.duration); raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
      const fim = () => avancar();
      v.addEventListener('ended', fim);
      return () => { cancelAnimationFrame(raf); v.removeEventListener('ended', fim); v.pause(); };
    }
    const dur = duracaoMs(item);
    let ultimo = performance.now();
    const tick = (agora: number) => {
      decorrido.current += agora - ultimo; ultimo = agora;
      const p = decorrido.current / dur;
      if (p >= 1) { avancar(); return; }
      setProgresso(p);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [item, pronto, pausado, avancar]);

  // carrega a próxima foto antes
  useEffect(() => {
    const prox = destaque?.itens[pos.i + 1] ?? destaques[pos.d + 1]?.itens[0];
    if (prox?.tipo === 'foto' && prox.src) { const im = new Image(); im.src = prox.src; }
  }, [pos, destaque, destaques]);

  // teclado, rolagem da página e foco (o resto da página fica inerte enquanto o story está aberto)
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    const raiz = document.getElementById('root');
    const jaInerte = raiz?.hasAttribute('inert');
    document.body.style.overflow = 'hidden';
    if (raiz && !jaInerte) raiz.setAttribute('inert', '');
    caixa.current?.focus();
    const oculto = () => { if (document.hidden) setPausado(true); };
    document.addEventListener('visibilitychange', oculto);
    return () => {
      document.body.style.overflow = overflow;
      if (raiz && !jaInerte) raiz.removeAttribute('inert');
      document.removeEventListener('visibilitychange', oculto);
      antes?.focus?.();
    };
  }, []);
  useEffect(() => {
    // na captura da janela: chega antes das outras janelas abertas (ex.: o editor do modo edição) e não deixa o Esc fechá-las junto
    const tecla = (e: KeyboardEvent) => {
      const usada = () => { e.preventDefault(); e.stopPropagation(); };
      if (e.key === 'Escape') { usada(); fechar.current(); }
      else if (e.key === 'ArrowRight') { usada(); avancar(); }
      else if (e.key === 'ArrowLeft') { usada(); voltar(); }
      else if (e.key === ' ' && !(e.target as HTMLElement).closest?.('a, button')) { usada(); setPausado((p) => !p); }
    };
    window.addEventListener('keydown', tecla, true);
    return () => window.removeEventListener('keydown', tecla, true);
  }, [avancar, voltar]);

  if (!destaque || !item) return null;

  const ignorar = (e: React.PointerEvent) => !!(e.target as HTMLElement).closest('a, button, input, textarea');
  function aoPressionar(e: React.PointerEvent) {
    if (ignorar(e) || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const t = { x: e.clientX, y: e.clientY, segurou: false, timer: 0 };
    t.timer = window.setTimeout(() => { t.segurou = true; setPausado(true); }, 220);
    toque.current = t;
  }
  function aoSoltar(e: React.PointerEvent) {
    const t = toque.current;
    toque.current = null;
    if (!t) return;
    clearTimeout(t.timer);
    const dx = e.clientX - t.x, dy = e.clientY - t.y;
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) { fechar.current(); return; }
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy)) { if (t.segurou) setPausado(false); if (dx < 0) proximoDestaque(); else destaqueAnterior(); return; }
    if (t.segurou) { setPausado(false); return; }
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.3) voltar(); else avancar();
  }
  function aoCancelar() { const t = toque.current; toque.current = null; if (t) { clearTimeout(t.timer); if (t.segurou) setPausado(false); } }

  async function compartilhar() {
    const url = `${window.location.origin}/?story=${encodeURIComponent(destaque.id.replace(/^auto-/, ''))}`;
    setPausado(true);
    try {
      if (navigator.share) { await navigator.share({ title: `${destaque.titulo} · ${perfil.nome}`, url }); return; }
      await navigator.clipboard.writeText(url);
      setCopiado(true); setTimeout(() => setCopiado(false), 2500);
    } catch { /* cancelado ou sem permissão */ }
  }

  const temLegenda = item.tipo !== 'texto' && !!item.legenda;
  const n = destaque.itens.length;
  const botaoTopo = 'rounded-full p-2 text-creme-50 hover:bg-creme-100/15';

  return createPortal(
    <div className="foco-claro fixed inset-0 z-[80] flex items-center justify-center bg-terra-900" role="dialog" aria-modal="true" aria-label={`História: ${destaque.titulo}`} data-teste="stories">
      {/* computador: fechar no canto e setas para passar */}
      <button type="button" onClick={() => fechar.current()} className="absolute right-4 top-4 z-20 hidden rounded-full bg-creme-100 p-2 text-terra-800 shadow hover:bg-white md:block" aria-label="Fechar a história"><X className="h-6 w-6" /></button>
      <div ref={caixa} tabIndex={-1} className="relative h-[100dvh] w-full outline-none focus-visible:outline-none md:h-[min(90vh,860px)] md:w-auto md:aspect-[9/16]">
        {(pos.d > 0 || pos.i > 0) && <button type="button" onClick={voltar} aria-label="Anterior" className="absolute -left-16 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-creme-100 p-2 text-terra-800 shadow hover:bg-white md:block"><ChevronLeft className="h-6 w-6" /></button>}
        <button type="button" onClick={avancar} aria-label="Próximo" className="absolute -right-16 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-creme-100 p-2 text-terra-800 shadow hover:bg-white md:block"><ChevronRight className="h-6 w-6" /></button>

        <div className="relative h-full w-full touch-none select-none overflow-hidden bg-terra-900 md:rounded-[1.75rem] md:ring-4 md:ring-sol-500"
          onPointerDown={aoPressionar} onPointerUp={aoSoltar} onPointerCancel={aoCancelar} onPointerLeave={aoCancelar} onContextMenu={(e) => e.preventDefault()}>
          <Midia key={`${pos.d}-${pos.i}`} item={item} onPronto={() => setPronto(true)} videoRef={video} mudo={mudo} perfil={perfil} />

          {/* topo: barrinhas de tempo, nome da história e botões */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-terra-900/80 via-terra-900/30 to-transparent px-3 pb-12 pt-[max(0.65rem,env(safe-area-inset-top))]">
            <div className="flex gap-1" aria-hidden="true">
              {destaque.itens.map((it, k) => (
                <span key={it.id} className="h-1 flex-1 overflow-hidden rounded-full bg-creme-100/35">
                  <span className="block h-full rounded-full bg-sol-400" style={{ width: k < pos.i ? '100%' : k === pos.i ? `${progresso * 100}%` : '0%' }} />
                </span>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2.5">
              <img src={perfil.logo} alt="" className="h-10 w-10 shrink-0 rounded-full bg-creme-100 object-contain" />
              <div className="min-w-0 leading-tight">
                <p className="truncate font-titulo text-lg font-bold text-white">{destaque.titulo}</p>
                <p className="truncate text-xs font-medium text-creme-100/85">{perfil.nome} · {pos.i + 1} de {n}</p>
              </div>
              <div className="pointer-events-auto ml-auto flex shrink-0 items-center">
                {item.tipo === 'video' && <button type="button" onClick={() => setMudo((m) => !m)} className={botaoTopo} aria-label={mudo ? 'Ligar o som' : 'Desligar o som'}>{mudo ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}</button>}
                {!semCompartilhar && <button type="button" onClick={compartilhar} className={botaoTopo} aria-label="Compartilhar esta história" data-teste="compartilhar-story">{copiado ? <Check className="h-5 w-5 text-sol-300" /> : <Share2 className="h-5 w-5" />}</button>}
                <button type="button" onClick={() => setPausado((p) => !p)} className={botaoTopo} aria-label={pausado ? 'Continuar' : 'Pausar'} data-teste="pausar-story">{pausado ? <Play className="h-5 w-5 fill-current" /> : <Pause className="h-5 w-5 fill-current" />}</button>
                <button type="button" onClick={() => fechar.current()} className={cx(botaoTopo, 'md:hidden')} aria-label="Fechar a história" data-teste="fechar-story"><X className="h-6 w-6" /></button>
              </div>
            </div>
            {copiado && <p className="mt-2 text-right text-xs font-bold text-sol-300" role="status">Link copiado!</p>}
          </div>

          {!pronto && <div className="absolute inset-0 z-[5] flex items-center justify-center"><span className="h-10 w-10 animate-spin rounded-full border-4 border-creme-100/30 border-t-sol-400" /></div>}

          {/* base: legenda e botão */}
          {(item.link || temLegenda) && (
            <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-3 bg-gradient-to-t from-terra-900/80 via-terra-900/30 to-transparent px-4 pb-[max(1.4rem,env(safe-area-inset-bottom))] pt-16 text-center">
              {temLegenda && <p className="max-w-full whitespace-pre-line rounded-2xl bg-terra-900/65 px-4 py-2 text-[0.95rem] font-medium leading-snug text-creme-50">{item.legenda}</p>}
              {item.link && <BotaoLink item={item} onSair={() => fechar.current()} />}
            </div>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{`${destaque.titulo}: tela ${pos.i + 1} de ${n}. ${item.titulo ?? ''} ${item.legenda ?? ''} ${(item.lista ?? []).join(', ')}`}</p>
    </div>,
    document.body,
  );
}
