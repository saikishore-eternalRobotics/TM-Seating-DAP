require('dotenv').config();
const mysql = require('mysql2');
const logger = require('./logger.js');
const DbConfig = require('../utils/dbConfig.js')

const pool = mysql.createPool({
  ...DbConfig,
  database: process.env.DATABASE_NAME,
});

function keepAlive(){
pool.getConnection((err, connection) => {
  if (err) {
    logger.error('Error getting connection from pool: ' + err.message);
    return;
  }

  connection.ping((pingErr) => {
    if (pingErr) {
      logger.error('Error pinging database: ' + pingErr.message);
    } else {
      console.log('Connected to the MySQL server (via connection pool).');
    }
    connection.release();
  });

});
}
setInterval(keepAlive,60000);
module.exports = pool;