const socketIO = require('socket.io');

const socketHandler = (server) => {
  const io = socketIO(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join_ticket', (ticketId) => {
      socket.join(ticketId);
      console.log(`User joined ticket room: ${ticketId}`);
    });

    socket.on('send_message', (data) => {
      // data: { ticketId, message }
      io.to(data.ticketId).emit('receive_message', data.message);
    });

    socket.on('new_notification', (data) => {
      // data: { recipientId, notification }
      socket.broadcast.emit(`notification_${data.recipientId}`, data.notification);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected');
    });
  });

  return io;
};

module.exports = socketHandler;
