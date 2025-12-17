const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const path = require('path');

// Serve static files
app.use(express.static(path.join(__dirname)));

// Store connected users
const users = new Map();

io.on('connection', (socket) => {
    console.log('New client connected');

    // Handle user joining
    socket.on('join', (username) => {
        users.set(socket.id, username);
        console.log(`${username} joined`);
        
        // Send updated user list to all clients
        const userList = Array.from(users.values());
        io.emit('user-list', userList);
        
        // Notify others that a new user joined
        socket.broadcast.emit('user-joined', username);
    });

    // Handle private messages
    socket.on('private-message', (data) => {
        const { recipient, message } = data;
        const sender = users.get(socket.id);
        
        // Find recipient's socket ID
        let recipientSocketId = null;
        for (const [socketId, username] of users.entries()) {
            if (username === recipient) {
                recipientSocketId = socketId;
                break;
            }
        }

        if (recipientSocketId) {
            // Send to recipient
            io.to(recipientSocketId).emit('private-message', {
                from: sender,
                message: message,
                timestamp: new Date().toISOString()
            });
            
            // Send back to sender for confirmation
            socket.emit('message-sent', {
                to: recipient,
                message: message,
                timestamp: new Date().toISOString()
            });
        }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        const username = users.get(socket.id);
        if (username) {
            console.log(`${username} disconnected`);
            users.delete(socket.id);
            
            // Send updated user list
            const userList = Array.from(users.values());
            io.emit('user-list', userList);
            
            // Notify others
            socket.broadcast.emit('user-left', username);
        }
    });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
