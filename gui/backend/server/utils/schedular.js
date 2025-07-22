// services/backupService.js
const { getEarliestDate } = require('../services/schedularService.js');
const { scheduleJob, scheduledJobs } = require('node-schedule');
const startBackupScheduler  = require('../utils/backupData.js');
const  cleanUpScript = require('../utils/cleanUpData.js');
const cron = require('node-cron');

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

function scheduleBackupJob(startDateStr) {
    const startDate = new Date(startDateStr);
    const backupDate = new Date(startDate);
    backupDate.setDate(backupDate.getDate() + 60);

    const jobName = `backup-${formatDate(startDate)}`;
    if (scheduledJobs[jobName]) {
        console.log(`Backup job already scheduled: ${jobName}`);
        return;
    }

    scheduleJob(jobName, backupDate, async () => {
        try {
            const endDate = new Date(backupDate); 
            endDate.setDate(endDate.getDate() - 1);
            const endDateStr = formatDate(endDate);
            console.log(`Running backup from ${startDateStr} to ${endDateStr}`);
            await startBackupScheduler(startDateStr, endDateStr);
            await cleanUpScript(startDateStr, endDateStr);
            scheduleBackupJob(formatDate(backupDate));
        } catch (err) {
            console.error(`Backup job failed for ${jobName}:`, err);
        } finally {
            const job = scheduledJobs[jobName];
            if (job) job.cancel();
            delete scheduledJobs[jobName];
            console.log(`Cleaned up job: ${jobName}`);
        }
    });

    console.log(`Scheduled backup job: ${jobName} on ${backupDate}`);
}

async function setupInitialBackupScheduler() {
    let result = await getEarliestDate();
    if (!result || result.length === 0) return;

    let earliestDate = result[0]?.date;
    console.log(`Earliest date found: ${earliestDate}`);

    let currentStartDate = new Date(earliestDate);

    while (true) {
        const backupEndDate = new Date(currentStartDate);
        backupEndDate.setDate(backupEndDate.getDate() + 60);

        if (backupEndDate <= new Date()) {
            const endDateStr = formatDate(new Date(backupEndDate.setDate(backupEndDate.getDate() - 1)));
            const startDateStr = formatDate(currentStartDate);

            console.log(`Missed backup for ${startDateStr} to ${endDateStr}, running immediately...`);
            await startBackupScheduler(startDateStr, endDateStr);
            await cleanUpScript(startDateStr, endDateStr);

            currentStartDate.setDate(currentStartDate.getDate() + 60);
        } else {
            break;
        }
    }

    const nextBackupDate = formatDate(currentStartDate);
    scheduleBackupJob(nextBackupDate);

    cron.schedule('15 0 * * *', async () => {
        console.log('Running daily schedule at 12:15 AM');
        setupInitialBackupScheduler();
    });
}


module.exports = setupInitialBackupScheduler
