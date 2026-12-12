---
title: Usar Codex CLI desde el móvil
description: Sigue y dirige desde el móvil, iPhone o Android, las sesiones de Codex CLI de OpenAI que se ejecutan en tu propio ordenador. Añade un perfil de Codex, confía en sus hooks y mira qué funciona desde el móvil.
---

Remote Harness dirige Codex CLI igual que dirige Claude Code: la sesión se ejecuta en tmux en tu ordenador, y el móvil la muestra. Esta guía añade Codex a un ordenador en el que Remote Harness ya está instalado y emparejado.

¿Empiezas de cero? Haz antes los pasos 1 y 2 de [Usar Claude Code desde el móvil](/es/docs/claude-code-on-your-phone/). La configuración que ejecutan ofrece tu carpeta de Codex cuando Codex ya la ha usado, y entonces puedes ir directamente al paso 2 de aquí.

## 1. Añade un perfil de Codex

Un perfil le dice al daemon qué agente ejecutar y dónde están sus archivos. Ejecuta la configuración otra vez, y elige `~/.codex` cuando la ofrezca:

```bash
remote-harness setup
```

A mano, la entrada va en `profiles` de `~/.remote-harness/config.json`:

```json
{ "id": "cdx", "name": "Codex", "configDir": "~/.codex", "color": "#2FBF8F", "agent": "codex" }
```

Después escribe su lanzador y sus hooks:

```bash
remote-harness install
```

El daemon lee el archivo al arrancar, así que reinícialo desde la bandeja, o con `remote-harness service install`.

`id` es el alias que escribirás. Las otras claves, y lo que la instalación escribe en la carpeta de Codex, están en [Perfiles de Codex](/es/docs/daemon/#perfiles-de-codex) y [Archivo de configuración](/es/docs/daemon/#archivo-de-configuracion).

## 2. Confía en los hooks en Codex

Codex pregunta una vez antes de ejecutar hooks que no ha visto. Abre `codex` y elige **Trust all and continue** cuando pregunte, o revísalos con `/hooks`. Hasta entonces, las sesiones de Codex aparecen de solo lectura en el móvil y las aprobaciones se quedan en el terminal.

## 3. Abre una sesión

Abre un terminal nuevo. En la carpeta de tu proyecto, ejecuta el alias donde ejecutarías `codex`:

```bash
cdx
```

La sesión aparece en la app con la insignia verde `cx`.

## Qué funciona, y qué cambia

Como en Claude Code: la lista de sesiones, la conversación, prompts con fotos, abrir y reanudar sesiones desde el móvil, notificaciones push, el estado en vivo y aprobaciones con **Permitir** y **Denegar**.

Qué cambia:

- No hay **Siempre**, porque los hooks de Codex no pueden añadir reglas.
- En lugar del chip de modo, la sesión muestra el perfil de permisos de Codex. El móvil alterna entre solo lectura y workspace; el acceso total solo se activa en el terminal.

La lista completa está en [Perfiles de Codex](/es/docs/daemon/#perfiles-de-codex). Dónde aparecen las aprobaciones en el móvil está en [Aprobar peticiones de permiso de Claude Code desde el móvil](/es/docs/claude-code-permissions-on-your-phone/).

Si las sesiones siguen de solo lectura, ejecuta `remote-harness doctor`. Comprueba que `codex` está en el `PATH` y que los hooks están instalados.
