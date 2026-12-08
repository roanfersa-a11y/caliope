<p align="center">
  <img src="docs/media/icon.png" width="96" alt="Ícone da Calíope" />
</p>

<h1 align="center">Calíope</h1>

<p align="center">
  Estúdio de tela para gravar, cortar, legendar e exportar no próprio computador.<br />
  Sem conta e sem enviar o vídeo para um servidor do aplicativo.
</p>

<p align="center">
  <a href="https://github.com/roanfersa-a11y/caliope/actions/workflows/ci.yml"><img src="https://github.com/roanfersa-a11y/caliope/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="https://img.shields.io/badge/macOS%20%7C%20Windows-desktop-1f1a17" alt="macOS e Windows" />
  <img src="https://img.shields.io/badge/Electron-43-47848f?logo=electron&logoColor=white" alt="Electron 43" />
  <img src="https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/licen%C3%A7a-ISC-e39a4a" alt="Licença ISC" />
</p>

<p align="center">
  <img src="docs/media/editor-playback.gif" width="900" alt="O editor tocando uma gravação com zoom automático e legenda karaokê" />
</p>

Calíope fica ao lado do [Orfeu](https://github.com/roanfersa-a11y/orfeu): o Orfeu trabalha o som, a Calíope trabalha a imagem da tela.

## Sumário

- [Em uma frase](#em-uma-frase)
- [O caminho de uma gravação](#o-caminho-de-uma-gravação)
- [Tour pela interface](#tour-pela-interface)
- [IA opcional e o servidor MCP](#ia-opcional-e-o-servidor-mcp)
- [Arquitetura](#arquitetura)
- [Pasta do projeto](#pasta-do-projeto)
- [Rodar localmente](#rodar-localmente)
- [Qualidade](#qualidade)
- [Como as imagens deste README foram feitas](#como-as-imagens-deste-readme-foram-feitas)
- [Publicar um instalador](#publicar-um-instalador)
- [O que ainda falta](#o-que-ainda-falta)
- [Licença](#licença)

## Em uma frase

Um gravador flutuante grava tela, câmera, microfone e áudio do sistema em arquivos separados. Um editor com timeline corta, acelera, dá zoom, legenda e mixa essas faixas. O FFmpeg exporta o resultado em MP4, WebM ou MOV. Tudo roda nesta máquina; os serviços de nuvem só entram quando você pede.

## O caminho de uma gravação

```mermaid
flowchart LR
  gravador[Gravador flutuante] -->|tela, câmera, mic e sistema| pasta[Pasta do projeto]
  importar[Mídia importada] --> pasta
  pasta --> timeline[Timeline do editor]
  whisper[Whisper local] -->|legendas| timeline
  timeline -->|plano de render| ffmpeg[FFmpeg empacotado]
  ffmpeg --> arquivo[MP4, WebM ou MOV + .srt]
```

## Tour pela interface

### Início e gravador

<table>
  <tr>
    <td width="68%"><img src="docs/screenshots/launcher.png" alt="Tela inicial com projetos recentes" /></td>
    <td width="32%"><img src="docs/screenshots/recorder.png" alt="Gravador flutuante" /></td>
  </tr>
  <tr>
    <td>A tela inicial lista os projetos recentes, com miniatura, duração e as faixas que cada um tem.</td>
    <td>O gravador flutua por cima da tela. Ele escolhe a tela ou a janela, a qualidade e as entradas.</td>
  </tr>
</table>

Cada entrada vira um arquivo próprio dentro da pasta do projeto. A gravação vai para o disco em pedaços enquanto acontece, em vez de esperar na memória até o fim.

### Editor

<p align="center">
  <img src="docs/media/editor-tools.gif" width="900" alt="Percorrendo os painéis do editor: layout, estilo, zoom, velocidade, legendas, texto, áudio e IA" />
</p>

| Painel | O que faz |
| --- | --- |
| Mídia | Importa vídeo, áudio e imagem; arrastar para a timeline cria um clipe. |
| Layout | Posiciona tela e câmera: só tela, só câmera, câmera em bolha, lado a lado, apresentador. |
| Estilo | Fundo em gradiente ou imagem, cantos do vídeo e fundo próprio. |
| Transições | Crossfade, fade para preto, slide e wipe entre clipes. |
| Zoom | Zoom suave com curva editável e ponto de foco arrastável. |
| Velocidade | Trechos de 1× a 5×, desenhados na própria timeline. |
| Legendas | Transcrição local com Whisper e estilos Clean, Karaoke, Boxed e Pop. |
| Texto | Texto animado sobre o vídeo, com a mesma fonte no preview e no export. |
| Áudio | Ganho por faixa em dB, mudo e medidor de nível. |
| Music AI | Trilha gerada localmente com ACE-Step ou pela nuvem com Lyria. |
| IA | Chat que edita o projeto com Gemini ou Claude Code. |

### Timeline

<p align="center">
  <img src="docs/media/timeline-edit.gif" width="900" alt="Selecionando um clipe, cortando na agulha com Cmd+B, apagando um pedaço e desfazendo" />
</p>

Selecionar um clipe, levar a agulha com as setas, cortar com <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>B</kbd>, apagar com <kbd>Delete</kbd> e desfazer com <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>Z</kbd>. A timeline também copia, recorta e cola clipes, deixa buracos de propósito e mantém vídeo e áudio de uma mesma tomada ligados.

<details>
<summary>Atalhos do editor</summary>

| Atalho | Ação |
| --- | --- |
| <kbd>Espaço</kbd> | Tocar e pausar |
| <kbd>←</kbd> <kbd>→</kbd> | Andar 1 s (<kbd>Shift</kbd>: 10 s, <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>: 60 s) |
| <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>B</kbd> | Cortar o clipe selecionado na agulha |
| <kbd>Delete</kbd> | Apagar o que está selecionado |
| <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>C</kbd>, <kbd>X</kbd>, <kbd>V</kbd> | Copiar, recortar e colar clipes |
| <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>Z</kbd> / <kbd>Y</kbd> | Desfazer e refazer |
| <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>E</kbd> | Exportar |

</details>

### O que o export grava

O arquivo exportado leva cortes, transições, buracos na timeline, resolução, o áudio de cada faixa com ganho e mudo, zoom, velocidade, texto animado e legenda queimada ou em `.srt`.

Layout de câmera, fundo e o estilo avançado da legenda aparecem no preview e **ainda não** entram no arquivo exportado. Esse é o próximo passo do roadmap.

## IA opcional e o servidor MCP

Whisper, a transcrição e a exportação rodam nesta máquina. Gemini, Cohere e Claude Code só entram quando você liga o recurso e aceita enviar o trecho necessário para aquele serviço. As chaves de API ficam no cofre do sistema quando ele existe.

A Calíope também traz um servidor [MCP](https://modelcontextprotocol.io) ([src/mcp/server.ts](src/mcp/server.ts)). Com ele, um agente como Claude Code ou Codex edita um projeto sem receber acesso ao disco nem ao shell:

```mermaid
flowchart LR
  agente[Claude Code ou Codex] -->|stdio MCP| mcp[Servidor MCP]
  mcp -->|operações validadas| store[Store com revisões]
  store --> json[editor.json]
  mcp --> analise[Análise local]
  mcp --> export[Exportador]
  json -->|revisão observada| main[Processo principal]
  main -->|evento IPC tipado| ui[Editor aberto]
```

| Grupo | Ferramentas |
| --- | --- |
| Inspeção | `list_projects`, `inspect_project`, `get_analysis` |
| Trabalho em segundo plano | `start_analysis` |
| Mudanças | `apply_edit_plan`, `undo_agent_edit`, `export_project` |

Algumas regras que deixam isso seguro:

- O servidor nunca aceita um caminho de pasta. Ele resolve IDs a partir da lista de projetos recentes e confere o manifesto de cada um.
- Toda mudança traz a revisão que o agente leu. Se o projeto mudou nesse meio tempo, o pedido é recusado e o agente precisa ler de novo.
- Um plano de edição é uma transação e vira um único passo de desfazer, com checkpoint em `.caliope/history/`.
- O plano precisa citar o pedido original do usuário e as categorias de ação que usa. "Tirar as pausas" não vira licença para adicionar zoom ou legenda.

Detalhes em [docs/AI_INTEGRATION.md](docs/AI_INTEGRATION.md).

## Arquitetura

```mermaid
flowchart TB
  subgraph renderer[Renderer · React]
    home[Início]
    rec[Gravador]
    editor[Editor e timeline]
  end
  preload[Preload · ponte window.caliope tipada]
  subgraph main[Processo principal · Electron]
    store[Projetos e documento do editor]
    ff[FFmpeg: remux, áudio, export]
    ai[Gemini, Cohere, Claude Code]
    upd[Atualizações]
  end
  shared[src/shared · domínio do editor]
  mcp[src/mcp · servidor MCP]

  renderer <-->|IPC validado| preload <--> main
  shared -.-> renderer
  shared -.-> main
  shared -.-> mcp
  mcp --> store
```

| Pasta | Papel |
| --- | --- |
| `src/main` | Processo principal: janelas, permissões, gravação em disco, FFmpeg, export, chaves, atualizações. |
| `src/preload` | A única ponte entre a interface e o sistema, com tipos de ponta a ponta. |
| `src/renderer` | Interface em React: início, gravador flutuante, editor, timeline e painéis. |
| `src/shared` | O documento do editor, seu schema, migrações e operações de timeline. Não depende de Electron, Node ou React, então o editor, o exportador, o MCP e os testes usam exatamente a mesma definição. |
| `src/mcp` | Servidor MCP por stdio. |
| `scripts` | Preparação e verificação do FFmpeg, assinatura, ícones e as capturas deste README. |

Algumas decisões que valem a leitura:

- **Mídia por protocolo próprio.** Os arquivos do projeto chegam à interface pelos esquemas `caliope-media://` e `caliope-import://`, com suporte a range requests e contenção de caminho ([media-protocols.ts](src/main/media-protocols.ts), [project-containment.ts](src/main/project-containment.ts)).
- **Escrita atômica com trava.** `editor.json` só é escrito pela [store](src/main/editor-document-store.ts), que pega uma trava, relê o arquivo, compara revisões e substitui o arquivo de forma atômica.
- **FFmpeg conferido.** O binário empacotado é fixado por SHA-256 e rejeitado se tiver sido compilado com `--enable-nonfree` ([verify-ffmpeg.mjs](scripts/verify-ffmpeg.mjs)).
- **Electron endurecido.** Isolamento de contexto, CSP restrita, `NODE_OPTIONS` e o inspector desligados por fuses, e integridade do `asar` validada.

## Pasta do projeto

```txt
minha-gravacao/
  project.json       # manifesto: fonte, dispositivos, faixas, duração
  editor.json        # timeline, efeitos, legendas, layout (com revisão)
  imports/           # mídia importada
  media/             # tela, câmera, microfone e sistema, cada um no seu arquivo
  exports/
  .caliope/          # trava, análise e histórico descartável
```

Os caminhos são relativos: a pasta continua válida se mudar de disco ou de máquina. Apagar `.caliope/` não perde nada do projeto.

## Rodar localmente

Precisa de Node 22 ou mais novo.

```sh
npm install
npm run dev
```

O `npm install` roda um `postinstall` que baixa o FFmpeg 8.1.2 fixado e confere o checksum. Se as dependências foram instaladas com scripts desligados, rode o mesmo passo à mão:

```sh
node scripts/prepare-ffmpeg.mjs
npm run verify:ffmpeg
```

Outros comandos:

```sh
npm run typecheck   # main, preload e renderer
npm test            # Vitest
npm run test:mcp    # sobe o servidor MCP e conversa com ele
npm run build
```

## Qualidade

- **82 arquivos de teste e 430 testes** em Vitest, cobrindo o domínio do editor, a timeline, o export com FFmpeg real, legendas, o store com trava e os scripts de release.
- **CI em macOS e Windows** a cada push: verificação do FFmpeg, typecheck, testes, build e smoke test do MCP ([ci.yml](.github/workflows/ci.yml)).
- **Release automatizado** por tag, com assinatura e notarização no macOS ([release.yml](.github/workflows/release.yml)).

## Como as imagens deste README foram feitas

Nenhuma imagem aqui mostra uma tela, um rosto ou um dado real. Os vídeos dentro do editor são "gravações" sintéticas de um painel fictício chamado Pulse, desenhadas quadro a quadro e codificadas com o FFmpeg do projeto. As capturas abrem a interface de verdade numa janela oculta, com a ponte `window.caliope` trocada por dados de demonstração ([screenshot-preload.cjs](scripts/screenshot-preload.cjs)).

Para refazer tudo:

```sh
npm run docs:demo-media          # cria demo-assets/ (ignorado pelo git)
npx vite --host 127.0.0.1        # em outro terminal
npm run docs:screenshots         # docs/screenshots/*.png
npm run docs:gifs                # docs/media/*.gif
```

## Publicar um instalador

Uma tag `v*` igual à versão do `package.json` dispara o workflow de release.

- **macOS:** precisa de certificado Developer ID e de notarização. A verificação do arquivo de atualização exige `CALIOPE_MAC_TEAM_ID`; no GitHub Actions ele vem do secret `APPLE_TEAM_ID`.
- **Windows:** o FFmpeg é o zip fixado da BtbN. Se aquele zip sumir, o script baixa o mesmo `ffmpeg.exe` de um asset da release v1.0.7 deste repositório, que ainda precisa ser anexado na primeira release.
- `npm run dist:mac:adhoc` serve para teste local e não deve ser publicado.

O FFmpeg empacotado é GPL-3.0-or-later. A oferta de código-fonte e os checksums estão em [FFMPEG_SOURCE_OFFER.md](FFMPEG_SOURCE_OFFER.md) e [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## O que ainda falta

- [ ] Publicar o primeiro instalador assinado, com o Team ID desta conta, e anexar o `ffmpeg.exe` de reserva junto com os pacotes de código-fonte GPL.
- [ ] Fazer o export compor câmera, layout e fundo, que hoje ficam só no preview.
- [ ] Traduzir a interface para português. O aplicativo ainda fala inglês.
- [ ] Soltar na timeline uma faixa gerada no Orfeu como uma tomada, não como um arquivo solto.
- [ ] Medir uma gravação curta de ponta a ponta, com legenda e export.

## Licença

ISC © Roan Ferreira. A fonte Inter continua sob a SIL Open Font License e o FFmpeg sob a GPL-3.0-or-later; veja [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Privacidade em [PRIVACY.md](PRIVACY.md) e suporte em [SUPPORT.md](SUPPORT.md).
