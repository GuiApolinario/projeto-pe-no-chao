// Publicações no jeito do perfil do Instagram: grade de fotos e a publicação aberta (com carrossel).
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Copy, Heart, Instagram, MessageCircle, Pencil, Plus, Send, X } from 'lucide-react';
import { cx } from '../components/ui';
import { dataPost, type Publicacao } from './historias';
import type { Perfil } from './Stories';

const POR_VEZ = 12;

function primeiraLinha(t: string, max = 90) {
  const l = t.split('\n').find((x) => x.trim()) ?? '';
  return l.length > max ? l.slice(0, max - 1) + '…' : l;
}

export function GradePublicacoes({ publicacoes, perfil, rotuloInstagram, abrirId, editando, onEditar, onNova, onMover }: {
  publicacoes: Publicacao[]; perfil: Perfil; rotuloInstagram: string; abrirId?: string | null;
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
      <ul className="grid grid-cols-3 gap-[3px] sm:gap-1" data-teste="publicacoes">
        {editando && onNova && (
          <li>
            <button type="button" data-edicao-ui data-teste="nova-publicacao" onClick={onNova}
              className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 border-2 border-dashed border-sky-500 bg-sky-50 p-2 text-center text-sm font-semibold text-sky-700 hover:bg-sky-100">
              <Plus className="h-8 w-8" />Nova publicação
            </button>
          </li>
        )}
        {publicacoes.slice(0, mostrar).map((p, k) => (
          <li key={p.id} className="relative">
            <button type="button" onClick={() => setAberta(k)} aria-label={`Ver publicação: ${primeiraLinha(p.legenda) || 'foto'}`} data-teste="abrir-publicacao"
              className="group relative block aspect-[4/5] w-full overflow-hidden bg-neutral-100">
              <img src={p.fotos[0]} alt={p.alt || primeiraLinha(p.legenda, 140)} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
              {p.fotos.length > 1 && <Copy className="absolute right-2 top-2 h-5 w-5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]" aria-hidden="true" />}
              {p.legenda && <span className="absolute inset-0 hidden items-end bg-gradient-to-t from-black/70 via-black/10 to-transparent p-3 text-left text-sm font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 md:flex"><span className="line-clamp-3">{p.legenda}</span></span>}
            </button>
            {editando && (
              <div className="absolute inset-x-1.5 top-1.5 flex items-center gap-1" data-edicao-ui>
                {onMover && <button type="button" onClick={() => onMover(p.id, -1)} disabled={k === 0} aria-label="Mover para antes" className="rounded-full bg-white/90 p-1 text-neutral-800 shadow disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>}
                {onMover && <button type="button" onClick={() => onMover(p.id, 1)} disabled={k === publicacoes.length - 1} aria-label="Mover para depois" className="rounded-full bg-white/90 p-1 text-neutral-800 shadow disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>}
                {onEditar && <button type="button" data-teste="editar-publicacao" onClick={() => onEditar(p.id)} aria-label="Editar publicação" className="ml-auto rounded-full bg-sky-600 p-1.5 text-white shadow hover:bg-sky-700"><Pencil className="h-3.5 w-3.5" /></button>}
              </div>
            )}
          </li>
        ))}
      </ul>
      {publicacoes.length > mostrar && (
        <div className="mt-6 text-center"><button type="button" onClick={() => setMostrar(mostrar + POR_VEZ)} className="rounded-lg bg-neutral-100 px-5 py-2 text-sm font-semibold text-neutral-900 hover:bg-neutral-200">Ver mais publicações</button></div>
      )}
      {aberta !== null && publicacoes[aberta] && (
        <JanelaPublicacao lista={publicacoes} indice={aberta} perfil={perfil} rotuloInstagram={rotuloInstagram} onFechar={() => setAberta(null)} onMudar={setAberta} />
      )}
    </>
  );
}

function JanelaPublicacao({ lista, indice, perfil, rotuloInstagram, onFechar, onMudar }: { lista: Publicacao[]; indice: number; perfil: Perfil; rotuloInstagram: string; onFechar: () => void; onMudar: (i: number) => void }) {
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

  const whats = perfil.whatsapp?.(`Olá! Vi a publicação “${primeiraLinha(p.legenda, 60)}” no site do ${perfil.nome}.`);
  const quando = dataPost(p.data);
  const usuario = perfil.usuario || perfil.nome;
  const cabecalho = (
    <div className="flex items-center gap-3">
      <img src={perfil.avatar} alt="" className="h-9 w-9 rounded-full bg-white object-cover ring-1 ring-neutral-200" />
      <p className="min-w-0 truncate text-sm"><span className="font-semibold text-neutral-900">{usuario}</span>
        {perfil.instagram && <> <span className="text-neutral-400">•</span> <a href={perfil.instagram} target="_blank" rel="noopener noreferrer" className="font-semibold text-ig-azul hover:text-neutral-900">Seguir</a></>}</p>
    </div>
  );

  return createPortal(
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 md:p-10" role="dialog" aria-modal="true" aria-label="Publicação" data-teste="janela-publicacao"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onFechar(); }}>
      <button type="button" onClick={onFechar} aria-label="Fechar" className="absolute right-3 top-3 z-10 hidden rounded-full p-1.5 text-white hover:bg-white/10 md:block"><X className="h-8 w-8" /></button>
      {indice > 0 && <button type="button" onClick={() => onMudar(indice - 1)} aria-label="Publicação anterior" className="absolute left-3 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-white p-2 text-neutral-900 shadow hover:bg-neutral-100 md:block"><ChevronLeft className="h-5 w-5" /></button>}
      {indice < lista.length - 1 && <button type="button" onClick={() => onMudar(indice + 1)} aria-label="Próxima publicação" className="absolute right-3 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-white p-2 text-neutral-900 shadow hover:bg-neutral-100 md:block"><ChevronRight className="h-5 w-5" /></button>}

      <div ref={caixa} tabIndex={-1} className="flex h-full w-full flex-col overflow-y-auto bg-white outline-none md:h-auto md:max-h-[88vh] md:max-w-5xl md:flex-row md:overflow-hidden md:rounded-md">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-ig-borda bg-white px-2 py-2 md:hidden">
          <button type="button" onClick={onFechar} aria-label="Voltar" className="rounded-full p-2 hover:bg-neutral-100"><ArrowLeft className="h-6 w-6" /></button>
          <p className="font-semibold">Publicação</p>
        </header>
        <div className="border-b border-ig-borda px-3 py-2.5 md:hidden">{cabecalho}</div>

        {/* fotos */}
        <div className="relative flex shrink-0 items-center justify-center bg-black md:min-w-0 md:flex-1"
          onPointerDown={(e) => { arraste.current = e.clientX; }}
          onPointerUp={(e) => { const x0 = arraste.current; arraste.current = null; if (x0 === null) return; const dx = e.clientX - x0; if (dx < -50 && foto < p.fotos.length - 1) setFoto(foto + 1); if (dx > 50 && foto > 0) setFoto(foto - 1); }}>
          <img key={p.fotos[foto]} src={p.fotos[foto]} alt={p.alt || primeiraLinha(p.legenda, 140)} className="max-h-[75vh] w-full select-none object-contain md:max-h-[88vh]" draggable={false} />
          {foto > 0 && <button type="button" onClick={() => setFoto(foto - 1)} aria-label="Foto anterior" className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-1 text-neutral-900 shadow hover:bg-white"><ChevronLeft className="h-5 w-5" /></button>}
          {foto < p.fotos.length - 1 && <button type="button" onClick={() => setFoto(foto + 1)} aria-label="Próxima foto" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-1 text-neutral-900 shadow hover:bg-white"><ChevronRight className="h-5 w-5" /></button>}
          {p.fotos.length > 1 && <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1" aria-hidden="true">{p.fotos.map((f, k) => <span key={f} className={cx('h-1.5 w-1.5 rounded-full', k === foto ? 'bg-white' : 'bg-white/45')} />)}</div>}
          {p.fotos.length > 1 && <p className="sr-only" aria-live="polite">Foto {foto + 1} de {p.fotos.length}</p>}
        </div>

        {/* legenda e ações */}
        <div className="flex flex-col md:w-[360px] md:shrink-0 md:border-l md:border-ig-borda">
          <div className="hidden border-b border-ig-borda px-4 py-3 md:block">{cabecalho}</div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 text-sm leading-relaxed text-neutral-900">
            {p.legenda ? <p className="whitespace-pre-line break-words"><span className="mr-1.5 font-semibold">{usuario}</span>{p.legenda}</p> : <p className="text-neutral-500">Sem legenda.</p>}
          </div>
          <div className="border-t border-ig-borda px-3 pb-4 pt-2">
            <div className="flex items-center gap-1">
              <Link to="/doe" onClick={onFechar} aria-label="Doar" title="Doar" className="rounded-full p-2 text-neutral-900 hover:text-marca-rosa"><Heart className="h-6 w-6" /></Link>
              {whats && <a href={whats} target="_blank" rel="noopener noreferrer" aria-label="Comentar pelo WhatsApp" title="Comentar pelo WhatsApp" className="rounded-full p-2 text-neutral-900 hover:text-neutral-500"><MessageCircle className="h-6 w-6 -scale-x-100" /></a>}
              <button type="button" onClick={compartilhar} aria-label="Compartilhar" title="Compartilhar" className="rounded-full p-2 text-neutral-900 hover:text-neutral-500">{copiado ? <Check className="h-6 w-6 text-green-600" /> : <Send className="h-6 w-6 -rotate-12" />}</button>
              {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-neutral-900 hover:bg-neutral-200"><Instagram className="h-4 w-4" />{rotuloInstagram}</a>}
            </div>
            {copiado && <p className="px-2 text-xs font-semibold text-green-700">Link copiado!</p>}
            {quando && <p className="px-2 pt-1 text-[11px] uppercase tracking-wide text-neutral-500">{quando}</p>}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
