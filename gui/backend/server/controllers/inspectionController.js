const inspectionService = require('../services/inspectionService.js');
const asyncHandler = require('express-async-handler');
const configureService = require('../services/configureService.js')
const fs = require('fs');
const path = require('path');

const getShiftFromDateTime = (date,shifts) => {
    const inspection = new Date(date);
    const inspectionMinutes = inspection.getHours() * 60 + inspection.getMinutes();
console.log(inspectionMinutes);

    for (const shift of shifts) {
        const [fromH, fromM] = shift.from_time.split(':').map(Number);
        const [toH, toM] = shift.to_time.split(':').map(Number);

        const fromMinutes = fromH * 60 + fromM;
        const toMinutes = toH * 60 + toM;
        console.log(fromMinutes,toMinutes);
        

        if (fromMinutes < toMinutes) {
            if (inspectionMinutes >= fromMinutes && inspectionMinutes < toMinutes) {
                return shift.shift;
            }
        } else {
            if (inspectionMinutes >= fromMinutes || inspectionMinutes < toMinutes) {
                return shift.shift;
            }
        }
    }

    return null; 
}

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
        const {inspection_date} = inputs;
        const shiftdetails = await configureService.getShiftsData();
        const shift = getShiftFromDateTime(inspection_date,shiftdetails);
        const finalInputs = [
            inputs?.inspection_id,
            inputs?.modelCase,
            inputs?.variant,
            inputs?.modelNumber,
            shift,
            inspection_date,
            inputs?.overall_result ? 'OK' : 'NG',
            JSON.stringify({
                marking_point: inputs?.marking_point,
                camera_1: inputs?.camera_1,
                camera_2: inputs?.camera_2,
                camera_3: inputs?.camera_3
            }),
            inputs?.user,
            inputs?.dataCollection
        ]
        console.log(finalInputs);
        
        const result = await inspectionService.insertInspectionsData(finalInputs);
        return res?.json(result);
    } catch (error) {
        next([error?.message,error?.stack])
    }
});

const uploadImages = asyncHandler(async (req, res) => {
  try {
    const { inspection_id, images } = req.body;
    const { camera1, camera2, camera3 } = images;

    
    const baseDir = process.env.IMAGE_INSPECTION_DIR;
    console.log(baseDir);

    const saveImage = (base64, camera) => {
        
      const dir = path.join(baseDir, camera);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const filePath = path.join(dir, `${inspection_id}.jpg`);
      const base64Data = base64.replace(/^data:image\/\w+;base64,/, '');

      fs.writeFileSync(filePath, base64Data, { encoding: 'base64' });
    };

    camera1 && saveImage(camera1, 'cam1');
    camera2 && saveImage(camera2, 'cam2');
    camera3 && saveImage(camera3, 'cam3');

    res.status(200).json({ message: 'Images saved successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error saving images' });
  }
});

module.exports = {
    getPastInspections,
    insertInspections,
    uploadImages
};
