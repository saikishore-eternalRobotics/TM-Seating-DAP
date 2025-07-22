const analyticsService = require('../services/analyticsService.js');
const asyncHandler = require('express-async-handler');

const getTotalInspections = asyncHandler(async (req, res,next) => {
    try {
      const inspectionInputs = req?.body
      const inspectionCounts = await analyticsService?.getTotalInspectionsData(inspectionInputs)
      console.log(inspectionCounts,"inspectionCounts");
      return res?.json(inspectionCounts);
    } catch (error) {
      next([error?.message, error?.stack]);
    }
  });
  
  const getVariantwiseInspections = asyncHandler(async (req, res,next) => {
    try {
      const inspectionInputs = req?.body;
      const result = await analyticsService?.getVariantwiseInspectionsData(inspectionInputs);
      return res?.json(result);
    } catch (error) {
      next([error?.message, error?.stack])
    }
  });


  const generateDateRange = (fromDate,toDate) =>{
    let dates = [];
      let currentDate = new Date(fromDate);
      const endDate = new Date(toDate);

      while (currentDate <= endDate) {
        const day = String(currentDate?.getDate())?.padStart(2, '0');   
        const month = String(currentDate?.getMonth() + 1).padStart(2, '0'); 
        const year = currentDate?.getFullYear(); 
        
        const formattedDate = `${day}-${month}-${year}`;

        dates?.push(formattedDate);
        currentDate?.setDate(currentDate.getDate() + 1); 
      }
    return dates;
  }

  const getDailyInspections = asyncHandler(async (req, res,next) => {
    try {
      const inspectionInputs = req?.body

      const {fromDate,toDate} = inspectionInputs

      const initialData = generateDateRange(fromDate, toDate)?.map(date => ({
        date,
        ok_inspections: 0,
        ng_inspections: 0
      }));

      const dailyCounts = await analyticsService?.getDailyInspectionsData(inspectionInputs)

      const mergedData = initialData?.map(initial => {
        const dailyEntry = dailyCounts?.find(daily => daily?.date == initial?.date);
        return dailyEntry
          ? { ...initial, ...dailyEntry }
          : initial; 
      });

      return res?.json(mergedData);
    } catch (error) {
      next([error?.message, error?.stack])
    }
  });

  const getModelTypewiseInspections = asyncHandler(async (req, res, next) => {
    try {
      const inspectionInputs = req?.body;
      const data = await analyticsService?.getModelTypewiseInspectionsData(inspectionInputs);
      console.log("model typewise",data);
      
      return res?.json(data);

    } catch (error) {
      next([error?.message, error?.stack]);
    }
  });
  
  const getDefects = asyncHandler(async (req, res, next) => {
    try {
      const inspectionInputs = req?.body;
      const result = await analyticsService?.getDefectsData(inspectionInputs);
      console.log("defects",result);
      
      return res.json(result);
  
    } catch (error) {
      next([error?.message, error?.stack]);
    }
  });
  
  

module.exports = {
    getTotalInspections,
    getModelTypewiseInspections,
    getDailyInspections,
    getVariantwiseInspections,
    getDefects
};
