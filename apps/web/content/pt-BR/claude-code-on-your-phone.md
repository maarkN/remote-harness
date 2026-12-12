---
title: Usar o Claude Code pelo celular
description: Acompanhe e comande pelo celular, iPhone ou Android, as sessões do Claude Code que rodam no seu próprio computador. Instale, pareie, abra uma sessão com o seu alias e veja o que o celular faz.
---

O Claude Code continua rodando num terminal do seu computador. O Remote Harness põe essa mesma sessão no celular: você lê a conversa enquanto ela acontece, responde aos pedidos de permissão e manda o próximo prompt. Este guia vai de nada instalado até uma sessão que você comanda pelo celular.

## O que você precisa

- Um computador em que o Claude Code já funciona: macOS, Linux, ou Windows pelo WSL2.
- Um iPhone ou iPad (iOS 17+) ou um celular Android (Android 10+).

O instalador adiciona o que faltar no computador. A lista completa está em [Requisitos](/pt-br/docs/getting-started/#requisitos).

## 1. Instale no computador

No macOS ou no Linux:

```bash
curl -fsSL https://remoteharness.app/install | bash
```

No Windows, no PowerShell (ele instala o WSL2 quando falta):

```powershell
irm https://remoteharness.app/install | iex
```

O instalador termina numa configuração guiada. Ela encontra as suas contas do Claude Code e pergunta um **alias** para cada uma: um comando curto, como `work`, que você vai digitar no lugar de `claude`. Depois ela instala o serviço em segundo plano e mostra um QR code.

As opções do instalador e as outras formas de instalar estão em [Instalar no computador](/pt-br/docs/getting-started/#instalar-no-computador).

## 2. Instale o app e pareie

Instale o app no celular pelos links de [Instalar o app](/pt-br/docs/getting-started/#instalar-o-app). Abra o app e escaneie o QR code que a configuração está mostrando. O computador mostra então um código de confirmação de 6 dígitos: digite no celular, e os dois estão pareados.

Se o QR code sumiu, rode `remote-harness pair` para ter outro. Cada código vale uma vez, por 5 minutos. O que o pareamento faz, e como parear outro celular, está em [Parear o celular](/pt-br/docs/getting-started/#parear-o-celular).

## 3. Abra uma sessão com o seu alias

Abra um terminal novo, para que ele encontre o alias. Na pasta do seu projeto, rode o alias onde você rodaria `claude`, com os mesmos argumentos:

```bash
work
```

O Claude Code abre dentro do tmux, e a sessão aparece no app. Uma sessão aberta com o `claude` puro também aparece, mas somente leitura: toque em **Retomar** no app para reabri-la dentro do tmux. O que o alias faz está em [Atalhos e aliases](/pt-br/docs/daemon/#atalhos-e-aliases).

## O que dá para fazer pelo celular

- **Ler a conversa** enquanto ela acontece: prompts, respostas, chamadas de ferramenta e diffs. Veja [Conversa](/pt-br/docs/using-the-app/#conversa).
- **Mandar prompts.** Eles ficam na fila enquanto o Claude Code está ocupado, e `@` completa arquivos e `/` completa comandos. Veja [Enviando prompts](/pt-br/docs/using-the-app/#enviando-prompts).
- **Responder a pedidos de permissão**, no app ou na notificação. Veja [Aprovar pedidos de permissão do Claude Code pelo celular](/pt-br/docs/claude-code-permissions-on-your-phone/).
- **Abrir, retomar e encerrar sessões** em qualquer pasta do computador. Veja [Abrir, retomar e encerrar sessões](/pt-br/docs/using-the-app/#abrir-retomar-e-encerrar-sessoes).
- **Abrir o próprio terminal**, para os menus do Claude Code. Veja [Terminal bruto](/pt-br/docs/using-the-app/#terminal-bruto).

## Fora de casa

Nada muda, e não há nada para configurar: sem VPN e sem porta para abrir. Em casa o app chega ao computador direto. Fora dela ele passa por um relay de conexão, que repassa o tráfego sem conseguir lê-lo, porque o celular e o computador o criptografam de ponta a ponta.

Se conecta em casa mas não fora, veja [O celular não alcança o computador fora de casa](/pt-br/docs/troubleshooting/#o-celular-nao-alcanca-o-computador-fora-de-casa).

## Limites

- **O computador precisa estar acordado.** O app não consegue acordá-lo. O serviço impede o computador de suspender por inatividade enquanto uma sessão trabalha, mas um notebook ainda suspende quando a tampa fecha. Veja [O computador suspende ou bloqueia](/pt-br/docs/troubleshooting/#o-computador-suspende-ou-bloqueia).
- **As sessões rodam no tmux**, abertas com o seu alias. Qualquer outra sessão fica somente leitura até você retomá-la.
- **O app nunca oferece "bypass permissions".** Os modos que ele oferece estão em [Permissões](/pt-br/docs/using-the-app/#permissoes).

Cada conta do Claude Code é um perfil com o seu próprio alias, e todas aparecem numa lista só. Para o Codex CLI, veja [Usar o Codex CLI pelo celular](/pt-br/docs/codex-on-your-phone/).
