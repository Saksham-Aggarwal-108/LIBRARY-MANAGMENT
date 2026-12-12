const crypto = require('crypto');

const activeSessions = new Map();
global.activeSessions = activeSessions;

function createSession(user, remember = false) {
  const token = crypto.randomBytes(32).toString('hex');
  const durationMs = remember ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  const expiresAt = Date.now() + durationMs;

  const sessionData = {
    userId: user.id,
    username: user.username,
    email: user.email,
    name: user.name,
    role: user.role || (user.username === 'librarian' ? 'admin' : 'student'),
    cardId: user.cardId || `BN-${Math.floor(10000 + Math.random() * 90000)}-2026`,
    expiresAt
  };

  activeSessions.set(token, sessionData);
  return { token, sessionData };
}

function getSession(token) {
  return activeSessions.get(token);
}

function setSession(token, sessionData) {
  activeSessions.set(token, sessionData);
}

function deleteSession(token) {
  return activeSessions.delete(token);
}

module.exports = {
  activeSessions,
  createSession,
  getSession,
  setSession,
  deleteSession
};
