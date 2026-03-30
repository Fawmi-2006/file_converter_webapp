const express = require('express');
const {
  showLoginPage,
  showRegisterPage,
  handleRegister,
  handleLogin,
  handleLogout
} = require('../controllers/authController');

const router = express.Router();

router.get('/login', showLoginPage);
router.post('/login', handleLogin);

router.get('/register', showRegisterPage);
router.post('/register', handleRegister);

router.post('/logout', handleLogout);

module.exports = router;
