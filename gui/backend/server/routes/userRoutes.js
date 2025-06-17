const express = require('express');
const userController = require('../controllers/userController.js');
const middleware = require('../middlewares/authMiddleware.js')

const router = express.Router();

router.post('/register', userController.registerUser);
router.post('/login', userController.loginUser)
router.get('/myprofile', middleware, userController.myprofile)
router.post('/refreshtoken',userController.refreshToken)
router.post('/logout',userController.logout)

module.exports = router;
