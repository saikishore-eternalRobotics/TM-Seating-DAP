const express = require('express');
const configureController = require('../controllers/configureController.js');
const middleware = require('../middlewares/authMiddleware.js')

const router = express.Router();

router.get('/getshifts', configureController.getShifts);
router.post('/updateshifts', configureController.updateShifts);
router.get('/userslist',middleware,configureController.getUsers)
router.post('/reset',configureController.resetPassword)
router.post('/deleteuser',configureController.deleteUser)


module.exports = router;
