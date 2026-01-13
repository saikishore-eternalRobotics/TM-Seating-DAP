const express = require('express');
const inspectionController = require('../controllers/inspectionController.js');

const router = express.Router();

router.post('/', inspectionController.insertInspections);
router.post('/pastinspections', inspectionController.getPastInspections);
router.post('/uploadimages', inspectionController.uploadImages);
router.post('/getmasterdata', inspectionController.getMasterData);
router.post('/getmasterlist', inspectionController.getMasterList);
router.post('/inspectionsdata', inspectionController.getInspectionsData);
router.post('/lastinspectiontime', inspectionController.getLastInspectionTime);
router.get('/get-inspection-count', inspectionController.getInspectionCount);

module.exports = router;
