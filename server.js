const express = require('express');
const app = express();
const server = require('http').createServer(app);
const io = require('socket.io')(server);

app.use(express.static('public'));

io.on('connection', socket => {

    socket.on('join-room', roomId => {
        socket.join(roomId);

        socket.to(roomId).emit('user-connected', socket.id);

        socket.on('disconnect', () => {
            socket.to(roomId).emit('user-disconnected', socket.id);
        });
    });

    socket.on('signal', data => {
        io.to(data.to).emit('signal', {
            from: socket.id,
            signal: data.signal
        });
    });

});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Server running'));

