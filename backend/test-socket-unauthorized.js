
const { io } = require('socket.io-client');

const socket = io('http://localhost:5000', {
  auth: {token: 'this-is-a-fake-token',},
  reconnection: false,
});

socket.on('connect', () => {
  console.log('❌ SECURITY TEST FAILED: Unauthorized user connected!');
  socket.disconnect();
  process.exitCode = 1;
});

socket.on('connect_error', (error) => {
  console.log('✅ SECURITY TEST PASSED!');
  console.log('Server rejected connection:', error.message);
  socket.disconnect();
});

setTimeout(() => {
  if (!socket.connected) {
    socket.disconnect();
  }
}, 5000);
