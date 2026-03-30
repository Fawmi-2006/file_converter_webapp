const express = require('express');
const { requireAuth } = require('../middlewares/requireAuth');
const { requireAdmin } = require('../middlewares/requireAdmin');
const { showDashboard, showUsers, showLogs } = require('../controllers/adminController');

const router = express.Router();

// All admin routes require an authenticated admin session.
router.use(requireAuth);
router.use(requireAdmin);

router.get('/', showDashboard);
router.get('/users', showUsers);
router.get('/logs', showLogs);

module.exports = router;
