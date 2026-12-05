---
title: Usando o app
description: Lista de sessões, conversa, prompts, permissões, terminal, sessões e worktrees, status ao vivo, notificações, perfis e OpenRouter, ajustes.
applies: 0.7+
---

## Lista de sessões

A tela inicial lista as sessões de todos os perfis do computador pareado, da atividade mais recente para a mais antiga (o chip de ordenação troca para agrupamento por estado). Cada linha mostra o selo do agente, o título, a pasta e a branch, o estado (`rodando`, `esperando`, `parada`, `encerrada`) e a etiqueta do perfil; os chips filtram por perfil. Uma faixa **Esperando você** no topo reúne os pedidos de permissão, com Permitir, Sempre e Negar ali mesmo. Deslize uma linha para as ações rápidas (encerrar ou retomar, silenciar, fixar); segure ou toque no menu da linha para o resto (copiar o caminho, ocultar uma sessão encerrada, limpar o worktree dela). Sessões que dividem um checkout git com outra sessão ao vivo ficam marcadas, porque podem atropelar os arquivos uma da outra.

A busca filtra as sessões por título e pasta e também procura dentro das conversas: uma seção **Nas conversas** abaixo das sessões lista os prompts, respostas e saídas de ferramenta que têm todas as palavras digitadas, com elas destacadas. Os resultados salvos neste aparelho aparecem na hora, mesmo offline; os do computador chegam em seguida. Toque num para abrir a sessão direto naquele trecho.

A linha sob o título mostra o computador e quantas sessões ele tem; toque no nome para trocar para outro computador pareado ou adicionar um. "via relay" ali quer dizer que o app o alcança pelo relay de conexão: em casa ele passa sozinho para o caminho direto, sem perder a conversa. As notificações continuam chegando de todos os computadores pareados, e tocar numa abre no computador dela. O botão `+` abre uma sessão nova.

## Conversa

Abra uma sessão para ler a conversa enquanto acontece: prompts, o texto do agente em Markdown, o raciocínio, as chamadas de ferramenta com seus resultados, diffs e imagens, paginados até o começo. Sob o cabeçalho, a primeira linha de contexto mostra o selo do agente, o perfil, a pasta (toque para os detalhes da sessão), o estado e o modo de permissão; a segunda mostra o modelo (com o nível de esforço), o provedor quando o perfil tem um, a branch, o uso da janela de contexto e os limites de uso da conta. Toque nela para ver os números.

**Histórico da conversa** (no menu) lista os seus prompts do mais recente para o mais antigo e salta para um deles. **Buscar na conversa** abre uma barra de busca com o número de resultados e setas para cima e para baixo que vão ao resultado anterior (mais antigo) e ao próximo (mais novo), carregando páginas antigas quando preciso. **Seguir a saída** mantém a tela no fim enquanto o agente trabalha; role para cima para pausar.

## Enviando prompts

Digite no compositor e envie. Enquanto o agente está ocupado o prompt entra na fila e é entregue em ordem quando o turno termina; o cartão **Fila** deixa editar, reordenar, remover ou enviar um item agora. Segure o botão de enviar (ou pressione ⌘⏎ com um teclado) para enviar na hora, como Ctrl+Enter no terminal.

O que você digita fica como rascunho da sessão: saia da sessão, abra outra ou feche o app, e ele estará lá quando você voltar, com as fotos. A lista de sessões marca as linhas com rascunho (**Rascunho:** e o começo do texto). Enviar limpa o rascunho; esvaziar o campo o descarta. Os rascunhos ficam só no celular e expiram depois de 7 dias.

- `@` completa arquivos do projeto, `/` completa os comandos de barra do agente. No Claude Code a lista traz os comandos nativos e as skills e comandos do projeto (`.claude/skills`, `.claude/commands`), do perfil da sessão (`skills/` e `commands/` na pasta de configuração dele, que o cabeçalho **Perfil** mostra, como `Perfil · ~/.claude`; pastas em symlink incluídas) e dos plugins instalados no perfil. Um perfil com pasta própria tem skills pessoais próprias: uma skill em `~/.claude/skills` não aparece numa sessão de um perfil cuja pasta é `~/.claude-work`. Os outros agentes somam aos comandos nativos as próprias skills e comandos, das pastas que o CLI deles lê (*projeto* é a pasta da sessão):
  - **Codex**: skills em `skills/` da pasta do perfil (`~/.codex`), em `~/.agents/skills` e em `.agents/skills` ou `.codex/skills` do projeto, até a raiz do repositório. O Codex roda uma skill a partir de uma menção, então a lista insere `$nome` em vez de `/nome`.
  - **Gemini CLI**: comandos personalizados (`*.toml`) em `commands/` da pasta do perfil e em `.gemini/commands` do projeto, nomeados pela pasta (`git/commit.toml` vira `/git:commit`). As skills do Gemini não entram na lista: o próprio modelo as escolhe.
  - **Kimi CLI**: skills como `/skill:nome` (uma skill de fluxo também como `/flow:nome`), de `~/.kimi/skills`, `~/.claude/skills`, `~/.codex/skills` e `~/.config/agents/skills` (ou `~/.agents/skills`), e das mesmas pastas na raiz do projeto.
  - **Qwen Code**: comandos personalizados (`*.md`, ou o antigo `*.toml`) e skills em `commands/` e `skills/` da pasta do perfil (`~/.qwen`), em `~/.agents/skills` e em `.qwen/` e `.agents/skills` do projeto.
- O botão da câmera anexa fotos; o microfone dita no aparelho (escolha o idioma em Ajustes → Voz).
- **Mostrar atalhos de teclado** (menu) acrescenta uma barra com Esc, Ctrl+C, as setas, Tab e Enter para os menus do próprio agente.

## Permissões

Quando o agente pede permissão, o app mostra a ferramenta e o comando ou arquivo, com **Permitir**, **Negar** e **Sempre**. O "Sempre" grava uma regra nas configurações do agente, para o projeto ou para o seu usuário, exatamente como o diálogo do terminal faria; Ajustes → Permissões → **Regras** lista todas as regras de "permitir sempre" do computador: as criadas por um aparelho podem ser desfeitas, e as que você escreveu no computador só podem ser apagadas ali, depois do Face ID ou da senha do aparelho (um backup do arquivo de configurações fica ao lado). **Atividade** mostra o que cada aparelho permitiu, negou, desfez e apagou nos últimos 30 dias, nunca o input da ferramenta. No computador, `remote-harness rules list`, `remote-harness rules undo <id>` e `remote-harness approvals list` fazem o mesmo. O daemon espera a sua resposta por alguns minutos antes de deixar o diálogo do terminal assumir, então um pedido sem resposta nunca trava a sessão para sempre. Quando o agente faz uma pergunta com opções, as opções aparecem também.

O chip de **modo** troca o modo de permissão: padrão, aceitar edições, plano e auto. O app nunca oferece "bypass permissions".

## Terminal bruto

**Ver terminal** (menu, ou o botão de terminal no cabeçalho) mostra o próprio painel do tmux, para menus e tudo o que a visão estruturada não cobre, com a mesma barra de teclas. Sessões somente leitura (sem painel do tmux) não aceitam digitação.

## Rodar um comando

**Rodar comando…** (menu da sessão) roda um comando de shell na pasta da sessão no computador, como o `!` do Claude Code, e mostra a saída ao vivo: `git status`, `ls`, `pnpm test`. O campo aceita várias linhas (Return adiciona uma; Rodar, ou ⌘↩ com teclado, executa): elas rodam em ordem e param na primeira que falhar, então uma sequência copiada da conversa (`cd app`, `yarn install`, `yarn dev`) pode ser colada como está. O app confirma antes de cada comando; **Parar** encerra, **Copiar saída** copia e **Adicionar ao prompt** coloca o comando e a saída no composer como bloco de código para o agente, sem enviar. Toque e segure um comando na conversa (uma chamada da ferramenta Bash, ou um bloco de código `sh` / `bash`) para **Copiar** e **Rodar no computador**, que abre a folha com esse comando preenchido. Fica desligado até você rodar `remote-harness commands on` no computador; os comandos têm limite de tempo e de saída, e nada interativo funciona (não há entrada pelo teclado).

## Revisando alterações

**Revisar alterações** (menu da sessão) lista os arquivos do checkout (ou worktree) da sessão que diferem do `HEAD`: adicionados, modificados, apagados, renomeados e não rastreados, com as contagens `+adicionadas −removidas`, sem perguntar ao agente. Toque num arquivo para ver o diff; lockfiles, arquivos gerados (`dist/`, `*.generated.ts`) e diffs grandes começam recolhidos, arquivos binários só dizem "binário alterado", e diffs longos carregam 2.000 linhas por vez com **Mostrar o resto**. A lista se atualiza enquanto a sessão trabalha e ao puxar, faça a sessão o que fizer.

Na mesma tela dá para fechar o ciclo: desmarque os arquivos que ficam de fora, escreva a mensagem do commit ou toque em **Gerar** (o próprio Claude Code da sessão a escreve a partir do diff, com um modelo pequeno e sem ferramentas), depois **Commitar**, **Push** e **Abrir PR**. Cada um mostra antes o que vai tocar: os arquivos, o branch e o remoto. No branch padrão o commit oferece criar um branch novo antes, com o nome tirado da mensagem; um push direto em `main` ou `master` recebe um aviso. **Abrir PR** usa o `gh` quando ele está instalado no computador (título e descrição também podem ser gerados); sem ele, **Push e comparar** faz o push e abre a página "compare & open PR" do GitHub. Enquanto o agente trabalha esses botões esperam por ele, com um **Fazer mesmo assim** depois de um aviso. São operações fixas do daemon, não comandos de shell, então funcionam com `remote-harness commands` desligado.

## Subagentes

Enquanto o agente delega trabalho, o menu do cabeçalho mostra **Subagentes (N · M rodando)**; a planilha lista cada um com descrição, estado, contagem de ferramentas e horário de início, além das tarefas em segundo plano.

## Abrir, retomar e encerrar sessões

**Nova sessão** (o botão `+`) pede o perfil, o modelo quando o perfil tem um provedor, e o diretório: digite com autocompletar, navegue pelas pastas ou escolha uma recente (com a branch e quantas vezes foi usada na semana). Ative **Cópia isolada (git worktree)** para abrir o Claude Code com `--worktree`: ele trabalha numa branch própria em `<repo>/.claude/worktrees/<nome>`, e duas sessões podem dividir um repositório sem se tocar. A cópia mantém as permissões locais do projeto: o Claude Code lê no worktree o `.claude/settings.local.json` do checkout principal (ou o copia), e copia os arquivos ignorados pelo git listados em `.worktreeinclude` na raiz do repositório (sintaxe do gitignore, ex.: `.env`). A tela lista sob a chave o que vai junto. Abrir num checkout que outra sessão ao vivo já usa pede confirmação antes. Um **Nome** opcional (com a branch e nomes de sessões recentes como sugestões) vira o título da sessão na hora, o `--name` do Claude Code e o nome do worktree quando a cópia isolada está ligada.

**Retomar** reabre uma sessão encerrada ou somente leitura dentro do tmux, com o mesmo histórico. **Encerrar** termina a sessão; quando ela rodou num worktree, o app oferece apagar só se estiver limpo e enviado, fazer commit e push antes, ou descartar o trabalho, perguntando duas vezes antes de descartar qualquer coisa.

**Retomar no computador**: uma sessão aberta pelo app é uma sessão comum do agente, então dá para continuá-la num terminal do computador depois que o primeiro prompt foi enviado (antes disso o agente ainda não gravou nenhuma conversa para reabrir). Use o alias do perfil da sessão, na pasta da sessão ou, numa sessão de worktree, na raiz do repositório: `work --resume` abre o seletor daquele perfil. O `claude -r` puro só enxerga o perfil padrão (`~/.claude`); a sessão de um perfil com pasta própria só aparece pelo alias dele. Os **Detalhes da sessão** trazem o comando exato, `cd <pasta> && <alias> --resume <id>` (com os argumentos de cada agente), com um botão Copiar.

## Prompts agendados

Ajustes → Sessões → **Prompts agendados** deixa o computador enviar um prompt pelo próprio relógio, com o app fechado: uma vez numa data e horário, ou todo dia num horário nos dias da semana que você escolher (os horários seguem o relógio do computador). O prompt vai para uma sessão aberta (entra na fila enquanto ela está ocupada, como qualquer prompt) ou abre uma nova sessão numa pasta com um perfil, opcionalmente numa cópia isolada e com um nome; **Usar um modelo…** preenche a partir dos seus modelos de prompt, e o menu Mais opções de uma sessão tem **Agendar um prompt…** com essa sessão como destino. O celular recebe uma notificação quando um agendamento rodou ou falhou, com o título do agendamento e nunca o prompt. Uma execução que o computador perdeu (dormindo, daemon parado por mais de cinco minutos) não roda atrasada: o agendamento mostra **Perdido** com **Rodar agora**, e você decide. Precisa de um computador atualizado para esta versão.

## Status ao vivo

No iOS, uma sessão em andamento mostra uma Live Activity na tela de bloqueio e na Dynamic Island com o badge do agente (Claude Code, Codex…), o estado, o passo atual e o tempo decorrido; um pedido de permissão acrescenta os botões Permitir e Negar, e quando o turno termina o cartão diz quanto ele levou ("Concluído após 12 min"). No Android é uma notificação silenciosa sem botões: toque para responder no app. Nunca leva a conversa. Desligue em Ajustes → Notificações → Status ao vivo.

## Widgets

Adicione o widget **Sessões** para ver o computador ativo sem abrir o app. No iOS: pequeno (quantas sessões esperam você e quantas estão trabalhando), médio (até três sessões, a permissão pendente primeiro, com Negar e Permitir para o pedido mais antigo) e na tela de bloqueio (as contagens e seus limites de uso de 5 horas e semanal). No Android: um widget pequeno e um médio na tela inicial com o mesmo conteúdo. Negar e Permitir funcionam com o app fechado; tocar numa sessão abre ela. Os widgets mostram quando foram atualizados: o app os atualiza enquanto está aberto, e o computador manda um push sem conteúdo nenhum que faz o celular buscar o estado novo pela própria conexão criptografada, então os títulos das sessões nunca passam por um push.

## Notificações e silêncio

As notificações push avisam quando uma sessão precisa de permissão, termina um turno ou faz uma pergunta; levam um título, o perfil e o id da sessão, nunca o conteúdo. Ajustes → Notificações tem o interruptor deste celular, um botão de teste e o interruptor do status ao vivo. Silencie um perfil ou uma sessão pela linha dela ou pelo menu da sessão; a linha **Silenciados** nos Ajustes lista tudo o que está silenciado.

A notificação de uma sessão que terminou ou está esperando tem ações: **Responder** (digite, ou dite pelo microfone do teclado), **Responder por voz** (abre a sessão já gravando e envia quando você termina), **Interromper** (Escape) e, quando há prompts na fila, **Enviar o próximo da fila**. As notificações de permissão continuam só com Permitir e Negar. Toda ação pede o celular desbloqueado, e a resposta vai do celular direto para o computador pela conexão criptografada, nunca pelo relay de push. No Android as ações vêm com as builds do app a partir desta versão; builds antigas mostram a notificação simples.

## Mãos livres

Para quando as mãos e os olhos estão ocupados (de bicicleta, andando), ligue **Mãos livres** no menu Mais opções de uma sessão. O campo de mensagem vira uma barra grande com **Falar**, **Repetir** e **Sair**, e a tela fica acesa. O app lê em voz alta o fim de cada resposta (sem código), cada permissão ("… Diga permitir ou negar.") e cada pergunta com as opções numeradas, e então escuta: diga **permitir** ou **negar**, o **número da opção**, **repetir** ou **parar**. Toque em Falar para dizer uma mensagem: ela é lida de volta e só é enviada depois que você diz **sim**. Planos e pedidos esperando no terminal são avisados, mas respondidos na tela. Os comandos são entendidos no idioma de transcrição (Ajustes → Voz); a voz usa o idioma do app. Continua funcionando quando você sai da sessão, bloqueia o celular ou troca de app: no iOS a tela bloqueada mostra um cartão de reprodução ("Mãos livres ligado") cujo botão de pausa desliga o modo, e o botão play/pause de um fone funciona como Falar; no Android fica uma notificação com o botão **Parar** enquanto o modo está ligado. Em segundo plano uma sessão silenciada não é lida, e depois de 30 minutos sem nada para ler ou ouvir o modo se desliga sozinho, avisando. A parte com a tela bloqueada precisa de uma build do app a partir desta versão; em builds antigas o mãos livres funciona com o app aberto.

## Siri e Atalhos

No iOS 16 ou mais novo, a Siri e o app Atalhos agem no computador ativo sem você tocar no app: **Responder a uma sessão** ("Responder no Remote Harness", depois dite a mensagem; ela vai para a sessão que precisa de você, ou para a que você disser), **Responder à permissão pendente** ("Responder ao Remote Harness": a Siri lê o que a permissão mais antiga pede e confirma antes de permitir ou negar) e **O que está esperando** ("O que está esperando no Remote Harness"). Perguntas e planos continuam precisando do app. Toda ação pede o celular desbloqueado e vai direto para o computador pela conexão criptografada. Com o app fechado, a Siri pede para continuar no Remote Harness (iOS 17 ou mais novo) e termina lá. Os títulos das sessões oferecidos à Siri ficam no celular.

## Google Assistente e atalhos

No Android, o Google Assistente pode abrir o Remote Harness para três coisas: **enviar uma mensagem** ("Enviar uma mensagem no Remote Harness dizendo rode os testes"; diga o título de uma sessão, ou ela vai para a que precisa de você), **permitir ou negar a permissão pendente** ("Negar a permissão no Remote Harness") e **ver o que está esperando**. O app abre no computador ativo e pede que você toque em Enviar, Permitir ou Negar antes de qualquer coisa sair; qualquer app ou página pode abrir esses links, então nada é enviado sem esse toque. Toque e segure o ícone do app para ver atalhos das suas sessões ativas mais recentes, prontas para digitar.

As App Actions precisam do Google Assistente (celulares em que o Gemini o substituiu podem não executá-las), e as frases próprias para permissões e "o que está esperando" podem ser entendidas só em inglês em alguns idiomas do Assistente. Os atalhos e a tela de confirmação funcionam em todas as versões do Android que o app suporta.

## Perfis e OpenRouter

Um perfil é uma conta do Claude Code, ou seja um `CLAUDE_CONFIG_DIR`, com nome, cor e alias. Um perfil também pode rotear o Claude Code pelo **OpenRouter**: as linhas dele mostram um chip tracejado `via OpenRouter`, **Nova sessão** ganha uma linha **Modelo** com um seletor pesquisável (tamanho do contexto, preços por milhão de tokens, suporte a ferramentas, raciocínio e cache, créditos restantes), e **Trocar modelo…** no menu da sessão troca uma sessão em andamento. A chave fica no computador: veja [o daemon](/pt-br/docs/daemon/#perfis-e-openrouter).

Um perfil também pode rodar o **Codex** (selo `cx`, verde): as sessões dele mostram o perfil de permissões (somente leitura, workspace, acesso total) no lugar do chip de modo, onde você alterna entre somente leitura e workspace, chamadas `exec(…)` e `apply_patch(…)` com saída e diff, e aprovações com Permitir / Negar. Veja [Perfis do Codex](/pt-br/docs/daemon/#perfis-do-codex).

Um perfil também pode rodar o **Gemini CLI** (selo `gm`, rosa): as sessões dele mostram comandos de shell, edições e buscas em arquivos como as do Claude Code, e aprovações com Permitir / Negar, respondidas no próprio diálogo do Gemini no terminal. Veja [Perfis do Gemini CLI](/pt-br/docs/daemon/#perfis-do-gemini-cli).

Um perfil também pode rodar o **Kimi CLI** (selo `ki`, azul): as sessões dele mostram comandos de shell, edições e buscas em arquivos como as do Claude Code, e aprovações com Permitir / Negar, respondidas no próprio painel de aprovação do Kimi no terminal. Veja [Perfis do Kimi CLI](/pt-br/docs/daemon/#perfis-do-kimi-cli).

Um perfil também pode rodar o **Qwen Code** (selo `qw`, violeta): as sessões dele mostram comandos de shell, edições e buscas em arquivos como as do Claude Code, e aprovações com Permitir / Negar. Veja [Perfis do Qwen Code](/pt-br/docs/daemon/#perfis-do-qwen-code).

## Ajustes

- **Máquina**: a conexão e o caminho (direto ou via relay), o nome da máquina (um apelido à sua escolha, senão o hostname), a versão do daemon e **Esquecer esta máquina**.
- **Computadores**: todos os computadores pareados; trocar, renomear neste aparelho, esquecer ou adicionar outro.
- **Aparelhos**: os celulares e tablets pareados com este computador e quando cada um foi visto por último. **Adicionar aparelho** mostra um código de pareamento de uso único (QR e link, válido por 5 minutos) para escanear com o outro aparelho; **Revogar** desconecta um na hora, e ele precisa parear de novo.
- **Aparência**: Sistema, Escuro, Claro, Dracula, Catppuccin Mocha e Catppuccin Latte.
- **Idioma**: Mesmo do celular, Português (Brasil), English (US) ou Español, aplicado na hora (a primeira abertura pergunta antes do pareamento). Os textos que vêm do computador, como notificações e a instalação, ficam no idioma escolhido na configuração dele.
- **Perfis**: cada perfil com agente, alias, pasta de config, interruptor de notificações e, com provedor, o provedor, o modelo padrão e os créditos.
- **Notificações**: push para este celular, teste, status ao vivo, os perfis e sessões silenciados.
- **Voz**: o idioma da transcrição.
- **App**: versão, atualizações over-the-air e o canal delas, **Verificar atualizações**, **Documentação**.
- **Relatórios de erro**: enviar automaticamente, perguntar sempre (padrão) ou nunca, e **Relatar um problema** (descreva o bug, anexe um print, fotos, vídeos, um áudio e, se quiser, os logs do computador já limpos, veja exatamente o que será enviado e envie, compartilhe ou abra uma issue no GitHub). **Balançar para relatar um problema** (ligado por padrão) mostra um botão por alguns segundos quando você balança o celular; ele abre o relato com um print da tela em que você estava. Os relatórios de erro nunca levam o conteúdo das suas sessões (o que você anexa a um relato de problema pode mostrar); veja a [política de privacidade](/pt-br/docs/privacy/).

## iPad e teclados

Num iPad (ou qualquer tela larga) a lista e a conversa ficam lado a lado, e um painel de inspeção guarda o terminal, os subagentes e os detalhes da sessão. Com um teclado físico, ⌘⏎ envia agora, Enter envia ou quebra a linha conforme o ajuste do compositor, e os atalhos aparecem nas dicas de teclas.
