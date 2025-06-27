const inspectionService = require('../services/inspectionService.js');
const asyncHandler = require('express-async-handler');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const getPastInspections = asyncHandler(async (req, res,next) => {
    try {
      const inputs = req?.body
      const [pastData, pastSummary, lastInspectionTime] = await Promise.all([
          inspectionService.getPastInspectionsData(inputs?.customerName,inputs?.modelType,inputs?.modelNumber),
          inspectionService.getPastInspectionsSummary(inputs?.customerName,inputs?.modelType,inputs?.modelNumber),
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
        if(!inputs?.dataCollection){
          const [pastData, pastSummary, lastInspectionTime] = await Promise.all([
            inspectionService.getPastInspectionsData(inputs?.customerName,inputs?.modelType,inputs?.modelNumber),
            inspectionService.getPastInspectionsSummary(inputs?.customerName,inputs?.modelType,inputs?.modelNumber),
            inspectionService.getLastInspectionTime()
          ]);
          return res.json({
            data: pastData,
            summary: pastSummary,
            lit: lastInspectionTime
          });
        } 
    } catch (error) {
        next([error?.message,error?.stack])
    }
});

const uploadImages = asyncHandler(async (req, res) => {
  try {
    const { inspection_id, images, model_number } = req.body;
    const { camera1, camera2, camera3 } = images;

    const baseDir = process.env.IMAGE_INSPECTION_DIR || '../../inspected_img';

    const saveCompressedImage = async (base64, camera) => {
      const dir = path.join(baseDir, camera);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const formatMatch = base64.match(/^data:image\/(\w+);base64,/);
      if (!formatMatch) throw new Error('Unsupported image format');

      const format = formatMatch[1].toLowerCase(); // jpg, jpeg, png
      const base64Data = base64.replace(/^data:image\/\w+;base64,/, '');
      const buffer = Buffer.from(base64Data, 'base64');

      console.log(`[${camera}] Original size: ${(buffer.length / 1024).toFixed(2)} KB`);

      let quality = 90;
      let compressedBuffer;

      while (quality >= 30) {
        const sharpInstance = sharp(buffer);
        compressedBuffer = (format === 'png')
          ? await sharpInstance.png({ compressionLevel: Math.floor((100 - quality) / 10) }).toBuffer()
          : await sharpInstance.jpeg({ quality }).toBuffer();

        if (compressedBuffer.length < 1024 * 1024) break;
        quality -= 10;
      }

      if (compressedBuffer.length >= 1024 * 1024) {
        console.warn(`[${camera}] Image is still over 1MB after compression`);
      }

      console.log(`[${camera}] Compressed size: ${(compressedBuffer.length / 1024).toFixed(2)} KB`);

      const ext = format === 'jpeg' ? 'jpg' : format;
      const filePath = path.join(dir, `${model_number}_${inspection_id}.${ext}`);
      fs.writeFileSync(filePath, compressedBuffer);
    };

    const promises = [];

    if (camera1) promises.push(saveCompressedImage(camera1, 'cam1'));
    if (camera2) promises.push(saveCompressedImage(camera2, 'cam2'));
    if (camera3) promises.push(saveCompressedImage(camera3, 'cam3'));

    console.log("called 2");
    

    await Promise.all(promises);

    res.status(200).json({ message: 'Images saved and compressed successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error saving images' });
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

const getInspectionsData = asyncHandler(async (req, res,next) => {
    try {
      const {title,data} = req?.body || {}
      console.log(title,data?.customerName, data?.modelType, data?.modelNumber);
      
      const result = await inspectionService.getInspectionsData(title,data?.customerName, data?.modelType, data?.modelNumber);
      console.log(result,"inspection data");
      
      return res?.json(result);
    } catch (error) {
      next([error?.message, error?.stack])
    }
});

module.exports = {
    getPastInspections,
    insertInspections,
    uploadImages,
    getMasterData,
    getMasterList,
    getInspectionsData
};
