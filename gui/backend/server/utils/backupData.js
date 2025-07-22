const fs = require('fs');
const path = require('path');
const logger = require('../config/logger.js'); 
const archiver = require('archiver');
const util = require('util');
const execPromise = util.promisify(require('child_process').exec);
require('dotenv').config();


const BACKUP_DIR = path?.resolve(__dirname, process.env.BACKUP_FOLDER || '../../../backups');
const INSPECTED_IMG_DIR = path?.resolve(__dirname, process.env.INSPECTED_IMG_DIR || '../../../inspected_img');

if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR);
}

async function backupDatabase(startDate,endDate) {
   try {
    const BACKUP_FILE = path.join(BACKUP_DIR, `backup_${startDate}_${endDate}.sql`);
    if (fs.existsSync(BACKUP_FILE)) {
      logger.info(`Database backup already exists for ${startDate}_${endDate}, skipping backup.`);
      return;
    }

    const DB_NAME = process.env.DATABASE_NAME;
    const DB_USER = process.env.DATABASE_USER;
    const DB_PASSWORD = process.env.DATABASE_PASSWORD;
    const MYSQLDUMP_PATH = process.env.MYSQLDUMP_PATH;
    const tables = [ 'inspections']; 
    const structureCommand = `"${MYSQLDUMP_PATH}" -u ${DB_USER} -p${DB_PASSWORD} --no-tablespaces --no-data ${DB_NAME} -r "${BACKUP_FILE}"`;

    await execPromise(structureCommand);
    logger.info(`Database structure backup completed.`);

    const startDateTime = `${startDate} 00:00:00`;
    const endDateTime = `${endDate} 23:59:59`;

    for (const table of tables) {
      const dataCommand = `"${MYSQLDUMP_PATH}" -u ${DB_USER} -p${DB_PASSWORD} --no-tablespaces ${DB_NAME} ${table} --where="inspection_date BETWEEN '${startDateTime}' AND '${endDateTime}'" >> "${BACKUP_FILE}"`;
      await execPromise(dataCommand);
      logger.info(`Data backup for table ${table} completed.`);
    }
  } catch (err) {
    logger.error(`Error occurred while backing up the database: ${err.message}`);
  }
}

const backupImages = async(startDate,endDate) => {
  try{
    const from = parseInt(startDate.replace(/-/g, ''),10); 
    const to = parseInt(endDate.replace(/-/g, ''), 10); 

    const zipFilePath = path.join(BACKUP_DIR, `backup_${startDate}_${endDate}.zip`);
    if (fs.existsSync(zipFilePath)) {
      logger.info(`Images backup already exists for ${startDate}-${endDate}, skipping backup.`);
      return;
    }
    const output = fs.createWriteStream(zipFilePath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => {
      logger.info(`Backup completed: ${zipFilePath} (${archive.pointer()} total bytes)`);
    });

    archive.on('error', (err) => {
      throw err;
    });

    archive.pipe(output);

    const folders = fs.readdirSync(INSPECTED_IMG_DIR, { withFileTypes: true });

    for (const dirent of folders) {
      if (dirent.isDirectory()) {
        const folderDate = parseInt(dirent.name, 10);

        if (folderDate >= from && folderDate <= to) {
          const fullPath = path.join(INSPECTED_IMG_DIR, dirent.name);
          archive.directory(fullPath, dirent.name);
        }
      }
    }
    await archive.finalize();
  }
  catch(err){
    logger.error(`Error occured while backing up the images ${err}`)
  }
};

async function startBackupScheduler(startDate,endDate) {
    try{
      await Promise.all([
        backupDatabase(startDate, endDate),
        backupImages(startDate, endDate)
      ]);
    }
    catch(err){
      logger.error(`Error occured while backup ${err}`)
    }
}

module.exports = startBackupScheduler