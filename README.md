# WhatsApp Web Clone

A real-time chat application built with Node.js, Express, and Socket.io.

## Features

- Real-time messaging between users
- User authentication with username
- Select contacts to chat with
- See messages in real-time on both sender and receiver windows
- Online user list
- WhatsApp-like dark theme UI

## Installation

1. Install dependencies:

```bash
npm install
```

2. Start the server:

```bash
npm start
```

3. Open your browser and navigate to:

```
http://localhost:3000
```

## Usage

1. Enter your username on the login screen
2. Click "Join Chat"
3. Select a user from the contacts list on the left
4. Type your message and click send or press Enter
5. To test with multiple users, open the same URL in multiple browser windows/tabs
6. Enter different usernames in each window

## Testing Multiple Users

- Open `http://localhost:3000` in Window 1, enter username "Alice"
- Open `http://localhost:3000` in Window 2, enter username "Bob"
- In Alice's window, select Bob from the contacts list
- Send a message from Alice to Bob
- You'll see the message appear in both windows!

## Technologies Used

- **Backend**: Node.js, Express, Socket.io
- **Frontend**: HTML5, CSS3, JavaScript
- **Real-time Communication**: Socket.io

Enjoy chatting! 💬
