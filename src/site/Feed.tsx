// “Nossas ações”: as fotos dos posts do Instagram em cartões, e a foto aberta (com as outras do mesmo post).
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Heart, Images, Instagram, Pencil, Plus, Share2, X } from 'lucide-react';
import { cx } from '../components/ui';
import { dataPost, type Publicacao } from './historias';
import type { Perfil } from './Stories';

const POR_VEZ = 9;

function primeiraLinha(t: string, max = 90) {
  const l = t.split('\n').find((x) => x.trim()) ?? '';
  return l.length > max ? l.slice(0, max - 1) + '…' : l;
}

export function GaleriaAcoes({ publicacoes, perfil, rotuloInstagram, rotuloMais, abrirId, editando, onEditar, onNova, onMover }: {
  publicacoes: Publicacao[]; perfil: Perfil; rotuloInstagram: string; rotuloMais: string; abrirId?: string | null;
  editando?: boolean; onEditar?: (id: string) => void; onNova?: () => void; onMover?: (id: string, delta: number) => void;
}) {
  const [aberta, setAberta] = useState<number | null>(null);
  const [mostrar, setMostrar] = useState(POR_VEZ);
  const pedida = useRef<string | null>(null);
  useEffect(() => {
    if (!abrirId || pedida.current === abrirId) return;
    const i = publicacoes.findIndex((p) => p.id === abrirId);
    if (i >= 0) { pedida.current = abrirId; setAberta(i); setMostrar((m) => Math.max(m, i + 1)); }
  }, [abrirId, publicacoes]);

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3" data-teste="publicacoes">
        {editando && onNova && (
          <li>
            <button type="button" data-edicao-ui data-teste="nova-publicacao" onClick={onNova}
              className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 rounded-[1.4rem] border-2 border-dashed border-sky-500 bg-sky-50 p-3 text-center text-sm font-bold text-sky-800 hover:bg-sky-100">
              <Plus className="h-8 w-8" />Novas fotos
            </button>
          </li>
        )}
        {publicacoes.slice(0, mostrar).map((p, k) => {
          const quando = dataPost(p.data);
          return (
            <li key={p.id} className="relative">
              <button type="button" onClick={() => setAberta(k)} aria-label={`Ver as fotos: ${primeiraLinha(p.legenda) || 'ação do projeto'}`} data-teste="abrir-publicacao"
                className="group block w-full rounded-[1.4rem] bg-white p-2 pb-3 text-left shadow-[0_3px_0_rgba(74,35,18,0.12)] ring-1 ring-terra-700/10 transition duration-200 hover:-translate-y-1 hover:shadow-[0_14px_28px_-14px_rgba(74,35,18,0.45)]">
                <span className="relative block aspect-[4/5] overflow-hidden rounded-[1rem] bg-creme-100">
                  <img src={p.fotos[0]} alt={p.alt || primeiraLinha(p.legenda, 140)} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
                  {p.fotos.length > 1 && <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-terra-900/75 px-2 py-1 text-[11px] font-bold leading-none text-creme-50"><Images className="h-3.5 w-3.5" aria-hidden="true" />{p.fotos.length}<span className="sr-only"> fotos</span></span>}
                </span>
                {(quando || p.legenda) && (
                  <span className="block px-1.5 pt-2.5">
                    {quando && <span className="block text-[11px] font-bold uppercase tracking-wider text-terra-500">{quando}</span>}
                    {p.legenda && <span className="mt-0.5 line-clamp-3 text-[0.92rem] font-medium leading-snug text-terra-800">{primeiraLinha(p.legenda, 140)}</span>}
                  </span>
                )}
              </button>
              {editando && (
                <div className="absolute inset-x-3 top-3 flex items-center gap-1" data-edicao-ui>
                  {onMover && <button type="button" onClick={() => onMover(p.id, -1)} disabled={k === 0} aria-label="Mover para antes" className="rounded-full bg-white/90 p-1 text-slate-800 shadow disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>}
                  {onMover && <button type="button" onClick={() => onMover(p.id, 1)} disabled={k === publicacoes.length - 1} aria-label="Mover para depois" className="rounded-full bg-white/90 p-1 text-slate-800 shadow disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>}
                  {onEditar && <button type="button" data-teste="editar-publicacao" onClick={() => onEditar(p.id)} aria-label="Editar estas fotos" className="ml-auto rounded-full bg-sky-600 p-1.5 text-white shadow hover:bg-sky-700"><Pencil className="h-3.5 w-3.5" /></button>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {publicacoes.length > mostrar && (
        <div className="mt-8 text-center">
          <button type="button" onClick={() => setMostrar(mostrar + POR_VEZ)} className="botao-chao rounded-full bg-white px-7 py-3 font-extrabold text-terra-800 ring-2 ring-inset ring-terra-700">{rotuloMais || 'Ver mais'}</button>
        </div>
      )}
      {aberta !== null && publicacoes[aberta] && (
        <JanelaFotos lista={publicacoes} indice={aberta} perfil={perfil} rotuloInstagram={rotuloInstagram} onFechar={() => setAberta(null)} onMudar={setAberta} />
      )}
    </>
  );
}

function JanelaFotos({ lista, indice, perfil, rotuloInstagram, onFechar, onMudar }: { lista: Publicacao[]; indice: number; perfil: Perfil; rotuloInstagram: string; onFechar: () => void; onMudar: (i: number) => void }) {
  const p = lista[indice];
  const [foto, setFoto] = useState(0);
  const [copiado, setCopiado] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const arraste = useRef<number | null>(null);
  const fechar = useRef(onFechar);
  fechar.current = onFechar;
  useEffect(() => setFoto(0), [indice]);

  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    const raiz = document.getElementById('root');
    const jaInerte = raiz?.hasAttribute('inert');
    document.body.style.overflow = 'hidden';
    if (raiz && !jaInerte) raiz.setAttribute('inert', '');
    caixa.current?.focus();
    return () => { document.body.style.overflow = overflow; if (raiz && !jaInerte) raiz.removeAttribute('inert'); antes?.focus?.(); };
  }, []);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechar.current(); }
      if ((e.target as HTMLElement).closest?.('input, textarea')) return;
      if (e.key === 'ArrowRight' && indice < lista.length - 1) { e.preventDefault(); e.stopPropagation(); onMudar(indice + 1); }
      if (e.key === 'ArrowLeft' && indice > 0) { e.preventDefault(); e.stopPropagation(); onMudar(indice - 1); }
    };
    window.addEventListener('keydown', tecla, true);
    return () => window.removeEventListener('keydown', tecla, true);
  }, [indice, lista.length, onMudar]);

  async function compartilhar() {
    const url = `${window.location.origin}/?post=${encodeURIComponent(p.id)}`;
    try {
      if (navigator.share) { await navigator.share({ title: perfil.nome, text: primeiraLinha(p.legenda, 120), url }); return; }
      await navigator.clipboard.writeText(url);
      setCopiado(true); setTimeout(() => setCopiado(false), 2500);
    } catch { /* cancelado */ }
  }

  const quando = dataPost(p.data);
  const botaoClaro = 'rounded-full bg-creme-100 p-2 text-terra-800 shadow hover:bg-white';

  return createPortal(
    <div className="foco-claro fixed inset-0 z-[75] flex items-center justify-center bg-terra-900/90 md:p-8" role="dialog" aria-modal="true" aria-label="Fotos das nossas ações" data-teste="janela-publicacao"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onFechar(); }}>
      <button type="button" onClick={onFechar} aria-label="Fechar" className={cx(botaoClaro, 'absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] z-20')} data-teste="fechar-publicacao"><X className="h-6 w-6" /></button>
      {indice > 0 && <button type="button" onClick={() => onMudar(indice - 1)} aria-label="Fotos anteriores" className={cx(botaoClaro, 'absolute left-3 top-1/2 z-10 hidden -translate-y-1/2 md:block')}><ChevronLeft className="h-6 w-6" /></button>}
      {indice < lista.length - 1 && <button type="button" onClick={() => onMudar(indice + 1)} aria-label="Próximas fotos" className={cx(botaoClaro, 'absolute right-3 top-1/2 z-10 hidden -translate-y-1/2 md:block')}><ChevronRight className="h-6 w-6" /></button>}

      <div ref={caixa} tabIndex={-1} className="flex h-full w-full flex-col overflow-y-auto bg-creme-50 outline-none focus-visible:outline-none md:h-auto md:max-h-[88vh] md:max-w-5xl md:flex-row md:overflow-hidden md:rounded-[1.75rem]">
        {/* fotos */}
        <div className="relative flex shrink-0 items-center justify-center bg-terra-900 md:min-w-0 md:flex-1"
          onPointerDown={(e) => { arraste.current = e.clientX; }}
          onPointerUp={(e) => { const x0 = arraste.current; arraste.current = null; if (x0 === null) return; const dx = e.clientX - x0; if (dx < -50 && foto < p.fotos.length - 1) setFoto(foto + 1); if (dx > 50 && foto > 0) setFoto(foto - 1); }}>
          <img key={p.fotos[foto]} src={p.fotos[foto]} alt={p.alt || primeiraLinha(p.legenda, 140)} className="max-h-[72vh] w-full select-none object-contain md:max-h-[88vh]" draggable={false} />
          {foto > 0 && <button type="button" onClick={() => setFoto(foto - 1)} aria-label="Foto anterior" className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-creme-100/90 p-1.5 text-terra-800 shadow hover:bg-white"><ChevronLeft className="h-5 w-5" /></button>}
          {foto < p.fotos.length - 1 && <button type="button" onClick={() => setFoto(foto + 1)} aria-label="Próxima foto" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-creme-100/90 p-1.5 text-terra-800 shadow hover:bg-white"><ChevronRight className="h-5 w-5" /></button>}
          {p.fotos.length > 1 && <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5" aria-hidden="true">{p.fotos.map((f, k) => <span key={f} className={cx('h-2 rounded-full transition-all', k === foto ? 'w-5 bg-sol-400' : 'w-2 bg-creme-100/60')} />)}</div>}
          {p.fotos.length > 1 && <p className="sr-only" aria-live="polite">Foto {foto + 1} de {p.fotos.length}</p>}
        </div>

        {/* texto e botões */}
        <div className="foco-escuro flex flex-col md:w-[360px] md:shrink-0">
          <div className="flex items-center gap-3 border-b border-terra-700/10 px-5 py-4">
            <img src={perfil.logo} alt="" className="h-11 w-11 shrink-0 rounded-full bg-creme-100 object-contain ring-1 ring-terra-700/10" />
            <div className="min-w-0 leading-tight">
              <p className="truncate font-titulo text-lg font-bold text-terra-800">{perfil.nome}</p>
              {quando && <p className="text-xs font-bold uppercase tracking-wider text-terra-500">{quando}</p>}
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 text-[0.95rem] leading-relaxed text-terra-800">
            {p.legenda ? <p className="whitespace-pre-line break-words">{p.legenda}</p> : <p className="text-terra-500">Sem legenda.</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-terra-700/10 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
            <Link to="/doe" onClick={onFechar} className="botao-chao inline-flex items-center gap-1.5 rounded-full bg-sol-500 px-4 py-2 text-sm font-extrabold text-terra-800"><Heart className="h-4 w-4 fill-current" />Quero ajudar</Link>
            <button type="button" onClick={compartilhar} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold text-terra-700 ring-1 ring-terra-700/20 hover:bg-creme-100">{copiado ? <><Check className="h-4 w-4 text-green-700" />Link copiado!</> : <><Share2 className="h-4 w-4" />Compartilhar</>}</button>
            {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold text-terra-700 ring-1 ring-terra-700/20 hover:bg-creme-100"><Instagram className="h-4 w-4" />{rotuloInstagram}</a>}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
