const express = require('express');

const { showHomePage } = require('../controllers/conversionController');
const conversionRoutes = require('./conversionRoutes');

const router = express.Router();

router.get('/', showHomePage);
router.use('/api/convert', conversionRoutes);

module.exports = router;
