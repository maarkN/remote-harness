---
title: Aprobar peticiones de permiso de Claude Code desde el móvil
description: Responde desde el móvil, iPhone o Android, a las peticiones de permiso de Claude Code. La notificación con Permitir y Denegar, la pantalla de bloqueo, el widget, la voz y las reglas de permitir siempre.
---

Claude Code se detiene y pregunta antes de ejecutar un comando o editar un archivo para el que no tiene regla, y una tarea larga se queda esperando ahí hasta que alguien responde. Con Remote Harness la petición llega a tu móvil, y respondes sin volver al ordenador.

Esta guía supone que el móvil está emparejado y que la sesión se abrió con tu alias. [Usar Claude Code desde el móvil](/es/docs/claude-code-on-your-phone/) cubre las dos cosas.

## Dónde aparece la petición

La petición aparece en cada uno de estos sitios. Responde en el que tengas a mano:

- **Una notificación** con **Permitir** y **Denegar**. Donde tu móvil no muestra botones, toca la notificación y responde en la app. Consulta [Notificaciones y silencio](/es/docs/using-the-app/#notificaciones-y-silencio).
- **La pantalla de bloqueo.** En iOS, la Live Activity de la sesión gana Permitir y Denegar mientras una petición espera. Consulta [Estado en vivo](/es/docs/using-the-app/#estado-en-vivo).
- **La app.** La lista de sesiones tiene arriba una franja **Esperándote** con Permitir, Siempre y Denegar, y la sesión muestra la herramienta y el comando o archivo en cuestión. Consulta [Permisos](/es/docs/using-the-app/#permisos).
- **El widget Sesiones**, con Denegar y Permitir para la petición más antigua. Funciona con la app cerrada. Consulta [Widgets](/es/docs/using-the-app/#widgets).
- **La voz.** Con manos libres activado, la app lee la petición en voz alta y tú dices "permitir" o "denegar". Consulta [Manos libres](/es/docs/using-the-app/#manos-libres).

El terminal del ordenador también sigue funcionando. El daemon retiene la petición para el móvil unos minutos y después deja que el diálogo del propio Claude Code se haga cargo, así que una petición sin respuesta nunca bloquea la sesión para siempre.

## Permitir, Denegar o Siempre

**Permitir** y **Denegar** responden solo a esta petición. **Siempre** también escribe una regla en los ajustes del propio Claude Code, para el proyecto o para tu usuario, exactamente como haría el diálogo del terminal.

Ajustes → Permisos → **Reglas** lista las reglas de "permitir siempre" del ordenador, y una regla creada desde el móvil se puede deshacer ahí. **Actividad** muestra lo que cada dispositivo permitió y denegó en los últimos 30 días. Los dos están descritos en [Permisos](/es/docs/using-the-app/#permisos).

## Menos peticiones, y la decisión sigue siendo tuya

El chip de **modo** de una sesión cambia el modo de permisos de Claude Code: predeterminado, aceptar ediciones, plan y auto. La app nunca ofrece "bypass permissions", así que desde el móvil un agente solo se ejecuta sin supervisión hasta donde permiten esos modos.

## Qué lleva la notificación

Una notificación push lleva un título, el perfil y el id de la sesión. El estado en vivo añade el nombre y la carpeta de la sesión y el paso actual, como una herramienta y un objetivo corto, por ejemplo el nombre base de un archivo o el programa de un comando. Ninguno de los dos lleva la conversación.

La petición en sí, y tu respuesta, viajan por la conexión que el móvil y el ordenador cifran de extremo a extremo. Consulta [Qué sale de tu máquina](/es/docs/security/#que-sale-de-tu-maquina).

## Los otros agentes

Las peticiones de Codex CLI, Gemini CLI, Kimi CLI y Qwen Code llegan al móvil de la misma manera, con **Permitir** y **Denegar**. Ninguno tiene **Siempre**, y cada uno difiere en los modos que se pueden cambiar. Los detalles están en la sección de cada agente en la página del daemon: [Codex](/es/docs/daemon/#perfiles-de-codex), [Gemini CLI](/es/docs/daemon/#perfiles-de-gemini-cli), [Kimi CLI](/es/docs/daemon/#perfiles-de-kimi-cli) y [Qwen Code](/es/docs/daemon/#perfiles-de-qwen-code).

## Si la notificación no llega

Comprueba que la app puede enviar notificaciones y que el perfil o la sesión no está silenciado. Consulta [El push no llega](/es/docs/troubleshooting/#el-push-no-llega).
