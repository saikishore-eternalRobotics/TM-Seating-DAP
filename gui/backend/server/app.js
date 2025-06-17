const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const path = require('path');
const cookieParser = require('cookie-parser');
const requestLogger = require('./middlewares/requestLogger.js');
const errorHandler = require('./middlewares/errorHandler.js');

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
    let cam = req?.params?.cam;
    let inspection_id = req?.params?.inspection_id;    
    const temp =`${process.env.IMAGE_INSPECTION_DIR}${cam}\\${inspection_id}${process.env.IMAGES_EXTENSION}`;
    express.static(temp)(req, res, next);
  } catch (err) {
    res.json("You don't have access to the image.");
  }
};
app.use("/api/inspectionimages/:cam/:inspection_id", conditionalStatic);

app.get('/{*any}', (req, res) => {
  res.sendFile(
    path.join(
      __dirname,
      process.env.FRONTEND_BUILD_DIR,
      process.env.FRONTEND_INDEX_FILE
    )
  );
});

app.use(errorHandler);


module.exports = app;
