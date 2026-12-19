// Stories no jeito do Instagram: destaques em círculos e visualizador em tela cheia
// (barrinhas de progresso, toque nas laterais para passar, segurar para pausar, arrastar para baixo para fechar).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ChartColumn, ChevronLeft, ChevronRight, HandHeart, Heart, Link2, Package, Pause, Pencil, Play, Plus, Send, Sun, Volume2, VolumeX, X, type LucideIcon } from 'lucide-react';
import { cx } from '../components/ui';
import { dinheiro } from '../lib/formato';
import { assinatura, duracaoMs, ehInterno, fundoDe, type DestaqueExibido, type IconeAuto, type ItemStory } from './historias';

export interface Perfil {
  nome: string;
  /** usuário do Instagram, sem @ */
  usuario?: string | null;
  avatar: string;
  /** link do WhatsApp já pronto (ou null) */
  whatsapp?: (texto: string) => string | null;
  instagram?: string | null;
  rotuloResponder?: string;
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

// ------------------------------------------------------------------ anel e capa
/** Anel colorido (story novo) ou cinza (já visto), com o espaço branco entre o anel e a foto. */
export function Anel({ visto, fino, children, className }: { visto?: boolean; fino?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cx('block rounded-full', fino ? 'p-[2px]' : 'p-[3px]', visto ? 'bg-neutral-300' : 'anel-story', className)}>
      <span className={cx('block h-full w-full overflow-hidden rounded-full bg-white', fino ? 'p-[2px]' : 'p-[3px]')}>{children}</span>
    </span>
  );
}

const ICONES: Record<IconeAuto, LucideIcon> = { quem: Sun, doe: Heart, precisamos: Package, voluntarios: HandHeart, transparencia: ChartColumn };

export function CapaDestaque({ d, avatar }: { d: DestaqueExibido; avatar: string }) {
  if (d.capa) return <img src={d.capa} alt="" loading="lazy" className="h-full w-full rounded-full object-cover" />;
  if (d.auto === 'quem') return <img src={avatar} alt="" className="h-full w-full rounded-full object-cover" />;
  const Ic = d.auto ? ICONES[d.auto] : null;
  const f = fundoDe(d.fundoCapa ?? d.itens.find((i) => i.tipo === 'texto')?.fundo);
  return (
    <span className={cx('flex h-full w-full items-center justify-center rounded-full', f.claro ? 'text-neutral-900' : 'text-white')} style={{ background: f.css }}>
      {Ic ? <Ic className="h-[42%] w-[42%]" strokeWidth={2.2} /> : <span className="font-titulo text-2xl font-extrabold">{d.titulo.slice(0, 1).toUpperCase()}</span>}
    </span>
  );
}

// ------------------------------------------------------------------ barra de destaques
export function BarraDestaques({ destaques, perfil, rotulo, editando, onEditar, onNovo }: {
  destaques: DestaqueExibido[]; perfil: Perfil; rotulo: (d: DestaqueExibido) => ReactNode;
  editando?: boolean; onEditar?: (id: string) => void; onNovo?: () => void;
}) {
  const st = useStories();
  const vistos = useVistos();
  if (!destaques.length && !editando) return null;
  return (
    <ul className="sem-barra -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 pt-1 sm:gap-5" aria-label="Destaques (stories)" data-teste="destaques">
      {destaques.map((d, k) => (
        <li key={d.id} className="flex w-[84px] shrink-0 snap-start flex-col items-center gap-1.5 sm:w-[92px]">
          <div className="relative">
            <button type="button" onClick={() => st?.abrir(destaques, k, perfil)} aria-label={`Ver o destaque ${d.titulo || 'sem nome'}`} data-teste="abrir-destaque"
              className="block h-[72px] w-[72px] rounded-full transition-transform active:scale-95 sm:h-[86px] sm:w-[86px]">
              <Anel visto={vistos.has(assinatura(d))} className="h-full w-full"><CapaDestaque d={d} avatar={perfil.avatar} /></Anel>
            </button>
            {editando && !d.auto && onEditar && (
              <button type="button" data-edicao-ui data-teste="editar-destaque" onClick={() => onEditar(d.id)} aria-label={`Editar o destaque ${d.titulo}`}
                className="absolute -right-1 -top-1 rounded-full bg-sky-600 p-1.5 text-white shadow ring-2 ring-white hover:bg-sky-700"><Pencil className="h-3.5 w-3.5" /></button>
            )}
          </div>
          <span className="w-full truncate text-center text-[11.5px] font-medium text-neutral-800 sm:text-xs">{rotulo(d)}</span>
        </li>
      ))}
      {editando && onNovo && (
        <li className="flex w-[84px] shrink-0 flex-col items-center gap-1.5 sm:w-[92px]">
          <button type="button" data-edicao-ui data-teste="novo-destaque" onClick={onNovo} aria-label="Novo destaque"
            className="flex h-[72px] w-[72px] items-center justify-center rounded-full border-2 border-dashed border-sky-500 bg-sky-50 text-sky-700 hover:bg-sky-100 sm:h-[86px] sm:w-[86px]"><Plus className="h-8 w-8" /></button>
          <span className="text-xs font-semibold text-sky-700">Novo</span>
        </li>
      )}
    </ul>
  );
}

// ------------------------------------------------------------------ visualizador
function Midia({ item, onPronto, videoRef, mudo, perfil }: { item: ItemStory; onPronto: () => void; videoRef: React.RefObject<HTMLVideoElement>; mudo: boolean; perfil: Perfil }) {
  if (item.tipo === 'foto' && item.src) return (
    <div className="absolute inset-0 bg-neutral-900">
      <img src={item.src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl" />
      <img src={item.src} alt={item.legenda || ''} onLoad={onPronto} onError={onPronto} className="relative h-full w-full object-contain" draggable={false} />
    </div>
  );
  if (item.tipo === 'video' && item.src) return (
    <div className="absolute inset-0 bg-black">
      <video ref={videoRef} key={item.src} src={item.src} muted={mudo} playsInline autoPlay preload="auto" onLoadedData={onPronto} onError={onPronto} className="h-full w-full object-contain" aria-label={item.legenda || 'Vídeo'} />
    </div>
  );
  const f = fundoDe(item.fundo);
  return (
    <div className={cx('absolute inset-0 flex flex-col items-center justify-center overflow-y-auto px-7 py-24 text-center', f.claro ? 'text-neutral-900' : 'text-white')} style={{ background: f.css }}>
      {item.avatar && <img src={perfil.avatar} alt="" className="mb-6 h-28 w-28 rounded-full bg-white object-cover shadow-xl ring-4 ring-white/90" />}
      {item.titulo && <p className={cx('font-titulo text-[clamp(1.7rem,6.5vw,2.5rem)] font-extrabold leading-[1.08]', !f.claro && 'drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)]')}>{item.titulo}</p>}
      {item.legenda && <p className={cx('mt-4 whitespace-pre-line font-medium leading-snug', item.titulo ? 'text-[1.06rem]' : 'text-[1.3rem] font-semibold', !f.claro && 'drop-shadow-[0_1px_4px_rgba(0,0,0,0.25)]')}>{item.legenda}</p>}
      {item.lista && (
        <ul className="mt-6 flex flex-wrap justify-center gap-2">
          {item.lista.map((x) => <li key={x} className="rounded-full bg-white px-4 py-2 text-[0.95rem] font-bold text-neutral-900 shadow-sm">{x}</li>)}
        </ul>
      )}
      {item.progresso && (
        <div className="mt-6 w-full max-w-[15rem]">
          <div className="h-3 overflow-hidden rounded-full bg-white/60 ring-2 ring-neutral-900/80"><div className="h-full rounded-full bg-marca-rosa" style={{ width: `${Math.min(100, (item.progresso.valor / item.progresso.meta) * 100)}%` }} /></div>
          <p className="mt-2 text-sm font-bold">{dinheiro(item.progresso.valor)} de {dinheiro(item.progresso.meta)}</p>
        </div>
      )}
    </div>
  );
}

function BotaoLink({ item, onSair }: { item: ItemStory; onSair: () => void }) {
  if (!item.link) return null;
  const cls = 'inline-flex max-w-full items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold uppercase tracking-wide text-ig-azul shadow-lg ring-1 ring-black/5 active:scale-95';
  const conteudo = <><Link2 className="h-4 w-4 shrink-0" /><span className="truncate">{item.link.rotulo}</span></>;
  return ehInterno(item.link.url)
    ? <Link to={item.link.url} onClick={onSair} className={cls} data-teste="link-story">{conteudo}</Link>
    : <a href={item.link.url} target="_blank" rel="noopener noreferrer" className={cls} data-teste="link-story">{conteudo}</a>;
}

export function VisualizadorStories({ destaques, inicio, perfil, onFechar }: { destaques: DestaqueExibido[]; inicio: number; perfil: Perfil; onFechar: () => void }) {
  const [pos, setPos] = useState({ d: Math.min(Math.max(0, inicio), destaques.length - 1), i: 0 });
  const [pausado, setPausado] = useState(false);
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

  const responder = perfil.whatsapp?.(`Olá! Vi o story “${destaque.titulo}” no site do ${perfil.nome}.`) ?? (perfil.usuario ? `https://ig.me/m/${perfil.usuario}` : null);
  const temMidiaEmBaixo = item.tipo !== 'texto' && !!item.legenda;
  const n = destaque.itens.length;

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-neutral-950" role="dialog" aria-modal="true" aria-label={`Stories: ${destaque.titulo}`} data-teste="stories">
      {/* computador: fechar no canto e setas para trocar de destaque */}
      <button type="button" onClick={() => fechar.current()} className="absolute right-4 top-4 z-20 hidden rounded-full p-2 text-white/90 hover:bg-white/10 md:block" aria-label="Fechar stories"><X className="h-8 w-8" /></button>
      <div ref={caixa} tabIndex={-1} className="relative h-[100dvh] w-full outline-none focus-visible:outline-none md:h-[min(92vh,880px)] md:w-auto md:aspect-[9/16]">
        {(pos.d > 0 || pos.i > 0) && <button type="button" onClick={voltar} aria-label="Anterior" className="absolute -left-14 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-neutral-900 shadow hover:bg-white md:block"><ChevronLeft className="h-6 w-6" /></button>}
        <button type="button" onClick={avancar} aria-label="Próximo" className="absolute -right-14 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-neutral-900 shadow hover:bg-white md:block"><ChevronRight className="h-6 w-6" /></button>

        <div className="relative h-full w-full touch-none select-none overflow-hidden bg-black md:rounded-xl"
          onPointerDown={aoPressionar} onPointerUp={aoSoltar} onPointerCancel={aoCancelar} onPointerLeave={aoCancelar} onContextMenu={(e) => e.preventDefault()}>
          <Midia key={`${pos.d}-${pos.i}`} item={item} onPronto={() => setPronto(true)} videoRef={video} mudo={mudo} perfil={perfil} />

          {/* topo: barrinhas e quem postou */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-black/55 via-black/20 to-transparent px-2 pb-10 pt-[max(0.5rem,env(safe-area-inset-top))]">
            <div className="flex gap-1" aria-hidden="true">
              {destaque.itens.map((it, k) => (
                <span key={it.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35">
                  <span className="block h-full rounded-full bg-white" style={{ width: k < pos.i ? '100%' : k === pos.i ? `${progresso * 100}%` : '0%' }} />
                </span>
              ))}
            </div>
            <div className="mt-2.5 flex items-center gap-2 px-1">
              <img src={perfil.avatar} alt="" className="h-8 w-8 shrink-0 rounded-full bg-white object-cover ring-1 ring-white/50" />
              <p className="min-w-0 truncate text-sm text-white"><span className="font-semibold">{perfil.usuario || perfil.nome}</span> <span className="text-white/75">· {destaque.titulo}</span></p>
              <div className="pointer-events-auto ml-auto flex shrink-0 items-center">
                {item.tipo === 'video' && <button type="button" onClick={() => setMudo((m) => !m)} className="rounded-full p-2 text-white hover:bg-white/10" aria-label={mudo ? 'Ligar o som' : 'Desligar o som'}>{mudo ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}</button>}
                <button type="button" onClick={() => setPausado((p) => !p)} className="rounded-full p-2 text-white hover:bg-white/10" aria-label={pausado ? 'Continuar' : 'Pausar'} data-teste="pausar-story">{pausado ? <Play className="h-5 w-5 fill-white" /> : <Pause className="h-5 w-5 fill-white" />}</button>
                <button type="button" onClick={() => fechar.current()} className="rounded-full p-2 text-white hover:bg-white/10 md:hidden" aria-label="Fechar stories" data-teste="fechar-story"><X className="h-6 w-6" /></button>
              </div>
            </div>
          </div>

          {!pronto && <div className="absolute inset-0 z-[5] flex items-center justify-center"><span className="h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white" /></div>}

          {/* base: legenda, link e resposta */}
          <div className={cx('absolute inset-x-0 bottom-0 z-10 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-16', (temMidiaEmBaixo || responder) && 'bg-gradient-to-t from-black/65 via-black/25 to-transparent')}>
            {(item.link || temMidiaEmBaixo) && (
              <div className="mb-4 flex flex-col items-center gap-3 px-2 text-center">
                {item.link && <BotaoLink item={item} onSair={() => fechar.current()} />}
                {temMidiaEmBaixo && <p className="max-w-full whitespace-pre-line rounded-xl bg-black/45 px-3 py-1.5 text-[0.95rem] font-medium leading-snug text-white">{item.legenda}</p>}
              </div>
            )}
            <div className="flex items-center gap-3">
              {responder
                ? <a href={responder} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate rounded-full border border-white/70 px-4 py-2.5 text-sm text-white/90 hover:bg-white/10" data-teste="responder-story">{perfil.rotuloResponder || 'Enviar mensagem…'}</a>
                : <span className="flex-1" />}
              <Link to="/doe" onClick={() => fechar.current()} className="rounded-full p-1.5 text-white hover:bg-white/10" aria-label="Doar"><Heart className="h-7 w-7" /></Link>
              {perfil.instagram && <a href={perfil.instagram} target="_blank" rel="noopener noreferrer" className="rounded-full p-1.5 text-white hover:bg-white/10" aria-label="Abrir o Instagram do projeto"><Send className="h-6 w-6 -rotate-12" /></a>}
            </div>
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{`${destaque.titulo}: tela ${pos.i + 1} de ${n}. ${item.titulo ?? ''} ${item.legenda ?? ''} ${(item.lista ?? []).join(', ')}`}</p>
    </div>,
    document.body,
  );
}
