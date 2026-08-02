/**
 * app.js
 * נקודת הכניסה לאפליקציה. מגדיר את שרת Express, מנוע התבניות (EJS = ה-View),
 * middleware (session, קבצים סטטיים, משתמש מחובר), ומחבר את כל ה-routers (שכבת ה-Router).
 */
require('dotenv').config();
const path = require('path');

/**
 * mtacloud חוסם חיבורי MySQL חיצוניים (פורט 3306) מהאינטרנט, אבל מאפשר SSH (פורט 22).
 * כשמריצים את השרת הזה לא על אותה מכונה (למשל ב-Render), חייבים לפתוח מנהרת SSH
 * לפני יצירת ה-pool ב-config/db.js, ולהפנות את DB_HOST/DB_PORT ללוקאלהוסט של המנהרה.
 */
async function setupSshTunnelIfNeeded() {
  if (process.env.SSH_TUNNEL !== 'true') return;

  const { createTunnel } = require('tunnel-ssh');
  const localPort = parseInt(process.env.SSH_LOCAL_PORT, 10) || 3307;

  await createTunnel(
    { autoClose: false },
    { host: '127.0.0.1', port: localPort },
    {
      host: process.env.SSH_HOST,
      port: parseInt(process.env.SSH_PORT, 10) || 22,
      username: process.env.SSH_USER,
      password: process.env.SSH_PASS,
      readyTimeout: 30000,
      debug: process.env.SSH_DEBUG === 'true' ? function (msg) { console.log('[ssh2] ' + msg); } : undefined
    },
    { dstAddr: '127.0.0.1', dstPort: 3306 }
  );

  process.env.DB_HOST = '127.0.0.1';
  process.env.DB_PORT = String(localPort);
  console.log('SSH tunnel established: localhost:' + localPort + ' -> ' + process.env.SSH_HOST + ':3306');
}

async function start() {
  await setupSshTunnelIfNeeded();

  // דרישות שתלויות ב-DB_HOST/DB_PORT מגיעות רק אחרי הקמת המנהרה (אם צריך)
  const express = require('express');
  const session = require('express-session');
  const { attachUser } = require('./middleware/auth');

  const homeRoutes = require('./routes/homeRoutes');
  const authRoutes = require('./routes/authRoutes');
  const toolsRoutes = require('./routes/toolsRoutes');
  const reviewsRoutes = require('./routes/reviewsRoutes');
  const tipsRoutes = require('./routes/tipsRoutes');

  const app = express();

  // View engine - שכבת ה-View
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));

  // קבצים סטטיים (css/js/images)
  app.use(express.static(path.join(__dirname, 'public')));

  // פענוח גוף הבקשה מטפסים
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());

  // ניהול משתמש מחובר (session)
  app.use(session({
    secret: process.env.SESSION_SECRET || 'toolshare-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 4 } // 4 שעות
  }));

  // מזין currentUser/flash לכל התבניות
  app.use(attachUser);

  // שכבת ה-Router: חיבור נתיבי ה-URL לבקרים המתאימים
  app.use('/', homeRoutes);
  app.use('/', authRoutes);
  app.use('/tools', toolsRoutes);
  app.use('/reviews', reviewsRoutes);
  app.use('/tips', tipsRoutes);

  // דף 404 פשוט
  app.use(function (req, res) {
    res.status(404).send('404 - העמוד המבוקש לא נמצא. <a href="/">חזרה לדף הבית</a>');
  });

  // טיפול בשגיאות כללי
  app.use(function (err, req, res, next) {
    console.error(err);
    res.status(500).send('אירעה שגיאת שרת. אנא נסה שוב מאוחר יותר.');
  });

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, function () {
    console.log('ToolShare server running on port ' + PORT);
  });
}

start().catch(function (err) {
  console.error('Failed to start server:', err);
  process.exit(1);
});
