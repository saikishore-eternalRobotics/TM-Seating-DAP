const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const logger = require('../config/logger.js'); 
require('dotenv').config();
const  DbConfig = require('../utils/dbConfig.js')

async function createDatabase(connection) {
  const dbName = process.env.DATABASE_NAME;
  if (!dbName) throw new Error("DATABASE_NAME is not defined in .env");
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
}

async function createSchema(connection) {
  const schemaPath = path.resolve(__dirname, process.env.DB_SCHEMA_PATH || '../../../database/schema.sql');
  if (!fs.existsSync(schemaPath)) throw new Error(`Schema file not found at: ${schemaPath}`);

  const createTableQuery = fs.readFileSync(schemaPath, 'utf-8');
  await connection.query(createTableQuery);
}

async function initializeDatabase() {
  let connection;

  try {
    connection = await mysql.createConnection(DbConfig);
    await createDatabase(connection);
    await connection.end();

    connection = await mysql.createConnection({
      ...DbConfig,
      database: process.env.DATABASE_NAME,
    });

    await createSchema(connection);
    logger.info('Database initialized successfully');
  } catch (error) {
    logger.error('Database initialization failed:', error);
  } finally {
    if (connection && connection.end) {
      await connection.end();
    }
  }
}

module.exports = initializeDatabase;
