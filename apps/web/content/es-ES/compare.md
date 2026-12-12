---
title: Cómo se compara
description: Remote Harness junto a Remote Control de Claude Code y a SSH con tmux. Qué agentes, qué cuenta, por dónde pasa la sesión, notificaciones, y cuándo encaja mejor otra opción.
---

Remote Harness es una de las formas de llegar a un agente de código desde el móvil. Esta página lo pone junto a las dos que ya tiene quien usa Claude Code: **Remote Control**, que forma parte de Claude Code, y un **cliente SSH con tmux**.

Cada afirmación sobre Remote Control enlaza la parte de la documentación de Anthropic de la que sale, y [Fuentes](#fuentes) dice el día en que se leyó. Los productos cambian: sigue los enlaces para saber qué es cierto hoy.

## Lado a lado

| | Remote Harness | Remote Control | Cliente SSH con tmux |
| --- | --- | --- | --- |
| **Agentes** | Claude Code, Codex CLI, Gemini CLI, Kimi CLI y Qwen Code, y Claude Code a través de OpenRouter. | Sesiones de Claude Code ([visión general](https://code.claude.com/docs/en/remote-control)). No funciona con Amazon Bedrock, Agent Platform de Google Cloud o Microsoft Foundry, ni cuando `ANTHROPIC_BASE_URL` apunta a otro host, como un gateway de LLM ([requisitos](https://code.claude.com/docs/en/remote-control#requirements)). | Cualquier cosa que se ejecute en un terminal. |
| **Cuenta** | Ninguna propia. Cada agente conserva el inicio de sesión que ya tiene en el ordenador. | Un plan Pro, Max, Ultra, Team o Enterprise, con inicio de sesión por claude.ai. No se admiten claves de API ([requisitos](https://code.claude.com/docs/en/remote-control#requirements)). | Un inicio de sesión SSH en el ordenador. |
| **Por dónde pasa la sesión, y quién puede leerla** | El camino directo en casa, el relay de conexión fuera de ella. Va cifrada de extremo a extremo entre el móvil y el daemon: el relay reenvía lo que no puede leer, y ningún servidor guarda la sesión. | La API de Anthropic, por TLS. Mientras está conectado, la transcripción (tus mensajes, las respuestas de Claude y la actividad de las herramientas) se guarda en los servidores de Anthropic ([conexión y seguridad](https://code.claude.com/docs/en/remote-control#connection-and-security)). | SSH, cifrado entre el móvil y el ordenador. El ordenador tiene que ser accesible: la misma red, una VPN o un puerto redirigido. |
| **Notificaciones** | Un push cuando una sesión necesita un permiso, hace una pregunta o termina un turno. Va solo a los móviles que emparejaste y nunca lleva el contenido. Puedes silenciar un perfil o una sesión y responder a una petición de permiso en la propia notificación. | Un push cuando una tarea larga termina o Claude necesita una decisión, a través de la app Claude. Dos interruptores de encendido y apagado, sin configuración por evento ([notificaciones push en el móvil](https://code.claude.com/docs/en/remote-control#mobile-push-notifications)). | Ninguna. |
| **En el móvil** | La app Remote Harness para iOS y Android: las sesiones de todos los perfiles en una lista, la conversación, las peticiones de permiso y el terminal en bruto. | claude.ai/code en un navegador, o la app Claude para iOS y Android ([conectar desde otro dispositivo](https://code.claude.com/docs/en/remote-control#connect-from-another-device)). Muestra la conversación mientras ocurre y un diff de tus cambios ([qué ven los dispositivos conectados](https://code.claude.com/docs/en/remote-control#what-connected-devices-see)). | Una app de terminal: la interfaz del propio agente, escrita con el teclado del móvil. |

Con cualquiera de los tres la sesión se ejecuta en tu propio ordenador, que tiene que seguir encendido (sobre Remote Control, mira [su visión general](https://code.claude.com/docs/en/remote-control)), y el agente sigue hablando con su proveedor de modelos, como cuando estás delante del ordenador. La tabla trata del camino entre el ordenador y el móvil.

La tabla solo tiene filas en las que los dos lados tienen fuente. Remote Harness además:

- muestra todos los perfiles de un ordenador en una lista, como dos cuentas de Claude Code y un perfil de Codex ([Perfiles y OpenRouter](/es/docs/using-the-app/#perfiles-y-openrouter)), y se empareja con más de un ordenador ([Lista de sesiones](/es/docs/using-the-app/#lista-de-sesiones));
- es de código abierto, con licencia MIT, y el relay de conexión puede ser el tuyo ([Alojar tu propio relay de conexión](/es/docs/daemon/#alojar-tu-propio-relay-de-conexion)).

## Otras apps para agentes de código

Otras apps también ponen un agente de código en el móvil. Esta página no las enumera ni compara sus funciones, porque una tabla así quedaría pronto desactualizada. Estas son las preguntas que las distinguen, con las respuestas de Remote Harness:

- **¿Dónde se ejecuta la sesión?** En tu propio ordenador, en tmux.
- **¿Quién puede leerla de camino al móvil?** Nadie. Va cifrada de extremo a extremo, y el relay de conexión solo reenvía lo que no puede leer: mira [Seguridad y privacidad](/es/docs/security/).
- **¿Qué cuenta pide?** Ninguna propia.
- **¿Qué agentes dirige?** Claude Code, Codex CLI, Gemini CLI, Kimi CLI y Qwen Code.
- **¿Puedes leer el código y ejecutar todas las partes por tu cuenta?** Sí. El código tiene licencia MIT, el relay de conexión puede ser el tuyo y el push puede pasar por tu propio proyecto de Firebase.

## Cuándo encaja mejor otra opción

- **Remote Control**, si solo usas Claude Code, con uno de los planes de arriba, y no quieres instalar nada más en el ordenador. Forma parte de Claude Code: lo activas con `/remote-control` y abres la sesión en claude.ai/code o en la app Claude ([iniciar una sesión de Remote Control](https://code.claude.com/docs/en/remote-control#start-a-remote-control-session)).
- **Un cliente SSH con tmux**, si quieres un terminal completo y ya tienes cómo entrar: una VPN, o nunca sales de la red del ordenador. No hay nada que instalar aparte de SSH.

Remote Harness encaja cuando usas más de un agente o más de una cuenta, quieres una app hecha para el móvil con notificaciones que puedes responder, y quieres el camino hasta el móvil cifrado de extremo a extremo, sin nada guardado por el medio.

## Fuentes

Lo que esta página dice sobre Remote Control sale de la documentación de Anthropic, [Remote Control](https://code.claude.com/docs/en/remote-control), leída el 2026-12-12. Remote Harness es un proyecto independiente, sin vínculo con Anthropic.
