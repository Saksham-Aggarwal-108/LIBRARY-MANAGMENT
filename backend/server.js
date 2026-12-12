require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const config = require('./config/config');
const { initSeedData } = require('./services/seedService');
const {
  startNotificationScheduler,
  stopNotificationScheduler
} = require('./services/notificationScheduler');
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const borrowingRoutes = require('./routes/borrowingRoutes');
const communityRoutes = require('./routes/communityRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const { apiNotFoundHandler } = require('./middleware/errorMiddleware');

initSeedData();
startNotificationScheduler();

const app = express();

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  : null;

app.use(
  cors((req, callback) => {
    if (!allowedOrigins || allowedOrigins.length === 0) {
      return callback(null, { origin: true });
    }
    const reqOrigin = (req.headers.origin || '').replace(/\/+$/, '');
    const host = req.headers.host;
    const isSameOrigin =
      !reqOrigin || (host && (reqOrigin === `http://${host}` || reqOrigin === `https://${host}`));
    if (isSameOrigin || allowedOrigins.includes(reqOrigin)) {
      return callback(null, { origin: true });
    }
    const err = new Error('Origin not allowed by CORS');
    err.status = 403;
    return callback(err);
  })
);

app.use((err, _req, res, next) => {
  if (err && err.status === 403) {
    return res.status(403).json({ success: false, message: err.message });
  }
  return next(err);
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api', borrowingRoutes);
app.use('/api', communityRoutes);
app.use('/api', chatbotRoutes);

app.use('/api', apiNotFoundHandler);

// Static Frontend Assets (Images, Icons, & Production React Build)
app.use('/assets/images/logo', express.static(config.FRONTEND_ICONS_DIR, {
  maxAge: config.NODE_ENV === 'production' ? '1d' : 0
}));
app.use('/assets/images', express.static(config.FRONTEND_IMAGES_DIR, {
  maxAge: config.NODE_ENV === 'production' ? '1d' : 0
}));

if (fs.existsSync(config.FRONTEND_DIST_INDEX)) {
  app.use(express.static(config.FRONTEND_DIST_DIR, {
    setHeaders(res, filePath) {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      } else if (config.NODE_ENV === 'production') {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    }
  }));

  app.get('/{*splat}', (req, res) => {
    res.sendFile(config.FRONTEND_DIST_INDEX);
  });
} else {
  app.get('/{*splat}', (req, res) => {
    res.status(503).send(
      '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>BookNest | Build Required</title></head><body style="font-family:sans-serif;padding:40px;background:#f5f8fc;color:#102a43;"><h1>BookNest API Server Running</h1><p>Production React bundle <code>frontend/dist/index.html</code> was not found. Run <code>npm run build</code> inside <code>frontend/</code> to serve via Express, or open <a href="http://localhost:5173/">http://localhost:5173/</a> while running <code>npm run dev</code> in <code>frontend/</code>.</p></body></html>'
    );
  });
}

const server = app.listen(config.PORT, () => {
  console.log('===============================================');
  console.log(' BookNest Library Management System Backend');
  console.log(` Environment: ${config.NODE_ENV}`);
  console.log(` API Server:  http://localhost:${config.PORT}/api/health`);
  console.log('===============================================');
});

function shutdown(signal) {
  console.log(`\nReceived ${signal}. Shutting down BookNest backend gracefully...`);
  stopNotificationScheduler();
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
