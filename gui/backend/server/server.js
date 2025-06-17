const app = require('./app.js');
const initializeDatabase = require('./utils/buildSchema.js');
const startBackupScheduler = require('./utils/backupData.js');
const cleanUpScript = require('./utils/cleanUpData.js');

const startApp = async () => {
  await initializeDatabase(); 
  startBackupScheduler();
  cleanUpScript();

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
};

startApp();