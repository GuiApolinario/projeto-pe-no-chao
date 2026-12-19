import { describe, expect, it } from 'vitest';
import { tx } from './conteudo';
import {
  apagarLocalizacaoVideo, assinatura, dataPost, destaquesAutomaticos, duracaoMs, FUNDOS, fundoDe, LIMITES, lerDestaques, lerPublicacoes, linkSeguro,
  midiasParaApagar, midiasUsadas, montarDestaques, novoId, serializarDestaques, serializarPublicacoes, slug, urlInstagram,
} from './historias';

const destaque = {
  id: 'natal-2026-abc123', titulo: 'Natal', capa: '/imagens/stories/natal-2026-abc123/capa-x1.jpg',
  itens: [
    { id: 'f1', tipo: 'foto', src: '/imagens/stories/natal-2026-abc123/f1.jpg', legenda: 'Entrega de brinquedos' },
    { id: 'v1', tipo: 'video', src: '/imagens/stories/natal-2026-abc123/v1.mp4', duracao: 12.34 },
    { id: 't1', tipo: 'texto', titulo: 'Obrigado!', fundo: 'terra', link: { rotulo: 'Doe', url: '/doe' } },
  ],
};

describe('stories: leitura do site.json', () => {
  it('aceita um destaque bem formado e arredonda a duração do vídeo', () => {
    const [d] = lerDestaques([destaque]);
    expect(d.titulo).toBe('Natal');
    expect(d.itens.map((i) => i.tipo)).toEqual(['foto', 'video', 'texto']);
    expect(d.itens[1].duracao).toBe(12.3);
    expect(d.itens[2].link).toEqual({ rotulo: 'Doe', url: '/doe' });
  });

  it('fundo desconhecido (de uma versão antiga do site) vira o fundo “Sol”', () => {
    const [d] = lerDestaques([{ ...destaque, itens: [{ id: 't', tipo: 'texto', titulo: 'Oi', fundo: 'rosa' }] }]);
    expect(d.itens[0].fundo).toBe('sol');
    expect(new Set(FUNDOS.map((f) => f.id)).size).toBe(FUNDOS.length);
    expect(fundoDe(undefined).id).toBe('sol');
  });

  it('deixa de fora o que estiver mal formado ou fora das pastas do site', () => {
    const r = lerDestaques([
      destaque,
      { ...destaque }, // id repetido
      { id: 'Maiusculo', titulo: 'x', itens: destaque.itens },
      { id: 'sem-titulo', titulo: '  ', itens: destaque.itens },
      { id: 'sem-telas', titulo: 'Vazio', itens: [] },
      { id: 'fora', titulo: 'Fora', itens: [
        { id: 'a', tipo: 'foto', src: 'https://outro-site.com/foto.jpg' },
        { id: 'b', tipo: 'foto', src: '/imagens/stories/x/../../segredo.jpg' },
        { id: 'c', tipo: 'foto', src: '/imagens/stories/x/c.mp4' }, // diz foto, é vídeo
        { id: 'd', tipo: 'video', src: '/imagens/stories/x/d.jpg' }, // diz vídeo, é foto
        { id: 'e', tipo: 'texto' }, // tela de texto sem texto
        { id: 'f', tipo: 'html', src: '/imagens/stories/x/f.jpg' },
      ] },
      'lixo', null, 42,
    ]);
    expect(r.map((d) => d.id)).toEqual(['natal-2026-abc123']);
  });

  it('capa não pode ser vídeo; links perigosos somem', () => {
    const [d] = lerDestaques([{ ...destaque, capa: '/imagens/stories/natal-2026-abc123/v1.mp4', itens: [
      { id: 'f1', tipo: 'foto', src: '/imagens/stories/n/f1.jpg', link: { rotulo: 'Clique', url: 'javascript:alert(1)' } },
      { id: 'f2', tipo: 'foto', src: '/imagens/stories/n/f2.jpg', link: { rotulo: '', url: '/doe' } },
    ] }]);
    expect(d.capa).toBeNull();
    expect(d.itens.every((i) => !i.link)).toBe(true);
  });

  it('respeita os limites de quantidade e de tamanho', () => {
    const muitos = Array.from({ length: LIMITES.destaques + 5 }, (_, i) => ({ ...destaque, id: `d${i}` }));
    expect(lerDestaques(muitos)).toHaveLength(LIMITES.destaques);
    const telas = Array.from({ length: LIMITES.itens + 5 }, (_, i) => ({ id: `t${i}`, tipo: 'texto', titulo: 'x' }));
    expect(lerDestaques([{ id: 'muitas', titulo: 'Muitas', itens: telas }])[0].itens).toHaveLength(LIMITES.itens);
    const [d] = lerDestaques([{ ...destaque, titulo: 'x'.repeat(100) }]);
    expect(d.titulo).toHaveLength(LIMITES.tituloDestaque);
  });

  it('salvar e ler de novo dá o mesmo resultado (nada de campos vazios no arquivo)', () => {
    const lidos = lerDestaques([destaque]);
    const arquivo = serializarDestaques(lidos);
    expect(lerDestaques(arquivo)).toEqual(lidos);
    expect(JSON.stringify(arquivo)).not.toMatch(/null|undefined|""/);
  });
});

describe('publicações', () => {
  const post = { id: 'post-1', fotos: ['/imagens/feed/a.jpg', '/imagens/feed/b.webp', '/imagens/feed/a.jpg'], legenda: 'Oi', data: '2026-12-05', link: 'https://www.instagram.com/p/ABC/' };
  it('lê, tira fotos repetidas e confere data e link', () => {
    const [p] = lerPublicacoes([post]);
    expect(p.fotos).toEqual(['/imagens/feed/a.jpg', '/imagens/feed/b.webp']);
    expect(p.data).toBe('2026-12-05');
    expect(p.link).toBe('https://www.instagram.com/p/ABC/');
    const [q] = lerPublicacoes([{ ...post, data: '5/12/2026', link: '/doe', fotos: ['/imagens/feed/a.jpg', '/imagens/stories/x/y.jpg', '/imagens/feed/v.mp4'] }]);
    expect(q.data).toBeNull();
    expect(q.link).toBeNull(); // o link da publicação é para o post no Instagram
    expect(q.fotos).toEqual(['/imagens/feed/a.jpg']);
    expect(lerPublicacoes([{ ...post, fotos: [] }])).toEqual([]);
  });
  it('salvar e ler de novo dá o mesmo resultado', () => {
    const lidas = lerPublicacoes([post]);
    expect(lerPublicacoes(serializarPublicacoes(lidas))).toEqual(lidas);
  });
});

describe('links dos stories', () => {
  it('só caminhos do site ou https', () => {
    expect(linkSeguro('/doe#bens')).toBe('/doe#bens');
    expect(linkSeguro('https://www.instagram.com/penochaosorocaba/')).toBe('https://www.instagram.com/penochaosorocaba/');
    for (const ruim of ['javascript:alert(1)', 'http://site.com', '//outro.com', 'data:text/html,oi', 'https://user:senha@site.com', '/a b', 'ftp://x', '', null, 3]) {
      expect(linkSeguro(ruim)).toBeNull();
    }
  });
});

describe('arquivos que saem do site', () => {
  it('apaga só fotos e vídeos que deixaram de ser usados, e só nas pastas dos stories e do feed', () => {
    const antes = midiasUsadas(lerDestaques([destaque]), lerPublicacoes([{ id: 'p', fotos: ['/imagens/feed/a.jpg'], legenda: '' }]));
    const semVideo = lerDestaques([{ ...destaque, itens: destaque.itens.filter((i) => i.tipo !== 'video') }]);
    const depois = midiasUsadas(semVideo, []);
    expect(midiasParaApagar(antes, depois)).toEqual(['public/imagens/feed/a.jpg', 'public/imagens/stories/natal-2026-abc123/v1.mp4']);
    expect(midiasParaApagar(new Set(['/logo.jpg', '/imagens/site/logo.png']), new Set())).toEqual([]);
  });
});

describe('vídeo sem localização', () => {
  const enc = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));
  const dec = (b: Uint8Array) => String.fromCharCode(...b);

  it('zera a localização gravada pelo celular sem mudar o tamanho do arquivo', () => {
    const original = '\x00\x00\x00\x1e\xa9xyz\x00\x12U\xc4-23.5017-047.4581/ moov ... +23.50150-047.45260+604.123/ fim';
    const b = enc(original);
    expect(apagarLocalizacaoVideo(b)).toBe(2);
    expect(b.length).toBe(original.length);
    expect(dec(b)).toContain('-00.0000-000.0000/');
    expect(dec(b)).toContain('+00.00000-000.00000+000.000/');
    expect(dec(b)).not.toMatch(/[1-9]{2}\.\d+[+-]0*[1-9]/);
  });

  it('acha a localização mesmo no meio de um arquivo grande (entre dois blocos)', () => {
    const b = new Uint8Array((1 << 20) + 200).fill(0x20);
    const gps = enc('+23.5015-047.4526/');
    b.set(gps, (1 << 20) - 7); // atravessa a divisa entre os blocos
    expect(apagarLocalizacaoVideo(b)).toBe(1);
    expect(dec(b.subarray((1 << 20) - 7, (1 << 20) - 7 + gps.length))).toBe('+00.0000-000.0000/');
  });

  it('não mexe em quem não tem localização', () => {
    const b = enc('ftypmp42 isom avc1 duração 12.5 versão 1.0');
    const copia = b.slice();
    expect(apagarLocalizacaoVideo(b)).toBe(0);
    expect(b).toEqual(copia);
  });
});

describe('destaques automáticos (montados com os textos do site)', () => {
  const t = (k: string) => tx(undefined, k);
  it('vem “Quem somos” primeiro, depois os da equipe, depois como ajudar', () => {
    const auto = destaquesAutomaticos({ necessidades: [{ titulo: 'Leite', prioridade: 'alta' }, { titulo: ' ' }] }, t, { prestacao: true });
    const lista = montarDestaques(lerDestaques([destaque]), auto);
    expect(lista.map((d) => d.id)).toEqual(['auto-quem', 'natal-2026-abc123', 'auto-doe', 'auto-precisamos', 'auto-voluntarios', 'auto-transparencia']);
    const precisamos = lista.find((d) => d.id === 'auto-precisamos')!;
    expect(precisamos.itens[0].lista).toEqual(['Leite · urgente']);
    expect(precisamos.itens[0].link?.url).toBe('/doe#bens');
  });
  it('sem lista do que precisamos e sem prestação de contas, esses destaques não aparecem', () => {
    const lista = montarDestaques([], destaquesAutomaticos({}, t, { prestacao: false }));
    expect(lista.map((d) => d.id)).toEqual(['auto-quem', 'auto-doe', 'auto-voluntarios']);
  });
  it('apagar o nome esconde o destaque (menos no modo edição)', () => {
    const semNome = (k: string) => (k === 'stories.doe' ? '' : t(k));
    const auto = destaquesAutomaticos({}, semNome, { prestacao: false });
    expect(montarDestaques([], auto).some((d) => d.id === 'auto-doe')).toBe(false);
    expect(montarDestaques([], auto, true).some((d) => d.id === 'auto-doe')).toBe(true);
  });
  it('a campanha entra no destaque “Doe” com a barra de progresso', () => {
    const { depois } = destaquesAutomaticos({ campanha_titulo: 'Natal solidário', campanha_meta: '1000', campanha_arrecadado: '250' }, t, { prestacao: false });
    const campanha = depois[0].itens.find((i) => i.id === 'doe-campanha');
    expect(campanha?.progresso).toEqual({ valor: 250, meta: 1000 });
  });
});

describe('apoio', () => {
  it('identificadores curtos e legíveis', () => {
    expect(slug('Natal 2026 — Ação!')).toBe('natal-2026-acao');
    expect(novoId('Natal 2026')).toMatch(/^natal-2026-[a-z0-9]{6}$/);
    expect(novoId()).toMatch(/^[a-z0-9]{6}$/);
    expect(new Set(Array.from({ length: 50 }, () => novoId('x'))).size).toBe(50);
  });
  it('tempo de cada tela', () => {
    expect(duracaoMs({ id: 'a', tipo: 'foto', src: '/x.jpg' })).toBe(5000);
    expect(duracaoMs({ id: 'a', tipo: 'video', src: '/x.mp4', duracao: 12 })).toBe(12000);
    expect(duracaoMs({ id: 'a', tipo: 'video', src: '/x.mp4', duracao: 600 })).toBe(LIMITES.videoSegundos * 1000);
    expect(duracaoMs({ id: 'a', tipo: 'texto', titulo: 'x'.repeat(1000) })).toBe(12000);
  });
  it('a assinatura muda quando entra uma tela nova (o anel volta a ficar colorido)', () => {
    const [d] = lerDestaques([destaque]);
    const mais = { ...d, itens: [...d.itens, { id: 'novo', tipo: 'texto' as const, titulo: 'Novidade' }] };
    expect(assinatura(mais)).not.toBe(assinatura(d));
  });
  it('datas por extenso e link do Instagram', () => {
    expect(dataPost('2026-12-05', 2026)).toBe('5 de dezembro');
    expect(dataPost('2025-03-01', 2026)).toBe('1 de março de 2025');
    expect(dataPost('2026-13-01', 2026)).toBe('');
    expect(dataPost(null)).toBe('');
    expect(urlInstagram('@penochaosorocaba')).toBe('https://www.instagram.com/penochaosorocaba/');
    expect(urlInstagram('')).toBeNull();
  });
});
