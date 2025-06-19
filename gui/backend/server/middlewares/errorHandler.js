const logger = require('../config/logger.js');
require('dotenv').config();


const errorHandler = (err, req, res, next) => {
    logger.error(`Global error handler caught an error: ${err}`);
    const errStatus = 500;
    const errMsg = process.env.NODE_ENV == 'development' ?  (err[0] || 'Internal Server Error') :  'Internal Server Error';
    return res.status(errStatus).json({
        success: false,
        status: errStatus,
        message: errMsg,
        stack: process.env.NODE_ENV === 'development' ? err[1] : {}
    })
};

module.exports = errorHandler;
