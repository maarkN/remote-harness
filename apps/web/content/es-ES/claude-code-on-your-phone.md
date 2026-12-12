---
title: Usar Claude Code desde el móvil
description: Sigue y dirige desde el móvil, iPhone o Android, las sesiones de Claude Code que se ejecutan en tu propio ordenador. Instala, empareja, abre una sesión con tu alias y mira qué puede hacer el móvil.
---

Claude Code sigue ejecutándose en un terminal de tu ordenador. Remote Harness pone esa misma sesión en el móvil: lees la conversación mientras ocurre, respondes a las peticiones de permiso y envías el siguiente prompt. Esta guía va de no tener nada instalado a una sesión que diriges desde el móvil.

## Qué necesitas

- Un ordenador en el que Claude Code ya funciona: macOS, Linux, o Windows a través de WSL2.
- Un iPhone o iPad (iOS 17+) o un móvil Android (Android 10+).

El instalador añade lo que falte en el ordenador. La lista completa está en [Requisitos](/es/docs/getting-started/#requisitos).

## 1. Instala en el ordenador

En macOS o Linux:

```bash
curl -fsSL https://remoteharness.app/install | bash
```

En Windows, en PowerShell (instala WSL2 cuando falta):

```powershell
irm https://remoteharness.app/install | iex
```

El instalador termina en una configuración guiada. Encuentra tus cuentas de Claude Code y pregunta un **alias** para cada una: un comando corto, como `work`, que escribirás en lugar de `claude`. Después instala el servicio en segundo plano y muestra un código QR.

Las opciones del instalador y las otras formas de instalar están en [Instalar en el ordenador](/es/docs/getting-started/#instalar-en-el-ordenador).

## 2. Instala la app y empareja

Instala la app en el móvil desde los enlaces de [Instalar la app](/es/docs/getting-started/#instalar-la-app). Ábrela y escanea el código QR que muestra la configuración. El ordenador muestra entonces un código de confirmación de 6 dígitos: escríbelo en el móvil, y los dos quedan emparejados.

Si el código QR ya no está, ejecuta `remote-harness pair` para tener otro. Cada código sirve una vez, durante 5 minutos. Qué hace el emparejamiento, y cómo emparejar otro móvil, está en [Emparejar el móvil](/es/docs/getting-started/#emparejar-el-movil).

## 3. Abre una sesión con tu alias

Abre un terminal nuevo, para que encuentre el alias. En la carpeta de tu proyecto, ejecuta el alias donde ejecutarías `claude`, con los mismos argumentos:

```bash
work
```

Claude Code se abre dentro de tmux, y la sesión aparece en la app. Una sesión abierta con `claude` a secas también aparece, pero de solo lectura: toca **Reanudar** en la app para volver a abrirla dentro de tmux. Qué hace el alias está en [Lanzadores y alias](/es/docs/daemon/#lanzadores-y-alias).

## Qué puedes hacer desde el móvil

- **Leer la conversación** mientras ocurre: prompts, respuestas, llamadas a herramientas y diffs. Consulta [Conversación](/es/docs/using-the-app/#conversacion).
- **Enviar prompts.** Quedan en cola mientras Claude Code está ocupado, y `@` completa archivos y `/` completa comandos. Consulta [Enviar prompts](/es/docs/using-the-app/#enviar-prompts).
- **Responder a peticiones de permiso**, en la app o en la notificación. Consulta [Aprobar peticiones de permiso de Claude Code desde el móvil](/es/docs/claude-code-permissions-on-your-phone/).
- **Abrir, reanudar y cerrar sesiones** en cualquier carpeta del ordenador. Consulta [Abrir, reanudar y cerrar sesiones](/es/docs/using-the-app/#abrir-reanudar-y-cerrar-sesiones).
- **Abrir el propio terminal**, para los menús de Claude Code. Consulta [Terminal en bruto](/es/docs/using-the-app/#terminal-en-bruto).

## Fuera de casa

No cambia nada, y no hay nada que configurar: sin VPN y sin puerto que abrir. En casa la app llega al ordenador directamente. Fuera pasa por un relay de conexión, que reenvía el tráfico sin poder leerlo, porque el móvil y el ordenador lo cifran de extremo a extremo.

Si se conecta en casa pero no fuera, consulta [El móvil no llega al ordenador fuera de casa](/es/docs/troubleshooting/#el-movil-no-llega-al-ordenador-fuera-de-casa).

## Límites

- **El ordenador tiene que estar despierto.** La app no puede despertarlo. El servicio evita que el ordenador se suspenda por inactividad mientras una sesión trabaja, pero un portátil se suspende igualmente cuando se cierra la tapa. Consulta [El ordenador se suspende o se bloquea](/es/docs/troubleshooting/#el-ordenador-se-suspende-o-se-bloquea).
- **Las sesiones se ejecutan en tmux**, abiertas con tu alias. Cualquier otra sesión es de solo lectura hasta que la reanudas.
- **La app nunca ofrece "bypass permissions".** Los modos que ofrece están en [Permisos](/es/docs/using-the-app/#permisos).

Cada cuenta de Claude Code es un perfil con su propio alias, y todas aparecen en una sola lista. Para Codex CLI, consulta [Usar Codex CLI desde el móvil](/es/docs/codex-on-your-phone/).
