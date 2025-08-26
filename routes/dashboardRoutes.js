// routes/dashboardRoutes.js
const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { isAuthenticated } = require('../middleware/authMiddleware');

// Todas as rotas aqui são protegidas
router.use(isAuthenticated);

router.get('/dashboard', dashboardController.showDashboard);
router.get('/analytics', dashboardController.showAnalytics);
router.get('/config', dashboardController.showConfig);
router.post('/config', dashboardController.updateConfig);

module.exports = router;
