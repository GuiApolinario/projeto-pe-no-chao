# Editar o site sem programar (e sem banco de dados)

Nada de Supabase, SQL ou servidor: a equipe edita o site numa página própria, e as mudanças são gravadas direto no GitHub, que publica o site sozinho.

**Endereço:** https://projetopenochao.ggsistemas.dev.br/editar-site
(também pelo rodapé do site: **Área da equipe**)

## Como funciona: edite direto na página

1. Entre em `/editar-site` e cole a chave (veja abaixo). Você cai na página inicial **em modo edição**: uma barra azul aparece embaixo e os textos e imagens ficam com um contorno tracejado azul.
2. **Clique em qualquer texto e digite.** A mudança aparece na hora, no próprio lugar. (Enter termina a edição; nos textos grandes, Enter faz nova linha.)
3. **Imagens:** clique em **Trocar imagem** sobre o logotipo, em **Trocar foto de perfil** (o círculo do topo da página) ou sobre o QR Code.
4. **PIX, contatos, campanha e lista “o que precisamos”:** clique nos botões azuis **✏️ Editar…** que aparecem nos lugares onde esses dados são mostrados, ou em **PIX, contatos e campanha** na barra.
5. Use os botões **Início, Como ajudar, Prestação, Contato, Privacidade** da barra para ir de uma página a outra (os links do site ficam desligados enquanto você edita).
6. Quando terminar, clique em **Salvar**. Tudo vai de uma vez só e o site novo fica no ar em cerca de 2 minutos.
7. **Ver como visitante** sai do modo edição para você conferir o resultado.

Dicas:
- **Apagar um texto** deixa o espaço em branco no site (no modo edição aparece “(em branco)”).
- Nos títulos, coloque `*asteriscos*` em volta das palavras que devem ficar coloridas.
- O PIX e os contatos **começam em branco**: o site mostra “será publicado em breve” até você preencher. Você pode enviar só a imagem do QR Code, sem preencher a chave.
- Se sair sem salvar, o navegador avisa.

## Stories, destaques e publicações (como no Instagram)

A página inicial tem a cara do perfil do Instagram (**@penochaosorocaba**): foto de perfil, bio, os **círculos dos destaques** (stories) e a **grade de publicações**. O Instagram não deixa outros sites puxarem os stories sozinhos (precisaria de login), então a equipe escolhe o que vai para o site e envia por aqui — leva poucos minutos.

**Pegar as fotos e vídeos no Instagram (no celular):**
- Story antigo: seu perfil → menu ☰ → **Arquivo** → abra o story → **Mais** (⋯) → **Salvar**.
- Post: abra o post e salve as fotos (ou use as fotos originais do celular).

**Criar um destaque:**
1. No modo edição, clique em **Novo** (o círculo tracejado ao lado dos destaques).
2. Dê um nome curto (ex.: *Natal 2026*) e toque em **Fotos ou vídeos** para escolher vários de uma vez. **Tela de texto** cria uma tela colorida só com texto.
3. Toque numa tela para escrever a **legenda**, pôr um **botão de link** (ex.: “Doe também” → `/doe`, ou um endereço `https://`), mudar a ordem, apagar ou **usar como capa**.
4. **Ver como story** mostra como vai ficar. **Concluir** e depois **Salvar** na barra azul.
- Para mudar ou apagar um destaque: clique no lápis azul sobre o círculo.
- Os círculos com ícone (**Quem somos, Doe, Precisamos, Voluntários, Transparência**) são montados com os textos do próprio site: mudou o texto, muda o story. Clique no nome embaixo do círculo para trocar; **apagar o nome esconde** o destaque.

**Criar uma publicação:** clique em **Nova publicação** na grade, escolha de 1 a 10 fotos (vira carrossel), escreva a legenda e, se quiser, cole o link do post no Instagram. A mais nova fica primeiro; as setas ← → mudam a ordem.

Limites: até 30 destaques com até 30 telas cada; vídeos **MP4** (o formato que o Instagram salva) de até **60 segundos e 20 MB**; até 60 publicações.

Privacidade: as fotos são reduzidas e perdem os dados escondidos (como o lugar onde foram tiradas), e a localização gravada nos vídeos é apagada antes de enviar. Mesmo assim, **só publique fotos de crianças com autorização dos responsáveis**, e evite placa de rua, número de casa e uniforme de escola.

Para mandar um story ou post direto para alguém, use o endereço do site com `?story=` ou `?post=` (o botão de compartilhar da publicação já copia o link certo).

## Prestação de contas (sem banco de dados)

A aba **Prestação de contas** já está ligada e **zerada**. Para lançar:

1. No modo edição, abra **Prestação** na barra e clique em **✏️ Lançar entradas e gastos** (ou use o botão na barra).
2. **Entrou dinheiro** ou **Saiu dinheiro**: valor, data, “o que foi?”, tipo e, se quiser, fotos dos comprovantes.
3. Em cada foto use **Cobrir dados** para pintar de preto CPF, telefone, chave PIX, conta bancária e nomes de crianças. Marque a confirmação e **Salvar**.
4. Dá para editar ou excluir registros na mesma tela. Cada ação é salva no site em cerca de 2 minutos.

⚠️ Como o site não tem banco de dados, **tudo o que é lançado é público**: valores, descrições e fotos. O nome de doadores só é guardado se você marcar “Mostrar este nome no site”. Para esconder a aba, desmarque **Mostrar a aba “Prestação de contas”** na barra e salve.

## Criar a chave de acesso (uma vez, uns 3 minutos)

A “chave” é uma senha especial do GitHub que só deixa mexer neste projeto.

1. Entre no GitHub com a conta dona do projeto e abra: **https://github.com/settings/personal-access-tokens/new**
2. **Token name:** `Editar site`. **Expiration:** 1 ano (ou o máximo que aparecer).
3. **Repository access → Only select repositories →** escolha **projeto-pe-no-chao**.
4. **Permissions → Repository permissions →** procure **Contents** e troque para **Read and write**. (Não precisa de mais nada.)
5. Clique em **Generate token** e **copie** o texto que começa com `github_pat_…` (ele só aparece uma vez).
6. Abra `/editar-site`, cole a chave e clique em **Entrar**.

Dicas de segurança:
- A chave fica guardada **só no seu aparelho**. Use **Sair** em computadores de outras pessoas.
- Quem tem a chave consegue editar o site. Não envie por e-mail ou WhatsApp. Se vazar: GitHub → Settings → Developer settings → Fine-grained tokens → **Delete**, e crie outra.
- Para dar acesso a outra pessoa, ela cria a própria chave (precisa ser colaboradora do repositório) — não compartilhe a sua.

## Mensagens comuns

- *“A chave de acesso não foi aceita”* → chave errada ou vencida: crie outra.
- *“Esta chave só consegue ler”* → refaça a chave com **Contents: Read and write**.
- *“Alguém publicou ao mesmo tempo”* → recarregue a página e refaça a alteração.

## Se também usar a Prestação de contas com Supabase

As duas áreas convivem: o que você edita aqui (textos e imagens) vale sempre. Para **PIX, contatos e campanha**, quando o banco do Supabase estiver ligado, vale o que for salvo na área da equipe da prestação de contas (`/prestacao-de-contas/gerenciar`).

## Como funciona por baixo (para manutenção)

- `src/site/Edicao.tsx` liga o modo edição; os textos usam o componente `<T k="chave" />` (`src/site/editaveis.tsx`) e as imagens `<ImagemEditavel />`. O que está sendo editado é aplicado sobre a configuração publicada, por isso aparece em tempo real.
- Ao salvar, `src/prestacao/github.ts` faz **um commit só** com `public/site.json` e as imagens novas (`public/imagens/site/`). Se alguém publicar no meio, nada é gravado.
- O `site.json` guarda só o que **difere do texto original**: `textos` (chave → texto) e `imagens` (logo, avatar, qr_pix). Os textos originais ficam em `src/site/conteudo.ts`.
- Stories e publicações: listas `destaques` e `publicacoes` no `site.json`; fotos e vídeos em `public/imagens/stories/<destaque>/` e `public/imagens/feed/`. Tudo o que vem do arquivo passa pela checagem de `src/site/historias.ts` (item mal formado é ignorado). Visualizador em `src/site/Stories.tsx`, grade em `src/site/Feed.tsx`, editores em `src/site/EditorHistorias.tsx`. Ao salvar, arquivos que saíram do site são apagados no mesmo commit.
- Prestação de contas sem banco: registros em `public/dados/prestacao.json` e fotos em `public/comprovantes/` (`src/prestacao/arquivo.ts`, `ContasArquivo.tsx`). Aba ligada por `prestacao_ativa` no `site.json`.
- A chave é do tipo *fine-grained*, limitada a este repositório.
