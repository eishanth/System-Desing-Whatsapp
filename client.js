const socket = io();

let currentUsername = "";
let selectedUser = null;
let messages = {}; // Store messages by user

// DOM Elements
const loginScreen = document.getElementById("login-screen");
const chatScreen = document.getElementById("chat-screen");
const usernameInput = document.getElementById("username-input");
const joinBtn = document.getElementById("join-btn");
const currentUsernameSpan = document.getElementById("current-username");
const userAvatar = document.getElementById("user-avatar");
const usersContainer = document.getElementById("users-container");
const messagesContainer = document.getElementById("messages-container");
const messageInput = document.getElementById("message-input");
const sendBtn = document.getElementById("send-btn");
const selectedUserSpan = document.getElementById("selected-user");
const chatAvatar = document.getElementById("chat-avatar");
const onlineCount = document.getElementById("online-count");

// Join chat
joinBtn.addEventListener("click", () => {
  const username = usernameInput.value.trim();
  if (username) {
    currentUsername = username;
    socket.emit("join", username);

    // Update UI
    loginScreen.classList.add("hidden");
    chatScreen.classList.remove("hidden");
    currentUsernameSpan.textContent = username;
    userAvatar.textContent = username.charAt(0);
  }
});

// Allow Enter key to join
usernameInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    joinBtn.click();
  }
});

// Receive user list
socket.on("user-list", (users) => {
  updateUsersList(users);
});

// Update users list
function updateUsersList(users) {
  // Filter out current user
  const otherUsers = users.filter((user) => user !== currentUsername);

  // Update online count
  onlineCount.textContent = `${otherUsers.length} online`;

  // Clear and repopulate users list
  usersContainer.innerHTML = "";

  otherUsers.forEach((user) => {
    const userItem = document.createElement("div");
    userItem.className = "user-item";
    if (selectedUser === user) {
      userItem.classList.add("active");
    }

    userItem.innerHTML = `
            <div class="avatar">${user.charAt(0)}</div>
            <div class="user-item-info">
                <div class="user-item-name">${user}</div>
                <div class="user-item-status">online</div>
            </div>
        `;

    userItem.addEventListener("click", () => selectUser(user));
    usersContainer.appendChild(userItem);
  });
}

// Select user to chat with
function selectUser(username) {
  selectedUser = username;

  // Update UI
  document.querySelectorAll(".user-item").forEach((item) => {
    item.classList.remove("active");
  });
  event.target.closest(".user-item").classList.add("active");

  selectedUserSpan.textContent = username;
  chatAvatar.textContent = username.charAt(0);
  document.querySelector(".status").textContent = "online";

  // Enable message input
  messageInput.disabled = false;
  sendBtn.disabled = false;
  messageInput.focus();

  // Load messages for this user
  loadMessages(username);
}

// Load messages for selected user
function loadMessages(username) {
  messagesContainer.innerHTML = "";

  if (messages[username]) {
    messages[username].forEach((msg) => {
      displayMessage(msg);
    });
  }

  // Scroll to bottom
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Send message
function sendMessage() {
  const message = messageInput.value.trim();

  if (message && selectedUser) {
    socket.emit("private-message", {
      recipient: selectedUser,
      message: message,
    });

    messageInput.value = "";
    messageInput.focus();
  }
}

sendBtn.addEventListener("click", sendMessage);

messageInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    sendMessage();
  }
});

// Receive confirmation of sent message
socket.on("message-sent", (data) => {
  const { to, message, timestamp } = data;

  // Store message
  if (!messages[to]) {
    messages[to] = [];
  }

  messages[to].push({
    type: "sent",
    text: message,
    time: formatTime(timestamp),
  });

  // Display if currently viewing this user
  if (selectedUser === to) {
    displayMessage({
      type: "sent",
      text: message,
      time: formatTime(timestamp),
    });

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }
});

// Receive private message
socket.on("private-message", (data) => {
  const { from, message, timestamp } = data;

  // Store message
  if (!messages[from]) {
    messages[from] = [];
  }

  messages[from].push({
    type: "received",
    sender: from,
    text: message,
    time: formatTime(timestamp),
  });

  // Display if currently viewing this user
  if (selectedUser === from) {
    displayMessage({
      type: "received",
      sender: from,
      text: message,
      time: formatTime(timestamp),
    });

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  } else {
    // Could add notification badge here
    console.log(`New message from ${from}`);
  }
});

// Display message in chat
function displayMessage(msg) {
  const messageDiv = document.createElement("div");
  messageDiv.className = `message ${msg.type}`;

  let messageContent = "";

  if (msg.type === "received") {
    messageContent = `
            <div class="message-bubble">
                <div class="message-sender">${msg.sender}</div>
                <div class="message-text">${escapeHtml(msg.text)}</div>
                <div class="message-time">${msg.time}</div>
            </div>
        `;
  } else {
    messageContent = `
            <div class="message-bubble">
                <div class="message-text">${escapeHtml(msg.text)}</div>
                <div class="message-time">${msg.time}</div>
            </div>
        `;
  }

  messageDiv.innerHTML = messageContent;
  messagesContainer.appendChild(messageDiv);
}

// Format timestamp
function formatTime(timestamp) {
  const date = new Date(timestamp);
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Handle user joined notification
socket.on("user-joined", (username) => {
  console.log(`${username} joined the chat`);
});

// Handle user left notification
socket.on("user-left", (username) => {
  console.log(`${username} left the chat`);

  // If currently chatting with this user
  if (selectedUser === username) {
    document.querySelector(".status").textContent = "offline";
  }
});
