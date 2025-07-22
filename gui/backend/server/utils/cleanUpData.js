const fs = require('fs');
const path = require('path');
const logger = require('../config/logger.js');
const {removeData} = require('../services/inspectionService.js');
require('dotenv').config();

const IMAGE_ROOT = path.resolve(__dirname, process.env.IMAGE_INSPECTION_DIR || '../../../inspected_img' );

async function cleanUpDatabase(startDate,endDate) {
  try {
    const result = await removeData(startDate,endDate);
    console.log("Cleaned up database for date range:", startDate, endDate);
  } catch (err) {
    console.log(`Cleanup error on database: ${err.message}`);
  }
}

async function cleanUpImages(startDate, endDate) {
  try {
    const start = parseInt(startDate.replace(/-/g, ''), 10); 
    const end = parseInt(endDate.replace(/-/g, ''), 10);

    if (!fs.existsSync(IMAGE_ROOT)) {
      console.log(`Image root directory not found: ${IMAGE_ROOT}`);
      return;
    }

    const folders = fs.readdirSync(IMAGE_ROOT, { withFileTypes: true });

    for (const dirent of folders) {
      if (dirent.isDirectory()) {
        const folderDate = parseInt(dirent.name, 10);
        if (!isNaN(folderDate) && folderDate >= start && folderDate <= end) {
          const fullPath = path.join(IMAGE_ROOT, dirent.name);
          fs.rmSync(fullPath, { recursive: true, force: true });
          console.log(`Deleted image folder: ${fullPath}`);
        }
      }
    }
  } catch (err) {
    console.log(`Cleanup error on images: ${err.message}`);
  }
}

async function cleanUpScript(startDate,endDate) {
    try{
      await Promise.all([
        cleanUpDatabase(startDate,endDate),
        cleanUpImages(startDate,endDate)
      ]);
    }
    catch(err){
      logger.error(`Error occured while running cleanup script ${err}`)
    }
}

module.exports = cleanUpScript;
