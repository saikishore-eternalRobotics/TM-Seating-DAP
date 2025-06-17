const express = require('express');
const inspectionController = require('../controllers/inspectionController.js');

const router = express.Router();

router.post('/', inspectionController.insertInspections);
router.get('/pastinspections', inspectionController.getPastInspections);
router.post('/uploadimages', inspectionController.uploadImages);


module.exports = router;
