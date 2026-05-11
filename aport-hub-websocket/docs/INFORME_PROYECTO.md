# Informe del proyecto: Aport HUB

## 1. Nombre del sistema

**Aport HUB**

El nombre representa un punto central de colaboración donde los empleados pueden aportar ideas, comunicarse y coordinar tareas mediante un chat en tiempo real.

## 2. Descripción general

Aport HUB es una aplicación web de chat colaborativo en tiempo real. El sistema permite que varios usuarios se conecten simultáneamente, envíen mensajes, visualicen un historial de conversación y reciban notificaciones cuando otros usuarios ingresan o salen del chat.

La comunicación entre cliente y servidor se realiza mediante **WebSocket**, evitando técnicas como polling o long-polling.

## 3. Arquitectura del sistema

```txt
Usuario / Navegador
        |
        | WebSocket
        v
Servidor Node.js + ws
        |
        | Guarda y consulta historial
        v
Base de datos SQLite
```

## 4. Componentes principales

### Cliente web

El cliente web es una SPA construida con HTML, CSS y JavaScript. Permite:

- Ingresar al chat.
- Escribir un nombre de usuario opcional.
- Recibir un usuario temporal si no se escribe nombre.
- Enviar mensajes.
- Ver mensajes en tiempo real.
- Ver usuarios conectados.
- Ver notificaciones del sistema.

### Servidor WebSocket

El servidor mantiene conexiones persistentes con todos los usuarios conectados. Sus responsabilidades son:

- Aceptar múltiples conexiones simultáneas.
- Asignar usuario temporal.
- Recibir mensajes.
- Guardar mensajes en SQLite.
- Retransmitir mensajes a todos los clientes.
- Notificar conexiones y desconexiones.

### Base de datos interna

Se utiliza SQLite para guardar mensajes del chat. Esto permite cargar un historial visible cuando un usuario nuevo se conecta.

## 5. Flujo principal

1. El usuario abre la aplicación web.
2. El usuario escribe un nombre o deja el campo vacío.
3. El cliente abre una conexión WebSocket con el servidor.
4. El servidor asigna un usuario.
5. El servidor envía el historial de mensajes al cliente.
6. El servidor notifica a todos que el usuario se unió.
7. Cuando el usuario envía un mensaje, el servidor lo guarda y lo retransmite a todos.
8. Cuando el usuario se desconecta, el servidor notifica a todos.

## 6. Cumplimiento de requisitos

### Implementar servidor WebSocket

Cumplido en `server/index.js` usando `WebSocketServer`.

### Manejar múltiples conexiones simultáneas

Cumplido mediante un `Map` llamado `clients`, donde se almacenan todos los usuarios conectados.

### Implementar cliente web

Cumplido con los archivos de la carpeta `public`.

### Mostrar historial visible

Cumplido con SQLite. Al conectarse, el cliente recibe los últimos mensajes guardados.

### Asignar nombre temporal

Cumplido mediante la función `generateTempUsername()`.

### Notificar ingreso y salida

Cumplido mediante mensajes de tipo `system_message`.

### Usar exclusivamente WebSocket para mensajería

Cumplido. No se usa polling ni long-polling.

## 7. Diseño visual

La interfaz se basa en un estilo moderno tipo glassmorphism, inspirado en la imagen de referencia:

- Panel lateral para usuarios conectados.
- Panel principal para conversación.
- Fondo neutro tipo oficina.
- Tarjetas translúcidas.
- Colores suaves y corporativos.
- Burbujas de chat diferenciadas.

## 8. Conclusión

Aport HUB cumple con el objetivo del proyecto porque implementa un chat colaborativo funcional en tiempo real usando WebSocket. Además, incluye historial persistente, usuarios temporales, notificaciones de conexión/desconexión y una interfaz web organizada.
