const path = require('path');
require('dotenv').config();
const { createLogger, transports, format } = require('winston');

const logFilePath = path.resolve(__dirname, process.env.LOGS_PATH || '../../../logs/app.log');

const logger = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp(),
    format.printf(({ timestamp, level, message }) => `[${timestamp}] ${level}: ${message}`)
  ),
  transports: [
    new transports.Console(),
    new transports.File({ filename: logFilePath })
  ]
});

module.exports = logger;
