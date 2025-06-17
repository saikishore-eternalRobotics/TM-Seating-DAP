const reportsService = require('../services/reportsService.js');
const asyncHandler = require('express-async-handler');

  
const getReports = asyncHandler(async (req, res,next) => {
try {
    const { fromDate,toDate,shift } = req.body;
    const [reportsData, reportsSummary] = await Promise.all([
      reportsService.getReportsData(fromDate, toDate, shift),
      reportsService.getReportsSummary(fromDate, toDate, shift)
    ]);

    return res.json({
      data: reportsData,
      summary: reportsSummary
    });
} catch (error) {
    next([error?.message,error?.stack])
}
});

module.exports = {
    getReports
};
