const { FILES } = require('../config/config');
const { readJson, writeJson } = require('../models/jsonStore');
const { hashPassword, verifyPassword } = require('../utils/passwordUtils');
const { createSession, setSession, deleteSession } = require('../services/sessionService');

function register(req, res) {
  try {
    const { name, username, email, password } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Full name is required.' });
    }
    if (!username || username.trim().length < 4) {
      return res.status(400).json({ success: false, message: 'Username must be at least 4 characters.' });
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'A valid email address is required.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const trimmedUsername = username.trim().toLowerCase();
    const trimmedEmail = email.trim().toLowerCase();
    const users = readJson(FILES.users, []);

    if (users.some((u) => u.username.toLowerCase() === trimmedUsername)) {
      return res.status(400).json({ success: false, message: 'Username is already taken.' });
    }
    if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
      return res.status(400).json({ success: false, message: 'Email is already registered.' });
    }

    const newUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: name.trim(),
      username: trimmedUsername,
      email: trimmedEmail,
      passwordHash: hashPassword(password),
      cardId: `BN-${Math.floor(10000 + Math.random() * 90000)}-2026`,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    writeJson(FILES.users, users);

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully! You can now log in.'
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error during registration.' });
  }
}

function login(req, res) {
  try {
    const { username, password, remember } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username/Email and Password are required.'
      });
    }

    const identifier = username.trim().toLowerCase();
    const users = readJson(FILES.users, []);

    const user = users.find(
      (u) => u.username.toLowerCase() === identifier || u.email.toLowerCase() === identifier
    );

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username/email or password.'
      });
    }

    const { token, sessionData } = createSession(user, Boolean(remember));

    return res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: {
        id: sessionData.userId,
        username: sessionData.username,
        email: sessionData.email,
        name: sessionData.name,
        role: sessionData.role,
        cardId: sessionData.cardId
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error during login.' });
  }
}

function getMe(req, res) {
  const users = readJson(FILES.users, []);
  const user = users.find((u) => u.id === req.user.userId);

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  return res.json({
    success: true,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      cardId: user.cardId || req.user.cardId
    }
  });
}

function logout(req, res) {
  deleteSession(req.token);
  return res.json({
    success: true,
    message: 'Logged out successfully.'
  });
}

function forgotPassword(req, res) {
  try {
    const { identifier } = req.body;
    if (!identifier || !identifier.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your username or registered email.'
      });
    }

    const trimmed = identifier.trim().toLowerCase();
    const users = readJson(FILES.users, []);
    const user = users.find(
      (u) => u.username.toLowerCase() === trimmed || u.email.toLowerCase() === trimmed
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No registered account found with that email or username.'
      });
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const tokens = readJson(FILES.resetTokens, []);

    tokens.push({
      userId: user.id,
      email: user.email,
      code: resetCode,
      expiresAt: Date.now() + 15 * 60 * 1000
    });
    writeJson(FILES.resetTokens, tokens);

    return res.json({
      success: true,
      message: `Password reset verification code generated for ${user.email}.`,
      verificationCode: resetCode,
      email: user.email
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

function resetPassword(req, res) {
  try {
    const { email, code, newPassword } = req.body;

    if (!email || !code || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, verification code, and new password are required.'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters.'
      });
    }

    const tokens = readJson(FILES.resetTokens, []);
    const tokenIndex = tokens.findIndex(
      (t) =>
        t.email.toLowerCase() === email.trim().toLowerCase() &&
        t.code === code.trim() &&
        t.expiresAt > Date.now()
    );

    if (tokenIndex === -1) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification code.' });
    }

    const tokenEntry = tokens[tokenIndex];
    tokens.splice(tokenIndex, 1);
    writeJson(FILES.resetTokens, tokens);

    const users = readJson(FILES.users, []);
    const userIndex = users.findIndex((u) => u.id === tokenEntry.userId);
    if (userIndex === -1) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    users[userIndex].passwordHash = hashPassword(newPassword);
    writeJson(FILES.users, users);

    return res.json({
      success: true,
      message: 'Password reset successfully! You can now log in with your new password.'
    });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

function updateProfile(req, res) {
  try {
    const { name, email } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name cannot be blank.' });
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'A valid email is required.' });
    }

    const users = readJson(FILES.users, []);
    const userIndex = users.findIndex((u) => u.id === req.user.userId);

    if (userIndex === -1) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const existingWithEmail = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.id !== req.user.userId
    );
    if (existingWithEmail) {
      return res.status(400).json({
        success: false,
        message: 'This email is already in use by another account.'
      });
    }

    users[userIndex].name = name.trim();
    users[userIndex].email = email.trim().toLowerCase();
    writeJson(FILES.users, users);

    req.user.name = users[userIndex].name;
    req.user.email = users[userIndex].email;
    setSession(req.token, req.user);

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: users[userIndex].id,
        username: users[userIndex].username,
        email: users[userIndex].email,
        name: users[userIndex].name,
        cardId: users[userIndex].cardId || req.user.cardId
      }
    });
  } catch (err) {
    console.error('Profile update error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current and new password are required.'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters.'
      });
    }

    const users = readJson(FILES.users, []);
    const userIndex = users.findIndex((u) => u.id === req.user.userId);

    if (userIndex === -1) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const isMatch = verifyPassword(currentPassword, users[userIndex].passwordHash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    users[userIndex].passwordHash = hashPassword(newPassword);
    writeJson(FILES.users, users);

    return res.json({
      success: true,
      message: 'Password changed successfully.'
    });
  } catch (err) {
    console.error('Password change error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
}

module.exports = {
  register,
  login,
  getMe,
  logout,
  forgotPassword,
  resetPassword,
  updateProfile,
  changePassword
};
