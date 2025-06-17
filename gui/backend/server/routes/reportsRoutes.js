const express = require('express');
const reportsController = require('../controllers/reportsController.js');

const router = express.Router();

router.post('/', reportsController.getReports);

module.exports = router;
