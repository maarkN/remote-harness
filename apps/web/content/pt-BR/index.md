---
title: Documentação
description: Como instalar, parear, usar e resolver problemas do Remote Harness.
---

O Remote Harness permite acompanhar e comandar, pelo celular, sessões do Claude Code, do Codex, do Gemini CLI, do Kimi CLI e do Qwen Code que rodam no tmux do seu próprio computador, de qualquer lugar e com criptografia de ponta a ponta. Estas páginas cobrem o lado de quem usa; o código, a arquitetura e as especificações estão no [repositório](https://github.com/maarkN/remote-harness).

## Páginas

- [Como ele se compara](/pt-br/docs/compare/): o Remote Harness ao lado do Remote Control do Claude Code e do SSH com tmux, e quando outra opção serve melhor.
- [Primeiros passos](/pt-br/docs/getting-started/): requisitos, a instalação de uma linha no macOS, Linux e Windows (WSL2), o app, o pareamento.
- [Usando o app](/pt-br/docs/using-the-app/): lista de sessões, conversa, prompts, permissões, terminal, sessões e worktrees, status ao vivo, notificações, perfis e OpenRouter, ajustes.
- [Usar o Claude Code pelo celular](/pt-br/docs/claude-code-on-your-phone/): um guia que vai de nada instalado até uma sessão que você comanda pelo celular.
- [Aprovar pedidos de permissão do Claude Code pelo celular](/pt-br/docs/claude-code-permissions-on-your-phone/): um guia de todos os lugares em que um pedido aparece, e das regras de permitir sempre.
- [Usar o Codex CLI pelo celular](/pt-br/docs/codex-on-your-phone/): um guia para adicionar um perfil do Codex e do que muda em relação ao Claude Code.
- [O daemon](/pt-br/docs/daemon/): comandos da CLI, o arquivo de configuração, o serviço em segundo plano, atualizações e canais, o ícone na bandeja, logs.
- [Servidor na nuvem](/pt-br/docs/cloud-server/): rodar o daemon numa VM na nuvem (AWS, DigitalOcean, GCP, Oracle): portas e firewalls, o serviço sem login, o terminal por SSH, conexões instáveis.
- [Segurança e privacidade](/pt-br/docs/security/): o que o daemon pode fazer, o que sai da sua máquina, chaves e pareamento, como relatar um problema.
- [Solução de problemas](/pt-br/docs/troubleshooting/): conexão, relay, push, suspensão, sessões somente leitura, WSL, versões diferentes.
- [Contribuindo](/pt-br/docs/contributing/): como o projeto é construído e como ajudar.

## Começo rápido

1. No computador: `curl -fsSL https://remoteharness.app/install | bash` (Windows: `irm https://remoteharness.app/install | iex` no PowerShell).
2. Instale o app no celular e escaneie o QR code que a instalação mostra no fim.
3. Rode o seu alias (por exemplo `trabalho`) em vez de `claude`. A sessão aparece no celular, totalmente controlável.
