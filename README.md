# Calíope

Estúdio de tela para gravar, cortar, legendar e exportar no próprio computador. A gravação vira uma pasta comum. Não há conta obrigatória nem envio do vídeo para um servidor do aplicativo.

Calíope fica ao lado do [Orfeu](https://github.com/roanfersa-a11y/orfeu): o Orfeu trabalha o som, a Calíope trabalha a imagem da tela.

```mermaid
flowchart LR
  gravador[Gravador flutuante] --> pasta[Pasta do projeto]
  pasta --> timeline[Timeline]
  timeline --> ffmpeg[FFmpeg]
  ffmpeg --> arquivo[MP4, WebM ou MOV]
```

## O que ela faz

O gravador flutua por cima da tela e guarda, em arquivos separados, a imagem da tela, a câmera, o microfone e o áudio do sistema. O editor abre essa pasta, ou qualquer mídia importada, e deixa cortar, mover, colar, mudar velocidade, encaixar zoom, gerar legenda e mixar o áudio em dB.

Whisper, a transcrição e a exportação rodam nesta máquina. Gemini, Cohere e Claude Code só entram quando você pede o recurso e aceita enviar o trecho necessário para aquele serviço.

## O que o export realmente grava

O arquivo exportado leva cortes, transições, buracos na timeline, resolução, áudio de cada faixa com ganho e mudo, zoom, velocidade, texto animado e legenda queimada ou em `.srt`.

Layout de câmera, fundo e o estilo avançado da legenda aparecem no preview e ainda não entram no arquivo exportado.

## Pasta do projeto

```txt
minha-gravacao/
  project.json
  editor.json
  imports/
  media/
  exports/
  .caliope/          # trava, análise e histórico descartável
```

Os caminhos são relativos. A pasta continua válida se mudar de disco ou de máquina. A cache `.caliope` é desta aplicação: outro editor na mesma pasta não divide a trava.

Os arquivos de mídia do projeto usam os esquemas `caliope-media://` e `caliope-import://`.

## Desenvolvimento

```sh
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

Electron 43, React, TypeScript, Vite e Tailwind. O FFmpeg empacotado é GPL-3.0-or-later; a oferta de código-fonte e os checksums estão em [FFMPEG_SOURCE_OFFER.md](FFMPEG_SOURCE_OFFER.md) e [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

O identificador do aplicativo é `com.roanfersa.caliope`. As atualizações apontam para [roanfersa-a11y/caliope](https://github.com/roanfersa-a11y/caliope). O botão de contato abre as issues deste repositório.

## Publicar um instalador

Uma tag `v*` igual à versão do `package.json` dispara o workflow de release. macOS assinado precisa de certificado Developer ID e de notarização. A verificação do arquivo de atualização exige `CALIOPE_MAC_TEAM_ID` com o Team ID da sua conta Apple; no GitHub Actions isso vem do secret `APPLE_TEAM_ID`.

No Windows, o binário do FFmpeg é o zip fixado da BtbN. Se aquele zip sumir, o script baixa o mesmo `ffmpeg.exe` do asset da release v1.0.7 deste repositório. Esse asset ainda precisa ser anexado na primeira release.

`npm run dist:mac:adhoc` serve para teste local e não deve ser publicado.

## Para onde levar

1. Publicar o primeiro instalador assinado daqui, com o Team ID desta conta, e anexar o `ffmpeg.exe` de fallback junto com os pacotes de código-fonte GPL.
2. Fazer o export compor câmera, layout e fundo, que hoje ficam só no preview.
3. Traduzir a interface para português. O aplicativo ainda fala inglês.
4. Soltar na timeline uma faixa gerada no Orfeu. A Calíope já importa áudio e já tem um gerador local ACE-Step; o passo que falta é tratar essa faixa como uma tomada, não como um arquivo solto.
5. Medir uma gravação curta de ponta a ponta, com legenda e export, antes de tratar o fluxo como fechado.

## Licença

ISC © Roan Ferreira. Inter continua sob a SIL Open Font License. FFmpeg continua sob a GPL-3.0-or-later. Veja [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
