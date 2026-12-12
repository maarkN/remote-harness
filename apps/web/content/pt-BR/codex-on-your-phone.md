---
title: Usar o Codex CLI pelo celular
description: Acompanhe e comande pelo celular, iPhone ou Android, as sessões do Codex CLI da OpenAI que rodam no seu próprio computador. Adicione um perfil do Codex, confie nos hooks e veja o que funciona pelo celular.
---

O Remote Harness comanda o Codex CLI como comanda o Claude Code: a sessão roda no tmux do seu computador, e o celular a mostra. Este guia adiciona o Codex a um computador em que o Remote Harness já está instalado e pareado.

Começando do zero? Faça antes os passos 1 e 2 de [Usar o Claude Code pelo celular](/pt-br/docs/claude-code-on-your-phone/). A configuração que eles rodam oferece a sua pasta do Codex quando o Codex já a usou, e daí você pode ir direto ao passo 2 daqui.

## 1. Adicione um perfil do Codex

Um perfil diz ao daemon qual agente rodar e onde estão os arquivos dele. Rode a configuração de novo, e escolha `~/.codex` quando ela oferecer:

```bash
remote-harness setup
```

À mão, a entrada vai em `profiles` do `~/.remote-harness/config.json`:

```json
{ "id": "cdx", "name": "Codex", "configDir": "~/.codex", "color": "#2FBF8F", "agent": "codex" }
```

Depois grave o atalho e os hooks dele:

```bash
remote-harness install
```

O daemon lê o arquivo quando inicia, então reinicie-o pela bandeja, ou com `remote-harness service install`.

`id` é o alias que você vai digitar. As outras chaves, e o que a instalação grava na pasta do Codex, estão em [Perfis do Codex](/pt-br/docs/daemon/#perfis-do-codex) e [Arquivo de configuração](/pt-br/docs/daemon/#arquivo-de-configuracao).

## 2. Confie nos hooks no Codex

O Codex pergunta uma vez antes de rodar hooks que ainda não viu. Abra o `codex` e escolha **Trust all and continue** quando ele perguntar, ou revise os hooks com `/hooks`. Até lá, as sessões do Codex aparecem somente leitura no celular e as aprovações ficam no terminal.

## 3. Abra uma sessão

Abra um terminal novo. Na pasta do seu projeto, rode o alias onde você rodaria `codex`:

```bash
cdx
```

A sessão aparece no app com o selo verde `cx`.

## O que funciona, e o que muda

Como no Claude Code: a lista de sessões, a conversa, prompts com fotos, abrir e retomar sessões pelo celular, notificações push, o status ao vivo e aprovações com **Permitir** e **Negar**.

O que muda:

- Não existe **Sempre**, porque os hooks do Codex não conseguem adicionar regras.
- No lugar do chip de modo, a sessão mostra o perfil de permissões do Codex. O celular troca entre somente leitura e workspace; o acesso total só se liga no terminal.

A lista completa está em [Perfis do Codex](/pt-br/docs/daemon/#perfis-do-codex). Onde as aprovações aparecem no celular está em [Aprovar pedidos de permissão do Claude Code pelo celular](/pt-br/docs/claude-code-permissions-on-your-phone/).

Se as sessões continuam somente leitura, rode `remote-harness doctor`. Ele confere se o `codex` está no `PATH` e se os hooks estão instalados.
