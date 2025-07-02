const schedule = require('node-schedule');
const { sendReportEmail, getNGReportForShift, getShiftsData } = require('../services/schedularService.js');

function cancelScheduledJob(shiftId) {
  const jobName = `shift-${shiftId}`;
  const job = schedule.scheduledJobs[jobName];
  if (job) job.cancel();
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
    }
  });

  console.log(`Scheduled shift ${shift.id} at ${jobTime}`);
}

async function scheduleAllShifts() {
  const shifts = await getShiftsData();
  

  shifts.forEach((shift) => {
    cancelScheduledJob(shift.id);
    scheduleShiftJob(shift);
  });
}

module.exports = {
  scheduleAllShifts,
  scheduleShiftJob,
  cancelScheduledJob
};
