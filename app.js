const path = require('path');
const crypto = require('node:crypto');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const session = require('express-session');
const MongoStore = require('connect-mongo').MongoStore;

const { env } = require('./src/config/env');
const routes = require('./src/routes');
const { notFoundHandler, errorHandler } = require('./src/middlewares/errorHandler');

const app = express();

app.set('trust proxy', env.trustProxy);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src', 'views'));

app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        "script-src": ["'self'"],
        "style-src": ["'self'", "'unsafe-inline'"]
      }
    },
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (env.nodeEnv === 'production' && env.sessionSecret === 'dev-secret-change-before-production') {
  console.error('FATAL: SESSION_SECRET must be set in production. Refusing to start.');
  process.exit(1);
}

app.use(
  session({
    name: 'fluxconvert.sid',
    secret: env.sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: env.mongoUri,
      touchAfter: 24 * 3600
    }),
    cookie: {
      httpOnly: true,
      secure: env.nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 
    }
  })
);

app.use((req, res, next) => {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  res.locals.csrfToken = req.session.csrfToken;

  res.locals.currentUser = req.session.userId
    ? {
        id: req.session.userId,
        email: req.session.userEmail,
        role: req.session.userRole,
        plan: req.session.userPlan,
        displayName: req.session.displayName
      }
    : null;

  next();
});

app.use(express.static(path.join(__dirname, 'src', 'public')));

app.use(routes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
