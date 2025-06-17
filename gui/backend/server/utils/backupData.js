const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const logger = require('../config/logger.js'); 
const { exec } = require('child_process');
const archiver = require('archiver');
const cron = require('node-cron');
require('dotenv').config();
const DbConfig = require('../utils/dbConfig.js')

const dbConfig = {
    ...DbConfig,
    database: process.env.DATABASE_NAME,
};

const fetchDate = async() =>{
  const query = `SELECT DATE_FORMAT(inspection_date, '%Y-%m-%d') AS inspection_date from inspections order by inspection_date DESC limit 1;`
  const connection = await mysql.createConnection(dbConfig)
  const result =  await connection.query(query)
  return result[0][0]?.inspection_date
}

const isToday = (date) => {
  const today = new Date()
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset()); 
  const currentDate = today.toISOString().slice(0, 10);  
  return currentDate === date;
}

const BACKUP_DIR = path?.join(__dirname, process.env.BACKUP_FOLDER);

if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR);
}

async function backupDatabase() {
   try {
    const date = await fetchDate()
    if (!date) {
      logger.info('Date is not present, skipping image backup.');
      return;
    }
    if (isToday(date)) {
      logger.info(`Last inspection date is today (${date}), skipping database backup.`);
      return;
    }
    const BACKUP_FILE = path.join(BACKUP_DIR, `backup-${date}.sql`);
    if (fs.existsSync(BACKUP_FILE)) {
      logger.info(`Database backup already exists for ${date}, skipping backup.`);
      return;
    }
    if (!fs.existsSync(BACKUP_DIR)) {
      fs.mkdirSync(BACKUP_DIR);
    }
    const DB_NAME = process.env.DATABASE_NAME;
    const DB_USER = process.env.DATABASE_USER;
    const DB_PASSWORD = process.env.DATABASE_PASSWORD;
    const MYSQLDUMP_PATH = process.env.MYSQLDUMP_PATH;
    const tables = [ 'inspections']; 
    const structureCommand = `"${MYSQLDUMP_PATH}" -u ${DB_USER} -p${DB_PASSWORD} --no-tablespaces --no-data ${DB_NAME} -r "${BACKUP_FILE}"`;

    exec(structureCommand, (error, stdout, stderr) => {
      if (error) {
        logger.error(`Error during initial table structure dump: ${stderr || error.message}`);
        return;
      }
      logger.info(`Database structure backup completed.`);
      backupTableData(0); 
      function backupTableData(index) {
        if (index >= tables.length) {
          logger.info(`All tables data backup completed successfully for ${date}.`);
          return; 
        }
        const table = tables[index];
        const dataCommand = `"${MYSQLDUMP_PATH}" -u ${DB_USER} -p${DB_PASSWORD} --no-tablespaces ${DB_NAME} ${table} --where="DATE(created_at) = '${date}'" >> "${BACKUP_FILE}"`;
        exec(dataCommand, (err, stdout, stderr) => {
          if (err) {
            logger.error(`Error during data backup for table ${table}: ${stderr || err.message}`);
          } else {
            logger.info(`Data backup for table ${table} completed.`);
          }
          backupTableData(index + 1);
        });
      }
    });
  } catch (err) {
    logger.error(`Error occurred while backing up the database: ${err.message}`);
  }
}

const backupImages = async() => {
  try{
    const date = await fetchDate()
    if (!date) {
      logger.info('Date is not present, skipping image backup.');
      return;
    }
    if (isToday(date)) {
      logger.info(`Last inspection date is today (${date}), skipping image backup.`);
      return;
    }
    const today = date?.replace(/-/g, ''); 
    const sourceDir = path.resolve(__dirname,process.env.IMAGE_INSPECTION_DIR,today);
    if (!fs.existsSync(sourceDir)) {
      logger.info(`No image folder found for today (${today}), skipping backup.`);
      return;
    }
    const outputFilePath = path.resolve(__dirname,BACKUP_DIR, `backup-${today}.zip`);
    if (fs.existsSync(outputFilePath)) {
      logger.info(`Image backup already exists for ${date}, skipping backup.`);
      return;
    }
    const output = fs.createWriteStream(outputFilePath);
    const archive = archiver('zip', { zlib: { level: 9 } });
     output.on('close', () => {
      logger.info(`Image backup for ${today} completed. Total bytes: ${archive.pointer()}`);
    });
    archive.on('error', (err) => {
      logger.error(`Error occurred while backing up the images for ${today}: ${err}`);
      throw err;
    });
    archive.pipe(output);
    archive.directory(sourceDir, false); 
    await archive.finalize();
  }
  catch(err){
    logger.error(`Error occured while backing up the images ${err}`)
  }
};

function startBackupScheduler() {
    try{
        backupDatabase();
        backupImages();
    }
    catch(err){
        logger.error(`Error occured while backup ${err}`)
    }

    //schedular to run the backup processes everyday at 12am//
    cron.schedule('0 0 * * *', () => {
        try{
            backupDatabase();
            backupImages();
        }
        catch(err){
            logger.error(`Error occured while backup ${err}`)
        }
    });
}

module.exports = startBackupScheduler