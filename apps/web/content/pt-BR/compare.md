---
title: Como ele se compara
description: O Remote Harness ao lado do Remote Control do Claude Code e do SSH com tmux. Quais agentes, qual conta, por onde a sessão passa, notificações, e quando outra opção serve melhor.
---

O Remote Harness é uma das formas de alcançar um agente de código pelo celular. Esta página o coloca ao lado das duas que quem usa o Claude Code já tem: o **Remote Control**, que faz parte do Claude Code, e um **cliente SSH com tmux**.

Cada afirmação sobre o Remote Control tem o link do trecho da documentação da Anthropic de onde ela vem, e [Fontes](#fontes) diz o dia em que ela foi lida. Produtos mudam: siga os links para saber o que vale hoje.

## Lado a lado

| | Remote Harness | Remote Control | Cliente SSH com tmux |
| --- | --- | --- | --- |
| **Agentes** | Claude Code, Codex CLI, Gemini CLI, Kimi CLI e Qwen Code, e o Claude Code pelo OpenRouter. | Sessões do Claude Code ([visão geral](https://code.claude.com/docs/en/remote-control)). Não funciona com Amazon Bedrock, Agent Platform do Google Cloud ou Microsoft Foundry, nem quando `ANTHROPIC_BASE_URL` aponta para outro host, como um gateway de LLM ([requisitos](https://code.claude.com/docs/en/remote-control#requirements)). | Qualquer coisa que rode num terminal. |
| **Conta** | Nenhuma própria. Cada agente mantém o login que já tem no computador. | Um plano Pro, Max, Ultra, Team ou Enterprise, com login pelo claude.ai. Chaves de API não são aceitas ([requisitos](https://code.claude.com/docs/en/remote-control#requirements)). | Um login SSH no computador. |
| **Por onde a sessão passa, e quem consegue ler** | O caminho direto em casa, o relay de conexão fora dela. É criptografada de ponta a ponta entre o celular e o daemon: o relay repassa o que não consegue ler, e nenhum servidor guarda a sessão. | A API da Anthropic, por TLS. Enquanto está conectado, a transcrição (suas mensagens, as respostas do Claude e a atividade das ferramentas) fica guardada nos servidores da Anthropic ([conexão e segurança](https://code.claude.com/docs/en/remote-control#connection-and-security)). | SSH, criptografado entre o celular e o computador. O computador precisa estar acessível: a mesma rede, uma VPN ou uma porta redirecionada. |
| **Notificações** | Um push quando uma sessão precisa de permissão, faz uma pergunta ou termina um turno. Vai só para os celulares que você pareou e nunca leva o conteúdo. Dá para silenciar um perfil ou uma sessão e responder a um pedido de permissão na própria notificação. | Um push quando uma tarefa longa termina ou o Claude precisa de uma decisão, pelo app Claude. Dois interruptores de liga e desliga, sem configuração por evento ([notificações push no celular](https://code.claude.com/docs/en/remote-control#mobile-push-notifications)). | Nenhuma. |
| **No celular** | O app Remote Harness para iOS e Android: as sessões de todos os perfis numa lista, a conversa, os pedidos de permissão e o terminal bruto. | O claude.ai/code num navegador, ou o app Claude para iOS e Android ([conectar de outro dispositivo](https://code.claude.com/docs/en/remote-control#connect-from-another-device)). Mostra a conversa enquanto acontece e um diff das suas alterações ([o que os dispositivos conectados veem](https://code.claude.com/docs/en/remote-control#what-connected-devices-see)). | Um app de terminal: a interface do próprio agente, digitada no teclado do celular. |

Com qualquer um dos três a sessão roda no seu próprio computador, que precisa ficar ligado (sobre o Remote Control, veja [a visão geral dele](https://code.claude.com/docs/en/remote-control)), e o agente continua falando com o provedor do modelo dele, como quando você está no computador. A tabela trata do caminho entre o computador e o celular.

A tabela só tem linhas em que os dois lados têm fonte. O Remote Harness também:

- mostra todos os perfis de um computador numa lista, como duas contas do Claude Code e um perfil do Codex ([Perfis e OpenRouter](/pt-br/docs/using-the-app/#perfis-e-openrouter)), e pareia com mais de um computador ([Lista de sessões](/pt-br/docs/using-the-app/#lista-de-sessoes));
- é de código aberto, sob a licença MIT, e o relay de conexão pode ser o seu ([Hospedar o próprio relay de conexão](/pt-br/docs/daemon/#hospedar-o-proprio-relay-de-conexao)).

## Outros apps para agentes de código

Outros apps também põem um agente de código no celular. Esta página não os lista nem compara os recursos deles, porque uma tabela assim logo ficaria desatualizada. Estas são as perguntas que os diferenciam, com as respostas do Remote Harness:

- **Onde a sessão roda?** No seu próprio computador, no tmux.
- **Quem consegue ler no caminho até o celular?** Ninguém. É criptografada de ponta a ponta, e o relay de conexão só repassa o que não consegue ler: veja [Segurança e privacidade](/pt-br/docs/security/).
- **Que conta ele pede?** Nenhuma própria.
- **Quais agentes ele comanda?** Claude Code, Codex CLI, Gemini CLI, Kimi CLI e Qwen Code.
- **Dá para ler o código e rodar todas as partes por conta própria?** Sim. O código tem licença MIT, o relay de conexão pode ser o seu e o push pode passar pelo seu próprio projeto do Firebase.

## Quando outra opção serve melhor

- **O Remote Control**, se você só usa o Claude Code, num dos planos acima, e não quer instalar mais nada no computador. Ele faz parte do Claude Code: você liga com `/remote-control` e abre a sessão no claude.ai/code ou no app Claude ([iniciar uma sessão do Remote Control](https://code.claude.com/docs/en/remote-control#start-a-remote-control-session)).
- **Um cliente SSH com tmux**, se você quer um terminal completo e já tem como entrar: uma VPN, ou você nunca sai da rede do computador. Não há nada para instalar além do SSH.

O Remote Harness serve quando você usa mais de um agente ou mais de uma conta, quer um app feito para o celular com notificações que dá para responder, e quer o caminho até o celular criptografado de ponta a ponta, sem nada guardado no meio.

## Fontes

O que esta página diz sobre o Remote Control vem da documentação da Anthropic, [Remote Control](https://code.claude.com/docs/en/remote-control), lida em 2026-12-12. O Remote Harness é um projeto independente, sem vínculo com a Anthropic.
