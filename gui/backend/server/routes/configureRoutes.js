const express = require('express');
const configureController = require('../controllers/configureController.js');
const middleware = require('../middlewares/authMiddleware.js')

const router = express.Router();

router.get('/getshifts',middleware, configureController.getShifts);
router.post('/updateshifts', middleware,configureController.updateShifts);
router.get('/userslist',middleware,configureController.getUsers)
router.post('/adduser',middleware,configureController.addUser)
router.post('/edituser',middleware,configureController.editUser)
router.post('/deleteuser',middleware,configureController.deleteUser)
router.post('/addbattery',configureController.addBattery)
router.post('/deletebattery',configureController.deleteBattery)
router.post('/editbattery',configureController.editBattery)
router.get('/getbatteries',middleware,configureController.getBatteries)


module.exports = router;
