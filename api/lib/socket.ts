import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';

let io: Server | null = null;

export function initSocket(server: HttpServer) {
  io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket: Socket) => {
    console.log('Socket connected:', socket.id);

    socket.on('join-room', (roomId: string) => {
      socket.join(`room:${roomId}`);
      console.log(`Socket ${socket.id} joined room: ${roomId}`);
    });

    socket.on('leave-room', (roomId: string) => {
      socket.leave(`room:${roomId}`);
      console.log(`Socket ${socket.id} left room: ${roomId}`);
    });

    socket.on('device-command', (data) => {
      console.log('Device command received:', data);
      socket.broadcast.emit('device-command-sent', data);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
    });
  });

  return io;
}

export function getIo() {
  return io;
}

export function emitDeviceStatusUpdate(deviceId: string, status: string, state: any) {
  if (io) {
    io.emit('device-status-update', {
      deviceId,
      status,
      state,
      timestamp: new Date().toISOString(),
    });
  }
}

export function emitToRoom(roomId: string, event: string, data: any) {
  if (io) {
    io.to(`room:${roomId}`).emit(event, data);
  }
}
