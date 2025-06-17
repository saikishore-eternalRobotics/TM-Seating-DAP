const express = require('express');
const overviewController = require('../controllers/overviewController.js');

const router = express.Router();

router.post('/totalinspections', overviewController?.getTotalInspections);
router.post('/recentinspections', overviewController?.getRecentInspections)

module.exports = router;