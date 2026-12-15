# ASCII Create

[**Abrir o editor**](https://obolseiro.github.io/ASCIICREATE/) · [**Assistir ao trailer**](https://obolseiro.github.io/ASCIICREATE/trailer.mp4)

Transforme uma palavra, um emoji ou uma foto em uma composição de caracteres. Você também pode desenhar à mão, retocar o resultado com o pincel e levar a arte para outro lugar como texto, PNG, GIF ou vídeo.

[Rodar localmente](#rodar-localmente) · [Usar o editor](#usar-o-editor) · [Como funciona](#como-funciona) · [Contribuir](#contribuir)

![Editor do ASCII Create com a palavra DAVI em verde-menta, no estilo Bloco 3D](docs/texto.jpg)

## Rodar localmente

Use Node.js 22 ou 24 e npm. O editor funciona sem chaves de API, conta ou banco de dados.

```bash
git clone https://github.com/obolseiro/ASCIICREATE.git
cd ASCIICREATE
npm ci
npm run dev
```

Abra [localhost:3000](http://localhost:3000). Para testar a versão de produção, encerre o servidor de desenvolvimento, execute `npm run build` e depois `npm start`.

## Usar o editor

| Modo | Experimente |
| --- | --- |
| **Texto** | Digite `DAVI`, escolha **Bloco 3D** e ajuste a largura para 96. Compare com Sólido, Contorno, Degradê e Serifado. |
| **Emoji** | Cole 😎 ou escolha um dos atalhos. O editor usa o primeiro símbolo completo do campo. |
| **Imagem** | Arraste uma foto para a área de envio. Aumente a largura para preservar detalhes e teste **Inverter tons** para trocar luz e sombra. |
| **Pincel** | Escolha um caractere, ajuste a espessura e arraste o mouse ou o dedo sobre a grade. Use a borracha para abrir espaços. |
| **Playground** | Selecione ondas, fonte de partículas ou órbita. Arraste pela grade e ajuste a intensidade, a gravidade ou a atração. |
| **Webcam** | Teste com a animação de demonstração ou ative a câmera. Espelhe a imagem, inverta os tons ou congele um quadro. |

### Gravar uma animação

1. No **Playground**, escolha **Órbita**. Para animar um texto, emoji ou imagem, use **Efeitos** na prévia.
2. Abra **Exportar animação**, escolha GIF ou Vídeo e uma duração de 3, 5 ou 10 segundos.
3. Clique em **Gravar** e interaja com a arte. Mantenha a aba visível até a gravação terminar. Para encerrar antes, clique em **Parar**.
4. Clique em **Baixar** antes de trocar de ferramenta. O GIF usa 640 × 360 a 10 quadros por segundo. O vídeo usa 1280 × 720 a até 24 quadros por segundo, em WebM ou MP4 conforme o navegador. Ambos registram o movimento da arte sem áudio.

A câmera requer HTTPS ou localhost e só é solicitada ao clicar em **Ativar câmera**. Os quadros são convertidos no dispositivo. **Congelar quadro** pausa a prévia. Use **Desligar câmera** para liberar o dispositivo. Trocar de ferramenta ou ocultar a aba também encerra a câmera ativa.

### Um emoji em 64 colunas

Escolha **Emoji**, selecione 😎 e clique na cor laranja. Repare como os espaços e os sinais mais leves desenham as lentes dos óculos. A aparência pode variar conforme a fonte de emojis do sistema.

![Emoji de óculos escuros convertido em caracteres laranja, com 64 colunas e 33 linhas](docs/emoji.jpg)

### Retocar e exportar

1. Clique no marcador ao lado de **Copiar** para salvar uma criação.
2. Em **Minha galeria**, escolha **Editar**. Uma cópia vai para o pincel. Use `Ctrl+Z` ou `⌘Z` para desfazer e `Ctrl+Y` ou o botão **Refazer** para voltar ao traço seguinte.
3. Use **Fundo** para conferir o contraste em claro ou escuro. **Efeitos** alterna entre onda, glitch e a prévia original nos modos de conversão.
4. **Copiar** e **Baixar .txt** preservam espaços e quebras de linha. Use uma fonte monoespaçada e desative a quebra automática para manter o desenho alinhado. **Exportar PNG** preserva a cor e permite escolher fundo preto ou transparente.

O zoom, a cor de fundo da prévia e os efeitos de movimento não entram no PNG. A exportação em PNG é estática.

## Como funciona

O projeto usa **Next.js 16** com App Router, **React 19**, **TypeScript**, **Tailwind CSS 4** e componentes **shadcn/ui** com Radix UI. A conversão acontece no navegador.

### Dos pixels aos caracteres

O [conversor](src/lib/ascii.ts) desenha o conteúdo em um canvas temporário. A largura define a quantidade de amostras na horizontal. O cálculo da altura compensa o formato retangular dos caracteres.

- **Fotos e emojis.** O código lê os canais RGBA com `getImageData`. Para cada pixel, estima o brilho com `(0,299 × R + 0,587 × G + 0,114 × B) / 255`. A opacidade e o brilho determinam a posição na sequência ` .:-=+*#%@`. Pixels quase transparentes viram espaços. O modo Emoji reforça os tons escuros para preservar os detalhes.
- **Texto.** O formato da letra vem da opacidade dos pixels. Contorno compara cada ponto com os quatro vizinhos. Bloco 3D procura o desenho nas diagonais anteriores para acrescentar profundidade. Por isso a largura final pode ultrapassar o valor do controle.
- **Pincel.** Cada linha da grade é uma string. O editor preenche as células entre duas posições do ponteiro para manter o traço contínuo e guarda até 60 estados anteriores para desfazer.

### Da grade à tela

A [prévia](src/components/preview.tsx) posiciona cada caractere em uma célula de 10 × 18 unidades. A onda desloca as colunas e o glitch desloca trechos de linhas durante a animação. A grade original continua disponível para copiar e exportar. Para criar o PNG, o editor desenha essa grade em outro canvas com escala dupla e margem.

A [página do editor](src/app/page.tsx) coordena as ferramentas e salva a grade e a cor no `localStorage` do navegador. As imagens selecionadas são processadas localmente. A galeria depende do navegador, do perfil e do endereço, inclusive da porta. Limpar os dados do site apaga as artes salvas. Exporte uma cópia do que quiser conservar.

### Movimento e gravação

O [motor de física](src/lib/physics.ts) propaga ondas em duas grades de altura alternadas. As partículas guardam posição e velocidade. A fonte aplica gravidade e a órbita combina atração radial com aceleração tangencial. O [controle ao vivo](src/components/live.tsx) atualiza a simulação e converte a câmera em uma grade de brilho. O [gravador](src/components/recorder.tsx) copia apenas o canvas para outro quadro, usando gifenc para GIF e MediaRecorder para vídeo.

### GitHub Pages

A versão publicada usa a raiz da branch `gh-pages`. Para reproduzir a compilação, defina `PAGES_BUILD=1` no ambiente e execute `npm run build`. O Next.js gera a pasta `out/` com o prefixo `/ASCIICREATE`. Publique o conteúdo dessa pasta junto de um arquivo vazio `.nojekyll`. O trailer fica em `public/trailer.mp4`.

## Contribuir

Encontrou um erro? [Abra uma issue](https://github.com/obolseiro/ASCIICREATE/issues/new) com os passos para reproduzir, o navegador, o resultado esperado e o que aconteceu. Se o problema for visual, inclua uma captura sem dados pessoais.

Para propor uma mudança, faça um fork, clone o seu fork e crie uma branch a partir de `main`.

```bash
git switch -c melhoria/novo-estilo
npm ci
npm run dev
```

Para adicionar um estilo, comece pelo [conversor](src/lib/ascii.ts), registre a opção na [página](src/app/page.tsx) e adicione uma amostra ao [seletor](src/components/picker.tsx). Para mudar o cabeçalho animado, consulte [Hero](src/components/hero.tsx).

Antes de abrir o pull request, execute as verificações em outro terminal.

```bash
npm run format:check
npm run check
npm run build
```

Teste a ferramenta alterada em uma janela larga e em uma tela estreita. Confira se o texto copiado e o PNG correspondem à arte original. Envie a branch ao seu fork e abra um pull request para `obolseiro/ASCIICREATE:main` explicando a mudança e como você a testou. Inclua capturas de antes e depois se a interface mudou.
