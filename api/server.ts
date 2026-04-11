/**
 * local server entry file, for local development
 * Restarting server after port conflict resolution
 * Database path fixed
 */
import app from './app.js';
import { initSocket } from './lib/socket.js';

/**
 * start server with port
 */
const PORT = parseInt(process.env.PORT || '3001');

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server ready on port ${PORT}`);
});

initSocket(server);
console.log('Socket.io server initialized');
console.log('Server restarted after port conflict resolution again');

/**
 * close server
 */
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default app;