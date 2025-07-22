const schedule = require('node-schedule');
const cron = require('node-cron');
const { sendReportEmail, getNGReportForShift, getShiftsData } = require('../services/schedularService.js');

function cancelScheduledJob(jobName) {
  const job = schedule.scheduledJobs[jobName];
  if (job) job.cancel();
  delete schedule.scheduledJobs[jobName];
}

function scheduleShiftJob(shift) {
  const [hours, minutes] = shift.to_time.split(':');
  console.log(shift,hours,minutes);
  
  const jobTime = new Date();
  jobTime.setHours(Number(hours));
  jobTime.setMinutes(Number(minutes) + 1);
  jobTime.setSeconds(0);
  jobTime.setMilliseconds(0);

  if (jobTime <= new Date()) return; 

  const jobName = `shift-${shift.id}`;
  if (schedule.scheduledJobs[jobName]) {
    console.log(`Job ${jobName} already scheduled. Skipping.`);
    return;
  }
  schedule.scheduleJob(jobName, jobTime, async () => {
    try {
      const report = await getNGReportForShift(shift.shift);
      console.log(report);
      
      if (report.length > 0) {
        const formattedDate = new Date().toLocaleDateString('en-IN');
        await sendReportEmail(shift, report,formattedDate);
        console.log(`NG Report sent for shift ${shift.id}`);
     }else{
        console.log("No data for the shift recorded");
     }
    } catch (err) {
      console.error(`Failed to send report for shift ${shift.id}:`, err);
    } finally {
      cancelScheduledJob(jobName);
    }
  });

  console.log(`Scheduled shift ${shift.id} at ${jobTime}`);
}

async function scheduleAllShifts() {
  const shifts = await getShiftsData();
  shifts.forEach((shift) => {
    scheduleShiftJob(shift);
  });
  cron.schedule('5 0 * * *', async () => {
    console.log('Running daily schedule at 12:05 AM');
    const shifts = await getShiftsData();
    shifts.forEach((shift) => {
      scheduleShiftJob(shift);
    });
  });
}

module.exports = {
  scheduleAllShifts,
  scheduleShiftJob,
  cancelScheduledJob
};
