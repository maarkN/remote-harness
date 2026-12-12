<div align="center">

<img src="docs/brand/og.png" width="720" alt="Remote Harness: acompanhe e conduza seus agentes de código pelo celular" />

# Remote Harness

**Acompanhe e conduza pelo celular (iPhone ou Android) os seus agentes de código — Claude Code, Codex CLI, Gemini CLI, Kimi CLI e Qwen Code — que rodam no seu Mac, Linux ou Windows (WSL).**

Leia a conversa em tempo real, aprove pedidos de permissão, mande o próximo prompt e abra novas sessões, com uma notificação push quando um agente precisar de você.<br/>Código aberto e self-hosted: um daemon pequeno no computador, um app nativo no celular e um link criptografado de ponta a ponta entre os dois. Sem conta, sem VPN, sem abrir porta.

[![Versão](https://img.shields.io/github/v/release/maarkN/remote-harness?include_prereleases&label=vers%C3%A3o&color=E8A33D)](https://github.com/maarkN/remote-harness/releases)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-D97757.svg)](LICENSE)
![Plataforma](https://img.shields.io/badge/plataforma-macOS%20%7C%20Linux%20%7C%20WSL%20%2B%20iOS%20%7C%20Android-161616.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6.svg)
![Expo SDK 57](https://img.shields.io/badge/Expo-SDK%2057-000020.svg)
[![PRs bem-vindos](https://img.shields.io/badge/PRs-bem--vindos-98C379.svg)](CONTRIBUTING.md)

[Documentação](https://remoteharness.app/pt-br/docs/) · [English](README.md) · [Contribuindo](CONTRIBUTING.md) · [Segurança](SECURITY.md)

</div>

<p align="center">
  <img src="docs/screenshots/sessions.png" width="24%" alt="Lista de sessões com uma sessão esperando você" />
  <img src="docs/screenshots/conversation.png" width="24%" alt="Conversa com a linha de modelo e contexto" />
  <img src="docs/screenshots/permission.png" width="24%" alt="Pedido de permissão" />
  <img src="docs/screenshots/terminal.png" width="24%" alt="Terminal bruto" />
</p>
<p align="center">
  <img src="docs/screenshots/new-session.png" width="24%" alt="Nova sessão" />
  <img src="docs/screenshots/settings.png" width="24%" alt="Ajustes" />
  <img src="docs/screenshots/tablet.png" width="44%" alt="Tablet com a lista de sessões, a conversa e o inspetor lado a lado" />
</p>

---

## Início rápido

**1. No computador** (macOS, Linux ou WSL2), uma linha instala o daemon e abre um assistente que encontra suas contas do Claude Code, pergunta o alias de cada uma, instala os hooks e o serviço em segundo plano e mostra o QR de pareamento:

```bash
curl -fsSL https://remoteharness.app/install | bash     # macOS e Linux
irm https://remoteharness.app/install | iex             # PowerShell do Windows (instala o WSL2 se faltar)
```

**2. No celular**, instale o app pelo [TestFlight](https://testflight.apple.com/join/Vkh3K19G) (iOS e iPadOS) ou pelo [teste do Google Play](https://play.google.com/apps/test/com.alvyntech.remoteharness/10) (Android) e leia o QR.

**3. Use o seu alias** (por exemplo `trabalho`) no lugar de `claude`. A sessão aparece no celular, totalmente controlável.

Todo o resto está na [documentação](#documentação).

## Por quê

Agentes de programação rendem mais em tarefas longas e autônomas — justamente quando você sai da mesa. Aí o agente para pedindo permissão para rodar `pnpm test`, ou termina e fica esperando o próximo prompt, e a tarefa inteira espera você voltar.

As opções remotas que vêm com as ferramentas não atendiam um uso real:

- **Notificam todos os dispositivos da conta**, inclusive os que não deveriam receber nada.
- **Trabalham com uma conta e um agente por vez.** Muita gente usa dois logins do Claude Code no mesmo computador (pessoal e trabalho, via `CLAUDE_CONFIG_DIR`), mais Codex ou Gemini CLI em alguns projetos, e quer ver tudo junto.
- **Não existe API pública para se anexar a uma sessão interativa** a partir de outro processo.
- **Nada no meio do caminho deveria conseguir ler as suas sessões**, e nada deveria exigir conta, VPN ou porta aberta no roteador.

O Remote Harness resolve isso com ferramentas em que você já confia: as sessões rodam no **tmux**, cada agente avisa o que acontece pelos seus próprios **hooks** (Claude Code, Codex CLI, Gemini CLI, Kimi CLI e Qwen Code) e um **daemon** local liga tudo ao celular — direto na sua rede ou por um **relay de conexão** que só repassa tráfego cifrado de ponta a ponta e não consegue ler nada dele.

## Como ele se compara

| | Remote Harness | Remote Control do Claude Code | Cliente SSH com tmux |
|---|---|---|---|
| **Agentes** | Claude Code, Codex CLI, Gemini CLI, Kimi CLI, Qwen Code | Claude Code | Qualquer coisa que rode num terminal |
| **Conta** | Nenhuma própria | Um plano do claude.ai; chaves de API não são aceitas | Um login SSH no computador |
| **Por onde a sessão passa** | Direto em casa, pelo relay de conexão fora dela, criptografada de ponta a ponta; nenhum servidor a guarda | A API da Anthropic, por TLS; a transcrição fica guardada nos servidores da Anthropic enquanto está conectado | SSH; o computador precisa estar acessível (mesma rede, VPN ou porta redirecionada) |
| **Notificações** | Push para os celulares que você pareou, nunca com o conteúdo; responda a um pedido de permissão na própria notificação | Push pelo app Claude; dois interruptores de liga e desliga | Nenhuma |

A [página de comparação](https://remoteharness.app/pt-br/docs/compare/) tem a fonte de cada afirmação sobre o Remote Control, o dia em que foi lida, e quando outra opção serve melhor.

## Status

**1.x.** As versões ficam no [GitHub Releases](https://github.com/maarkN/remote-harness/releases); os apps instalados recebem o JavaScript pelo ar e o daemon se atualiza sozinho. Ele é usado todo dia pelos autores, mas espere arestas e mudanças incompatíveis entre versões menores.

- **Computador:** macOS, Linux e Windows (WSL2), instalado com um comando e atualizado com `remote-harness update` (ou sozinho, pela barra de menus).
- **Celular:** iOS/iPadOS e Android 10+. Instale pelo [TestFlight](https://testflight.apple.com/join/Vkh3K19G) ou pelo [Google Play (teste)](https://play.google.com/apps/test/com.alvyntech.remoteharness/10), pegue o APK do Android nas releases ou compile o app ([primeiros passos](https://remoteharness.app/pt-br/docs/getting-started/#instalar-o-app)). Os builds instalados recebem atualizações de JavaScript pelo ar.
- **Agentes:** Claude Code (quantas contas quiser, também via OpenRouter), Codex CLI, Gemini CLI, Kimi CLI e Qwen Code.
- **Idiomas:** o app, o CLI, as notificações e o [site](https://remoteharness.app/pt-br/) em inglês, português do Brasil e espanhol.

## O que ele faz

| | |
|---|---|
| 📋 **Uma lista, todos os perfis** | Sessões de todos os seus perfis (`~/.claude`, `~/.claude-work`, `~/.codex`, …), ordenadas pelo que mexeu por último, com estado ao vivo (rodando, esperando, ociosa) e uma faixa "esperando você" no topo. |
| 🤖 **Claude Code, Codex, Gemini CLI, Kimi CLI e Qwen Code** | Perfis do Claude Code — nas suas contas da Anthropic ou com modelos do [OpenRouter](https://openrouter.ai) — e do Codex CLI, do Gemini CLI, do Kimi CLI e do Qwen Code lado a lado, cada um com o seu launcher. |
| 💬 **Conversa em tempo real** | O mesmo histórico que você vê no computador: markdown, raciocínio, tool calls, diffs e resultados, transmitidos na hora e paginados. |
| ⌨️ **Enviar prompts** | Digite no mesmo processo aberto no computador, com `Esc` e `Ctrl+C`. Enfileire mensagens enquanto o agente trabalha (ou envie na hora), mantenha um rascunho por sessão, dite no próprio aparelho e anexe fotos. |
| ✅ **Aprovar permissões** | Permitir, negar ou **permitir sempre** (a regra é gravada pelo próprio Claude Code e pode ser desfeita em Ajustes → Permissões → Regras ou com `remote-harness rules undo`); cada resposta de um aparelho entra no registro de aprovações (Ajustes → Permissões → Atividade, `remote-harness approvals list`). Responda às perguntas do agente e aprove planos. |
| 🔀 **Trocar o modo de permissão** | Padrão, aceitar edições, plano, auto. O `bypassPermissions` nunca é oferecido, de propósito. |
| 🔎 **Autocomplete** | `@arquivos` (git/ripgrep + busca aproximada) e todos os `/comandos` (nativos, do projeto, do perfil e de plugins), com os recentes primeiro. |
| 🖥️ **Terminal bruto** | O painel do tmux num xterm.js, para menus da TUI e tudo o que a visão estruturada não cobre. |
| 🧩 **Subagentes** | Acompanhe subagentes e tarefas em segundo plano de uma sessão. |
| 🔍 **Busca** | Filtre as sessões por título e pasta e busque dentro das próprias conversas; os resultados guardados no celular aparecem na hora, mesmo offline. |
| 🚀 **Iniciar, retomar, encerrar** | Abra uma sessão em qualquer pasta (com seletor de pastas e recentes), retome uma somente leitura e encerre com uma limpeza do worktree que nunca descarta trabalho sem avisar. |
| 🌿 **Aviso de checkout compartilhado** | Cada sessão mostra o seu branch do git; sessões que trabalham no mesmo checkout são sinalizadas, e uma nova pode começar no seu próprio worktree. |
| 🧾 **Revisar alterações e entregar** | Veja os arquivos do checkout da sessão que diferem do `HEAD`, com os diffs; depois faça o commit (a mensagem pode ser gerada), o push e abra o pull request, tudo pelo celular. |
| ⏰ **Prompts agendados** | O computador envia um prompt pelo próprio relógio, uma vez ou nos dias da semana que você escolher, para uma sessão aberta ou uma nova, com o app fechado. |
| ▶️ **Rodar um comando** | Rode um comando de shell na pasta da sessão e acompanhe a saída, como o `!` do Claude Code. Desligado até você rodar `remote-harness commands on`, e confirmado a cada vez. |
| 🔔 **Push privado** | Notificações só no *seu* aparelho registrado, sem conteúdo da sessão. Silencie tudo, um perfil ou uma sessão. |
| ⏱️ **Status ao vivo** | Enquanto uma sessão trabalha, o estado, o tipo de etapa, as tarefas em andamento e o tempo decorrido aparecem na tela de bloqueio e na Dynamic Island (Live Activity no iOS) ou numa notificação silenciosa (Android). |
| 🧩 **Widgets** | Widgets da Tela de Início e da tela de bloqueio (iOS) e da tela inicial (Android): sessões esperando você, sessões trabalhando, limites de uso e Permitir / Negar para a permissão pendente mais antiga, com o app fechado. |
| 🎙️ **Mãos livres e assistentes de voz** | O modo mãos livres lê em voz alta as respostas e os pedidos de permissão e aceita "permitir", "negar" ou uma resposta ditada. A Siri, os Atalhos e o Google Assistente respondem a uma sessão, respondem à permissão pendente e dizem o que está esperando. |
| 💻 **Vários computadores** | Pareie um celular com mais de um computador e alterne entre eles; as notificações continuam chegando de todos. |
| 📱 **Celular e iPad** | Cinco temas (escuro, claro, Dracula, Mocha, Latte), layout de iPad com lista lateral e inspetor, e atalhos de teclado físico. |
| 🔄 **Barra de menus e atualizações** | Um ícone na barra de menus / bandeja do computador com o estado do daemon e as atualizações; o celular também atualiza o computador. |
| 🧯 **Relatórios de erro** | Relatórios de falha e de erro opcionais, sem nada das suas sessões, e uma tela "Relatar um problema". |

## Como funciona

```
┌──────────────┐ WebSocket: direto ou relay  ┌───────────────────────────────────┐
│  app móvel   │ ◄─────────────────────────► │ daemon remote-harness (computador)│
│ iOS / Android│  Noise, ponta a ponta (E2E) │  ├─ tmux: send-keys / capture     │
└──────▲───────┘                             │  ├─ acompanha o transcript .jsonl │
       │ push (FCM, sem conteúdo)            │  └─ hooks HTTP em 127.0.0.1       │
       └─────────────────────────────────────┤                                   │
                                             └────────────────┬──────────────────┘
                                                              │ hooks
                                           ┌──────────────────┴──────────────────┐
                                           │ servidor tmux "remote-harness"      │
                                           │  ├─ pessoal  → ~/.claude            │
                                           │  └─ trabalho → CLAUDE_CONFIG_DIR=…  │
                                           └─────────────────────────────────────┘
```

1. Você abre o Claude Code com um launcher (um por conta, com o nome que você escolher, como `pessoal` ou `trabalho`) que o roda numa janela do tmux, num servidor tmux do próprio Remote Harness (`remote-harness tmux` entra nele), então o seu tmux e a configuração dele ficam como estão.
2. Os hooks HTTP do Claude Code avisam o daemon quando a sessão começa, para, pede permissão ou recebe um prompt. Um pequeno wrapper da status line também envia o modelo, o esforço, o uso do contexto e os limites de uso — e depois roda a sua própria status line, então o terminal continua igual.
3. O daemon acompanha o transcript, lê o painel do tmux e entrega tudo ao app por um WebSocket criptografado de ponta a ponta: direto na sua rede, ou pelo relay de conexão, que só repassa texto cifrado.
4. Prompts e teclas voltam pelo tmux; respostas de permissão voltam pela requisição do hook pendente.

Sessões abertas com o `claude` puro (fora do tmux) continuam aparecendo — somente leitura — e podem ser retomadas pelo celular.

O **Codex CLI** funciona do mesmo jeito, pelos hooks de comando dele (`<CODEX_HOME>/hooks.json`) e pelos rollouts das sessões: iniciar, retomar, prompts, Permitir/Negar nos pedidos de permissão e a conversa, sem worktrees nem regras de "permitir sempre".

O **Gemini CLI** avisa pelos hooks dele no `settings.json` (nas pastas em que ele confia) e pelos arquivos de sessão em `~/.gemini/tmp/`. Os hooks dele não conseguem aprovar uma ferramenta, então o Permitir/Negar do celular é digitado no próprio diálogo de aprovação do Gemini, no painel do tmux.

O **Kimi CLI** avisa pelas tabelas `[[hooks]]` do `config.toml` e pelos arquivos de sessão `wire.jsonl` em `~/.kimi/sessions/`. Ele não tem hook de aprovação, então o daemon lê o painel do tmux de uma sessão do Kimi em andamento para achar o painel de aprovação e digita o Permitir/Negar nele.

O **Qwen Code** funciona como o Codex: hooks de comando no `settings.json` (com os nomes de evento do Claude Code), transcripts das sessões em `~/.qwen/projects/` e Permitir/Negar pelo hook de permissão dele.

## Segurança

O daemon é, na prática, um shell remoto, então vem trancado: só aparelhos pareados recebem algo do WebSocket (ou só `127.0.0.1` com `--dev` explícito): toda conexão é criptografada de ponta a ponta com o protocolo Noise, com chaves de cada celular pareado (códigos de pareamento de uso único) e do daemon (no cofre de segredos do sistema); o endpoint dos hooks escuta só em `127.0.0.1` com um segredo local; o push não leva conteúdo da sessão; o `bypassPermissions` nunca é oferecido; e toda edição nos seus arquivos é mesclada, com backup, escrita atômica e desfeita pelo `remote-harness uninstall`. Os detalhes estão em [Segurança e privacidade](https://remoteharness.app/pt-br/docs/security/); para relatar uma vulnerabilidade, veja o [SECURITY.md](SECURITY.md).

## Documentação

O [início rápido](#início-rápido) acima põe um computador e um celular para conversar. Todo o resto está na [documentação](https://remoteharness.app/pt-br/docs/), em português, inglês e espanhol:

| Assunto | Onde |
|---|---|
| Requisitos, instalação no macOS, Linux e Windows (WSL2), instalação a partir de um clone | [Primeiros passos](https://remoteharness.app/pt-br/docs/getting-started/) |
| Instalar o app, parear, a primeira sessão, atualizar | [Primeiros passos](https://remoteharness.app/pt-br/docs/getting-started/#instalar-o-app) |
| Lista de sessões, prompts, permissões, terminal, worktrees, status ao vivo, ajustes, iPad | [Usando o app](https://remoteharness.app/pt-br/docs/using-the-app/) |
| Notificações e silêncio | [Usando o app](https://remoteharness.app/pt-br/docs/using-the-app/#notificacoes-e-silencio) |
| Comandos do CLI, o arquivo de configuração (`~/.remote-harness/config.json`), perfis do OpenRouter e do Codex | [O daemon](https://remoteharness.app/pt-br/docs/daemon/) |
| Serviço em segundo plano, atualizações e canais, ícone na barra de menus / bandeja, logs | [O daemon](https://remoteharness.app/pt-br/docs/daemon/#servico-em-segundo-plano) |
| Rodar o daemon num servidor na nuvem (AWS, DigitalOcean, GCP, Oracle): portas, firewalls, linger, SSH | [Servidor na nuvem](https://remoteharness.app/pt-br/docs/cloud-server/) |
| O que sai da sua máquina, chaves e pareamento, seus arquivos, relatórios de erro | [Segurança e privacidade](https://remoteharness.app/pt-br/docs/security/) · [Política de privacidade](https://remoteharness.app/pt-br/docs/privacy/) |
| Serviço e lingering no Linux, WSL2 (systemd, tarefa de logon, rede), suspensão, push, sessões somente leitura | [Solução de problemas](https://remoteharness.app/pt-br/docs/troubleshooting/) |
| Desinstalar: `remote-harness service uninstall` e depois `remote-harness uninstall` | [O daemon](https://remoteharness.app/pt-br/docs/daemon/#comandos) |

## Stack

| Área | Ferramentas |
|---|---|
| Monorepo | pnpm workspaces, Turborepo, TypeScript (estrito), Biome, Vitest |
| Protocolo | Schemas Zod compartilhados pelo daemon e pelo app — fonte única da verdade |
| Daemon | Node 24, `ws`, Fastify, Pino, Commander, execa, chokidar, fuzzysort, firebase-admin, tsup |
| App | Expo SDK 57, React Native, Expo Router, Zustand, TanStack Query, FlashList, react-native-marked, xterm.js (WebView), expo-secure-store, expo-camera, React Native Firebase |
| Site e serviços | Node e Vite (remoteharness.app em Docker atrás do Traefik), Firebase Cloud Functions (relay de push), um Worker do Cloudflare (endereço do relay) |
| Planejamento | [OpenSpec](https://github.com/Fission-AI/OpenSpec) — toda feature começou como um change numerado, com specs e tasks |

## Estrutura do projeto

```
apps/daemon        Daemon Node: WebSocket para o app, HTTP para os hooks, tmux, transcripts, push
apps/mobile        App Expo (Expo Router, pastas por feature, tema escuro de terminal)
apps/web           remoteharness.app: landing, docs, instaladores, servidor de atualizações, links de instalação (Node em Docker)
apps/push-relay    Cloud Function que envia push pelos daemons sem conta de serviço
apps/push-edge     Worker do Cloudflare em push.remoteharness.app, na frente do relay de push
apps/relay         Relay de conexão (Go): repassa tráfego criptografado de ponta a ponta que ele não consegue ler
packages/protocol  Schemas Zod + tipos do protocolo WebSocket
openspec/          Specs e todos os changes arquivados que construíram o projeto
.docs/             O PRD original (em português, de quando o projeto se chamava Claude Remote)
```

Arquitetura e convenções estão no [CLAUDE.md](CLAUDE.md).

## Desenvolvimento

```bash
pnpm install
pnpm check                                             # typecheck + testes + Biome no monorepo
pnpm --filter @remote-harness/daemon dev start --dev    # daemon do código-fonte em 127.0.0.1
pnpm --filter @remote-harness/mobile ios               # app no simulador iOS (android: emulador)
```

`make` lista os atalhos. Compilar e assinar o app, os alvos do Makefile e os links de instalação, o Firebase nos seus próprios builds, o relay de push, as atualizações pelo ar e o deploy do site estão no [CONTRIBUTING.md → Building and releasing](CONTRIBUTING.md#building-and-releasing) (em inglês).

## Limitações

- O daemon roda no macOS, no Linux e no Windows pelo WSL2; o app roda no iOS e no Android 10+, por enquanto pelo TestFlight e pelo teste do Google Play (ou compilando você mesmo), até as páginas públicas das lojas saírem. No Android os botões Permitir/Negar não aparecem na notificação: toque nela para responder no app.
- As sessões precisam rodar dentro do tmux para serem controláveis; as outras ficam somente leitura até serem retomadas.
- O computador precisa estar acordado. O serviço impede a suspensão por ociosidade enquanto há sessões rodando (`remote-harness keep-awake`), mas o app não consegue acordar um computador que já dormiu: o Wake-on-LAN só funciona na rede do próprio computador, então depende de outro dispositivo sempre ligado ali ([notas de design](docs/design/remote-wake.md), em inglês).
- A troca do modo de permissão lê a status line do Claude Code, então uma mudança na TUI pode exigir a atualização de um rótulo (eles ficam numa única tabela com testes).
- Os pedidos de permissão do Codex, do Gemini CLI, do Kimi CLI e do Qwen Code oferecem só Permitir e Negar; sessões do Gemini CLI não podem começar num worktree nem trocar de modo pelo app, e uma pasta em que o Gemini CLI não confia não roda hooks (as sessões dele ali ficam somente leitura).
- Traduções além de inglês, português do Brasil e espanhol são bem-vindas.

## Contribuindo

Issues e pull requests são bem-vindos! Leia o [CONTRIBUTING.md](CONTRIBUTING.md) (em inglês) para o fluxo de trabalho (OpenSpec, Conventional Commits, `pnpm check`).

## Licença

[MIT](LICENSE) © Marco Filho

<sub>O Remote Harness é um projeto independente, sem afiliação, endosso ou patrocínio da Anthropic, da OpenAI, do Google, da Moonshot AI ou da Alibaba Cloud. "Claude" e "Claude Code" são marcas da Anthropic, PBC; "Codex" é marca da OpenAI; "Gemini" é marca da Google LLC; "Kimi" pertence à Moonshot AI; "Qwen" pertence à Alibaba Cloud.</sub>
