const express = require('express');
const analyticsController = require('../controllers/analyticsController.js');

const router = express.Router();

router.post('/totalinspections', analyticsController.getTotalInspections);
router.post('/modeltypewiseinspections', analyticsController.getModelTypewiseInspections);
router.post('/variantwiseinspections', analyticsController.getVariantwiseInspections);
router.post('/defects', analyticsController.getDefects);
router.post('/dailyinspections', analyticsController.getDailyInspections)

module.exports = router;
