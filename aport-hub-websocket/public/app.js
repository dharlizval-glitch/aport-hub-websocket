const loginCard = document.getElementById('loginCard');
const chatApp = document.getElementById('chatApp');
const joinButton = document.getElementById('joinButton');
const usernameInput = document.getElementById('usernameInput');
const currentUserBox = document.getElementById('currentUserBox');
const onlineCount = document.getElementById('onlineCount');
const usersList = document.getElementById('usersList');
const messages = document.getElementById('messages');
const messageForm = document.getElementById('messageForm');
const messageInput = document.getElementById('messageInput');
const connectionStatus = document.getElementById('connectionStatus');

let socket;
let currentUser = null;

function getWebSocketUrl(username) {
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
  const params = new URLSearchParams();
  if (username) params.set('username', username);
  return `${protocol}://${window.location.host}?${params.toString()}`;
}

function initials(name) {
  return String(name || 'U')
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function formatTime(isoDate) {
  return new Intl.DateTimeFormat('es-BO', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoDate));
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showChat() {
  loginCard.classList.add('hidden');
  chatApp.classList.remove('hidden');
  messageInput.focus();
}

function renderCurrentUser() {
  if (!currentUser) return;

  currentUserBox.innerHTML = `
    <div class="avatar" style="background:${currentUser.color}">${initials(currentUser.username)}</div>
    <div class="user-meta">
      <strong>${escapeHtml(currentUser.username)}</strong>
      <span>Tu usuario actual</span>
    </div>
  `;
}

function renderUsers(users) {
  onlineCount.textContent = `${users.length} online`;
  usersList.innerHTML = users.map((user) => `
    <li class="user-item">
      <div class="avatar" style="background:${user.color}">${initials(user.username)}</div>
      <div class="user-meta">
        <strong>${escapeHtml(user.username)}</strong>
        <span>Conectado</span>
      </div>
    </li>
  `).join('');
}

function renderMessage(message) {
  if (message.type === 'system') {
    const system = document.createElement('div');
    system.className = 'system-message';
    system.textContent = message.text;
    messages.appendChild(system);
    messages.scrollTop = messages.scrollHeight;
    return;
  }

  const isMine = currentUser && message.username === currentUser.username;
  const row = document.createElement('article');
  row.className = `message-row ${isMine ? 'mine' : ''}`;

  const avatar = isMine ? '' : `
    <div class="avatar" style="background:${message.color || '#E6D5C3'}">${initials(message.username)}</div>
  `;

  row.innerHTML = `
    ${avatar}
    <div class="message-card">
      <span class="name">${isMine ? 'Tú' : escapeHtml(message.username)}</span>
      <p>${escapeHtml(message.text)}</p>
      <time>${formatTime(message.createdAt)}</time>
    </div>
  `;

  messages.appendChild(row);
  messages.scrollTop = messages.scrollHeight;
}

function renderHistory(history) {
  messages.innerHTML = '';
  history.forEach(renderMessage);
}

function connect() {
  const username = usernameInput.value.trim();
  socket = new WebSocket(getWebSocketUrl(username));

  connectionStatus.textContent = 'Conectando...';

  socket.addEventListener('open', () => {
    connectionStatus.textContent = 'Conectado';
    showChat();
  });

  socket.addEventListener('message', (event) => {
    const payload = JSON.parse(event.data);

    if (payload.type === 'welcome') {
      currentUser = payload.currentUser;
      renderCurrentUser();
      renderUsers(payload.users);
      renderHistory(payload.history);
      localStorage.setItem('aportHubUsername', currentUser.username);
      return;
    }

    if (payload.type === 'chat_message') {
      renderMessage(payload.message);
      renderUsers(payload.users);
      return;
    }

    if (payload.type === 'system_message') {
      renderMessage(payload.message);
      renderUsers(payload.users);
      return;
    }

    if (payload.type === 'error') {
      alert(payload.message);
    }
  });

  socket.addEventListener('close', () => {
    connectionStatus.textContent = 'Desconectado';
  });

  socket.addEventListener('error', () => {
    connectionStatus.textContent = 'Error de conexión';
  });
}

joinButton.addEventListener('click', connect);

usernameInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') connect();
});

messageForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = messageInput.value.trim();
  if (!text || !socket || socket.readyState !== WebSocket.OPEN) return;

  socket.send(JSON.stringify({
    type: 'chat_message',
    text,
  }));

  messageInput.value = '';
  messageInput.focus();
});

const savedUsername = localStorage.getItem('aportHubUsername');
if (savedUsername && !savedUsername.startsWith('Usuario_')) {
  usernameInput.value = savedUsername;
}
