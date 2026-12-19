// Dados do “perfil” do projeto (nome, @ do Instagram, foto redonda, WhatsApp), usados no topo, nos stories e nas publicações.
import { useMemo } from 'react';
import { useConfigSite } from './config';
import { imagemDe, tx } from './conteudo';
import { urlInstagram } from './historias';
import type { Perfil } from './Stories';

export const linkWhats = (n?: string | null, txt = 'Olá! Quero ajudar o Projeto Pé no Chão.') =>
  n ? `https://wa.me/55${n.replace(/\D/g, '').replace(/^55/, '')}?text=${encodeURIComponent(txt)}` : null;

export const usuarioInstagram = (v?: string | null) => (v ? v.trim().replace(/^@/, '') : '') || null;

export function usePerfil(): Perfil {
  const c = useConfigSite();
  return useMemo(() => {
    const whats = c?.whatsapp;
    return {
      nome: tx(c?.textos, 'rodape.nome') || 'Projeto Pé no Chão',
      usuario: usuarioInstagram(c?.instagram),
      avatar: imagemDe(c?.imagens, 'avatar'),
      whatsapp: whats ? (t: string) => linkWhats(whats, t) : undefined,
      instagram: urlInstagram(usuarioInstagram(c?.instagram)),
      rotuloResponder: tx(c?.textos, 'stories.responder'),
    };
  }, [c]);
}
