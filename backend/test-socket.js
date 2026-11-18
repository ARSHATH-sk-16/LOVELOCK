
const { io } = require('socket.io-client');

const SERVER_URL = 'http://localhost:5000';
const relationshipId = '7028fcf3-a392-4a5a-bbf8-36e16f6400f2';

const partnerC = '0ef81c36-f03f-4da5-b336-21fde7fa564a';
const partnerD = 'fda17b9b-ece7-45c7-a0dd-a2a0457c6815';

const socketC = io(SERVER_URL);
const socketD = io(SERVER_URL);

let cJoined = false;
let dJoined = false;
let messageSent = false;

async function joinChat(socket, userId) {
  return new Promise((resolve, reject) => {
    socket.emit('join_relationship', {
      relationshipId,
      userId,
    }, (response) => {
      if (response?.status === 'success') {
        console.log('Joined chat:', userId);
        resolve();
      } else {
        reject(new Error(response?.message || 'Join failed'));
      }
    });
  });
}

async function checkAndSend() {
  if (!cJoined || !dJoined || messageSent) return;

  messageSent = true;

  socketC.emit('send_message', {
    relationship_id: relationshipId,
    sender_id: partnerC,
    message_type: 'text',
    message_text: 'Hello D! Instant messaging works! ❤️',
  }, (response) => {
    console.log('Send result:', response);

    if (response?.status !== 'success') {
      socketC.disconnect();
      socketD.disconnect();
    }
  });
}

socketC.on('connect', async () => {
  console.log('Partner C connected');

  try {
    await joinChat(socketC, partnerC);
    cJoined = true;
    checkAndSend();
  } catch (error) {
    console.error(error.message);
  }
});

socketD.on('connect', async () => {
  console.log('Partner D connected');

  try {
    await joinChat(socketD, partnerD);
    dJoined = true;
    checkAndSend();
  } catch (error) {
    console.error(error.message);
  }
});

socketD.on('receive_message', (message) => {
  console.log('Partner D received:', message.message_text);

  socketC.disconnect();
  socketD.disconnect();
});

socketC.on('connect_error', (error) => {
  console.error('Partner C connection error:', error.message);
});

socketD.on('connect_error', (error) => {
  console.error('Partner D connection error:', error.message);
});
