// Contexto do "modo edição": a equipe edita o site vendo a própria página.
import { createContext, useContext } from 'react';
import type { ChaveImagem } from './conteudo';

export interface Edicao {
  /** true quando a pessoa está logada e com o modo edição ligado */
  ativo: boolean;
  setTexto: (chave: string, valor: string) => void;
  /** chave muda a cada edição para recriar o campo editável */
  versao: (chave: string) => number;
  escolherImagem: (chave: ChaveImagem, arquivo: File | undefined) => Promise<void>;
  abrirDados: () => void;
  abrirContas: () => void;
  /** abre o editor de um destaque (stories); null = novo */
  editarDestaque: (id: string | null) => void;
  /** abre o editor de uma publicação; null = nova */
  editarPublicacao: (id: string | null) => void;
  /** muda a posição de uma publicação na grade */
  moverPublicacao: (id: string, delta: number) => void;
  /** aplica o que está sendo editado (ainda não salvo) sobre a configuração publicada */
  aplicar: <T extends object>(c: T) => T;
}

export const EdicaoCtx = createContext<Edicao | null>(null);
export const useEdicao = () => useContext(EdicaoCtx);
export const editando = () => !!useContext(EdicaoCtx)?.ativo;
