
const { io } = require('socket.io-client');

const SERVER_URL = 'http://localhost:5000';

// Fresh A-B test relationship
const relationshipId = '3e47df96-6e97-442d-979d-8bf89005ce08';

// Paste the fresh JWT tokens from Postman login responses.
// Keep these tokens only in your local test file. Never share them.
const tokenA = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjMzA5MjE3Ni03MmNkLTRjMjQtYWY0Yi1kYWU5MDk5NjdmNzUiLCJpYXQiOjE3OTUyODcyODMsImV4cCI6MTc5NTg5MjA4M30.2gngkzYNG1aNRFK6I-MmMEthrRxv7rwIhqQWsPCRtvY';
const tokenB = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI1YjZjNGNkZC1hNDM0LTQwMzQtYWM2Yy01YTJhYWI4MzMyZWUiLCJpYXQiOjE3OTUyODczOTgsImV4cCI6MTc5NTg5MjE5OH0.f8c0Y_WggZTlZrKTU_W-tufNJ4yzmfODhAieuFBN-Ps';

const socketA = io(SERVER_URL, {
  auth: { token: tokenA },
});

const socketB = io(SERVER_URL, {
  auth: { token: tokenB },
});

let aJoined = false;
let bJoined = false;
let messageSent = false;

function joinChat(socket, partnerName) {
  return new Promise((resolve, reject) => {
    socket.emit(
      'join_relationship',
      { relationshipId },
      (response) => {
        if (response?.status === 'success') {
          console.log(`${partnerName} joined the chat`);
          resolve();
        } else {
          reject(new Error(response?.message || 'Join failed'));
        }
      }
    );
  });
}

function checkAndSend() {
  if (!aJoined || !bJoined || messageSent) return;

  messageSent = true;

  socketA.emit(
    'send_message',
    {
      relationship_id: relationshipId,
      message_type: 'text',
      message_text: 'Hello B! Secure LOVELOCK messaging works! ❤️',
    },
    (response) => {
      console.log('Send result:', response);

      if (response?.status !== 'success') {
        socketA.disconnect();
        socketB.disconnect();
      }
    }
  );
}

socketA.on('connect', async () => {
  console.log('Account A authenticated and connected');

  try {
    await joinChat(socketA, 'Account A');
    aJoined = true;
    checkAndSend();
  } catch (error) {
    console.error('Account A join error:', error.message);
  }
});

socketB.on('connect', async () => {
  console.log('Account B authenticated and connected');

  try {
    await joinChat(socketB, 'Account B');
    bJoined = true;
    checkAndSend();
  } catch (error) {
    console.error('Account B join error:', error.message);
  }
});

socketB.on('receive_message', (message) => {
  console.log('Account B received:', message.message_text);
  console.log('Authenticated sender ID:', message.sender_id);

  socketA.disconnect();
  socketB.disconnect();
});

socketA.on('connect_error', (error) => {
  console.error('Account A connection error:', error.message);
});

socketB.on('connect_error', (error) => {
  console.error('Account B connection error:', error.message);
});
