const express = require('express');

const { showHomePage } = require('../controllers/conversionController');
const conversionRoutes = require('./conversionRoutes');
const authRoutes = require('./authRoutes');
const adminRoutes = require('./adminRoutes');

const router = express.Router();

router.get('/', showHomePage);
router.use('/', authRoutes);
router.use('/admin', adminRoutes);
router.use('/api/convert', conversionRoutes);

module.exports = router;
