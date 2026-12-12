---
title: Aprovar pedidos de permissão do Claude Code pelo celular
description: Responda pelo celular, iPhone ou Android, aos pedidos de permissão do Claude Code. A notificação com Permitir e Negar, a tela de bloqueio, o widget, a voz e as regras de permitir sempre.
---

O Claude Code para e pergunta antes de rodar um comando ou editar um arquivo para o qual não tem regra, e uma tarefa longa fica esperando ali até alguém responder. Com o Remote Harness o pedido chega ao seu celular, e você responde sem voltar ao computador.

Este guia supõe que o celular está pareado e que a sessão foi aberta com o seu alias. [Usar o Claude Code pelo celular](/pt-br/docs/claude-code-on-your-phone/) cobre os dois.

## Onde o pedido aparece

O pedido aparece em cada um destes lugares. Responda no que estiver à mão:

- **Uma notificação** com **Permitir** e **Negar**. Onde o seu celular não mostra botões, toque na notificação e responda no app. Veja [Notificações e silêncio](/pt-br/docs/using-the-app/#notificacoes-e-silencio).
- **A tela de bloqueio.** No iOS, a Live Activity da sessão ganha Permitir e Negar enquanto um pedido espera. Veja [Status ao vivo](/pt-br/docs/using-the-app/#status-ao-vivo).
- **O app.** A lista de sessões tem no topo uma faixa **Esperando você** com Permitir, Sempre e Negar, e a sessão mostra a ferramenta e o comando ou arquivo em questão. Veja [Permissões](/pt-br/docs/using-the-app/#permissoes).
- **O widget Sessões**, com Negar e Permitir para o pedido mais antigo. Funciona com o app fechado. Veja [Widgets](/pt-br/docs/using-the-app/#widgets).
- **A voz.** Com o modo mãos livres ligado, o app lê o pedido em voz alta e você diz "permitir" ou "negar". Veja [Mãos livres](/pt-br/docs/using-the-app/#maos-livres).

O terminal do computador também continua funcionando. O daemon segura o pedido para o celular por alguns minutos e depois deixa o diálogo do próprio Claude Code assumir, então um pedido sem resposta nunca trava a sessão para sempre.

## Permitir, Negar ou Sempre

**Permitir** e **Negar** respondem só a este pedido. **Sempre** também grava uma regra nas configurações do próprio Claude Code, para o projeto ou para o seu usuário, exatamente como o diálogo do terminal faria.

Ajustes → Permissões → **Regras** lista as regras de "permitir sempre" do computador, e uma regra criada pelo celular pode ser desfeita ali. **Atividade** mostra o que cada aparelho permitiu e negou nos últimos 30 dias. Os dois estão descritos em [Permissões](/pt-br/docs/using-the-app/#permissoes).

## Menos pedidos, e a decisão continua sua

O chip de **modo** de uma sessão troca o modo de permissão do Claude Code: padrão, aceitar edições, plano e auto. O app nunca oferece "bypass permissions", então pelo celular um agente só roda sem supervisão até onde esses modos permitem.

## O que a notificação leva

Uma notificação push leva um título, o perfil e o id da sessão. O status ao vivo acrescenta o nome e a pasta da sessão e o passo atual, como uma ferramenta e um alvo curto, por exemplo o nome base de um arquivo ou o programa de um comando. Nenhum dos dois leva a conversa.

O pedido em si, e a sua resposta, viajam pela conexão que o celular e o computador criptografam de ponta a ponta. Veja [O que sai da sua máquina](/pt-br/docs/security/#o-que-sai-da-sua-maquina).

## Os outros agentes

Os pedidos do Codex CLI, do Gemini CLI, do Kimi CLI e do Qwen Code chegam ao celular do mesmo jeito, com **Permitir** e **Negar**. Nenhum deles tem **Sempre**, e cada um difere nos modos que dá para trocar. Os detalhes estão na seção de cada agente na página do daemon: [Codex](/pt-br/docs/daemon/#perfis-do-codex), [Gemini CLI](/pt-br/docs/daemon/#perfis-do-gemini-cli), [Kimi CLI](/pt-br/docs/daemon/#perfis-do-kimi-cli) e [Qwen Code](/pt-br/docs/daemon/#perfis-do-qwen-code).

## Se a notificação não chega

Confira se o app pode enviar notificações e se o perfil ou a sessão não está silenciado. Veja [O push não chega](/pt-br/docs/troubleshooting/#o-push-nao-chega).
