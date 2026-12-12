---
title: Documentación
description: Cómo instalar, emparejar, usar y resolver problemas de Remote Harness.
---

Remote Harness te permite seguir y dirigir desde el móvil sesiones de Claude Code, Codex, Gemini CLI, Kimi CLI y Qwen Code que se ejecutan en tmux en tu propio ordenador, desde cualquier lugar y con cifrado de extremo a extremo. Estas páginas cubren el lado del usuario; el código, la arquitectura y las especificaciones están en el [repositorio](https://github.com/maarkN/remote-harness).

## Páginas

- [Cómo se compara](/es/docs/compare/): Remote Harness junto a Remote Control de Claude Code y a SSH con tmux, y cuándo encaja mejor otra opción.
- [Primeros pasos](/es/docs/getting-started/): requisitos, la instalación de una línea en macOS, Linux y Windows (WSL2), la app, el emparejamiento.
- [Usar la app](/es/docs/using-the-app/): lista de sesiones, conversación, prompts, permisos, terminal, sesiones y worktrees, estado en vivo, notificaciones, perfiles y OpenRouter, ajustes.
- [Usar Claude Code desde el móvil](/es/docs/claude-code-on-your-phone/): una guía que va de no tener nada instalado a una sesión que diriges desde el móvil.
- [Aprobar peticiones de permiso de Claude Code desde el móvil](/es/docs/claude-code-permissions-on-your-phone/): una guía de todos los sitios en los que aparece una petición, y de las reglas de permitir siempre.
- [Usar Codex CLI desde el móvil](/es/docs/codex-on-your-phone/): una guía para añadir un perfil de Codex y de lo que cambia respecto a Claude Code.
- [El daemon](/es/docs/daemon/): comandos de la CLI, el archivo de configuración, el servicio en segundo plano, actualizaciones y canales, el icono de la bandeja, registros.
- [Servidor en la nube](/es/docs/cloud-server/): ejecutar el daemon en una VM en la nube (AWS, DigitalOcean, GCP, Oracle): puertos y cortafuegos, el servicio sin sesión, el terminal por SSH, conexiones inestables.
- [Seguridad y privacidad](/es/docs/security/): qué puede hacer el daemon, qué sale de tu máquina, claves y emparejamiento, cómo informar de un problema.
- [Resolución de problemas](/es/docs/troubleshooting/): conexión, relay, push, suspensión, sesiones de solo lectura, WSL, versiones distintas.
- [Contribuir](/es/docs/contributing/): cómo está construido el proyecto y cómo ayudar.

## Inicio rápido

1. En el ordenador: `curl -fsSL https://remoteharness.app/install | bash` (Windows: `irm https://remoteharness.app/install | iex` en PowerShell).
2. Instala la app en el móvil y escanea el código QR que la instalación muestra al final.
3. Ejecuta tu alias (por ejemplo `trabajo`) en vez de `claude`. La sesión aparece en el móvil, totalmente controlable.
