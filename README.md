# ポートフォリオ — Portfólio de Lucas Barros

Portfólio pessoal de **Lucas Barros Cavalcanti** ([@saculmis](https://github.com/saculmis)),
estudante de Ciência da Computação, feito com **HTML, CSS e JavaScript puros**, sem frameworks
nem bibliotecas.

A estética é inspirada em pôsteres e interfaces de animes dos anos 90: title cards em serifa
condensada, HUD, textos em japonês, granulação de VHS e uma paleta de preto, branco, vermelho e
roxo. Nenhuma imagem externa é usada: todos os gráficos são desenhados com CSS, SVG e canvas.

---

## Páginas

| Arquivo | Episódio | Conteúdo |
|---|---|---|
| `index.html` | EP:01 Início | Tela de boot, painel WELCOME, globo 3D interativo e arquivos recentes |
| `sobre.html` | EP:02 Sobre | Perfil, formação e arsenal (linguagens e ferramentas) |
| `projetos.html` | EP:03 Projetos | Naruto Bot e CofreSeguro, com filtro por linguagem, busca e janela de detalhes |
| `contato.html` | EP:04 Contato | Canais diretos: e-mail pessoal, e-mail da CESAR, GitHub e LinkedIn |

## Projetos

- **Naruto Bot**: projeto pessoal de servidor no Discord inspirado em Naruto, com bot desenvolvido
  em TypeScript. Atualmente com 1.700 membros. [Entrar no servidor](https://discord.gg/kG2pFbb6AG).
- **CofreSeguro**: cofre de senhas em Python, projeto do primeiro período na disciplina de
  Fundamentos de Programação. [Repositório](https://github.com/saculmis/fp-cofreSeguro)
  (fork de [rps4-school/fp-cofreSeguro](https://github.com/rps4-school/fp-cofreSeguro)).

## Recursos interativos (JavaScript)

- **Tela de boot**, exibida uma vez por sessão (pule com espaço, Enter ou Esc).
- **Transições em estilo title card**: ao trocar de página aparece o cartão do episódio.
- **Globo em wireframe** desenhado em `<canvas>`, que gira ao ser arrastado com mouse ou toque.
- **Seletor de tema 00 / 01 / 02** (azul, roxo, vermelho), salvo no `localStorage`.
- **Granulação de VHS** em canvas, scanlines e efeitos de glitch.
- **Som opcional** gerado com Web Audio API (desligado por padrão).
- **Filtro e busca de projetos**, com janela `<dialog>` e link direto (`projetos.html#projeto-02`).

## Critérios do trabalho

- [x] **Layout** com CSS Grid (hero, destaques, perfil, lista de projetos) e Flexbox (menu, HUD,
      filtros, botões).
- [x] **Tags semânticas**: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`,
      `figure`/`figcaption`, `dl`, `address`, `dialog`, além de `lang="ja"` nos textos em japonês.
- [x] **Navegação**: `index.html` e mais três páginas (sobre, projetos e contato).
- [x] **JavaScript**: vários recursos, listados acima.
- [x] **Marcação válida**: as quatro páginas passam no
      [Markup Validation Service do W3C](https://validator.w3.org/) sem erros nem avisos, e o
      `style.css` passa no [CSS Validation Service do W3C](https://jigsaw.w3.org/css-validator/).
- [x] **README** com mais de um commit.

## Estrutura

```
saculmis/
├── README.md
├── index.html
├── sobre.html
├── projetos.html
├── contato.html
├── css/
│   └── style.css      # tokens, temas de cores, componentes e animações
├── js/
│   ├── main.js        # recursos compartilhados (tema, som, transições, efeitos)
│   ├── home.js        # boot, painel WELCOME e globo 3D
│   └── projetos.js    # filtro, busca e modal
└── assets/
    └── favicon.svg
```

## Como rodar

O site está publicado no GitHub Pages: **https://saculmis.github.io/saculmis/**.

Para rodar localmente não precisa instalar nada: abra o `index.html` no navegador.

## Personalização rápida

- **Foto**: em `sobre.html` há um comentário mostrando onde trocar o SVG por uma `<img>`.
- **Projetos**: cada projeto é um `<article class="file">` em `projetos.html`. O atributo
  `data-tags` define as categorias usadas no filtro (`ts`, `py`).

## Acessibilidade

- Link "Pular para o conteúdo", foco visível e navegação completa pelo teclado.
- Respeita `prefers-reduced-motion`: com essa preferência ativada, as animações são reduzidas.

## Tipografia

- **Noto Serif Display** (largura 62,5%, peso 900) para os title cards.
- **Archivo Narrow** para textos de interface.
- **Noto Serif JP** para os textos em japonês (mincho).
- **Share Tech Mono** para o terminal e o HUD.
