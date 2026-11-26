# 新世紀ポートフォリオ — Portfólio Evangelion

Portfólio pessoal de **Lucas Barros Cavalcanti** ([@saculmis](https://github.com/saculmis)),
feito com **HTML, CSS e JavaScript puros**, sem frameworks nem bibliotecas.

A estética é inspirada em *Neon Genesis Evangelion* (1995–1997) e em pôsteres "vintage" da série:
title cards em serifa condensada, interfaces HUD da NERV, o sistema MAGI, textos em japonês,
granulação de VHS e uma paleta de preto, branco, vermelho e roxo.

> Projeto de fã, sem afiliação com Khara ou Gainax. Nenhuma imagem da série é usada: todos os
> gráficos são desenhados com CSS, SVG e canvas.

---

## Episódios (páginas)

| Arquivo | Episódio | Conteúdo |
|---|---|---|
| `index.html` | EP:01 Início | Tela de boot, painel WELCOME, globo 3D interativo, relatório e projetos em destaque |
| `sobre.html` | EP:02 Sobre | Ficha do piloto, monitor de sincronização (habilidades), linha do tempo e ferramentas |
| `projetos.html` | EP:03 Projetos | Arquivos com filtro por categoria, busca e janela modal de detalhes |
| `contato.html` | EP:04 Contato | Formulário avaliado pelo sistema MAGI, canais de contato e perguntas frequentes |

## Recursos interativos (JavaScript)

- **Tela de boot do MAGI**, exibida uma vez por sessão (pule com espaço, Enter ou Esc).
- **Transições em estilo title card**: ao trocar de página aparece o cartão do episódio.
- **Globo em wireframe** desenhado em `<canvas>`, que gira ao ser arrastado com mouse ou toque.
- **Seletor de unidade 00 / 01 / 02**: troca o tema de cores e fica salvo no `localStorage`.
- **Bateria interna**: contagem regressiva de 5 minutos (活動限界まで). Ao zerar a energia acaba;
  clique na bateria para reconectar o cabo umbilical.
- **Cursor de mira** com coordenadas e "alvo travado" sobre links e botões.
- **Granulação de VHS** em canvas, scanlines e efeitos de glitch.
- **Som opcional** gerado com Web Audio API (desligado por padrão).
- **Monitor de sincronização**: três ondas se alinham conforme a habilidade escolhida.
- **Filtro e busca de projetos**, com janela `<dialog>` e link direto (`projetos.html#projeto-02`).
- **Formulário MAGI**: Melchior, Balthasar e Casper votam (可決 / 否決) e o envio só é aprovado
  por unanimidade. Quando aprovado, abre o programa de e-mail; o rascunho fica salvo no navegador.
- **Easter egg**: digite `anjo` ou o código Konami (↑ ↑ ↓ ↓ ← → ← → B A) para o alerta de
  *padrão azul*. Também dá para usar o botão "Testar alerta" no rodapé.

## Critérios do trabalho

- [x] **Layout** com CSS Grid (hero, coleção de destaques, dossiê, lista de projetos, formulário) e
      Flexbox (menu, HUD, filtros, botões).
- [x] **Tags semânticas**: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`,
      `figure`/`figcaption`, `blockquote`, `dl`, `ol`, `time`, `address`, `details`/`summary`,
      `dialog`, `output`, `form`/`label`, além de `lang="ja"` nos textos em japonês.
- [x] **Navegação**: `index.html` e mais três páginas (sobre, projetos e contato).
- [x] **JavaScript**: vários recursos, listados acima.
- [ ] **Marcação válida**: as páginas passam no `html-validate` sem erros. Falta confirmar cada uma
      no [Markup Validation Service do W3C](https://validator.w3.org/) ("Validate by File Upload").
- [x] **README** com mais de um commit.

## Estrutura

```
portfolio-eva/
├── index.html
├── sobre.html
├── projetos.html
├── contato.html
├── css/
│   └── style.css      # tokens, temas das unidades, componentes e animações
├── js/
│   ├── main.js        # recursos compartilhados (tema, cursor, bateria, transições, alerta)
│   ├── home.js        # boot, painel WELCOME e globo 3D
│   ├── sobre.js       # barras de habilidade e monitor de sincronia
│   ├── projetos.js    # filtro, busca e modal
│   └── contato.js     # validação e deliberação do MAGI
└── assets/
    └── favicon.svg
```

## Como rodar

Não precisa instalar nada: abra o `index.html` no navegador. Para publicar, ative o
**GitHub Pages** no repositório (Settings → Pages → branch `main`, pasta `/root`).

## Personalização rápida

- **E-mail de contato**: troque `seu-email@exemplo.com` em `contato.html` (no `action` do formulário e
  na lista de canais).
- **LinkedIn**: troque `https://www.linkedin.com/` pelo link do seu perfil (no rodapé e no contato).
- **Foto**: em `sobre.html` há um comentário mostrando onde trocar o SVG por uma `<img>`.
- **Projetos**: cada projeto é um `<article class="file">` em `projetos.html`. O atributo
  `data-tags` define as categorias usadas no filtro (`web`, `js`, `jogo`, `design`).
- **Habilidades**: em `sobre.html`, o `data-value` de cada `.skill` define a taxa de sincronização.

## Acessibilidade

- Link "Pular para o conteúdo", foco visível e navegação completa pelo teclado.
- Respeita `prefers-reduced-motion`: com essa preferência ativada, as animações são reduzidas.
- O cursor personalizado só aparece em dispositivos com mouse.

## Tipografia

- **Noto Serif Display** (largura 62,5%, peso 900) no lugar da Matisse EB dos title cards.
- **Archivo Narrow**, uma alternativa à Helvetica condensada das interfaces da NERV.
- **Noto Serif JP** para os textos em japonês (mincho).
- **Share Tech Mono** para os terminais e o HUD.

---

<p align="center"><i>逃げちゃダメだ。</i></p>
