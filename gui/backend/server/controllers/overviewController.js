const overviewService = require('../services/overviewService');
const asyncHandler = require('express-async-handler');

const getTotalInspections = asyncHandler(async (req, res,next) => {
    try {
      const { date, shift } = req?.body;
      const totalInspections = await overviewService.getTotalInspections(date,shift);
      return res?.json(totalInspections);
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
