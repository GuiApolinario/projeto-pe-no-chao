import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { ChartColumn, Check, Copy, HandHeart, Heart, HeartHandshake, Instagram, Lock, Mail, MapPin, Menu, MessageCircle, Package, Play, ShieldCheck, Sun, Users, X, type LucideIcon } from 'lucide-react';
import { supabase, supabaseConfigurado } from '../lib/supabase';
import { gerarPixCopiaECola } from '../lib/pix';
import { data as fmtData, dinheiro, lerDinheiro, mesAno, num } from '../lib/formato';
import { cx } from '../components/ui';
import { temBackend, temPrestacao } from '../prestacao/config';
import { blocosDeTexto, imagemDe, partesDestaque, tx } from './conteudo';
import { useEdicao } from './contextoEdicao';
import { BotaoEditar, EnviarImagem, ImagemEditavel, T, useVer } from './editaveis';
import { GaleriaAcoes } from './Feed';
import { destaquesAutomaticos, LIMITES, montarDestaques } from './historias';
import { COR, Etiqueta, FaixaPes, Marca, Pe, SolGrande } from './marca';
import { linkWhats, usePerfil } from './perfil';
import { CartoesHistorias, ProvedorStories, useStories } from './Stories';

/* eslint-disable @typescript-eslint/no-explicit-any */
export { useConfigSite, recarregarConfigSite, type ConfigSite } from './config';
export { FaixaPes, Pe } from './marca';
import { useConfigSite, type ConfigSite } from './config';

function Titulo({ etiqueta, children, texto, centro, id }: { etiqueta?: ReactNode; children: ReactNode; texto?: ReactNode; centro?: boolean; id?: string }) {
  return (
    <div className={cx('mb-8 max-w-3xl', centro && 'mx-auto text-center')}>
      {etiqueta && <Etiqueta>{etiqueta}</Etiqueta>}
      <h2 id={id} className="font-titulo text-[2rem] font-extrabold leading-[1.08] text-terra-800 sm:text-[2.6rem]">{children}</h2>
      {texto && <p className="mt-3 text-lg leading-relaxed text-terra-600">{texto}</p>}
    </div>
  );
}

const botaoSol = 'botao-chao inline-flex items-center justify-center gap-2 rounded-full bg-sol-500 font-extrabold text-terra-800';
const botaoBranco = 'botao-chao inline-flex items-center justify-center gap-2 rounded-full bg-white font-extrabold text-terra-800 ring-2 ring-inset ring-terra-700';

// ------------------------------------------------------------------ layout
export function LayoutSite() {
  const [aberto, setAberto] = useState(false);
  const c = useConfigSite();
  const local = useLocation();
  const perfil = usePerfil();
  useEffect(() => { setAberto(false); window.scrollTo(0, 0); }, [local.pathname]);
  useEffect(() => {
    if (!aberto) return;
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(false); };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [aberto]);
  const prestacao = temPrestacao(c) || !!c?.mostrar_transparencia;
  const rotaPrestacao = temPrestacao(c) ? '/prestacao-de-contas' : '/transparencia';
  const links: [string, string][] = [['/', 'nav.inicio'], ['/doe', 'nav.ajudar'], ...(prestacao ? [[rotaPrestacao, 'nav.prestacao'] as [string, string]] : []), ['/contato', 'nav.contato']];
  const whats = linkWhats(c?.whatsapp);
  const nome = tx(c?.textos, 'rodape.nome') || 'Projeto Pé no Chão';
  return (
    <ProvedorStories>
      <div className="flex min-h-screen flex-col bg-white font-sans text-terra-800">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">Pular para o conteúdo</a>
        <header className="sticky top-0 z-40 border-b border-terra-700/10 bg-creme-100/95 backdrop-blur">
          <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-3 px-4 md:h-[76px]">
            <Link to="/" aria-label={`${nome} — início`} className="flex min-w-0 items-center gap-2.5" data-teste="marca">
              <ImagemEditavel chave="logo" alt="" className="h-12 w-12 shrink-0 rounded-full object-contain md:h-14 md:w-14" />
              <Marca nome={nome} />
            </Link>
            <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
              {links.map(([to, r]) => (
                <NavLink key={to} to={to} end className={({ isActive }) => cx('rounded-full px-3.5 py-2 text-[0.95rem] font-semibold transition-colors', isActive ? 'bg-white text-terra-800 shadow-sm ring-1 ring-terra-700/10' : 'text-terra-600 hover:bg-white/70 hover:text-terra-800')}><T k={r} /></NavLink>
              ))}
              {perfil.instagram && <a href={perfil.instagram} target="_blank" rel="noopener noreferrer" aria-label={`Instagram @${perfil.usuario}`} className="ml-1 rounded-full p-2.5 text-terra-700 hover:bg-white/70"><Instagram className="h-5 w-5" /></a>}
              <Link to="/doe" className={cx(botaoSol, 'ml-2 px-5 py-2.5 text-sm')}><Heart className="h-4 w-4 fill-current" /><T k="nav.doar" /></Link>
            </nav>
            <button type="button" className="rounded-full p-2.5 text-terra-800 hover:bg-white/70 md:hidden" onClick={() => setAberto(!aberto)} aria-label={aberto ? 'Fechar o menu' : 'Abrir o menu'} aria-expanded={aberto} aria-controls="menu-celular" data-teste="menu">
              {aberto ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
            </button>
          </div>
          {aberto && (
            <nav id="menu-celular" className="border-t border-terra-700/10 bg-creme-100 px-4 pb-6 pt-2 md:hidden" aria-label="Principal (celular)">
              {links.map(([to, r]) => (
                <NavLink key={to} to={to} end className={({ isActive }) => cx('block rounded-2xl px-4 py-3 text-lg font-bold', isActive ? 'bg-white text-terra-800 ring-1 ring-terra-700/10' : 'text-terra-700 hover:bg-white/70')}><T k={r} /></NavLink>
              ))}
              <Link to="/doe" className={cx(botaoSol, 'mt-4 flex w-full px-5 py-3.5 text-lg')}><Heart className="h-5 w-5 fill-current" /><T k="nav.doar" /></Link>
              {(perfil.instagram || whats) && (
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {perfil.instagram && <a href={perfil.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-terra-800 ring-1 ring-terra-700/15"><Instagram className="h-4 w-4" />@{perfil.usuario}</a>}
                  {whats && <a href={whats} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-terra-800 ring-1 ring-terra-700/15"><MessageCircle className="h-4 w-4" />WhatsApp</a>}
                </div>
              )}
            </nav>
          )}
        </header>
        <main id="conteudo" className="flex-1"><Outlet /></main>
        <Rodape prestacao={prestacao} rotaPrestacao={rotaPrestacao} />
      </div>
    </ProvedorStories>
  );
}

function Rodape({ prestacao, rotaPrestacao }: { prestacao: boolean; rotaPrestacao: string }) {
  const c = useConfigSite();
  const perfil = usePerfil();
  const whats = linkWhats(c?.whatsapp);
  const link = 'flex items-center gap-2 hover:text-white';
  return (
    <footer className="foco-claro bg-terra-800 text-creme-100/80">
      <FaixaPes className="pt-7" cores={[COR.solClaro, COR.creme]} />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex items-start gap-4">
          <img src={perfil.logo} alt="" className="h-16 w-16 shrink-0 rounded-full bg-creme-100 object-contain" />
          <div>
            <p className="font-titulo text-2xl font-extrabold leading-tight text-creme-50"><T k="rodape.nome" /></p>
            {perfil.usuario && <a href={perfil.instagram!} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-sol-300 hover:text-sol-200">@{perfil.usuario}</a>}
            <p className="mt-2 text-sm"><T k="rodape.descricao" /></p>
          </div>
        </div>
        <div className="space-y-2.5 text-sm">
          <p className="font-bold text-sol-300"><T k="rodape.titulo_contato" /></p>
          {whats && <a className={link} href={whats} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" />WhatsApp</a>}
          {perfil.instagram && <a className={link} href={perfil.instagram} target="_blank" rel="noreferrer"><Instagram className="h-4 w-4" />@{perfil.usuario}</a>}
          {c?.email && <a className={link} href={`mailto:${c.email}`}><Mail className="h-4 w-4" />{c.email}</a>}
          {c?.endereco && <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{c.endereco}</p>}
          <Link to="/contato" className="block hover:text-white">Formulário de contato</Link>
        </div>
        <div className="space-y-2.5 text-sm">
          <p className="font-bold text-sol-300"><T k="rodape.titulo_transparencia" /></p>
          {prestacao && <Link to={rotaPrestacao} className="block hover:text-white"><T k="nav.prestacao" /></Link>}
          <Link to="/privacidade" className="block hover:text-white">Privacidade e proteção de dados</Link>
          {c && <Link to={supabaseConfigurado ? '/entrar' : temBackend(c) ? '/prestacao-de-contas/gerenciar' : '/editar-site'} className="inline-flex items-center gap-1.5 text-creme-100/60 hover:text-white"><Lock className="h-3.5 w-3.5" />Área da equipe</Link>}
        </div>
      </div>
      <p className="border-t border-creme-100/10 py-5 text-center text-xs text-creme-100/60">© {new Date().getFullYear()} <T k="rodape.assinatura" /></p>
    </footer>
  );
}

// ------------------------------------------------------------------ início
function Frase({ texto }: { texto: string }) {
  const ed = useEdicao();
  if (ed?.ativo) return <T k="home.titulo" />;
  return <>{partesDestaque(texto).map((p, i) => (p.destaque ? <span key={i} className="marcador">{p.texto}</span> : p.texto))}</>;
}

/** Quadradinhos do “Quem somos”, nas cores do logotipo. */
const CARTOES: [LucideIcon, string, string, string][] = [
  [Users, 'home.cartao1', 'bg-sol-400 text-terra-800', 'bg-white/70 text-terra-800'],
  [Sun, 'home.cartao2', 'bg-terra-700 text-creme-50', 'bg-sol-400 text-terra-800'],
  [Package, 'home.cartao3', 'bg-creme-100 text-terra-800 ring-1 ring-terra-700/10', 'bg-sol-400 text-terra-800'],
  [HeartHandshake, 'home.cartao4', 'bg-white text-terra-800 ring-2 ring-terra-700/10', 'bg-terra-700 text-creme-50'],
];

export function Inicio() {
  const c = useConfigSite();
  const [tr, setTr] = useState<any>(null);
  const [nec, setNec] = useState<any[]>([]);
  const [busca] = useSearchParams();
  const st = useStories();
  const perfil = usePerfil();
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
  const fotoSol = imagemDe(c?.imagens, 'hero');

  // link direto para uma história (?story=natal) ou para as fotos de uma ação (?post=…), bom para compartilhar
  const pedido = useRef(false);
  useEffect(() => {
    const id = busca.get('story');
    if (!c || !id || pedido.current) return;
    const i = destaques.findIndex((d) => d.id === id || d.id === `auto-${id}`);
    if (i >= 0) { pedido.current = true; st?.abrir(destaques, i, perfil); }
  }, [c, busca, destaques, st, perfil]);

  // número do topo da página (o “2 bairros” saiu a pedido do projeto)
  const numeros = (['2'] as const).filter((n) => ver(t(`perfil.n${n}`)) || ver(t(`perfil.r${n}`)));

  return (
    <>
      {/* -------- abertura */}
      <section aria-labelledby="titulo-inicio" className="relative overflow-hidden bg-creme-100">
        <div className="pontilhado pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-14 pt-8 md:grid-cols-[1.15fr_1fr] md:gap-6 md:pb-20 md:pt-14">
          <div>
            <div className="flex flex-wrap gap-2">
              {ver(t('home.etiqueta')) && <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-terra-700 ring-1 ring-terra-700/10"><MapPin className="h-4 w-4 text-terra-500" /><T k="home.etiqueta" /></span>}
              {ver(t('perfil.categoria')) && <span className="inline-flex items-center gap-1.5 rounded-full bg-terra-700 px-3.5 py-1.5 text-sm font-semibold text-creme-50"><Sun className="h-4 w-4 text-sol-400" /><T k="perfil.categoria" /></span>}
            </div>
            <h1 id="titulo-inicio" className="mt-5 font-titulo text-[2.55rem] font-extrabold leading-[1.04] text-terra-800 sm:text-6xl lg:text-[4.1rem]"><Frase texto={t('home.titulo')} /></h1>
            {ver(t('home.subtitulo')) && <p className="mt-5 max-w-xl whitespace-pre-line text-lg leading-relaxed text-terra-600"><T k="home.subtitulo" /></p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/doe" className={cx(botaoSol, 'px-7 py-3.5 text-base')} data-teste="botao-doar"><Heart className="h-5 w-5 fill-current" /><T k="home.botao_doar" /></Link>
              <Link to="/doe#voluntario" className={cx(botaoBranco, 'px-7 py-3.5 text-base')}><HandHeart className="h-5 w-5" /><T k="home.botao_voluntario" /></Link>
            </div>
            {numeros.length > 0 && (
              <ul className="mt-9 flex flex-wrap gap-3" aria-label="O projeto em números">
                {numeros.map((n) => (
                  <li key={n} className="flex items-baseline gap-2 rounded-2xl bg-white/80 px-4 py-2.5 ring-1 ring-terra-700/10">
                    <strong className="font-titulo text-[2rem] font-extrabold leading-none text-terra-800"><T k={`perfil.n${n}`} /></strong>
                    <span className="text-sm font-semibold text-terra-600"><T k={`perfil.r${n}`} /></span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="relative mx-auto w-full max-w-[340px] md:max-w-[480px]">
            <SolGrande foto={fotoSol || undefined} alt={fotoSol ? 'Foto de uma ação do projeto' : undefined} className="w-full" />
            {destaques.length > 0 && (
              <button type="button" onClick={() => st?.abrir(destaques, 0, perfil)} data-teste="ver-historias"
                className="absolute bottom-[16%] left-0 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-extrabold text-terra-800 shadow-[0_4px_0_#4A2312] ring-1 ring-terra-700/10 transition hover:-translate-y-0.5 md:left-[-2%]">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sol-500"><Play className="ml-0.5 h-3.5 w-3.5 fill-current" /></span>Ver as histórias
              </button>
            )}
            {ed?.ativo && <EnviarImagem chave="hero" rotulo={fotoSol ? 'Trocar a foto do sol' : 'Pôr uma foto dentro do sol'} />}
          </div>
        </div>
      </section>

      {/* -------- histórias */}
      {(destaques.length > 0 || ed?.ativo) && (
        <section id="historias" aria-labelledby="titulo-historias" className="scroll-mt-24 bg-white py-14 md:py-20">
          <div className="mx-auto max-w-6xl px-4">
            <Titulo id="titulo-historias" etiqueta={<T k="stories.etiqueta" />} texto={ver(t('stories.texto')) ? <T k="stories.texto" /> : undefined}><T k="stories.titulo" /></Titulo>
            <CartoesHistorias destaques={destaques} perfil={perfil} rotulo={(d) => (d.chaveTitulo ? <T k={d.chaveTitulo} /> : d.titulo)}
              editando={ed?.ativo} onEditar={ed?.editarDestaque} onNovo={equipe.length < LIMITES.destaques ? () => ed?.editarDestaque(null) : undefined} />
            {ed?.ativo && <p className="mt-3 text-xs text-slate-500">As histórias com ícone são montadas com os textos do site. Clique em <strong>Nova história</strong> para criar uma com as fotos e os vídeos dos stories do Instagram.</p>}
          </div>
        </section>
      )}

      {/* -------- fotos das ações */}
      {(posts.length > 0 || ed?.ativo) && (
        <section id="acoes" aria-labelledby="titulo-acoes" className="scroll-mt-24 bg-creme-100 py-14 md:py-20">
          <div className="mx-auto max-w-6xl px-4">
            <Titulo id="titulo-acoes" etiqueta={<T k="feed.etiqueta" />} texto={ver(t('feed.texto')) ? <T k="feed.texto" /> : undefined}><T k="feed.titulo" /></Titulo>
            {ed?.ativo && <p className="-mt-4 mb-4 text-xs text-slate-500">Coloque aqui as fotos dos posts do Instagram (com a legenda e, se quiser, o link do post). As mais novas ficam primeiro.</p>}
            <GaleriaAcoes publicacoes={posts} perfil={perfil} rotuloInstagram={t('feed.ver_instagram')} rotuloMais={t('feed.mais')} abrirId={busca.get('post')}
              editando={ed?.ativo} onEditar={ed?.editarPublicacao} onNova={posts.length < LIMITES.publicacoes ? () => ed?.editarPublicacao(null) : undefined} onMover={ed?.moverPublicacao} />
            {perfil.instagram && posts.length > 0 && (
              <p className="mt-8 text-center">
                <a href={perfil.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-bold text-terra-700 underline decoration-sol-500 decoration-[3px] underline-offset-[6px] hover:text-terra-900"><Instagram className="h-5 w-5" />Mais fotos no @{perfil.usuario}</a>
              </p>
            )}
          </div>
        </section>
      )}

      {/* -------- quem somos */}
      <section aria-labelledby="titulo-sobre" className="bg-white py-14 md:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-[1.25fr_1fr] md:items-center md:gap-14">
          <div>
            <Titulo id="titulo-sobre" etiqueta={<T k="home.sobre_etiqueta" />}><T k="home.sobre_titulo" /></Titulo>
            <div className="-mt-2 space-y-4 text-[1.08rem] leading-relaxed text-terra-600">
              {ed?.ativo && !c?.texto_sobre ? <p><T k="home.sobre_texto" /></p> : (c?.texto_sobre ? c.texto_sobre.split(/\n+/) : blocosDeTexto(t('home.sobre_texto')).map((x) => x.texto)).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4">
            {CARTOES.filter(([, k]) => ver(t(k))).map(([Ic, k, fundo, icone]) => (
              <li key={k} className={cx('flex min-h-[150px] flex-col justify-between gap-4 rounded-[1.6rem] p-5', fundo)}>
                <span className={cx('flex h-11 w-11 items-center justify-center rounded-full', icone)}><Ic className="h-5 w-5" strokeWidth={2.4} /></span>
                <p className="font-titulo text-[1.2rem] font-bold leading-tight"><T k={k} /></p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* -------- campanha */}
      {c?.campanha_titulo && meta > 0 && (
        <section className="bg-white pb-14 md:pb-20">
          <div className="mx-auto max-w-4xl px-4">
            <div className="relative overflow-hidden rounded-[2rem] bg-sol-400 px-6 py-10 text-center text-terra-800 sm:px-12">
              <Pe cor={COR.terra} className="pointer-events-none absolute -bottom-6 -left-4 h-40 w-auto -rotate-12 opacity-10" />
              <Pe cor={COR.terra} espelhar className="pointer-events-none absolute -right-4 -top-6 h-40 w-auto rotate-12 opacity-10" />
              <p className="relative inline-block rounded-full bg-terra-700 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-creme-50"><T k="home.campanha_etiqueta" /></p>
              <h2 className="relative mt-3 font-titulo text-3xl font-extrabold sm:text-4xl">{c.campanha_titulo}</h2>
              <div className="relative mx-auto mt-6 h-5 max-w-xl overflow-hidden rounded-full bg-creme-50/80 ring-2 ring-terra-700" role="progressbar" aria-valuenow={Math.round((arrec / meta) * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Quanto já foi arrecadado">
                <div className="h-full rounded-full bg-terra-700" style={{ width: `${Math.min(100, (arrec / meta) * 100)}%` }} />
              </div>
              <p className="relative mt-2 font-bold">{dinheiro(arrec)} de {dinheiro(meta)}</p>
              <Link to="/doe" className="botao-chao relative mt-6 inline-flex items-center gap-2 rounded-full bg-terra-700 px-7 py-3.5 font-extrabold text-creme-50 [--chao:#2A1208]"><Heart className="h-5 w-5 fill-current" /><T k="home.campanha_botao" /></Link>
            </div>
          </div>
        </section>
      )}
      {ed?.ativo && !(c?.campanha_titulo && meta > 0) && <div className="mx-auto mb-10 max-w-4xl rounded-2xl bg-sky-50 px-4 py-5 text-center"><p className="mb-2 text-sm text-slate-600">Campanha em destaque (opcional): não aparece enquanto não tiver nome e meta.</p><BotaoEditar rotulo="Editar campanha" acao="dados" teste="editar-campanha" /></div>}

      {/* -------- como ajudar */}
      <section aria-labelledby="titulo-ajudar" className="bg-creme-100 py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <Titulo centro id="titulo-ajudar" etiqueta={<T k="home.ajudar_etiqueta" />}><T k="home.ajudar_titulo" /></Titulo>
          <div className="grid gap-5 md:grid-cols-3">
            {([
              ['home.card1', '/doe', 'bg-sol-400 text-terra-800', COR.terra, Heart],
              ['home.card2', '/doe#bens', 'bg-terra-700 text-sol-400', COR.creme, Package],
              ['home.card3', '/doe#voluntario', 'bg-creme-200 text-terra-700', COR.sol, HandHeart],
            ] as [string, string, string, string, LucideIcon][]).map(([k, l, topo, corPe, Ic]) => (
              <Link key={l} to={l} className="group overflow-hidden rounded-[2rem] bg-white ring-1 ring-terra-700/10 transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_36px_-18px_rgba(74,35,18,0.45)]">
                <div className={cx('relative flex h-28 items-center overflow-hidden px-6', topo)}>
                  <Ic className="h-11 w-11" strokeWidth={2.2} />
                  <Pe cor={corPe} className="absolute -bottom-3 right-14 h-20 w-auto -rotate-12 opacity-30" />
                  <Pe cor={corPe} espelhar className="absolute -top-2 right-4 h-20 w-auto rotate-12 opacity-30" />
                </div>
                <div className="p-6">
                  <h3 className="font-titulo text-2xl font-bold leading-tight text-terra-800"><T k={`${k}_titulo`} /></h3>
                  <p className="mt-2 text-terra-600"><T k={`${k}_texto`} /></p>
                  <span className="mt-4 inline-block font-bold text-terra-800 underline decoration-sol-500 decoration-[3px] underline-offset-4 group-hover:decoration-terra-700"><T k="home.card_saiba" /></span>
                </div>
              </Link>
            ))}
          </div>
          {(necessidades.length > 0 || ed?.ativo) && (
            <div className="mt-6 rounded-[2rem] bg-white p-6 ring-1 ring-terra-700/10">
              <p className="mb-4 flex flex-wrap items-center gap-3 font-titulo text-xl font-bold text-terra-800"><Package className="h-5 w-5 text-terra-500" /><T k="home.necessidades_titulo" /><BotaoEditar rotulo="Editar a lista" acao="dados" teste="editar-necessidades" /></p>
              <ul className="flex flex-wrap gap-2">
                {necessidades.map((n: any) => (
                  <li key={n.id} className={cx('rounded-full px-4 py-1.5 text-sm font-semibold', n.prioridade === 'alta' ? 'bg-terra-700 text-creme-50' : 'bg-creme-100 text-terra-800 ring-1 ring-terra-700/10')}>
                    {n.titulo}{n.prioridade === 'alta' && <span className="ml-1.5 rounded-full bg-sol-400 px-2 py-0.5 text-[11px] font-extrabold uppercase text-terra-800">urgente</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {atividades.length > 0 && (
        <section className="bg-creme-100 pb-14 md:pb-20">
          <div className="mx-auto max-w-6xl px-4">
            <Titulo etiqueta="Atividades recentes">O que aconteceu por aqui</Titulo>
            <div className="grid gap-4 md:grid-cols-3">
              {atividades.slice(0, 6).map((a: any, i: number) => (
                <article key={i} className={cx('rounded-[1.6rem] border-t-8 bg-white p-6 ring-1 ring-terra-700/10', i % 2 ? 'border-terra-700' : 'border-sol-500')}>
                  <p className="text-sm text-terra-500">{fmtData(a.data)}{a.bairro ? ` · ${a.bairro}` : ''}</p>
                  <h3 className="mt-1 font-titulo text-xl font-bold text-terra-800">{a.titulo}</h3>
                  {a.descricao && <p className="mt-2 line-clamp-4 text-terra-600">{a.descricao}</p>}
                  {a.participantes_qtd > 0 && <p className="mt-3 text-sm font-bold text-terra-700">{num(a.participantes_qtd)} participações</p>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* -------- transparência / conversa */}
      <section className="bg-white pt-14 md:pt-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="foco-claro relative flex flex-col items-center gap-6 overflow-hidden rounded-[2rem] bg-terra-700 px-6 py-10 text-center text-creme-50 md:flex-row md:px-12 md:text-left">
            <Pe cor={COR.sol} className="pointer-events-none absolute -bottom-10 right-[18%] hidden h-44 w-auto rotate-[24deg] opacity-10 md:block" />
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-sol-400 text-terra-800">{prestacao ? <ChartColumn className="h-8 w-8" /> : <MessageCircle className="h-8 w-8" />}</span>
            <div className="relative flex-1">
              <h2 className="font-titulo text-3xl font-extrabold leading-tight"><T k={prestacao ? 'home.faixa_titulo' : 'home.faixa2_titulo'} /></h2>
              <p className="mt-2 text-creme-100/85"><T k={prestacao ? 'home.faixa_texto' : 'home.faixa2_texto'} /></p>
            </div>
            <Link to={prestacao ? (temPrestacao(c) ? '/prestacao-de-contas' : '/transparencia') : '/contato'} className={cx(botaoSol, 'relative shrink-0 bg-sol-400 px-7 py-3.5 [--chao:#1E0D05]')}><T k={prestacao ? 'home.faixa_botao' : 'home.faixa2_botao'} /></Link>
          </div>
        </div>
      </section>

      {/* -------- Instagram */}
      {perfil.instagram ? (
        <section className="bg-white pb-16 pt-6 md:pb-20">
          <div className="mx-auto max-w-6xl px-4">
            <div className="relative flex flex-col items-center gap-6 overflow-hidden rounded-[2rem] bg-sol-400 px-6 py-10 text-center text-terra-800 md:flex-row md:px-12 md:text-left">
              <img src={perfil.logo} alt="" className="h-24 w-24 shrink-0 rounded-full bg-creme-100 object-contain shadow-[0_6px_0_#4A2312] md:h-28 md:w-28" />
              <div className="flex-1">
                <p className="font-bold">@{perfil.usuario}</p>
                <h2 className="mt-1 font-titulo text-3xl font-extrabold leading-tight"><T k="insta.titulo" /></h2>
                {ver(t('insta.texto')) && <p className="mt-2 max-w-lg text-terra-700"><T k="insta.texto" /></p>}
              </div>
              <a href={perfil.instagram} target="_blank" rel="noopener noreferrer" className="botao-chao inline-flex shrink-0 items-center gap-2 rounded-full bg-terra-700 px-7 py-3.5 font-extrabold text-creme-50 [--chao:#2A1208]" data-teste="seguir-instagram"><Instagram className="h-5 w-5" /><T k="perfil.seguir" /></a>
            </div>
          </div>
        </section>
      ) : <div className="pb-16" />}
    </>
  );
}

// ------------------------------------------------------------------ doe
function Topo({ etiqueta, titulo, children }: { etiqueta: ReactNode; titulo: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-creme-100">
      <div className="pontilhado pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-4xl px-4 pb-12 pt-10 md:pt-14">
        <Titulo etiqueta={etiqueta}>{titulo}</Titulo>
        {children}
      </div>
    </section>
  );
}

function ContatoDireto({ titulo, assunto }: { titulo?: ReactNode; assunto: string }) {
  const c = useConfigSite();
  const ver = useVer();
  const zap = linkWhats(c?.whatsapp, assunto);
  const vazio = tx(c?.textos, 'contato.vazio');
  return (
    <div className="space-y-3">
      {titulo && <p className="font-titulo text-xl font-bold text-terra-800">{titulo}</p>}
      {zap && <a href={zap} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 font-bold text-white hover:brightness-105"><MessageCircle className="h-5 w-5" />Chamar no WhatsApp</a>}
      {c?.email && <a href={`mailto:${c.email}?subject=${encodeURIComponent(assunto)}`} className="flex items-center justify-center gap-2 rounded-full bg-terra-700 px-6 py-3 font-bold text-creme-50 hover:bg-terra-800"><Mail className="h-5 w-5" />Enviar e-mail</a>}
      {c?.instagram && <a href={`https://ig.me/m/${c.instagram.replace(/^@/, '')}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-terra-800 ring-2 ring-inset ring-terra-700 hover:bg-creme-50"><Instagram className="h-5 w-5" />Mensagem no Instagram</a>}
      {!zap && !c?.email && !c?.instagram && ver(vazio) && <p className="rounded-2xl bg-creme-100 p-4 text-terra-600 ring-1 ring-terra-700/10"><T k="contato.vazio" /></p>}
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
  const campo = 'w-full rounded-2xl border-0 bg-creme-50 px-4 py-3 text-terra-800 ring-1 ring-terra-700/15 placeholder:text-terra-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sol-500';
  return (
    <form onSubmit={enviar} className="space-y-3">
      {titulo && <p className="font-titulo text-xl font-bold text-terra-800">{titulo}</p>}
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
      <label className="flex items-start gap-2 text-sm text-terra-600"><input type="checkbox" required checked={v.consentimento} onChange={(e) => setV({ ...v, consentimento: e.target.checked })} className="mt-1 accent-terra-700" />
        <span>Autorizo o Projeto Pé no Chão a usar estes dados apenas para responder a este contato, conforme a <Link to="/privacidade" className="underline">política de privacidade</Link>.</span></label>
      {estado === 'erro' && <p className="text-sm text-red-700">Não foi possível enviar agora. Tente novamente ou fale pelo WhatsApp.</p>}
      {(!v.email.trim() && !v.telefone.trim()) && v.nome && <p className="text-xs text-terra-500">Informe e-mail ou telefone para podermos responder.</p>}
      <button disabled={estado === 'enviando' || (!v.email.trim() && !v.telefone.trim())} className={cx(botaoSol, 'px-8 py-3 disabled:opacity-50')}>{estado === 'enviando' ? 'Enviando…' : 'Enviar'}</button>
    </form>
  );
}

function CaixaPix({ c }: { c: ConfigSite }) {
  const [valor, setValor] = useState<number | null>(null);
  const [outro, setOutro] = useState('');
  const [qr, setQr] = useState('');
  const [copiado, setCopiado] = useState(false);
  const payload = useMemo(() => (c.pix_chave && c.pix_nome ? gerarPixCopiaECola({ chave: c.pix_chave, nome: c.pix_nome, cidade: c.pix_cidade || 'VOTORANTIM', valor, descricao: 'Doacao Pe no Chao' }) : ''), [c, valor]);
  useEffect(() => { if (payload) QRCode.toDataURL(payload, { margin: 1, width: 280, color: { dark: '#2A1208', light: '#ffffff' } }).then(setQr); }, [payload]);
  const t = (k: string) => tx(c.textos, k);
  const ver = useVer();
  const ed = useEdicao();
  const perfil = usePerfil();
  const imagemQr = imagemDe(c.imagens, 'qr_pix');
  const moldura = (filhos: ReactNode) => (
    <div className="overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_44px_-28px_rgba(74,35,18,0.55)] ring-1 ring-terra-700/10">
      <div className="flex items-center gap-3 bg-sol-400 px-5 py-3 text-terra-800">
        <img src={perfil.logo} alt="" className="h-10 w-10 shrink-0 rounded-full bg-creme-100 object-contain" />
        <p className="font-titulo text-xl font-bold leading-none">Doação via PIX</p>
        <ShieldCheck className="ml-auto h-6 w-6" aria-hidden="true" />
      </div>
      {filhos}
    </div>
  );
  if (!payload) {
    if (imagemQr) return moldura(
      <div className="p-6 text-center md:p-10">
        <ImagemEditavel chave="qr_pix" alt="QR Code PIX do projeto" className="mx-auto max-h-80 w-auto max-w-full rounded-2xl ring-4 ring-sol-400" />
        <p className="mt-3 text-sm text-terra-500">Aponte a câmera do app do seu banco</p>
        {c.banco_texto && <p className="mt-4 whitespace-pre-line text-sm text-terra-600"><strong>Transferência/depósito:</strong><br />{c.banco_texto}</p>}
        {ver(t('doe.aviso_pix')) && <p className="mt-4 text-xs text-terra-500"><T k="doe.aviso_pix" /></p>}
      </div>,
    );
    if (ed?.ativo) return (
      <div className="relative rounded-[2rem] bg-sky-50 p-8 pb-16 text-center text-slate-600 ring-1 ring-sky-200">
        <p><T k="doe.sem_pix" /> <Link to="/contato" className="font-semibold underline"><T k="nav.contato" /></Link></p>
        <div className="mt-4"><BotaoEditar rotulo="Preencher chave PIX" acao="dados" teste="editar-pix" /></div>
        <EnviarImagem chave="qr_pix" rotulo="Enviar imagem do QR Code" />
      </div>
    );
    return t('doe.sem_pix') ? <div className="rounded-[2rem] bg-white p-8 text-center text-terra-600 ring-1 ring-terra-700/10">{t('doe.sem_pix')} <Link to="/contato" className="font-bold text-terra-800 underline decoration-sol-500 decoration-2 underline-offset-2">{t('nav.contato')}</Link></div> : null;
  }
  async function copiar(t: string) { try { await navigator.clipboard.writeText(t); setCopiado(true); setTimeout(() => setCopiado(false), 2500); } catch { /* sem permissão */ } }
  return moldura(
    <div className="grid items-center gap-8 p-6 md:grid-cols-[auto_1fr] md:p-10">
      <div className="text-center">
        {qr && <img src={qr} alt={`QR Code PIX${valor ? ` de ${dinheiro(valor)}` : ''}`} className="mx-auto h-64 w-64 rounded-2xl ring-4 ring-sol-400" />}
        <p className="mt-2 text-sm text-terra-500">Aponte a câmera do app do seu banco</p>
      </div>
      <div className="space-y-5">
        <div>
          <p className="mb-2 font-semibold text-terra-700">Escolha um valor (opcional)</p>
          <div className="flex flex-wrap gap-2">
            {[10, 25, 50, 100, 200].map((v) => <button key={v} onClick={() => { setValor(v); setOutro(''); }} className={cx('rounded-full px-5 py-2 font-bold ring-2 ring-inset transition', valor === v ? 'bg-terra-700 text-creme-50 ring-terra-700' : 'bg-white text-terra-800 ring-terra-700/20 hover:ring-terra-700')}>R$ {v}</button>)}
            <input inputMode="decimal" placeholder="Outro valor" value={outro} onChange={(e) => { setOutro(e.target.value); const v = lerDinheiro(e.target.value); setValor(v && Number(v) > 0 ? Number(v) : null); }} className="w-32 rounded-full px-4 py-2 text-terra-800 ring-2 ring-inset ring-terra-700/20 placeholder:text-terra-400 focus:outline-none focus:ring-sol-500" aria-label="Outro valor" />
            {valor && <button onClick={() => { setValor(null); setOutro(''); }} className="text-sm text-terra-500 underline">qualquer valor</button>}
          </div>
        </div>
        <div className="rounded-2xl bg-creme-100 p-4 ring-1 ring-terra-700/10">
          <p className="text-sm text-terra-500">Chave PIX{c.pix_tipo ? ` (${c.pix_tipo})` : ''}</p>
          <div className="flex items-center justify-between gap-2"><p className="break-all font-mono text-lg font-semibold text-terra-800">{c.pix_chave}</p><button onClick={() => copiar(c.pix_chave!)} className="shrink-0 rounded-full p-2 text-terra-700 hover:bg-creme-200" aria-label="Copiar chave"><Copy className="h-5 w-5" /></button></div>
          <p className="mt-1 text-sm text-terra-600">Favorecido: <strong>{c.pix_nome}</strong></p>
        </div>
        <button onClick={() => copiar(payload)} className={cx(botaoSol, 'w-full px-6 py-3.5')}>
          {copiado ? <><Check className="h-5 w-5" />Copiado!</> : <><Copy className="h-5 w-5" />Copiar PIX Copia e Cola{valor ? ` (${dinheiro(valor)})` : ''}</>}
        </button>
        {ver(t('doe.aviso_pix')) && <p className="text-xs text-terra-500"><T k="doe.aviso_pix" /></p>}
        {c.banco_texto && <p className="whitespace-pre-line text-sm text-terra-600"><strong>Transferência/depósito:</strong><br />{c.banco_texto}</p>}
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
  if (!c) return <div className="py-20 text-center text-terra-500">Carregando…</div>;
  const t = (k: string) => tx(c.textos, k);
  const zapBens = linkWhats(c.whatsapp, 'Olá! Quero doar alimentos/materiais para o Projeto Pé no Chão.');
  return (
    <>
      <Topo etiqueta={<T k="doe.etiqueta" />} titulo={<T k="doe.titulo" />}>
        <CaixaPix c={c} />
        {ed?.ativo && (c.pix_chave || imagemDe(c.imagens, 'qr_pix')) && <p className="mt-3 text-center"><BotaoEditar rotulo="Editar PIX e dados bancários" acao="dados" teste="editar-pix" /></p>}
        {ver(t('doe.duvidas')) && <p className="mt-5 text-center text-sm text-terra-600"><T k="doe.duvidas" /></p>}
      </Topo>
      <section id="bens" className="scroll-mt-24 bg-white py-14">
        <div className="mx-auto max-w-4xl px-4">
          <Titulo etiqueta={<T k="doe.bens_etiqueta" />}><T k="doe.bens_titulo" /></Titulo>
          {ed?.ativo && <p className="-mt-4 mb-4"><BotaoEditar rotulo="Editar a lista do que precisamos" acao="dados" /></p>}
          {lista.length ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {lista.map((n: any, i: number) => (
                <li key={n.id} className="flex gap-3 rounded-[1.4rem] bg-creme-50 p-4 ring-1 ring-terra-700/10">
                  <Pe cor={i % 2 ? COR.terra : COR.sol} espelhar={i % 2 === 1} className="h-9 w-auto shrink-0" />
                  <div><p className="font-semibold text-terra-800">{n.titulo} {n.prioridade === 'alta' && <span className="ml-1 rounded-full bg-terra-700 px-2 py-0.5 text-xs font-bold text-creme-50">urgente</span>}</p>{n.descricao && <p className="text-sm text-terra-600">{n.descricao}</p>}</div>
                </li>
              ))}
            </ul>
          ) : ver(t('doe.bens_vazio')) ? <p className="text-terra-600"><T k="doe.bens_vazio" /></p> : null}
          <div className="mt-8 grid gap-6 rounded-[2rem] bg-creme-100 p-6 ring-1 ring-terra-700/10 md:grid-cols-2">
            <div className="space-y-3 text-terra-600">
              <p className="font-titulo text-xl font-bold text-terra-800"><T k="doe.entrega_titulo" /></p>
              {c.endereco && !ed?.ativo ? <p className="flex gap-2"><MapPin className="mt-1 h-4 w-4 shrink-0" />{c.endereco}</p> : <p><T k="doe.entrega_texto" /></p>}
              {zapBens && <a href={zapBens} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 font-bold text-white"><MessageCircle className="h-4 w-4" />Combinar pelo WhatsApp</a>}
            </div>
            <FormContato tipoInicial="doacao_bens" titulo={<T k="doe.itens_titulo" />} campoMensagem="O que você gostaria de doar?" />
          </div>
        </div>
      </section>
      <section id="voluntario" className="scroll-mt-24 bg-creme-100 py-14">
        <div className="mx-auto grid max-w-4xl gap-8 px-4 md:grid-cols-2">
          <div>
            <Titulo etiqueta={<T k="doe.vol_etiqueta" />}><T k="doe.vol_titulo" /></Titulo>
            {ver(t('doe.vol_texto')) && <p className="-mt-3 whitespace-pre-line text-lg text-terra-600"><T k="doe.vol_texto" /></p>}
            {ver(t('doe.vol_nota')) && <p className="mt-4 text-sm text-terra-500"><T k="doe.vol_nota" /></p>}
          </div>
          <div className="self-start rounded-[2rem] bg-white p-6 shadow-[0_20px_44px_-30px_rgba(74,35,18,0.55)] ring-1 ring-terra-700/10"><FormContato tipoInicial="voluntario" titulo={<T k="doe.vol_bloco" />} campoMensagem="Como você gostaria de ajudar? Quais dias e horários?" /></div>
        </div>
      </section>
    </>
  );
}

// ------------------------------------------------------------------ transparência
export function Transparencia() {
  const [d, setD] = useState<any>(null);
  useEffect(() => { if (!supabaseConfigurado) { setD({ ativo: false }); return; } supabase.rpc('transparencia_publica').then(({ data }) => setD(data ?? { ativo: false })); }, []);
  if (!d) return <div className="py-20 text-center text-terra-500">Carregando…</div>;
  if (!d.ativo) return <div className="mx-auto max-w-3xl px-4 py-20 text-center"><Titulo centro>Prestação de contas</Titulo><p className="text-terra-600">O portal de transparência está sendo preparado. Para informações, <Link to="/contato" className="underline">fale com a gente</Link>.</p></div>;
  return (
    <section className="mx-auto max-w-5xl px-4 py-14">
      <Titulo etiqueta="Transparência">Prestação de contas</Titulo>
      <p className="mb-8 max-w-3xl text-terra-600">Resumo dos valores recebidos e pagos em cada período publicado. Os números vêm diretamente do nosso sistema de gestão, onde cada lançamento possui comprovante e passa por conferência. Para preservar a privacidade, não divulgamos nomes de doadores, fornecedores ou participantes.</p>
      {!d.periodos.length && <p className="text-terra-500">Nenhum período publicado ainda.</p>}
      <div className="space-y-6">
        {d.periodos.map((p: any) => {
          const max = Math.max(1, ...p.por_categoria.map((x: any) => Number(x.valor)));
          return (
            <article key={p.nome} className="rounded-[2rem] bg-white p-6 ring-1 ring-terra-700/10">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-titulo text-2xl font-bold text-terra-800">{p.nome}</h3>
                <p className="text-sm text-terra-500">{fmtData(p.inicio)} a {fmtData(p.fim)} · {p.fechado ? 'período fechado' : 'em andamento (valores parciais)'}</p>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                <div className="rounded-2xl bg-creme-100 p-4"><p className="text-sm text-terra-600">Recebido</p><p className="text-2xl font-bold tabular-nums text-terra-800">{dinheiro(p.receitas)}</p></div>
                <div className="rounded-2xl bg-sol-100 p-4"><p className="text-sm text-terra-600">Pago</p><p className="text-2xl font-bold tabular-nums text-terra-800">{dinheiro(p.despesas)}</p></div>
                <div className="rounded-2xl bg-creme-200 p-4"><p className="text-sm text-terra-600">Atividades</p><p className="text-2xl font-bold tabular-nums text-terra-800">{num(p.atividades)}</p></div>
                <div className="rounded-2xl bg-terra-50 p-4"><p className="text-sm text-terra-600">Participações</p><p className="text-2xl font-bold tabular-nums text-terra-800">{num(p.atendimentos)}</p></div>
              </div>
              {p.por_categoria.length > 0 && (
                <div className="mt-5">
                  <p className="mb-2 font-semibold text-terra-800">Onde o dinheiro foi aplicado</p>
                  <ul className="space-y-2">
                    {p.por_categoria.map((x: any) => (
                      <li key={x.categoria} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 text-sm sm:grid-cols-[220px_1fr_auto]">
                        <span className="truncate text-terra-700">{x.categoria}</span>
                        <span className="order-3 col-span-2 h-2.5 overflow-hidden rounded-full bg-creme-100 sm:order-none sm:col-span-1"><span className="block h-full rounded-full bg-sol-500" style={{ width: `${(Number(x.valor) / max) * 100}%` }} /></span>
                        <span className="font-semibold tabular-nums text-terra-800">{dinheiro(x.valor)}</span>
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
          <h3 className="mb-3 font-titulo text-2xl font-bold text-terra-800">Atividades realizadas</h3>
          <ul className="divide-y divide-terra-700/10 rounded-2xl bg-white ring-1 ring-terra-700/10">
            {d.atividades_recentes.map((a: any, i: number) => <li key={i} className="flex flex-wrap justify-between gap-2 px-4 py-3"><span><strong>{a.titulo}</strong> <span className="text-terra-500">· {a.tipo}{a.bairro ? ` · ${a.bairro}` : ''}</span></span><span className="text-sm text-terra-500">{mesAno(a.data)} · {num(a.participantes_qtd)} participações</span></li>)}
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
  const linha = 'flex items-center gap-3 rounded-2xl bg-white px-4 py-3 font-semibold text-terra-800 ring-1 ring-terra-700/10 transition hover:bg-creme-50';
  const bola = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-full';
  return (
    <section className="relative overflow-hidden bg-creme-100">
      <div className="pontilhado pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-[1fr_1.2fr] md:py-16">
        <div>
          <Titulo etiqueta={<T k="contato.etiqueta" />}><T k="contato.titulo" /></Titulo>
          <div className="space-y-3 text-terra-600">
            {whats && <a href={whats} target="_blank" rel="noreferrer" className={linha}><span className={cx(bola, 'bg-[#25D366] text-white')}><MessageCircle className="h-5 w-5" /></span>WhatsApp</a>}
            {perfil.instagram && <a href={perfil.instagram} target="_blank" rel="noreferrer" className={linha}><span className={cx(bola, 'bg-terra-700 text-creme-50')}><Instagram className="h-5 w-5" /></span>@{perfil.usuario}</a>}
            {c?.email && <a href={`mailto:${c.email}`} className={linha}><span className={cx(bola, 'bg-sol-400 text-terra-800')}><Mail className="h-5 w-5" /></span><span className="min-w-0 break-all">{c.email}</span></a>}
            {c?.endereco && <p className={cx(linha, 'font-medium hover:bg-white')}><span className={cx(bola, 'bg-creme-200 text-terra-800')}><MapPin className="h-5 w-5" /></span>{c.endereco}</p>}
            {ver(t('contato.local')) && <p className="px-1 pt-1 text-sm"><T k="contato.local" /></p>}
            {ed?.ativo && <p><BotaoEditar rotulo="Editar WhatsApp, Instagram, e-mail e endereço" acao="dados" teste="editar-contatos" /></p>}
          </div>
        </div>
        <div className="self-start rounded-[2rem] bg-white p-6 shadow-[0_20px_44px_-30px_rgba(74,35,18,0.55)] ring-1 ring-terra-700/10"><FormContato tipoInicial="contato" /></div>
      </div>
    </section>
  );
}

export function Privacidade() {
  const c = useConfigSite();
  const t = (k: string) => tx(c?.textos, k);
  const ver = useVer();
  const ed = useEdicao();
  return (
    <section className="mx-auto max-w-3xl space-y-4 px-4 py-14 text-terra-700">
      <Titulo etiqueta={<T k="privacidade.etiqueta" />}><T k="privacidade.titulo" /></Titulo>
      {ed?.ativo ? <div><T k="privacidade.texto" /></div> : blocosDeTexto(t('privacidade.texto')).map((b, i) => b.tipo === 'h' ? <h3 key={i} className="pt-2 font-titulo text-xl font-bold text-terra-800">{b.texto}</h3> : <p key={i}>{b.texto}</p>)}
      {ver(t('privacidade.link')) && <p><Link to="/contato" className="font-bold text-terra-800 underline decoration-sol-500 decoration-[3px] underline-offset-4"><T k="privacidade.link" /></Link></p>}
    </section>
  );
}
