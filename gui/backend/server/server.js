const app = require('./app.js');
const initializeDatabase = require('./utils/buildSchema.js');
const setupInitialBackupScheduler = require('./utils/schedular.js');
const {scheduleAllShifts} = require('./utils/sendEmail.js');

const startApp = async () => {
  await initializeDatabase(); 
  setupInitialBackupScheduler();
  scheduleAllShifts();

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
};

startApp();