import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { ChartColumn, Check, Copy, Grid3x3, HandHeart, Heart, House, Instagram, Lock, Mail, MapPin, MessageCircle, Package, ShieldCheck, Sun, Users, type LucideIcon } from 'lucide-react';
import { supabase, supabaseConfigurado } from '../lib/supabase';
import { gerarPixCopiaECola } from '../lib/pix';
import { data as fmtData, dinheiro, lerDinheiro, mesAno, num } from '../lib/formato';
import { cx } from '../components/ui';
import { temBackend, temPrestacao } from '../prestacao/config';
import { blocosDeTexto, imagemDe, partesDestaque, tx } from './conteudo';
import { useEdicao } from './contextoEdicao';
import { BotaoEditar, EnviarImagem, ImagemEditavel, T, useVer } from './editaveis';
import { GradePublicacoes } from './Feed';
import { assinatura, destaquesAutomaticos, LIMITES, montarDestaques } from './historias';
import { linkWhats, usePerfil } from './perfil';
import { Anel, BarraDestaques, ProvedorStories, useStories, useVistos } from './Stories';

/* eslint-disable @typescript-eslint/no-explicit-any */
export { useConfigSite, recarregarConfigSite, type ConfigSite } from './config';
import { useConfigSite, type ConfigSite } from './config';

const CORES_PES = ['#E83E8C', '#F7D23E', '#F28C28', '#2457C5', '#E53935', '#7CB342', '#8D5B3E', '#F4B183'];

/** Pegada estilizada, nas cores do logotipo. */
export function Pe({ cor, className, espelhar }: { cor: string; className?: string; espelhar?: boolean }) {
  return (
    <svg viewBox="0 0 40 64" className={className} style={espelhar ? { transform: 'scaleX(-1)' } : undefined} aria-hidden="true">
      <path d="M14 22c-6 6-8 20-4 30 3 8 13 10 17 3 4-6 1-12 3-19 2-7 0-15-6-16-4-1-7 0-10 2z" fill={cor} stroke="#111" strokeWidth="2.2" />
      {[[8, 16, 4.2], [14, 9, 3.4], [21, 6, 3], [28, 7, 2.6], [33, 11, 2.2]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={cor} stroke="#111" strokeWidth="1.8" />)}
    </svg>
  );
}

export function FaixaPes({ className }: { className?: string }) {
  return (
    <div className={cx('flex items-end justify-center gap-3 py-2', className)} aria-hidden="true">
      {CORES_PES.map((c, i) => <Pe key={c} cor={c} espelhar={i % 2 === 1} className={cx('h-8 w-5', i % 2 ? 'translate-y-1' : '-translate-y-1')} />)}
    </div>
  );
}

/** Título de seção no jeito das abas do perfil do Instagram (linha fina em cima, ícone e texto em caixa alta). */
function Aba({ icone: Ic, children, id }: { icone: LucideIcon; children: ReactNode; id?: string }) {
  return (
    <div className="flex justify-center border-t border-ig-borda">
      <h2 id={id} className="-mt-px flex items-center gap-1.5 border-t border-neutral-900 px-1 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-neutral-900"><Ic className="h-3.5 w-3.5" strokeWidth={2.4} />{children}</h2>
    </div>
  );
}

function Titulo({ sobre, children, centro }: { sobre?: ReactNode; children: ReactNode; centro?: boolean }) {
  return (
    <div className={cx('mb-8', centro && 'text-center')}>
      {sobre && <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-pe-rosa">{sobre}</p>}
      <h2 className="font-titulo text-3xl font-extrabold leading-tight text-neutral-900 sm:text-4xl">{children}</h2>
    </div>
  );
}

const botaoIg = 'inline-flex min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-lg px-3 py-[7px] text-[clamp(12px,3.4vw,14px)] font-semibold transition-colors sm:px-4 sm:text-sm';

// ------------------------------------------------------------------ layout
export function LayoutSite() {
  const c = useConfigSite();
  const local = useLocation();
  const ed = useEdicao();
  const perfil = usePerfil();
  useEffect(() => { window.scrollTo(0, 0); }, [local.pathname]);
  const prestacao = temPrestacao(c) || !!c?.mostrar_transparencia;
  const rotaPrestacao = temPrestacao(c) ? '/prestacao-de-contas' : '/transparencia';
  const links: [string, string, LucideIcon, string][] = [['/', 'nav.inicio', House, 'Início'], ['/doe', 'nav.ajudar', HandHeart, 'Ajudar'], ...(prestacao ? [[rotaPrestacao, 'nav.prestacao', ChartColumn, 'Contas'] as [string, string, LucideIcon, string]] : []), ['/contato', 'nav.contato', MessageCircle, 'Contato']];
  const whats = linkWhats(c?.whatsapp);
  const t = (k: string) => tx(c?.textos, k);
  return (
    <ProvedorStories>
      <div className="flex min-h-screen flex-col bg-white font-sans text-neutral-900">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">Pular para o conteúdo</a>
        <header className="sticky top-0 z-40 border-b border-ig-borda bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-[60px] max-w-5xl items-center justify-between gap-4 px-4 md:h-[68px]">
            <Link to="/" aria-label="Projeto Pé no Chão — início" className="shrink-0"><ImagemEditavel chave="logo" alt={t('rodape.nome')} className="h-10 w-auto md:h-12" /></Link>
            <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
              {links.map(([to, r]) => (
                <NavLink key={to} to={to} end className={({ isActive }) => cx('rounded-lg px-3.5 py-2 text-sm transition-colors', isActive ? 'font-bold text-neutral-900' : 'font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900')}><T k={r} /></NavLink>
              ))}
              {perfil.instagram && <a href={perfil.instagram} target="_blank" rel="noopener noreferrer" aria-label={`Instagram @${perfil.usuario}`} className="ml-1 rounded-lg p-2 text-neutral-900 hover:bg-neutral-100"><Instagram className="h-5 w-5" /></a>}
              <Link to="/doe" className="ml-2 inline-flex items-center gap-1.5 rounded-lg bg-pe-rosa px-4 py-2 text-sm font-bold text-white shadow-sm hover:brightness-110"><Heart className="h-4 w-4 fill-white" /><T k="nav.doar" /></Link>
            </nav>
            <div className="flex items-center gap-0.5 md:hidden">
              {perfil.instagram && <a href={perfil.instagram} target="_blank" rel="noopener noreferrer" aria-label={`Instagram @${perfil.usuario}`} className="rounded-full p-2.5 text-neutral-900 hover:bg-neutral-100"><Instagram className="h-6 w-6" /></a>}
              {whats && <a href={whats} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="rounded-full p-2.5 text-neutral-900 hover:bg-neutral-100"><MessageCircle className="h-6 w-6" /></a>}
            </div>
          </div>
        </header>
        <main id="conteudo" className="flex-1"><Outlet /></main>
        <Rodape prestacao={prestacao} rotaPrestacao={rotaPrestacao} />
        {!ed?.ativo && <BarraInferior links={links} />}
      </div>
    </ProvedorStories>
  );
}

/** Barra de baixo do celular, como a do aplicativo: atalhos e o botão de doar no meio. */
function BarraInferior({ links }: { links: [string, string, LucideIcon, string][] }) {
  const meio = Math.ceil(links.length / 2);
  const item = ([to, , Ic, curto]: [string, string, LucideIcon, string]) => (
    <li key={to} className="min-w-0 flex-1">
      <NavLink to={to} end className={({ isActive }) => cx('flex flex-col items-center gap-1 py-2 text-[11px] leading-none', isActive ? 'font-bold text-neutral-900' : 'font-medium text-neutral-500')}>
        {({ isActive }) => <><Ic className="h-6 w-6" strokeWidth={isActive ? 2.6 : 1.9} /><span className="max-w-full truncate px-0.5">{curto}</span></>}
      </NavLink>
    </li>
  );
  return (
    <>
      <div className="h-[68px] md:hidden" aria-hidden="true" />
      <nav aria-label="Atalhos" className="fixed inset-x-0 bottom-0 z-40 border-t border-ig-borda bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" data-teste="barra-inferior">
        <ul className="mx-auto flex max-w-md items-center px-1">
          {links.slice(0, meio).map(item)}
          <li className="flex-1">
            <Link to="/doe" className="mx-auto flex w-max flex-col items-center gap-1 py-1.5 text-[11px] font-bold leading-none text-neutral-900">
              <span className="anel-story flex h-9 w-12 items-center justify-center rounded-xl text-white shadow-sm"><Heart className="h-5 w-5 fill-white" /></span>Doar
            </Link>
          </li>
          {links.slice(meio).map(item)}
        </ul>
      </nav>
    </>
  );
}

function Rodape({ prestacao, rotaPrestacao }: { prestacao: boolean; rotaPrestacao: string }) {
  const c = useConfigSite();
  const perfil = usePerfil();
  const whats = linkWhats(c?.whatsapp);
  return (
    <footer className="border-t border-ig-borda bg-ig-fundo text-neutral-600">
      <FaixaPes className="pt-5" />
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex items-start gap-3">
          <img src={perfil.avatar} alt="" className="h-14 w-14 shrink-0 rounded-full bg-white object-cover ring-1 ring-ig-borda" />
          <div>
            <p className="font-titulo text-xl font-extrabold leading-tight text-neutral-900"><T k="rodape.nome" /></p>
            {perfil.usuario && <a href={perfil.instagram!} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-neutral-500 hover:text-neutral-900">@{perfil.usuario}</a>}
            <p className="mt-2 text-sm"><T k="rodape.descricao" /></p>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-semibold text-neutral-900"><T k="rodape.titulo_contato" /></p>
          {whats && <a className="flex items-center gap-2 hover:text-neutral-900" href={whats} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" />WhatsApp</a>}
          {perfil.instagram && <a className="flex items-center gap-2 hover:text-neutral-900" href={perfil.instagram} target="_blank" rel="noreferrer"><Instagram className="h-4 w-4" />@{perfil.usuario}</a>}
          {c?.email && <a className="flex items-center gap-2 hover:text-neutral-900" href={`mailto:${c.email}`}><Mail className="h-4 w-4" />{c.email}</a>}
          {c?.endereco && <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{c.endereco}</p>}
          <Link to="/contato" className="block hover:text-neutral-900">Formulário de contato</Link>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-semibold text-neutral-900"><T k="rodape.titulo_transparencia" /></p>
          {prestacao && <Link to={rotaPrestacao} className="block hover:text-neutral-900"><T k="nav.prestacao" /></Link>}
          <Link to="/privacidade" className="block hover:text-neutral-900">Privacidade e proteção de dados</Link>
          {c && <Link to={supabaseConfigurado ? '/entrar' : temBackend(c) ? '/prestacao-de-contas/gerenciar' : '/editar-site'} className="inline-flex items-center gap-1.5 text-neutral-400 hover:text-neutral-900"><Lock className="h-3.5 w-3.5" />Área da equipe</Link>}
        </div>
      </div>
      <p className="border-t border-ig-borda py-4 text-center text-xs text-neutral-500">© {new Date().getFullYear()} <T k="rodape.assinatura" /></p>
    </footer>
  );
}

// ------------------------------------------------------------------ início
function Frase({ texto }: { texto: string }) {
  const ed = useEdicao();
  if (ed?.ativo) return <T k="home.titulo" />;
  const cores = ['text-marca-rosa', 'text-marca-azul', 'text-marca-verde'];
  return <>{partesDestaque(texto).map((p, i, todas) => (p.destaque ? <span key={i} className={cores[todas.slice(0, i).filter((x) => x.destaque).length % 3]}>{p.texto}</span> : p.texto))}</>;
}

export function Inicio() {
  const c = useConfigSite();
  const [tr, setTr] = useState<any>(null);
  const [nec, setNec] = useState<any[]>([]);
  const [busca] = useSearchParams();
  const st = useStories();
  const perfil = usePerfil();
  const vistos = useVistos();
  const ver = useVer();
  const ed = useEdicao();
  useEffect(() => {
    if (!supabaseConfigurado) return;
    supabase.rpc('transparencia_publica').then(({ data }) => setTr(data));
    supabase.from('necessidades').select('*').eq('ativo', true).order('ordem').limit(10).then(({ data }) => setNec(data || []));
  }, []);
  const atividades = tr?.atividades_recentes ?? [];
  const necessidades = supabaseConfigurado ? nec : (c?.necessidades ?? []).map((n, i) => ({ id: i, ...n }));
  const t = (k: string) => tx(c?.textos, k);
  const meta = Number(c?.campanha_meta || 0), arrec = Number(c?.campanha_arrecadado || 0);
  const prestacao = temPrestacao(c) || !!c?.mostrar_transparencia;
  const equipe = c?.destaques ?? [];
  const posts = c?.publicacoes ?? [];
  const destaques = useMemo(() => montarDestaques(equipe, destaquesAutomaticos({ ...c, necessidades }, (k) => tx(c?.textos, k), { prestacao: temPrestacao(c) }), !!ed?.ativo), [c, equipe, necessidades, ed?.ativo]); // eslint-disable-line react-hooks/exhaustive-deps
  const tudoVisto = destaques.length > 0 && destaques.every((d) => vistos.has(assinatura(d)));

  // link direto para um story (?story=natal) ou uma publicação (?post=…), bom para compartilhar
  const pedido = useRef(false);
  useEffect(() => {
    const id = busca.get('story');
    if (!c || !id || pedido.current) return;
    const i = destaques.findIndex((d) => d.id === id || d.id === `auto-${id}`);
    if (i >= 0) { pedido.current = true; st?.abrir(destaques, i, perfil); }
  }, [c, busca, destaques, st, perfil]);

  const numeros = (classe: string) => (
    <ul className={cx('flex text-neutral-900', classe)}>
      <li>
        <a href={posts.length ? '#publicacoes' : '#destaques'} onClick={(e) => { if (!posts.length && destaques.length) { e.preventDefault(); st?.abrir(destaques, 0, perfil); } }} className="flex flex-col items-center leading-tight sm:flex-row sm:gap-1.5">
          <strong className="text-base font-bold sm:text-[1.05rem]">{posts.length || destaques.length}</strong><span className="text-sm text-neutral-700 sm:text-base"><T k={posts.length ? 'perfil.r_publicacoes' : 'perfil.r_destaques'} /></span>
        </a>
      </li>
      {(['1', '2'] as const).filter((n) => ver(t(`perfil.n${n}`)) || ver(t(`perfil.r${n}`))).map((n) => (
        <li key={n} className="flex flex-col items-center leading-tight sm:flex-row sm:gap-1.5"><strong className="text-base font-bold sm:text-[1.05rem]"><T k={`perfil.n${n}`} /></strong><span className="text-sm text-neutral-700 sm:text-base"><T k={`perfil.r${n}`} /></span></li>
      ))}
    </ul>
  );
  const whats = perfil.whatsapp?.('Olá! Vim pelo site e quero saber mais sobre o Projeto Pé no Chão.');
  const qtdBotoes = 1 + (perfil.instagram ? 1 : 0) + (whats ? 1 : 0);
  const botoes = (classe: string) => (
    <div className={cx('grid grid-cols-2 gap-2 sm:flex', classe)}>
      {perfil.instagram && <a href={perfil.instagram} target="_blank" rel="noopener noreferrer" className={cx(botaoIg, 'whitespace-nowrap bg-ig-azul text-white hover:bg-ig-azul-hover')} data-teste="seguir-instagram"><T k="perfil.seguir" /></a>}
      {whats && <a href={whats} target="_blank" rel="noopener noreferrer" className={cx(botaoIg, 'whitespace-nowrap bg-ig-botao text-neutral-900 hover:bg-neutral-200')}><T k="perfil.mensagem" /></a>}
      <Link to="/doe" className={cx(botaoIg, 'whitespace-nowrap bg-pe-rosa text-white hover:brightness-110', qtdBotoes !== 2 && 'col-span-2')}><Heart className="h-4 w-4 fill-white" /><T k="nav.doar" /></Link>
    </div>
  );

  return (
    <>
      {/* -------- perfil, no jeito do topo do Instagram */}
      <section aria-labelledby="perfil-nome" className="mx-auto max-w-4xl px-4 pt-6 sm:pt-12">
        <div className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-4 sm:grid-cols-[minmax(170px,240px)_1fr] sm:items-start sm:gap-x-10">
          <div className="relative sm:row-span-3 sm:flex sm:justify-center">
            <button type="button" onClick={() => destaques.length && st?.abrir(destaques, 0, perfil)} aria-label="Ver os stories do projeto" data-teste="avatar-stories"
              className="block h-[88px] w-[88px] rounded-full transition-transform active:scale-95 sm:h-[168px] sm:w-[168px]">
              <Anel visto={tudoVisto} className="h-full w-full"><img src={perfil.avatar} alt={`Foto de perfil do ${perfil.nome}`} className="h-full w-full rounded-full bg-white object-cover" /></Anel>
            </button>
            {ed?.ativo && <EnviarImagem chave="avatar" rotulo="Trocar foto de perfil" />}
          </div>
          {numeros('justify-around gap-2 sm:hidden')}
          <div className="col-span-2 sm:col-span-1">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <h1 id="perfil-nome" className="font-titulo text-[1.6rem] font-extrabold leading-none text-neutral-900 sm:text-[2rem]"><T k="rodape.nome" /></h1>
              {perfil.usuario && <a href={perfil.instagram!} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-neutral-500 hover:text-neutral-900">@{perfil.usuario}</a>}
              {botoes('hidden sm:flex')}
            </div>
            {numeros('mt-5 hidden gap-9 sm:flex')}
          </div>
          <div className="col-span-2 text-[0.95rem] leading-relaxed text-neutral-900 sm:col-span-1">
            {ver(t('perfil.categoria')) && <p className="text-sm text-neutral-500"><T k="perfil.categoria" /></p>}
            <p className="mt-1 font-titulo text-[1.35rem] font-bold leading-snug sm:text-2xl"><Frase texto={t('home.titulo')} /></p>
            {ver(t('home.subtitulo')) && <p className="mt-1.5 max-w-2xl whitespace-pre-line text-neutral-700"><T k="home.subtitulo" /></p>}
            {ver(t('home.etiqueta')) && <p className="mt-2 flex items-center gap-1 text-sm font-medium text-neutral-600"><MapPin className="h-4 w-4 text-pe-rosa" /><T k="home.etiqueta" /></p>}
          </div>
          {botoes('col-span-2 sm:hidden')}
        </div>

        <div id="destaques" className="mt-7 scroll-mt-24 sm:mt-11">
          <BarraDestaques destaques={destaques} perfil={perfil} rotulo={(d) => (d.chaveTitulo ? <T k={d.chaveTitulo} /> : d.titulo)}
            editando={ed?.ativo} onEditar={ed?.editarDestaque} onNovo={equipe.length < LIMITES.destaques ? () => ed?.editarDestaque(null) : undefined} />
          {ed?.ativo && <p className="mt-2 text-xs text-slate-500">Os círculos com ícone são montados com os textos do site. Clique em <strong>Novo</strong> para criar um destaque com as fotos e vídeos dos stories do Instagram.</p>}
        </div>
      </section>

      {/* -------- publicações (grade de fotos) */}
      {(posts.length > 0 || ed?.ativo) && (
        <section id="publicacoes" aria-labelledby="titulo-publicacoes" className="mx-auto mt-8 max-w-4xl scroll-mt-20 sm:px-4">
          <Aba icone={Grid3x3} id="titulo-publicacoes"><T k="feed.titulo" /></Aba>
          {ed?.ativo && <p className="mb-3 px-4 text-xs text-slate-500 sm:px-0">Coloque aqui as fotos dos posts do Instagram (com a legenda e, se quiser, o link do post). A mais nova fica primeiro.</p>}
          <GradePublicacoes publicacoes={posts} perfil={perfil} rotuloInstagram={t('feed.ver_instagram')} abrirId={busca.get('post')}
            editando={ed?.ativo} onEditar={ed?.editarPublicacao} onNova={posts.length < LIMITES.publicacoes ? () => ed?.editarPublicacao(null) : undefined} onMover={ed?.moverPublicacao} />
        </section>
      )}

      {/* -------- quem somos */}
      <section aria-labelledby="titulo-sobre" className="mx-auto max-w-4xl px-4 pt-12">
        <Aba icone={Sun} id="titulo-sobre"><T k="home.sobre_etiqueta" /></Aba>
        <div className="mt-6 grid gap-8 md:grid-cols-[1.3fr_1fr] md:gap-10">
          <div>
            <h3 className="font-titulo text-3xl font-extrabold leading-tight text-neutral-900"><T k="home.sobre_titulo" /></h3>
            <div className="mt-4 space-y-4 text-[1.05rem] leading-relaxed text-neutral-700">
              {ed?.ativo && !c?.texto_sobre ? <p><T k="home.sobre_texto" /></p> : (c?.texto_sobre ? c.texto_sobre.split(/\n+/) : blocosDeTexto(t('home.sobre_texto')).map((x) => x.texto)).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-3 self-start">
            {([[Users, 'home.cartao1', '#E83E8C'], [Sun, 'home.cartao2', '#F2A900'], [Package, 'home.cartao3', '#2457C5'], [Check, 'home.cartao4', '#65A30D']] as [LucideIcon, string, string][]).filter(([, k]) => ver(t(k))).map(([Ic, k, cor]) => (
              <li key={k} className="flex flex-col gap-3 rounded-2xl border border-ig-borda bg-white p-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full text-white" style={{ background: cor }}><Ic className="h-5 w-5" strokeWidth={2.4} /></span>
                <p className="font-titulo text-lg font-bold leading-tight text-neutral-900"><T k={k} /></p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* -------- campanha */}
      {c?.campanha_titulo && meta > 0 && (
        <section className="mx-auto max-w-4xl px-4 pt-12">
          <div className="anel-story rounded-3xl p-[3px]">
            <div className="rounded-[calc(1.5rem-3px)] bg-white px-5 py-8 text-center sm:px-10">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-pe-rosa"><T k="home.campanha_etiqueta" /></p>
              <h2 className="mt-1 font-titulo text-3xl font-extrabold text-neutral-900">{c.campanha_titulo}</h2>
              <div className="mx-auto mt-5 h-4 max-w-xl overflow-hidden rounded-full bg-neutral-100" role="progressbar" aria-valuenow={Math.round((arrec / meta) * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Quanto já foi arrecadado">
                <div className="gradiente-marca h-full rounded-full" style={{ width: `${Math.min(100, (arrec / meta) * 100)}%` }} />
              </div>
              <p className="mt-2 font-semibold text-neutral-900">{dinheiro(arrec)} de {dinheiro(meta)}</p>
              <Link to="/doe" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-7 py-3 font-bold text-white hover:bg-neutral-800"><Heart className="h-5 w-5" /><T k="home.campanha_botao" /></Link>
            </div>
          </div>
        </section>
      )}
      {ed?.ativo && !(c?.campanha_titulo && meta > 0) && <div className="mx-auto mt-10 max-w-4xl rounded-2xl bg-sky-50 px-4 py-5 text-center"><p className="mb-2 text-sm text-slate-600">Campanha em destaque (opcional): não aparece enquanto não tiver nome e meta.</p><BotaoEditar rotulo="Editar campanha" acao="dados" teste="editar-campanha" /></div>}

      {/* -------- como ajudar */}
      <section aria-labelledby="titulo-ajudar" className="mx-auto max-w-4xl px-4 pt-12">
        <Aba icone={HandHeart} id="titulo-ajudar"><T k="home.ajudar_etiqueta" /></Aba>
        <h3 className="mt-6 text-center font-titulo text-3xl font-extrabold leading-tight text-neutral-900"><T k="home.ajudar_titulo" /></h3>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {([
            ['home.card1', '/doe', 'rosa', Heart],
            ['home.card2', '/doe#bens', 'azul', Package],
            ['home.card3', '/doe#voluntario', 'verde', HandHeart],
          ] as [string, string, string, LucideIcon][]).map(([k, l, fundo, Ic]) => (
            <Link key={l} to={l} className="group overflow-hidden rounded-3xl border border-ig-borda bg-white transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex h-24 items-center justify-between px-6 text-white" style={{ background: { rosa: 'linear-gradient(135deg,#F56BAA,#E83E8C 55%,#B4155E)', azul: 'linear-gradient(135deg,#4D82E8,#2457C5 55%,#173B8C)', verde: 'linear-gradient(135deg,#7CB342,#4F8A22 55%,#2F6512)' }[fundo] }}>
                <Ic className="h-10 w-10" strokeWidth={2.2} />
                <Pe cor="#ffffff" className="h-12 w-8 opacity-90" />
              </div>
              <div className="p-6">
                <h4 className="font-titulo text-2xl font-bold leading-tight text-neutral-900"><T k={`${k}_titulo`} /></h4>
                <p className="mt-2 text-neutral-600"><T k={`${k}_texto`} /></p>
                <span className="mt-4 inline-block font-semibold text-neutral-900 group-hover:underline"><T k="home.card_saiba" /></span>
              </div>
            </Link>
          ))}
        </div>
        {(necessidades.length > 0 || ed?.ativo) && (
          <div className="mt-6 rounded-3xl border border-ig-borda bg-white p-6">
            <p className="mb-3 flex flex-wrap items-center gap-3 font-titulo text-xl font-bold"><T k="home.necessidades_titulo" /><BotaoEditar rotulo="Editar a lista" acao="dados" teste="editar-necessidades" /></p>
            <ul className="flex flex-wrap gap-2">{necessidades.map((n: any) => <li key={n.id} className={cx('rounded-full px-4 py-1.5 text-sm font-semibold', n.prioridade === 'alta' ? 'bg-pink-100 text-pink-800' : 'bg-neutral-100 text-neutral-800')}>{n.titulo}</li>)}</ul>
          </div>
        )}
      </section>

      {atividades.length > 0 && (
        <section className="mx-auto max-w-4xl px-4 pt-12">
          <Aba icone={Sun}>Atividades recentes</Aba>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {atividades.slice(0, 6).map((a: any, i: number) => (
              <article key={i} className="rounded-3xl border border-ig-borda border-t-8 bg-white p-6" style={{ borderTopColor: CORES_PES[i % CORES_PES.length] }}>
                <p className="text-sm text-neutral-500">{fmtData(a.data)}{a.bairro ? ` · ${a.bairro}` : ''}</p>
                <h3 className="mt-1 font-titulo text-xl font-bold text-neutral-900">{a.titulo}</h3>
                {a.descricao && <p className="mt-2 line-clamp-4 text-neutral-600">{a.descricao}</p>}
                {a.participantes_qtd > 0 && <p className="mt-3 text-sm font-semibold text-pe-rosa">{num(a.participantes_qtd)} participações</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* -------- transparência / conversa */}
      <section className="mx-auto max-w-4xl px-4 pt-12">
        <div className="flex flex-col items-center gap-6 rounded-3xl bg-neutral-900 px-6 py-10 text-center text-white md:flex-row md:px-10 md:text-left">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10">{prestacao ? <ChartColumn className="h-7 w-7" /> : <MessageCircle className="h-7 w-7" />}</span>
          <div className="flex-1">
            <h2 className="font-titulo text-3xl font-extrabold leading-tight"><T k={prestacao ? 'home.faixa_titulo' : 'home.faixa2_titulo'} /></h2>
            <p className="mt-2 text-neutral-300"><T k={prestacao ? 'home.faixa_texto' : 'home.faixa2_texto'} /></p>
          </div>
          <Link to={prestacao ? (temPrestacao(c) ? '/prestacao-de-contas' : '/transparencia') : '/contato'} className="shrink-0 rounded-xl bg-white px-6 py-3 font-bold text-neutral-900 hover:bg-neutral-100"><T k={prestacao ? 'home.faixa_botao' : 'home.faixa2_botao'} /></Link>
        </div>
      </section>

      {/* -------- Instagram */}
      {perfil.instagram && (
        <section className="mx-auto max-w-4xl px-4 pb-14 pt-6">
          <div className="gradiente-marca relative overflow-hidden rounded-3xl px-6 py-10 text-center text-white sm:px-10">
            <Instagram className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 opacity-15" aria-hidden="true" />
            <img src={perfil.avatar} alt="" className="mx-auto h-20 w-20 rounded-full bg-white object-cover p-1 shadow-lg" />
            <p className="mt-3 text-sm font-bold">@{perfil.usuario}</p>
            <h2 className="mt-1 font-titulo text-3xl font-extrabold leading-tight drop-shadow-sm"><T k="insta.titulo" /></h2>
            {ver(t('insta.texto')) && <p className="mx-auto mt-2 max-w-md text-white/90"><T k="insta.texto" /></p>}
            <a href={perfil.instagram} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-neutral-900 shadow hover:bg-neutral-50"><Instagram className="h-5 w-5" /><T k="perfil.seguir" /></a>
          </div>
        </section>
      )}
      {!perfil.instagram && <div className="pb-14" />}
    </>
  );
}

// ------------------------------------------------------------------ doe
function ContatoDireto({ titulo, assunto }: { titulo?: ReactNode; assunto: string }) {
  const c = useConfigSite();
  const ver = useVer();
  const zap = linkWhats(c?.whatsapp, assunto);
  const vazio = tx(c?.textos, 'contato.vazio');
  return (
    <div className="space-y-3">
      {titulo && <p className="font-titulo text-xl font-bold">{titulo}</p>}
      {zap && <a href={zap} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 font-bold text-white hover:brightness-105"><MessageCircle className="h-5 w-5" />Chamar no WhatsApp</a>}
      {c?.email && <a href={`mailto:${c.email}?subject=${encodeURIComponent(assunto)}`} className="flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-6 py-3 font-bold text-white hover:bg-neutral-800"><Mail className="h-5 w-5" />Enviar e-mail</a>}
      {c?.instagram && <a href={`https://ig.me/m/${c.instagram.replace(/^@/, '')}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-ig-botao px-6 py-3 font-bold text-neutral-900 hover:bg-neutral-200"><Instagram className="h-5 w-5" />Mensagem no Instagram</a>}
      {!zap && !c?.email && !c?.instagram && ver(vazio) && <p className="rounded-2xl bg-neutral-50 p-4 text-neutral-600 ring-1 ring-ig-borda"><T k="contato.vazio" /></p>}
    </div>
  );
}

function FormContato({ tipoInicial, titulo, campoMensagem = 'Mensagem' }: { tipoInicial: string; titulo?: ReactNode; campoMensagem?: string }) {
  if (!supabaseConfigurado) {
    const assunto = { voluntario: 'Quero ser voluntário(a) no Projeto Pé no Chão', doacao_bens: 'Quero doar alimentos/materiais para o Projeto Pé no Chão', empresa: 'Quero apoiar o Projeto Pé no Chão (empresa/parceria)' }[tipoInicial] ?? 'Olá! Gostaria de falar com o Projeto Pé no Chão.';
    return <ContatoDireto titulo={titulo} assunto={assunto} />;
  }
  const [v, setV] = useState({ tipo: tipoInicial, nome: '', email: '', telefone: '', mensagem: '', consentimento: false, site: '' });
  const [estado, setEstado] = useState<'livre' | 'enviando' | 'ok' | 'erro'>('livre');
  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (v.site) return; // campo-armadilha contra robôs
    setEstado('enviando');
    const { error } = await supabase.from('contatos').insert({ tipo: v.tipo, nome: v.nome.trim(), email: v.email.trim() || null, telefone: v.telefone.trim() || null, mensagem: v.mensagem.trim() || null, consentimento: v.consentimento });
    setEstado(error ? 'erro' : 'ok');
  }
  if (estado === 'ok') return <div className="rounded-2xl bg-green-50 p-6 text-center text-green-800"><Check className="mx-auto mb-2 h-8 w-8" /><p className="font-semibold">Mensagem enviada! Obrigado — em breve entraremos em contato.</p></div>;
  const campo = 'w-full rounded-xl border border-ig-borda bg-ig-fundo px-4 py-3 focus:border-neutral-400 focus:bg-white focus:outline-none';
  return (
    <form onSubmit={enviar} className="space-y-3">
      {titulo && <p className="font-titulo text-xl font-bold">{titulo}</p>}
      <input className="hidden" tabIndex={-1} autoComplete="off" value={v.site} onChange={(e) => setV({ ...v, site: e.target.value })} aria-hidden="true" />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="sm:col-span-2"><span className="sr-only">Assunto</span>
          <select className={campo} value={v.tipo} onChange={(e) => setV({ ...v, tipo: e.target.value })}>
            <option value="contato">Contato geral</option><option value="voluntario">Quero ser voluntário(a)</option>
            <option value="doacao_bens">Quero doar alimentos/materiais</option><option value="empresa">Empresa / parceria</option>
          </select></label>
        <label className="sm:col-span-2"><span className="sr-only">Nome</span><input required minLength={2} maxLength={120} placeholder="Seu nome *" className={campo} value={v.nome} onChange={(e) => setV({ ...v, nome: e.target.value })} /></label>
        <label><span className="sr-only">E-mail</span><input type="email" maxLength={160} placeholder="E-mail" className={campo} value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></label>
        <label><span className="sr-only">Telefone/WhatsApp</span><input maxLength={30} placeholder="Telefone / WhatsApp" className={campo} value={v.telefone} onChange={(e) => setV({ ...v, telefone: e.target.value })} /></label>
      </div>
      <label className="block"><span className="sr-only">{campoMensagem}</span><textarea maxLength={2000} rows={4} placeholder={campoMensagem} className={campo} value={v.mensagem} onChange={(e) => setV({ ...v, mensagem: e.target.value })} /></label>
      <label className="flex items-start gap-2 text-sm text-neutral-600"><input type="checkbox" required checked={v.consentimento} onChange={(e) => setV({ ...v, consentimento: e.target.checked })} className="mt-1" />
        <span>Autorizo o Projeto Pé no Chão a usar estes dados apenas para responder a este contato, conforme a <Link to="/privacidade" className="underline">política de privacidade</Link>.</span></label>
      {estado === 'erro' && <p className="text-sm text-red-600">Não foi possível enviar agora. Tente novamente ou fale pelo WhatsApp.</p>}
      {(!v.email.trim() && !v.telefone.trim()) && v.nome && <p className="text-xs text-neutral-500">Informe e-mail ou telefone para podermos responder.</p>}
      <button disabled={estado === 'enviando' || (!v.email.trim() && !v.telefone.trim())} className="rounded-xl bg-ig-azul px-7 py-3 font-bold text-white hover:bg-ig-azul-hover disabled:opacity-50">{estado === 'enviando' ? 'Enviando…' : 'Enviar'}</button>
    </form>
  );
}

/** Cabeçalho de “post”: foto redonda, nome e um rótulo — como no feed do Instagram. */
function CabecalhoPost({ rotulo }: { rotulo: ReactNode }) {
  const perfil = usePerfil();
  return (
    <div className="flex items-center gap-3 border-b border-ig-borda px-4 py-3">
      <Anel fino className="h-10 w-10"><img src={perfil.avatar} alt="" className="h-full w-full rounded-full bg-white object-cover" /></Anel>
      <div className="min-w-0 leading-tight">
        <p className="truncate text-sm font-semibold text-neutral-900">{perfil.usuario || perfil.nome}</p>
        <p className="truncate text-xs text-neutral-500">{rotulo}</p>
      </div>
    </div>
  );
}

function CaixaPix({ c }: { c: ConfigSite }) {
  const [valor, setValor] = useState<number | null>(null);
  const [outro, setOutro] = useState('');
  const [qr, setQr] = useState('');
  const [copiado, setCopiado] = useState(false);
  const payload = useMemo(() => (c.pix_chave && c.pix_nome ? gerarPixCopiaECola({ chave: c.pix_chave, nome: c.pix_nome, cidade: c.pix_cidade || 'VOTORANTIM', valor, descricao: 'Doacao Pe no Chao' }) : ''), [c, valor]);
  useEffect(() => { if (payload) QRCode.toDataURL(payload, { margin: 1, width: 280, color: { dark: '#111111', light: '#ffffff' } }).then(setQr); }, [payload]);
  const t = (k: string) => tx(c.textos, k);
  const ver = useVer();
  const ed = useEdicao();
  const imagemQr = imagemDe(c.imagens, 'qr_pix');
  const moldura = (filhos: ReactNode) => <div className="overflow-hidden rounded-3xl border border-ig-borda bg-white shadow-sm"><CabecalhoPost rotulo={<span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-green-600" />Doação via PIX</span>} />{filhos}</div>;
  if (!payload) {
    if (imagemQr) return moldura(
      <div className="p-6 text-center md:p-10">
        <ImagemEditavel chave="qr_pix" alt="QR Code PIX do projeto" className="mx-auto max-h-80 w-auto max-w-full rounded-2xl ring-4 ring-sol-300" />
        <p className="mt-3 text-sm text-neutral-500">Aponte a câmera do app do seu banco</p>
        {c.banco_texto && <p className="mt-4 whitespace-pre-line text-sm text-neutral-600"><strong>Transferência/depósito:</strong><br />{c.banco_texto}</p>}
        {ver(t('doe.aviso_pix')) && <p className="mt-4 text-xs text-neutral-500"><T k="doe.aviso_pix" /></p>}
      </div>,
    );
    if (ed?.ativo) return (
      <div className="relative rounded-3xl bg-sky-50 p-8 pb-16 text-center text-neutral-600 ring-1 ring-sky-200">
        <p><T k="doe.sem_pix" /> <Link to="/contato" className="font-semibold underline"><T k="nav.contato" /></Link></p>
        <div className="mt-4"><BotaoEditar rotulo="Preencher chave PIX" acao="dados" teste="editar-pix" /></div>
        <EnviarImagem chave="qr_pix" rotulo="Enviar imagem do QR Code" />
      </div>
    );
    return t('doe.sem_pix') ? <div className="rounded-3xl border border-ig-borda bg-white p-8 text-center text-neutral-600">{t('doe.sem_pix')} <Link to="/contato" className="font-semibold underline">{t('nav.contato')}</Link></div> : null;
  }
  async function copiar(t: string) { try { await navigator.clipboard.writeText(t); setCopiado(true); setTimeout(() => setCopiado(false), 2500); } catch { /* sem permissão */ } }
  return moldura(
    <div className="grid items-center gap-8 p-6 md:grid-cols-[auto_1fr] md:p-10">
      <div className="text-center">
        {qr && <img src={qr} alt={`QR Code PIX${valor ? ` de ${dinheiro(valor)}` : ''}`} className="mx-auto h-64 w-64 rounded-2xl ring-4 ring-sol-300" />}
        <p className="mt-2 text-sm text-neutral-500">Aponte a câmera do app do seu banco</p>
      </div>
      <div className="space-y-5">
        <div>
          <p className="mb-2 font-semibold text-neutral-700">Escolha um valor (opcional)</p>
          <div className="flex flex-wrap gap-2">
            {[10, 25, 50, 100, 200].map((v) => <button key={v} onClick={() => { setValor(v); setOutro(''); }} className={cx('rounded-xl px-5 py-2 font-bold ring-1 transition', valor === v ? 'bg-pe-rosa text-white ring-pe-rosa' : 'bg-white text-neutral-800 ring-ig-borda hover:ring-pe-rosa')}>R$ {v}</button>)}
            <input inputMode="decimal" placeholder="Outro valor" value={outro} onChange={(e) => { setOutro(e.target.value); const v = lerDinheiro(e.target.value); setValor(v && Number(v) > 0 ? Number(v) : null); }} className="w-32 rounded-xl px-4 py-2 ring-1 ring-ig-borda focus:outline-none focus:ring-2 focus:ring-pe-rosa" aria-label="Outro valor" />
            {valor && <button onClick={() => { setValor(null); setOutro(''); }} className="text-sm text-neutral-500 underline">qualquer valor</button>}
          </div>
        </div>
        <div className="rounded-2xl bg-ig-fundo p-4 ring-1 ring-ig-borda">
          <p className="text-sm text-neutral-500">Chave PIX{c.pix_tipo ? ` (${c.pix_tipo})` : ''}</p>
          <div className="flex items-center justify-between gap-2"><p className="break-all font-mono text-lg font-semibold">{c.pix_chave}</p><button onClick={() => copiar(c.pix_chave!)} className="shrink-0 rounded-lg p-2 hover:bg-neutral-200" aria-label="Copiar chave"><Copy className="h-5 w-5" /></button></div>
          <p className="mt-1 text-sm text-neutral-600">Favorecido: <strong>{c.pix_nome}</strong></p>
        </div>
        <button onClick={() => copiar(payload)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-ig-azul px-6 py-3.5 font-bold text-white hover:bg-ig-azul-hover">
          {copiado ? <><Check className="h-5 w-5" />Copiado!</> : <><Copy className="h-5 w-5" />Copiar PIX Copia e Cola{valor ? ` (${dinheiro(valor)})` : ''}</>}
        </button>
        {ver(t('doe.aviso_pix')) && <p className="text-xs text-neutral-500"><T k="doe.aviso_pix" /></p>}
        {c.banco_texto && <p className="whitespace-pre-line text-sm text-neutral-600"><strong>Transferência/depósito:</strong><br />{c.banco_texto}</p>}
      </div>
    </div>,
  );
}

export function Doe() {
  const c = useConfigSite();
  const [nec, setNec] = useState<any[]>([]);
  const local = useLocation();
  useEffect(() => { if (supabaseConfigurado) supabase.from('necessidades').select('*').eq('ativo', true).order('ordem').then(({ data }) => setNec(data || [])); }, []);
  const lista = supabaseConfigurado ? nec : (c?.necessidades ?? []).map((n, i) => ({ id: i, ...n }));
  useEffect(() => { if (local.hash) setTimeout(() => document.querySelector(local.hash)?.scrollIntoView({ behavior: 'smooth' }), 150); }, [local.hash, c]);
  const ver = useVer();
  const ed = useEdicao();
  if (!c) return <div className="py-20 text-center text-neutral-500">Carregando…</div>;
  const t = (k: string) => tx(c.textos, k);
  return (
    <>
      <section className="relative">
        <div className="gradiente-marca absolute inset-x-0 top-0 h-56 opacity-15" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl px-4 py-12">
          <Titulo sobre={<T k="doe.etiqueta" />}><T k="doe.titulo" /></Titulo>
          <CaixaPix c={c} />
          {ed?.ativo && (c.pix_chave || imagemDe(c.imagens, 'qr_pix')) && <p className="mt-3 text-center"><BotaoEditar rotulo="Editar PIX e dados bancários" acao="dados" teste="editar-pix" /></p>}
          {ver(t('doe.duvidas')) && <p className="mt-4 text-center text-sm text-neutral-500"><T k="doe.duvidas" /></p>}
        </div>
      </section>
      <section id="bens" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12">
        <Aba icone={Package}><T k="doe.bens_etiqueta" /></Aba>
        <h3 className="mb-6 mt-6 font-titulo text-3xl font-extrabold text-neutral-900"><T k="doe.bens_titulo" /></h3>
        {ed?.ativo && <p className="-mt-3 mb-4"><BotaoEditar rotulo="Editar a lista do que precisamos" acao="dados" /></p>}
        {lista.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {lista.map((n: any, i: number) => (
              <li key={n.id} className="flex gap-3 rounded-2xl border border-ig-borda bg-white p-4">
                <Pe cor={CORES_PES[i % CORES_PES.length]} className="h-10 w-6 shrink-0" />
                <div><p className="font-semibold text-neutral-900">{n.titulo} {n.prioridade === 'alta' && <span className="ml-1 rounded-full bg-pink-100 px-2 py-0.5 text-xs font-bold text-pink-800">urgente</span>}</p>{n.descricao && <p className="text-sm text-neutral-600">{n.descricao}</p>}</div>
              </li>
            ))}
          </ul>
        ) : ver(t('doe.bens_vazio')) ? <p className="text-neutral-600"><T k="doe.bens_vazio" /></p> : null}
        <div className="mt-8 grid gap-6 rounded-3xl bg-ig-fundo p-6 ring-1 ring-ig-borda md:grid-cols-2">
          <div className="space-y-2 text-neutral-600">
            <p className="font-titulo text-xl font-bold text-neutral-900"><T k="doe.entrega_titulo" /></p>
            {c.endereco && !ed?.ativo ? <p className="flex gap-2"><MapPin className="mt-1 h-4 w-4 shrink-0" />{c.endereco}</p> : <p><T k="doe.entrega_texto" /></p>}
            {linkWhats(c.whatsapp, 'Olá! Quero doar alimentos/materiais para o Projeto Pé no Chão.') && <a href={linkWhats(c.whatsapp, 'Olá! Quero doar alimentos/materiais para o Projeto Pé no Chão.')!} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 font-bold text-white"><MessageCircle className="h-4 w-4" />Combinar pelo WhatsApp</a>}
          </div>
          <FormContato tipoInicial="doacao_bens" titulo={<T k="doe.itens_titulo" />} campoMensagem="O que você gostaria de doar?" />
        </div>
      </section>
      <section id="voluntario" className="scroll-mt-24 pb-14">
        <div className="mx-auto max-w-4xl px-4">
          <Aba icone={HandHeart}><T k="doe.vol_etiqueta" /></Aba>
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="font-titulo text-3xl font-extrabold leading-tight text-neutral-900"><T k="doe.vol_titulo" /></h3>
              {ver(t('doe.vol_texto')) && <p className="mt-4 whitespace-pre-line text-lg text-neutral-600"><T k="doe.vol_texto" /></p>}
              {ver(t('doe.vol_nota')) && <p className="mt-4 text-sm text-neutral-500"><T k="doe.vol_nota" /></p>}
            </div>
            <div className="rounded-3xl border border-ig-borda bg-white p-6 shadow-sm"><FormContato tipoInicial="voluntario" titulo={<T k="doe.vol_bloco" />} campoMensagem="Como você gostaria de ajudar? Quais dias e horários?" /></div>
          </div>
        </div>
      </section>
    </>
  );
}

// ------------------------------------------------------------------ transparência
export function Transparencia() {
  const [d, setD] = useState<any>(null);
  useEffect(() => { if (!supabaseConfigurado) { setD({ ativo: false }); return; } supabase.rpc('transparencia_publica').then(({ data }) => setD(data ?? { ativo: false })); }, []);
  if (!d) return <div className="py-20 text-center text-neutral-500">Carregando…</div>;
  if (!d.ativo) return <div className="mx-auto max-w-3xl px-4 py-20 text-center"><Titulo centro>Prestação de contas</Titulo><p className="text-neutral-600">O portal de transparência está sendo preparado. Para informações, <Link to="/contato" className="underline">fale com a gente</Link>.</p></div>;
  return (
    <section className="mx-auto max-w-5xl px-4 py-14">
      <Titulo sobre="Transparência">Prestação de contas</Titulo>
      <p className="mb-8 max-w-3xl text-neutral-600">Resumo dos valores recebidos e pagos em cada período publicado. Os números vêm diretamente do nosso sistema de gestão, onde cada lançamento possui comprovante e passa por conferência. Para preservar a privacidade, não divulgamos nomes de doadores, fornecedores ou participantes.</p>
      {!d.periodos.length && <p className="text-neutral-500">Nenhum período publicado ainda.</p>}
      <div className="space-y-6">
        {d.periodos.map((p: any) => {
          const max = Math.max(1, ...p.por_categoria.map((x: any) => Number(x.valor)));
          return (
            <article key={p.nome} className="rounded-3xl border border-ig-borda bg-white p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-titulo text-2xl font-bold">{p.nome}</h3>
                <p className="text-sm text-neutral-500">{fmtData(p.inicio)} a {fmtData(p.fim)} · {p.fechado ? 'período fechado' : 'em andamento (valores parciais)'}</p>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                <div className="rounded-2xl bg-blue-50 p-4"><p className="text-sm text-neutral-600">Recebido</p><p className="text-2xl font-bold tabular-nums">{dinheiro(p.receitas)}</p></div>
                <div className="rounded-2xl bg-orange-50 p-4"><p className="text-sm text-neutral-600">Pago</p><p className="text-2xl font-bold tabular-nums">{dinheiro(p.despesas)}</p></div>
                <div className="rounded-2xl bg-sol-50 p-4"><p className="text-sm text-neutral-600">Atividades</p><p className="text-2xl font-bold tabular-nums">{num(p.atividades)}</p></div>
                <div className="rounded-2xl bg-green-50 p-4"><p className="text-sm text-neutral-600">Participações</p><p className="text-2xl font-bold tabular-nums">{num(p.atendimentos)}</p></div>
              </div>
              {p.por_categoria.length > 0 && (
                <div className="mt-5">
                  <p className="mb-2 font-semibold">Onde o dinheiro foi aplicado</p>
                  <ul className="space-y-2">
                    {p.por_categoria.map((x: any) => (
                      <li key={x.categoria} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 text-sm sm:grid-cols-[220px_1fr_auto]">
                        <span className="truncate text-neutral-700">{x.categoria}</span>
                        <span className="order-3 col-span-2 h-2.5 overflow-hidden rounded-full bg-neutral-100 sm:order-none sm:col-span-1"><span className="block h-full rounded-full bg-[#eb6834]" style={{ width: `${(Number(x.valor) / max) * 100}%` }} /></span>
                        <span className="font-semibold tabular-nums">{dinheiro(x.valor)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          );
        })}
      </div>
      {d.atividades_recentes.length > 0 && (
        <div className="mt-10">
          <h3 className="mb-3 font-titulo text-2xl font-bold">Atividades realizadas</h3>
          <ul className="divide-y divide-neutral-100 rounded-2xl border border-ig-borda bg-white">
            {d.atividades_recentes.map((a: any, i: number) => <li key={i} className="flex flex-wrap justify-between gap-2 px-4 py-3"><span><strong>{a.titulo}</strong> <span className="text-neutral-500">· {a.tipo}{a.bairro ? ` · ${a.bairro}` : ''}</span></span><span className="text-sm text-neutral-500">{mesAno(a.data)} · {num(a.participantes_qtd)} participações</span></li>)}
          </ul>
        </div>
      )}
    </section>
  );
}

// ------------------------------------------------------------------ contato e privacidade
export function Contato() {
  const c = useConfigSite();
  const t = (k: string) => tx(c?.textos, k);
  const perfil = usePerfil();
  const ver = useVer();
  const ed = useEdicao();
  const whats = linkWhats(c?.whatsapp);
  const linha = 'flex items-center gap-3 rounded-2xl border border-ig-borda bg-white px-4 py-3 font-semibold text-neutral-900 transition hover:bg-ig-fundo';
  return (
    <section className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-[1fr_1.2fr]">
      <div>
        <Titulo sobre={<T k="contato.etiqueta" />}><T k="contato.titulo" /></Titulo>
        <div className="space-y-3 text-neutral-600">
          {whats && <a href={whats} target="_blank" rel="noreferrer" className={linha}><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white"><MessageCircle className="h-5 w-5" /></span>WhatsApp</a>}
          {perfil.instagram && <a href={perfil.instagram} target="_blank" rel="noreferrer" className={linha}><span className="anel-story flex h-10 w-10 items-center justify-center rounded-full text-white"><Instagram className="h-5 w-5" /></span>@{perfil.usuario}</a>}
          {c?.email && <a href={`mailto:${c.email}`} className={linha}><span className="flex h-10 w-10 items-center justify-center rounded-full bg-pe-azul text-white"><Mail className="h-5 w-5" /></span><span className="min-w-0 break-all">{c.email}</span></a>}
          {c?.endereco && <p className={cx(linha, 'font-medium hover:bg-white')}><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pe-laranja text-white"><MapPin className="h-5 w-5" /></span>{c.endereco}</p>}
          {ver(t('contato.local')) && <p className="px-1 pt-1 text-sm"><T k="contato.local" /></p>}
          {ed?.ativo && <p><BotaoEditar rotulo="Editar WhatsApp, Instagram, e-mail e endereço" acao="dados" teste="editar-contatos" /></p>}
        </div>
      </div>
      <div className="rounded-3xl border border-ig-borda bg-white p-6 shadow-sm"><FormContato tipoInicial="contato" /></div>
    </section>
  );
}

export function Privacidade() {
  const c = useConfigSite();
  const t = (k: string) => tx(c?.textos, k);
  const ver = useVer();
  const ed = useEdicao();
  return (
    <section className="mx-auto max-w-3xl space-y-4 px-4 py-14 text-neutral-700">
      <Titulo sobre={<T k="privacidade.etiqueta" />}><T k="privacidade.titulo" /></Titulo>
      {ed?.ativo ? <div><T k="privacidade.texto" /></div> : blocosDeTexto(t('privacidade.texto')).map((b, i) => b.tipo === 'h' ? <h3 key={i} className="font-titulo text-xl font-bold text-neutral-900">{b.texto}</h3> : <p key={i}>{b.texto}</p>)}
      {ver(t('privacidade.link')) && <p><Link to="/contato" className="font-semibold underline"><T k="privacidade.link" /></Link></p>}
    </section>
  );
}
