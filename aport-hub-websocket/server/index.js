require('dotenv').config();

const http = require('http');
const express = require('express');
const { WebSocketServer } = require('ws');
const { initDb, saveMessage, getLastMessages } = require('./db');

const PORT = Number(process.env.PORT || 3000);
const MAX_HISTORY = Number(process.env.MAX_HISTORY || 50);

const app = express();
app.use(express.static('public'));

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const clients = new Map();

const userColors = [
  '#E6D5C3', '#D8BFAA', '#C9ADA7', '#B9C7B4', '#AFC2D5',
  '#D6C9E6', '#E8C5C5', '#C8D5B9', '#E2D8B8', '#BFD7D9'
];

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

function generateTempUsername() {
  return `Usuario_${Math.floor(100 + Math.random() * 900)}`;
}

function sanitizeUsername(username) {
  if (!username) return '';
  return String(username)
    .trim()
    .replace(/[<>]/g, '')
    .slice(0, 24);
}

function sanitizeText(text) {
  if (!text) return '';
  return String(text)
    .trim()
    .replace(/[<>]/g, '')
    .slice(0, 500);
}

function getOnlineUsers() {
  return Array.from(clients.values()).map((client) => ({
    id: client.id,
    username: client.username,
    color: client.color,
    joinedAt: client.joinedAt,
  }));
}

function send(ws, payload) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcast(payload) {
  const message = JSON.stringify(payload);
  for (const ws of clients.keys()) {
    if (ws.readyState === ws.OPEN) ws.send(message);
  }
}

async function broadcastSystemMessage(text) {
  const saved = await saveMessage({
    type: 'system',
    username: null,
    text,
    createdAt: new Date().toISOString(),
  });

  broadcast({
    type: 'system_message',
    message: saved,
    users: getOnlineUsers(),
  });
}

wss.on('connection', async (ws, request) => {
  const requestUrl = new URL(request.url, `http://${request.headers.host}`);
  const usernameFromQuery = sanitizeUsername(requestUrl.searchParams.get('username'));
  const username = usernameFromQuery || generateTempUsername();

  const id = generateId();
  const client = {
    id,
    username,
    color: userColors[clients.size % userColors.length],
    joinedAt: new Date().toISOString(),
  };

  clients.set(ws, client);

  const history = await getLastMessages(MAX_HISTORY);

  send(ws, {
    type: 'welcome',
    currentUser: client,
    history,
    users: getOnlineUsers(),
  });

  await broadcastSystemMessage(`${username} se unió al chat.`);

  ws.on('message', async (rawData) => {
    let payload;

    try {
      payload = JSON.parse(rawData.toString());
    } catch (error) {
      send(ws, {
        type: 'error',
        message: 'El mensaje enviado no tiene un formato válido.',
      });
      return;
    }

    if (payload.type === 'chat_message') {
      const text = sanitizeText(payload.text);
      if (!text) return;

      const saved = await saveMessage({
        type: 'chat',
        username: client.username,
        text,
        createdAt: new Date().toISOString(),
      });

      broadcast({
        type: 'chat_message',
        message: {
          ...saved,
          userId: client.id,
          color: client.color,
        },
        users: getOnlineUsers(),
      });
    }
  });

  ws.on('close', async () => {
    clients.delete(ws);
    await broadcastSystemMessage(`${username} se desconectó del chat.`);
  });

  ws.on('error', () => {
    clients.delete(ws);
  });
});

async function bootstrap() {
  await initDb();

  server.listen(PORT, () => {
    console.log(`Aport HUB iniciado en http://localhost:${PORT}`);
    console.log('Chat en tiempo real funcionando exclusivamente con WebSocket para mensajería.');
  });
}

bootstrap().catch((error) => {
  console.error('No se pudo iniciar el servidor:', error);
  process.exit(1);
});
