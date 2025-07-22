const overviewService = require('../services/overviewService.js');
const asyncHandler = require('express-async-handler');

const getTotalInspections = asyncHandler(async (req, res,next) => {
    try {
      const { date, shift } = req?.body;
      const totalInspections = await overviewService.getTotalInspections(date,shift);
      console.log(totalInspections,"totalInspections");
      const percentage_ng_inspections = totalInspections[0]?.total_inspections ? ((totalInspections[0]?.ng_inspections / totalInspections[0]?.total_inspections) * 100).toFixed(2) : 0;
      const finalTotalInspections = { ...totalInspections[0], percentage_ng_inspections };
      console.log(finalTotalInspections,"finalTotalInspections");
      
      return res?.json(finalTotalInspections);
    } catch (error) {
      next([error?.message, error?.stack])
    }
  });
  
  const getRecentInspections = asyncHandler(async (req, res,next) => {
    try {
      const { date, shift } = req?.body;
      let recentInspections = await overviewService.getRecentInspections(date,shift)
      return res?.json(recentInspections);
    } catch (error) {
      next([error?.message, error?.stack])
    }
  });



module.exports = {
    getTotalInspections,
    getRecentInspections
  };
