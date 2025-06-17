const fs = require('fs');
const path = require('path');
const checkDiskSpace = require('check-disk-space').default;
const logger = require('../config/logger.js');
const cron = require('node-cron');

const IMAGE_ROOT = path.resolve(__dirname, '../../../inspected_img');
const CAM_DIRS = ['cam1', 'cam2', 'cam3'];
const DISK_PATH = process.platform === 'win32' ? 'C:/' : '/'

const MIN_FREE_GB = 8;

const bytesToGB = (bytes) => bytes / (1024 ** 3);

function getAllImageFiles() {
  const all = [];
  for (const cam of CAM_DIRS) {
    const dir = path.join(IMAGE_ROOT, cam);
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir)
      .map(name => ({
        fullPath: path.join(dir, name),
        name,
        timeCode: name.replace(/\D/g, ''), // extract sortable digits
        stats: fs.statSync(path.join(dir, name))
      }))
      .filter(f => f.stats.isFile());
    all.push(...files);
  }
  return all;
}

async function cleanupIfLowDisk() {
  try {
    const { free } = await checkDiskSpace(DISK_PATH);
    let freeGB = bytesToGB(free);

    logger.info(`Free disk space: ${freeGB.toFixed(2)} GB`);

    if (freeGB >= MIN_FREE_GB) {
      logger.info('No cleanup needed.');
      return;
    }

    logger.warn(`Low disk space! Starting cleanup.`);

    const files = getAllImageFiles().sort((a, b) => a.timeCode.localeCompare(b.timeCode));
    let deleted = 0;

    for (const file of files) {
      if (!fs.existsSync(file.fullPath)) continue;

      fs.unlinkSync(file.fullPath);
      deleted++;

      const nowFree = bytesToGB((await checkDiskSpace(DISK_PATH)).free);
      if (nowFree >= MIN_FREE_GB) {
        logger.info(`Cleanup done. Deleted ${deleted} files.`);
        return;
      }
    }

    logger.warn(`Deleted ${deleted} files but disk still below safe threshold!`);
  } catch (err) {
    logger.error(`Cleanup error: ${err.message}`);
  }
}


function cleanUpScript() {
    try{
        cleanupIfLowDisk();
    }
    catch(err){
        logger.error(`Error occured while running cleanup script ${err}`)
    }

    //schedular to run the backup processes everyday at 1am//
    cron.schedule('0 1 * * *', () => {
        try{
            cleanupIfLowDisk();
        }
        catch(err){
            logger.error(`Error occured while running cleanup script ${err}`)
        }
    });
}

module.exports = cleanUpScript;
