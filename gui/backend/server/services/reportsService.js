const pool = require('../config/db.js');

  const getReportsData = (fromDate,toDate,shift) => {
    return new Promise((resolve, reject) => {
      let query = `select 
      i.inspection_id,
      m.customer_name,
      m.model_type,
      m.model_number,
      s.shift,
      DATE_FORMAT(i.inspection_date, '%d-%m-%Y %H:%i:%s') AS date,
      i.inspection_result 
      FROM inspections i
      JOIN master_copy m ON i.master_copy_id = m.id
      JOIN shifts s ON i.shift_id = s.id 
      WHERE DATE(i.inspection_date) BETWEEN ? AND ?
      AND i.data_collection = 0`;
      let queryParams = [fromDate, toDate]
        if(shift!=='All'){
            query += ` AND s.shift = ?`;
            queryParams.push(shift)
        }

      query +=  ` order by i.inspection_date desc;` ;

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
            CAST(SUM(CASE WHEN i.inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
            CAST(SUM(CASE WHEN i.inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections
        FROM 
            inspections i
        JOIN shifts s ON i.shift_id = s.id
        WHERE 
            DATE(i.inspection_date) BETWEEN ? AND ?`;
    let queryParams = [fromDate,toDate]   

    if(shift !== 'All'){
        query += ` AND s.shift = ?;`;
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
