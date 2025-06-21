const pool = require('../config/db');

const getTotalInspectionsData = (inspectionInputs) => {
    return new Promise((resolve, reject) => {

        let query = `
            SELECT 
            COUNT(*) AS total_inspections,
            CAST(SUM(CASE WHEN i.inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
            CAST(SUM(CASE WHEN i.inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections
            FROM inspections i
            JOIN shifts s ON i.shift_id = s.id
            WHERE DATE(i.inspection_date) BETWEEN ? AND ?
            AND i.data_collection = 0
        `; 
        const queryParams = [inspectionInputs?.fromDate,inspectionInputs?.toDate];
  
        if (inspectionInputs?.shift != 'All') {
            query += ' AND s.shift = ?';
            queryParams.push(inspectionInputs?.shift);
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

const getVariantwiseInspectionsData = (inspectionInputs) => {
    return new Promise((resolve, reject) => {

        let query = `SELECT 
            m.model_number,
            CAST(SUM(CASE WHEN i.inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
            CAST(SUM(CASE WHEN i.inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections
            FROM inspections i
            JOIN master_copy m ON i.master_copy_id = m.id
            JOIN shifts s ON i.shift_id = s.id
            WHERE 
            DATE(i.inspection_date) BETWEEN ? AND ?
            AND i.data_collection = 0
        `; 
        const queryParams = [inspectionInputs?.fromDate,inspectionInputs?.toDate];
  
        if (inspectionInputs?.shift != 'All') {
            query += ' AND s.shift = ?';
            queryParams.push(inspectionInputs?.shift);
        }     
        
        query += ' GROUP BY m.model_number ORDER BY ng_inspections DESC;';        
  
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


const getDailyInspectionsData = (inspectionInputs) => {
    return new Promise((resolve, reject) => {

        let query = `SELECT 
            DATE_FORMAT(i.inspection_date,'%d-%m-%Y') as date,
            CAST(SUM(CASE WHEN i.inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
            CAST(SUM(CASE WHEN i.inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections
        FROM 
            inspections i
        JOIN shifts s ON i.shift_id = s.id
        WHERE 
            DATE(i.inspection_date) BETWEEN ? AND ?`; 
        const queryParams = [inspectionInputs?.fromDate,inspectionInputs?.toDate];
  
        if (inspectionInputs?.shift != 'All') {
            query += ' AND s.shift = ?';
            queryParams.push(inspectionInputs?.shift);
          }

          query+= ` GROUP BY DATE_FORMAT(i.inspection_date,'%d-%m-%Y') 
                   order by DATE_FORMAT(i.inspection_date,'%d-%m-%Y') asc`
        
  
  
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

const getModelTypewiseInspectionsData = (inputs) => {
    return new Promise((resolve, reject) => {

        let query = `SELECT 
            m.model_type,
            CAST(SUM(CASE WHEN i.inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
            CAST(SUM(CASE WHEN i.inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections
            FROM inspections i
            JOIN master_copy m ON i.master_copy_id = m.id
            JOIN shifts s ON i.shift_id = s.id
            WHERE 
            DATE(i.inspection_date) BETWEEN ? AND ?`;
        let queryParams = [inputs?.fromDate,inputs?.toDate];

        if (inputs?.shift && inputs?.shift !== 'All') {
            query += 'AND s.shift = ?';
            queryParams.push(inputs?.shift);
        }

        query += ' GROUP BY m.model_type order by ng_inspections desc;';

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
                return resolve(result);
            });
        })
    });
};

  
module.exports = {
    getTotalInspectionsData,
    getVariantwiseInspectionsData,
    getDailyInspectionsData,
    getModelTypewiseInspectionsData
};
