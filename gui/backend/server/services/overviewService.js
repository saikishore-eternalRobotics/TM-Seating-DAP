const pool = require('../config/db');

const getTotalInspections = (date,shift) => {
  return new Promise((resolve, reject) => {

    let query = `
      SELECT 
        COUNT(*) AS total_inspections,
        CAST(SUM(CASE WHEN i.inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
        CAST(SUM(CASE WHEN i.inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections
      FROM inspections i
      JOIN shifts s ON i.shift_id = s.id
      WHERE DATE(i.inspection_date) = ?
      AND i.data_collection = 0`;

    let queryParams = [date];

    if (shift !== 'All') {
      query += ` AND s.shift = ?`;
      queryParams.push(shift);
    }

    pool.getConnection((err,connection) => {
      if(err) {
        return reject(err);
      }
      connection.query(query, queryParams, (err, result) => {
        connection.release();
        if (err) {
          return reject(err);
        }
        return resolve(result);
      });
    })
  });
};

const getRecentInspections = (date,shift) => {
  return new Promise((resolve, reject) => {
    let query = `SELECT 
      i.inspection_id,
      m.model_type,
      m.model_number,
      m.customer_name,
      s.shift,
      DATE_FORMAT(i.inspection_date, '%d-%m-%Y %H:%i:%s') AS date,
      i.inspection_result
      FROM inspections i
      JOIN master_copy m ON i.master_copy_id = m.id
      JOIN shifts s ON i.shift_id = s.id
      WHERE DATE(i.inspection_date) = ?
      AND i.data_collection = 0` ;
    let queryParams = [date]


    if(shift !== 'All'){
        query += ` AND s.shift = ?`;
        queryParams.push(shift)
    }

    query+=  ` ORDER BY i.inspection_date DESC LIMIT 5;`;
    

    pool.getConnection((err,connection) => {
      if(err) {
        return reject(err);
      }
      connection.query(query, queryParams, (err, result) => {
        connection.release();
        if (err) {
          return reject(err);
        }        
        return resolve(result);
      });
    })
  });
};
  
module.exports = {
    getTotalInspections,
    getRecentInspections
};
