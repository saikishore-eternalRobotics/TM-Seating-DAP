require('dotenv').config();

const DbConfig = {
  host: process.env.DATABASE_HOST,
  port: parseInt(process.env.DATABASE_PORT, 10), 
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  multipleStatements: true,
  connectionLimit: 10,
  queueLimit: 0,
};

module.exports = DbConfig;
