const { getSession, deleteSession } = require('../services/sessionService');

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  let token = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else if (req.query && req.query.token) {
    token = req.query.token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please log in to proceed.'
    });
  }

  const session = getSession(token);
  if (!session) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session. Please log in again.'
    });
  }

  if (Date.now() > session.expiresAt) {
    deleteSession(token);
    return res.status(401).json({
      success: false,
      message: 'Session expired. Please log in again.'
    });
  }

  req.user = session;
  req.token = token;
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || (req.user.role !== 'admin' && req.user.username !== 'librarian')) {
    return res.status(403).json({
      success: false,
      message: 'Administrator privileges required for this operation.'
    });
  }
  return next();
}

module.exports = {
  authenticateToken,
  requireAdmin
};
