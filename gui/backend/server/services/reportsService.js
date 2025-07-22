const pool = require('../config/db.js');

  const getReportsData = (fromDate,toDate,shift) => {
    return new Promise((resolve, reject) => {
      let query = `select 
      inspection_id,
      customer_name,
      model_type,
      model_number,
      shift,
      DATE_FORMAT(inspection_date, '%d-%m-%Y %H:%i:%s') AS date,
      inspection_result,
      defects,
      defects_details,
      ros_details
      FROM inspections
      WHERE DATE(inspection_date) BETWEEN ? AND ?
      AND data_collection = 0`;
      let queryParams = [fromDate, toDate]
        if(shift!=='All'){
            query += ` AND shift = ?`;
            queryParams.push(shift)
        }

      query +=  ` order by inspection_date desc;` ;

      console.log(query,queryParams);
      

  
      pool.getConnection((err,connection) => {
        if(err) {
          return reject(err);
        }
        connection.query(query, queryParams, (err, result) => {
          connection.release();
          if (err) {
            return reject(err);
          }
          resolve(result);
        });
      })
    });
  };

  const getReportsSummary = (fromDate,toDate,shift) => {
  return new Promise((resolve, reject) => {

    let query = `SELECT 
            COUNT(*) AS total_inspections,
            CAST(SUM(CASE WHEN inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
            CAST(SUM(CASE WHEN inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections,
            CAST(SUM(defects) AS SIGNED) AS defects
        FROM 
            inspections
        WHERE 
            DATE(inspection_date) BETWEEN ? AND ?
            AND data_collection = 0`;
    let queryParams = [fromDate,toDate]   

    if(shift !== 'All'){
        query += ` AND shift = ?;`;
        queryParams.push(shift)
    }

    console.log(query,queryParams);
    

    pool.getConnection((err,connection) => {
      if(err) {
        return reject(err);
      }
      connection.query(query, queryParams, (err, result) => {
        connection.release();
        if (err) {
          return reject(err);
        }
        return resolve(result[0]);
      });
    })
  });
};
  
module.exports = {
    getReportsData,
    getReportsSummary
};
