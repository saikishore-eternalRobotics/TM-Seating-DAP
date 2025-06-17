const pool = require('../config/db');

const getTotalInspections = (date,shift) => {
  return new Promise((resolve, reject) => {

    let query = `SELECT 
            COUNT(*) AS total_inspections,
            CAST(SUM(CASE WHEN inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
            CAST(SUM(CASE WHEN inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections,
            CAST(SUM(defects) AS SIGNED) as defects
        FROM 
            inspections
        WHERE 
            DATE(inspection_date) = ?`;
    let queryParams = [date]   

    if(shift !== 'All'){
        query += ` AND shift = ?;`;
        queryParams.push(shift)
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
    let query = `select 
      inspection_id,
      model_type,
      variant,
      model_number,
      shift,
      DATE_FORMAT(inspection_date, '%d-%m-%Y %H:%i:%s') AS date,
      inspection_result,
      defects,
      defect_details from inspections where DATE(inspection_date) = ?` ;
    let queryParams = [date]


    if(shift !== 'All'){
        query += ` AND shift = ?`;
        queryParams.push(shift)
    }

    query+=  ` order by inspection_date desc limit 5;`;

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
