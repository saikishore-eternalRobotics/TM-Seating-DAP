const inspectionService = require('../services/inspectionService.js');
const asyncHandler = require('express-async-handler');
const configureService = require('../services/configureService.js')
const fs = require('fs');
const path = require('path');

const getPastInspections = asyncHandler(async (req, res,next) => {
    try {
        const [pastData, pastSummary, lastInspectionTime] = await Promise.all([
            inspectionService.getPastInspectionsData(),
            inspectionService.getPastInspectionsSummary(),
            inspectionService.getLastInspectionTime()
        ]);
        
        return res.json({
            data: pastData,
            summary: pastSummary,
            lit: lastInspectionTime
        });
        
    } catch (error) {
        next([error?.message,error?.stack])
    }
});

const insertInspections = asyncHandler(async (req, res,next) => {
    try {
        const inputs = req?.body
        const result = await inspectionService.insertInspectionsData(inputs);
        return res?.json(result);
    } catch (error) {
        next([error?.message,error?.stack])
    }
});

const uploadImages = asyncHandler(async (req, res) => {
  try {
    const { inspection_id, images, model_number } = req.body;
    const { camera1, camera2, camera3 } = images;

    
    const baseDir = process.env.IMAGE_INSPECTION_DIR || '../../../inspected_img';
    console.log(baseDir);

    const saveImage = (base64, camera) => {
        
      const dir = path.join(baseDir, camera);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const filePath = path.join(dir, `${model_number}_${inspection_id}.jpg`);
      const base64Data = base64.replace(/^data:image\/\w+;base64,/, '');

      fs.writeFileSync(filePath, base64Data, { encoding: 'base64' });
    };

    camera1 && saveImage(camera1, 'cam1');
    camera2 && saveImage(camera2, 'cam2');
    camera3 && saveImage(camera3, 'cam3');

    return res.status(200).json({ message: 'Images saved successfully' });
  } catch (err) {
    console.error(err);
    return es.status(500).json({ message: 'Error saving images' });
  }
});

const getMasterData = asyncHandler(async (req, res,next) => {
    try {
      const {customer,model,model_number} = req?.body;
      const data = await inspectionService.getMasterData({customer,model,model_number});
      console.log(data,"master data");
      
      return res?.json(data);
    } catch (error) {
      next([error?.message, error?.stack])
    }
});

const getMasterList = asyncHandler(async (req, res,next) => {
    try {
      const {customer,model,model_number} = req?.body || {}
      console.log(customer,model,model_number);
      
      const data = await inspectionService.getMasterList({customer,model,model_number});
      console.log(data,"master list");
      
      return res?.json(data);
    } catch (error) {
      next([error?.message, error?.stack])
    }
});

module.exports = {
    getPastInspections,
    insertInspections,
    uploadImages,
    getMasterData,
    getMasterList
};
