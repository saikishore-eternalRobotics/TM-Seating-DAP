const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const path = require('path');
const cookieParser = require('cookie-parser');
const requestLogger = require('./middlewares/requestLogger.js');
const errorHandler = require('./middlewares/errorHandler.js');
const fs = require('fs');

dotenv.config();

const app = express();


app.use(helmet({crossOriginResourcePolicy: false}));
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(cookieParser());
app.use(express.json({ limit: '50mb' }));

app.use((req, res, next) => {
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Content-Security-Policy", "frame-ancestors 'none'");
  next();
});

app.use(express.static(path.join(__dirname, process.env.FRONTEND_BUILD_DIR || '../../frontend/dist')));


app.use(requestLogger);

/// apis goes here ///
app.use("/api/overview", require("./routes/overviewRoutes"));
app.use("/api/reports", require("./routes/reportsRoutes"));
app.use("/api/configure", require("./routes/configureRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/inspection", require("./routes/inspectionRoutes.js"));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

const conditionalStatic = (req, res, next) => {
  try {
    const cam = req?.params?.cam;
    const inspection_id = req?.params?.inspection_id;    
    const date = inspection_id.slice(0,8)

    const baseDir = path.resolve(process.env.IMAGE_INSPECTION_DIR || '../../inspected_img');
    const imageDir = path.join(baseDir, date, cam); 
    const fileName = `${inspection_id}${process.env.IMAGES_EXTENSION || '.jpg'}`;
    const filePath = path.join(imageDir, fileName);

    if (fs.existsSync(filePath)) {
      return res.sendFile(filePath);
    } else {
      return res.status(404).json({ message: "Image not found." });
    }

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "You don't have access to the image." });
  }
};
app.get("/api/inspectionimages/:cam/:inspection_id", conditionalStatic);

app.get('/{*any}', (req, res) => {
  res.sendFile(
    path.join(
      __dirname,
      process.env.FRONTEND_BUILD_DIR || '../../frontend/dist',
      process.env.FRONTEND_INDEX_FILE || 'index.html'
    )
  );
});

app.use(errorHandler);


module.exports = app;
