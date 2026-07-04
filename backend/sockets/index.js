import { Server } from 'socket.io';
import { socketCorsOptions } from '../config/corsOptions.js';

const configureSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: socketCorsOptions,
  });

  io.on('connection', (socket) => {
    socket.on('request:join', (requestId) => {
      if (requestId) {
        socket.join(`request:${requestId}`);
      }
    });

    socket.on('request:leave', (requestId) => {
      if (requestId) {
        socket.leave(`request:${requestId}`);
      }
    });
  });

  return io;
};

export default configureSocket;
