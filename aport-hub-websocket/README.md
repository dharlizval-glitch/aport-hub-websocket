# Aport HUB

**Aport HUB** es un sistema de chat colaborativo en tiempo real construido con una Aplicación Web SPA, Node.js, WebSocket y SQLite.

## 1. Visión del sistema

Construir un Sistema de Chat Colaborativo que permita a empleados de una empresa comunicarse y colaborar en tiempo real. La comunicación se realiza mediante una aplicación web que usa WebSocket para mensajería instantánea, orquestada por una API interna y con persistencia de mensajes en una base de datos interna SQLite.

## 2. Objetivo

Desarrollar una funcionalidad básica de chat colaborativo en tiempo real entre múltiples usuarios utilizando WebSocket, comprendiendo la comunicación bidireccional persistente entre cliente y servidor.

## 3. Tecnologías usadas

- Node.js
- Express, solo para servir la interfaz web
- ws, para servidor WebSocket
- SQLite, para historial de mensajes
- HTML, CSS y JavaScript puro para la SPA
- Git y GitHub para control de versiones

## 4. Requisitos cumplidos

| Requisito | Implementación |
|---|---|
| Servidor WebSocket con múltiples conexiones | `server/index.js` con `WebSocketServer` |
| Cliente web | `public/index.html`, `public/styles.css`, `public/app.js` |
| Enviar y recibir mensajes en tiempo real | Evento `chat_message` vía WebSocket |
| Historial visible de mensajes | Se carga desde SQLite al conectarse |
| Usuario temporal automático | Si no se escribe nombre, se genera `Usuario_123` |
| Notificar cuando usuario se une | Mensaje del sistema al conectar |
| Notificar cuando usuario se desconecta | Mensaje del sistema al cerrar conexión |
| Evitar polling/long-polling | No se usa polling; solo WebSocket para mensajería |
| Código organizado y comentado | Separación en `server`, `public`, `data` y documentación |
| Repositorio GitHub | Listo para subir con Git |

## 5. Estructura del proyecto

```txt
aport-hub-websocket/
├── data/
│   └── .gitkeep
├── docs/
│   └── INFORME_PROYECTO.md
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── server/
│   ├── db.js
│   └── index.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 6. Instalación

```bash
npm install
```

## 7. Ejecución en desarrollo

```bash
npm run dev
```

Luego abrir:

```txt
http://localhost:3000
```

## 8. Prueba con múltiples usuarios

1. Abre `http://localhost:3000` en una pestaña.
2. Entra con un nombre, por ejemplo `Andrea`.
3. Abre otra pestaña o navegador.
4. Entra con otro nombre o deja el campo vacío.
5. Envía mensajes desde ambas pestañas.
6. Comprueba que los mensajes llegan en tiempo real.
7. Cierra una pestaña y verifica la notificación de desconexión.

## 9. Comandos Git sugeridos

```bash
git init
git add .
git commit -m "feat: crear chat colaborativo Aport HUB con WebSocket"
git branch -M main
git remote add origin URL_DE_TU_REPOSITORIO
git push -u origin main
```

## 10. Nota sobre IAM

Para esta versión académica se usa un nombre manual u otro temporal. En una versión empresarial real, se puede integrar Google, Facebook o un IAM corporativo usando OAuth y enviar al WebSocket la identidad ya validada del usuario.
