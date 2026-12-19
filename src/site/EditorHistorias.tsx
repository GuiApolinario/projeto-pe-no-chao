// Modo edição: criar e mudar as histórias (stories) e as fotos das ações (publicações), sem programar.
// Nada vai ao ar aqui: “Concluir” mostra na página e o botão “Salvar” da barra azul publica tudo de uma vez.
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Eye, Film, ImagePlus, Loader2, Star, Trash2, Type } from 'lucide-react';
import { Aviso, AreaTexto, Modal, Rotulo, Texto, cx } from '../components/ui';
import { ErroArquivo } from '../prestacao/imagem';
import { FUNDOS, LIMITES, ehVideo, fundoDe, linkSeguro, novoId, type Destaque, type DestaqueExibido, type ItemStory, type Publicacao } from './historias';
import { ehArquivoDeVideo, gerarCapa, prepararFotoFeed, prepararFotoStory, prepararVideo } from './midia';
import { usePerfil } from './perfil';
import { VisualizadorStories } from './Stories';

export interface ApoioMidia {
  /** endereço para mostrar (prévia local enquanto não foi publicado) */
  previa: (src: string) => string;
  /** guarda o arquivo para ir junto no próximo “Salvar” */
  registrar: (src: string, bytes: Uint8Array, tipo: string) => void;
}

const mover = <T,>(l: T[], i: number, d: number): T[] => { const j = i + d; if (j < 0 || j >= l.length) return l; const c = [...l]; [c[i], c[j]] = [c[j], c[i]]; return c; };
const mensagem = (e: unknown) => (e instanceof ErroArquivo ? e.message : 'Não foi possível usar este arquivo.');
const btn = 'inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-slate-300 hover:bg-slate-50 disabled:opacity-40';
const btnEscuro = 'inline-flex items-center justify-center gap-1.5 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-40';

function Miniatura({ item, previa, ativo, onClick, capa, grande }: { item: ItemStory; previa: (s: string) => string; ativo: boolean; onClick: () => void; capa: boolean; grande?: boolean }) {
  const f = fundoDe(item.fundo);
  return (
    <button type="button" onClick={onClick} aria-pressed={grande ? undefined : ativo} aria-label={grande ? 'Ver como vai ficar' : undefined} data-teste={grande ? undefined : 'tela-story'}
      className={cx('relative aspect-[9/16] shrink-0 overflow-hidden rounded-lg bg-slate-200 ring-offset-2 transition', grande ? 'w-full' : 'w-[72px]', ativo ? 'ring-[3px] ring-sky-500' : 'ring-1 ring-slate-300 hover:ring-slate-400')}>
      {item.tipo === 'foto' && item.src && <img src={previa(item.src)} alt="" className="h-full w-full object-cover" />}
      {item.tipo === 'video' && item.src && <><video src={previa(item.src)} muted preload="metadata" className="h-full w-full object-cover" /><Film className="absolute bottom-1 right-1 h-4 w-4 text-white drop-shadow" /></>}
      {item.tipo === 'texto' && <span className={cx('flex h-full w-full items-center justify-center text-center font-bold leading-tight', grande ? 'p-3 text-base' : 'p-1 text-[9px]', f.claro ? 'text-slate-900' : 'text-white')} style={{ background: f.css }}>{(item.titulo || item.legenda || 'Texto').slice(0, grande ? 120 : 40)}</span>}
      {grande && item.legenda && item.tipo !== 'texto' && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 pt-6 text-left text-[11px] font-medium leading-snug text-white">{item.legenda}</span>}
      {capa && <Star className="absolute left-1 top-1 h-4 w-4 fill-amber-300 text-amber-500 drop-shadow" aria-label="Capa" />}
    </button>
  );
}

function CamposLink({ item, mudar }: { item: ItemStory; mudar: (i: Partial<ItemStory>) => void }) {
  const l = item.link ?? { rotulo: '', url: '' };
  return (
    <fieldset className="rounded-2xl bg-slate-50 p-3">
      <legend className="px-1 text-xs font-semibold text-slate-600">Botão de link (opcional)</legend>
      <div className="grid gap-2 sm:grid-cols-[1fr_1.4fr]">
        <Rotulo texto="Texto do botão"><Texto value={l.rotulo} maxLength={LIMITES.rotuloLink} onChange={(e) => mudar({ link: { ...l, rotulo: e.target.value } })} placeholder="Ex.: Quero doar" data-teste="link-rotulo" /></Rotulo>
        <Rotulo texto="Para onde leva" ajuda="Uma página do site (/doe, /contato) ou um endereço https://…"><Texto value={l.url} maxLength={LIMITES.url} onChange={(e) => mudar({ link: { ...l, url: e.target.value } })} placeholder="/doe" data-teste="link-url" /></Rotulo>
      </div>
    </fieldset>
  );
}

// ------------------------------------------------------------------ história (destaque)
export function EditorDestaque({ inicial, posicao: posicaoInicial, total, midia, onConcluir, onExcluir, onFechar }: {
  inicial: Destaque | null; posicao: number; total: number; midia: ApoioMidia;
  onConcluir: (d: Destaque, posicao: number) => void; onExcluir: (id: string) => void; onFechar: () => void;
}) {
  const perfil = usePerfil();
  const id = useMemo(() => inicial?.id ?? novoId('destaque'), [inicial]);
  const [titulo, setTitulo] = useState(inicial?.titulo ?? '');
  const [itens, setItens] = useState<ItemStory[]>(() => (inicial?.itens ?? []).map((i) => ({ ...i })));
  const [sel, setSel] = useState(0);
  const [capaDe, setCapaDe] = useState<string | null>(null);
  const [posicao, setPosicao] = useState(posicaoInicial);
  const [ocupado, setOcupado] = useState(0);
  const [erros, setErros] = useState<string[]>([]);
  const [vendo, setVendo] = useState(false);
  const [concluindo, setConcluindo] = useState(false);
  const arquivo = useRef<HTMLInputElement>(null);
  const atual = itens[Math.min(sel, itens.length - 1)];
  const quantos = total + (inicial ? 0 : 1);
  const mudar = (p: Partial<ItemStory>) => setItens((l) => l.map((x) => (x.id === atual?.id ? { ...x, ...p } : x)));

  async function adicionar(lista: FileList | null) {
    const arquivos = [...(lista ?? [])];
    if (arquivo.current) arquivo.current.value = '';
    const problemas: string[] = [];
    let cabem = LIMITES.itens - itens.length, novos = 0;
    for (const f of arquivos) {
      if (cabem <= 0) { problemas.push(`Cada história aceita até ${LIMITES.itens} telas.`); break; }
      cabem--;
      setOcupado((n) => n + 1);
      try {
        const video = ehArquivoDeVideo(f);
        const m = video ? await prepararVideo(f) : await prepararFotoStory(f);
        const itemId = novoId(video ? 'video' : 'foto');
        const src = `/imagens/stories/${id}/${itemId}.${m.ext}`;
        midia.registrar(src, m.bytes, m.tipo);
        setItens((l) => [...l, { id: itemId, tipo: video ? 'video' : 'foto', src, ...(m.duracao ? { duracao: m.duracao } : {}) }]);
        novos++;
      } catch (e) { problemas.push(mensagem(e)); }
      finally { setOcupado((n) => n - 1); }
    }
    if (novos) setSel(itens.length + novos - 1);
    setErros(problemas);
  }

  function novaTelaDeTexto() {
    if (itens.length >= LIMITES.itens) return;
    setSel(itens.length);
    setItens((l) => [...l, { id: novoId('texto'), tipo: 'texto', titulo: '', legenda: '', fundo: 'sol' }]);
  }

  /** Limpa e confere; devolve a lista final ou os problemas. */
  function conferir(): { itens: ItemStory[]; problemas: string[] } {
    const p: string[] = [];
    if (!titulo.trim()) p.push('Dê um nome à história (aparece embaixo do cartão).');
    if (!itens.length) p.push('Adicione pelo menos uma foto, vídeo ou tela de texto.');
    const limpos = itens.map((i, k) => {
      const r: ItemStory = { id: i.id, tipo: i.tipo };
      if (i.src) r.src = i.src;
      if (i.duracao) r.duracao = i.duracao;
      if (i.tipo === 'texto') { r.fundo = i.fundo ?? 'sol'; if (i.titulo?.trim()) r.titulo = i.titulo.trim(); if (!i.titulo?.trim() && !i.legenda?.trim()) p.push(`A tela ${k + 1} é de texto e está vazia.`); }
      if (i.legenda?.trim()) r.legenda = i.legenda.trim();
      const rot = i.link?.rotulo.trim() ?? '', url = i.link?.url.trim() ?? '';
      if (rot || url) {
        const ok = linkSeguro(url);
        if (!rot) p.push(`Tela ${k + 1}: escreva o texto do botão de link (ou apague o endereço).`);
        else if (!ok) p.push(`Tela ${k + 1}: o endereço do botão precisa ser uma página do site (ex.: /doe) ou começar com https://.`);
        else r.link = { rotulo: rot, url: ok };
      }
      return r;
    });
    return { itens: limpos, problemas: p };
  }

  async function concluir() {
    const { itens: limpos, problemas } = conferir();
    setErros(problemas);
    if (problemas.length) return;
    setConcluindo(true);
    try {
      const comMidia = limpos.filter((i) => i.src);
      let capa = inicial?.capa ?? null;
      const escolhida = capaDe ? comMidia.find((i) => i.id === capaDe) : (!capa ? comMidia[0] : undefined);
      if (!comMidia.length) capa = null;
      else if (escolhida?.src) {
        const bytes = await gerarCapa(midia.previa(escolhida.src), ehVideo(escolhida.src));
        capa = `/imagens/stories/${id}/${novoId('capa')}.jpg`;
        midia.registrar(capa, bytes, 'image/jpeg');
      }
      onConcluir({ id, titulo: titulo.trim(), capa, itens: limpos }, posicao);
    } catch (e) { setErros([mensagem(e)]); }
    finally { setConcluindo(false); }
  }

  const previaDestaque: DestaqueExibido[] = useMemo(() => [{ id, titulo: titulo.trim() || 'Prévia', itens: conferir().itens.map((i) => (i.src ? { ...i, src: midia.previa(i.src) } : i)) }], [itens, titulo, id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Modal aberto titulo={inicial ? 'Editar história' : 'Nova história'} onFechar={onFechar} largura="max-w-4xl"
      rodape={<>
        {inicial && <button type="button" data-teste="excluir-destaque" onClick={() => { if (window.confirm(`Excluir a história “${inicial.titulo}” com todas as telas?`)) onExcluir(inicial.id); }} className="mr-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" />Excluir história</button>}
        <button type="button" disabled={!itens.length} onClick={() => setVendo(true)} className={btn}><Eye className="h-4 w-4" />Ver como vai ficar</button>
        <button type="button" onClick={onFechar} className={btn}>Cancelar</button>
        <button type="button" data-teste="concluir-destaque" disabled={ocupado > 0 || concluindo} onClick={concluir} className={btnEscuro}>{concluindo ? 'Preparando…' : 'Concluir'}</button>
      </>}>
      <div data-edicao-ui className="space-y-5">
        <p className="text-sm text-slate-600">Monte a história com as <strong>fotos e vídeos dos stories</strong> do Instagram (no app: seu perfil → menu → <em>Arquivo</em> → abra o story → <em>Mais</em> → <em>Salvar</em>). O que você fizer aqui aparece na página; para publicar, clique em <strong>Salvar</strong> na barra azul.</p>
        {erros.length > 0 && <Aviso tom="erro" titulo="Confira"><ul className="list-disc pl-5">{erros.map((e) => <li key={e}>{e}</li>)}</ul></Aviso>}
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <Rotulo texto="Nome da história (embaixo do cartão)"><Texto value={titulo} maxLength={LIMITES.tituloDestaque} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex.: Natal 2026" data-teste="titulo-destaque" autoFocus={!inicial} /></Rotulo>
          {quantos > 1 && (
            <div className="flex items-center gap-1 text-sm text-slate-600" aria-label="Posição entre as histórias da equipe">
              <button type="button" onClick={() => setPosicao((p) => Math.max(0, p - 1))} disabled={posicao <= 0} className="rounded-full p-2 ring-1 ring-slate-300 disabled:opacity-30" aria-label="Mover para a esquerda"><ArrowLeft className="h-4 w-4" /></button>
              <span className="px-1">Posição {posicao + 1} de {quantos}</span>
              <button type="button" onClick={() => setPosicao((p) => Math.min(quantos - 1, p + 1))} disabled={posicao >= quantos - 1} className="rounded-full p-2 ring-1 ring-slate-300 disabled:opacity-30" aria-label="Mover para a direita"><ArrowRight className="h-4 w-4" /></button>
            </div>
          )}
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold text-slate-700">Telas da história <span className="font-normal text-slate-500">({itens.length} de {LIMITES.itens}) · toque numa tela para escrever a legenda ou pôr um botão</span></p>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 pt-1">
            {itens.map((i, k) => <Miniatura key={i.id} item={i} previa={midia.previa} ativo={k === sel} onClick={() => setSel(k)} capa={capaDe ? capaDe === i.id : !inicial?.capa && i.id === itens.find((x) => x.src)?.id} />)}
            <button type="button" onClick={() => arquivo.current?.click()} disabled={itens.length >= LIMITES.itens} data-teste="adicionar-midia-story"
              className="flex aspect-[9/16] w-[72px] shrink-0 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-sky-400 bg-sky-50 px-1 text-center text-[10px] font-bold leading-tight text-sky-800 hover:bg-sky-100 disabled:opacity-40">
              {ocupado > 0 ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}Fotos ou vídeos
            </button>
            <button type="button" onClick={novaTelaDeTexto} disabled={itens.length >= LIMITES.itens} data-teste="adicionar-texto-story"
              className="flex aspect-[9/16] w-[72px] shrink-0 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-pink-400 bg-pink-50 px-1 text-center text-[10px] font-bold leading-tight text-pink-800 hover:bg-pink-100 disabled:opacity-40">
              <Type className="h-5 w-5" />Tela de texto
            </button>
            <input ref={arquivo} type="file" multiple accept="image/*,video/mp4,video/webm" className="sr-only" tabIndex={-1} data-teste="arquivo-story" onChange={(e) => adicionar(e.target.files)} />
          </div>
          {ocupado > 0 && <p className="text-xs text-slate-500">Preparando {ocupado} arquivo(s)…</p>}
          <p className="text-xs text-slate-500">Fotos ficam menores e sem dados escondidos (como a localização). Vídeos: MP4 de até {LIMITES.videoSegundos} segundos e {LIMITES.videoBytes / 1024 / 1024} MB.</p>
        </div>

        {atual && (
          <div className="grid gap-4 rounded-2xl ring-1 ring-slate-200 sm:grid-cols-[170px_1fr] sm:p-4">
            <div className="mx-auto w-[170px]"><Miniatura item={atual} previa={midia.previa} ativo={false} onClick={() => setVendo(true)} capa={false} grande /></div>
            <div className="space-y-3 p-3 sm:p-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="mr-auto text-sm font-bold text-slate-800">Tela {sel + 1} · {atual.tipo === 'foto' ? 'foto' : atual.tipo === 'video' ? 'vídeo' : 'texto'}</p>
                <button type="button" onClick={() => { setItens((l) => mover(l, sel, -1)); setSel((s) => Math.max(0, s - 1)); }} disabled={sel === 0} className="rounded-full p-2 ring-1 ring-slate-300 disabled:opacity-30" aria-label="Mover tela para antes"><ArrowLeft className="h-4 w-4" /></button>
                <button type="button" onClick={() => { setItens((l) => mover(l, sel, 1)); setSel((s) => Math.min(itens.length - 1, s + 1)); }} disabled={sel === itens.length - 1} className="rounded-full p-2 ring-1 ring-slate-300 disabled:opacity-30" aria-label="Mover tela para depois"><ArrowRight className="h-4 w-4" /></button>
                {atual.src && <button type="button" onClick={() => setCapaDe(atual.id)} className={cx(btn, capaDe === atual.id && 'bg-amber-50 ring-amber-400')}><Star className="h-4 w-4" />{capaDe === atual.id ? 'É a capa' : 'Usar como capa'}</button>}
                <button type="button" onClick={() => { setItens((l) => l.filter((x) => x.id !== atual.id)); setSel((s) => Math.max(0, s - 1)); if (capaDe === atual.id) setCapaDe(null); }} className="rounded-full p-2 text-red-600 ring-1 ring-red-200 hover:bg-red-50" aria-label="Excluir tela" data-teste="excluir-tela"><Trash2 className="h-4 w-4" /></button>
              </div>
              {atual.tipo === 'texto' ? (
                <>
                  <Rotulo texto="Texto grande"><AreaTexto rows={2} maxLength={LIMITES.tituloTela} value={atual.titulo ?? ''} onChange={(e) => mudar({ titulo: e.target.value })} data-teste="texto-grande" /></Rotulo>
                  <Rotulo texto="Texto menor (opcional)"><AreaTexto rows={3} maxLength={LIMITES.legenda} value={atual.legenda ?? ''} onChange={(e) => mudar({ legenda: e.target.value })} /></Rotulo>
                  <div>
                    <p className="mb-1 text-xs font-medium text-slate-600">Cor do fundo</p>
                    <div className="flex flex-wrap gap-2">{FUNDOS.map((f) => <button key={f.id} type="button" onClick={() => mudar({ fundo: f.id })} aria-pressed={atual.fundo === f.id} title={f.rotulo} aria-label={f.rotulo} className={cx('h-9 w-9 rounded-full ring-offset-2', atual.fundo === f.id ? 'ring-[3px] ring-sky-500' : 'ring-1 ring-slate-300')} style={{ background: f.css }} />)}</div>
                  </div>
                </>
              ) : (
                <Rotulo texto="Legenda (aparece por cima, embaixo da tela)"><AreaTexto rows={2} maxLength={LIMITES.legenda} value={atual.legenda ?? ''} onChange={(e) => mudar({ legenda: e.target.value })} data-teste="legenda-story" /></Rotulo>
              )}
              <CamposLink item={atual} mudar={mudar} />
            </div>
          </div>
        )}
        <Aviso tom="atencao">Só publique fotos de crianças com autorização dos responsáveis. Evite placas de rua, número de casa e uniforme de escola.</Aviso>
      </div>
      {vendo && previaDestaque[0].itens.length > 0 && <VisualizadorStories destaques={previaDestaque} inicio={0} perfil={perfil} onFechar={() => setVendo(false)} semCompartilhar />}
    </Modal>
  );
}

// ------------------------------------------------------------------ fotos de uma ação (publicação)
export function EditorPublicacao({ inicial, midia, onConcluir, onExcluir, onFechar }: {
  inicial: Publicacao | null; midia: ApoioMidia; onConcluir: (p: Publicacao) => void; onExcluir: (id: string) => void; onFechar: () => void;
}) {
  const id = useMemo(() => inicial?.id ?? novoId('post'), [inicial]);
  const [fotos, setFotos] = useState<string[]>(inicial?.fotos ?? []);
  const [legenda, setLegenda] = useState(inicial?.legenda ?? '');
  const [data, setData] = useState(inicial?.data ?? '');
  const [link, setLink] = useState(inicial?.link ?? '');
  const [alt, setAlt] = useState(inicial?.alt ?? '');
  const [ocupado, setOcupado] = useState(0);
  const [erros, setErros] = useState<string[]>([]);
  const arquivo = useRef<HTMLInputElement>(null);

  async function adicionar(lista: FileList | null) {
    const arquivos = [...(lista ?? [])];
    if (arquivo.current) arquivo.current.value = '';
    const problemas: string[] = [];
    let cabem = LIMITES.fotos - fotos.length;
    for (const f of arquivos) {
      if (cabem <= 0) { problemas.push(`Cada publicação aceita até ${LIMITES.fotos} fotos.`); break; }
      if (ehArquivoDeVideo(f)) { problemas.push(`“${f.name}”: aqui entram só fotos. Vídeos podem entrar nas histórias.`); continue; }
      cabem--;
      setOcupado((n) => n + 1);
      try {
        const m = await prepararFotoFeed(f);
        const src = `/imagens/feed/${id}-${novoId()}.${m.ext}`;
        midia.registrar(src, m.bytes, m.tipo);
        setFotos((l) => [...l, src]);
      } catch (e) { problemas.push(mensagem(e)); }
      finally { setOcupado((n) => n - 1); }
    }
    setErros(problemas);
  }

  function concluir() {
    const p: string[] = [];
    if (!fotos.length) p.push('Adicione pelo menos uma foto.');
    const l = link.trim();
    const ok = l ? linkSeguro(l) : null;
    if (l && (!ok || ok.startsWith('/'))) p.push('O link do post precisa começar com https:// (copie do Instagram: ⋯ → Copiar link).');
    if (legenda.length > LIMITES.legendaPost) p.push(`A legenda passou de ${LIMITES.legendaPost} caracteres.`);
    setErros(p);
    if (p.length) return;
    onConcluir({ id, fotos, legenda: legenda.trim(), link: ok, data: data || null, alt: alt.trim() || null });
  }

  const quadro = (conteudo: ReactNode) => <div className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100 ring-1 ring-slate-200">{conteudo}</div>;
  return (
    <Modal aberto titulo={inicial ? 'Editar fotos da ação' : 'Novas fotos da ação'} onFechar={onFechar} largura="max-w-3xl"
      rodape={<>
        {inicial && <button type="button" data-teste="excluir-publicacao" onClick={() => { if (window.confirm('Tirar estas fotos do site?')) onExcluir(inicial.id); }} className="mr-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" />Excluir</button>}
        <button type="button" onClick={onFechar} className={btn}>Cancelar</button>
        <button type="button" data-teste="concluir-publicacao" disabled={ocupado > 0} onClick={concluir} className={btnEscuro}>Concluir</button>
      </>}>
      <div data-edicao-ui className="space-y-4">
        <p className="text-sm text-slate-600">Use as mesmas fotos e a mesma legenda do post do Instagram. Aparece em “Nossas ações”; com várias fotos, dá para passar uma a uma (até {LIMITES.fotos}).</p>
        {erros.length > 0 && <Aviso tom="erro" titulo="Confira"><ul className="list-disc pl-5">{erros.map((e) => <li key={e}>{e}</li>)}</ul></Aviso>}
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 pt-1">
          {fotos.map((f, k) => quadro(<>
            <img src={midia.previa(f)} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-x-1 bottom-1 flex justify-between">
              <button type="button" onClick={() => setFotos((l) => mover(l, k, -1))} disabled={k === 0} aria-label="Mover foto para antes" className="rounded-full bg-white/90 p-1 shadow disabled:opacity-30"><ArrowLeft className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => setFotos((l) => l.filter((x) => x !== f))} aria-label="Tirar foto" className="rounded-full bg-white/90 p-1 text-red-600 shadow"><Trash2 className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => setFotos((l) => mover(l, k, 1))} disabled={k === fotos.length - 1} aria-label="Mover foto para depois" className="rounded-full bg-white/90 p-1 shadow disabled:opacity-30"><ArrowRight className="h-3.5 w-3.5" /></button>
            </div>
            {k === 0 && <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 text-[10px] font-bold text-white">capa</span>}
          </>))}
          <button type="button" onClick={() => arquivo.current?.click()} disabled={fotos.length >= LIMITES.fotos} data-teste="adicionar-foto-post"
            className="flex aspect-[4/5] w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-sky-400 bg-sky-50 text-center text-xs font-bold text-sky-800 hover:bg-sky-100 disabled:opacity-40">
            {ocupado > 0 ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-6 w-6" />}Adicionar fotos
          </button>
          <input ref={arquivo} type="file" multiple accept="image/*" className="sr-only" tabIndex={-1} data-teste="arquivo-post" onChange={(e) => adicionar(e.target.files)} />
        </div>
        <Rotulo texto="Legenda"><AreaTexto rows={6} maxLength={LIMITES.legendaPost} value={legenda} onChange={(e) => setLegenda(e.target.value)} placeholder="Escreva ou cole a legenda do post" data-teste="legenda-post" /></Rotulo>
        <p className="-mt-3 text-right text-xs text-slate-400">{legenda.length}/{LIMITES.legendaPost}</p>
        <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
          <Rotulo texto="Data (opcional)"><Texto type="date" value={data} onChange={(e) => setData(e.target.value)} /></Rotulo>
          <Rotulo texto="Link do post no Instagram (opcional)" ajuda="No Instagram: ⋯ → Copiar link."><Texto value={link} maxLength={LIMITES.url} onChange={(e) => setLink(e.target.value)} placeholder="https://www.instagram.com/p/…" data-teste="link-post" /></Rotulo>
        </div>
        <Rotulo texto="Descrição das fotos (opcional)" ajuda="Para quem usa leitor de tela. Ex.: Crianças jogando bola na quadra do bairro."><Texto value={alt} maxLength={LIMITES.alt} onChange={(e) => setAlt(e.target.value)} /></Rotulo>
        <Aviso tom="atencao">Só publique fotos de crianças com autorização dos responsáveis.</Aviso>
      </div>
    </Modal>
  );
}
