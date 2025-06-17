const pool = require('../config/db.js');

const getPastInspectionsData = () => {
  return new Promise((resolve, reject) => {
    let query = `SELECT 
      inspection_id,
      model_type,
      variant,
      model_number,
      shift,
      DATE_FORMAT(inspection_date, '%H:%i:%s') AS time,
      inspection_result
      FROM inspections 
      WHERE DATE(inspection_date) = CURDATE()
      AND
      data_collection = 1
      ORDER BY inspection_date DESC 
      LIMIT 4;`;

    pool.getConnection((err, connection) => {
      if (err) {
        return reject(err);
      }

      connection.query(query, (err, result) => {  
        connection.release();
        if (err) {
          return reject(err);
        }
        resolve(result);
      });
    });
  });
};

  const getPastInspectionsSummary = () => {
  return new Promise((resolve, reject) => {

    let query = `SELECT 
            COUNT(*) AS total_inspections,
            CAST(SUM(CASE WHEN inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
            CAST(SUM(CASE WHEN inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections,
            CAST(SUM(defects) AS SIGNED) as defects
        FROM 
            inspections
        WHERE 
            DATE(inspection_date) = CURDATE() and data_collection = 1`;
    pool.getConnection((err,connection) => {
      if(err) {
        return reject(err);
      }
      connection.query(query, (err, result) => {
        connection.release();
        if (err) {
          return reject(err);
        }
        return resolve(result[0]);
      });
    })
  });
};

const insertInspectionsData = (inputs) => {
  return new Promise((resolve, reject) => {
    let query = `INSERT INTO inspections (
        inspection_id,
        model_type,
        variant,
        model_number,
        shift,
        inspection_date,
        inspection_result,
        ros_details,
        user,
        data_collection
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
    `;

    pool.getConnection((err, connection) => {
      if (err) {
        return reject(err);
      }

      connection.query(query, inputs, (err, result) => {  
        connection.release();
        if (err) {
          return reject(err);
        }
        resolve(result);
      });
    });
  });
};

  const getLastInspectionTime = () => {
  return new Promise((resolve, reject) => {

    let query = `SELECT 
            DATE_FORMAT(inspection_date, '%d-%m-%Y %H:%i:%s') AS date
        FROM 
            inspections 
        WHERE data_collection = 1 
        ORDER BY inspection_date DESC LIMIT 1`;
    pool.getConnection((err,connection) => {
      if(err) {
        return reject(err);
      }
      connection.query(query, (err, result) => {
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
    getPastInspectionsData,
    insertInspectionsData,
    getPastInspectionsSummary,
    getLastInspectionTime
};
