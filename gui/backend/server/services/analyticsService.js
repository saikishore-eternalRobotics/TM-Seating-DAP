const pool = require('../config/db.js');

const getTotalInspectionsData = (inspectionInputs) => {
    return new Promise((resolve, reject) => {

        let query = `
            SELECT 
            COUNT(*) AS total_inspections,
            CAST(SUM(CASE WHEN inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
            CAST(SUM(CASE WHEN inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections,
            CAST(SUM(defects) AS SIGNED) AS defects
            FROM inspections
            WHERE DATE(inspection_date) BETWEEN ? AND ?
            AND data_collection = 0
        `; 
        const queryParams = [inspectionInputs?.fromDate,inspectionInputs?.toDate];
  
        if (inspectionInputs?.shift != 'All') {
            query += ' AND shift = ?';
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
            model_number,
            CAST(SUM(CASE WHEN inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
            CAST(SUM(CASE WHEN inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections
            FROM inspections
            WHERE 
            DATE(inspection_date) BETWEEN ? AND ?
            AND data_collection = 0
        `; 
        const queryParams = [inspectionInputs?.fromDate,inspectionInputs?.toDate];
  
        if (inspectionInputs?.shift != 'All') {
            query += ' AND shift = ?';
            queryParams.push(inspectionInputs?.shift);
        }     
        
        query += ' GROUP BY model_number ORDER BY ng_inspections DESC;';        
  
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
            DATE_FORMAT(inspection_date,'%d-%m-%Y') as date,
            CAST(SUM(CASE WHEN inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
            CAST(SUM(CASE WHEN inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections
        FROM 
            inspections
        WHERE 
            DATE(inspection_date) BETWEEN ? AND ?
            AND data_collection = 0`; 
        const queryParams = [inspectionInputs?.fromDate,inspectionInputs?.toDate];
  
        if (inspectionInputs?.shift != 'All') {
            query += ' AND shift = ?';
            queryParams.push(inspectionInputs?.shift);
          }

          query+= ` GROUP BY DATE_FORMAT(inspection_date,'%d-%m-%Y') 
                   ORDER BY DATE_FORMAT(inspection_date,'%d-%m-%Y') ASC`
        
  
  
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
            model_type,
            CAST(SUM(CASE WHEN inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
            CAST(SUM(CASE WHEN inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections
            FROM inspections
            WHERE 
            DATE(inspection_date) BETWEEN ? AND ?
            AND data_collection = 0`;
        let queryParams = [inputs?.fromDate,inputs?.toDate];

        if (inputs?.shift && inputs?.shift !== 'All') {
            query += ' AND shift = ?';
            queryParams.push(inputs?.shift);
        }

        query += ' GROUP BY model_type order by ng_inspections desc;';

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

const getDefectsData = (inspectionInputs) => {
    return new Promise((resolve, reject) => {

        let query = `SELECT
            CAST(IFNULL(SUM(CASE WHEN JSON_UNQUOTE(defects_details->'$.marking') = 'NG' THEN 1 ELSE 0 END), 0) AS SIGNED) AS marking_ng_count,
            CAST(IFNULL(SUM(CASE WHEN JSON_UNQUOTE(defects_details->'$.pattern') = 'NG' THEN 1 ELSE 0 END), 0) AS SIGNED) AS pattern_ng_count,
            CAST(IFNULL(SUM(CASE WHEN JSON_UNQUOTE(defects_details->'$.separator') = 'NG' THEN 1 ELSE 0 END), 0) AS SIGNED) AS separator_ng_count
        FROM 
            inspections
        WHERE 
            DATE(inspection_date) BETWEEN ? AND ?
            AND data_collection = 0
        `; 
        const queryParams = [inspectionInputs?.fromDate,inspectionInputs?.toDate];
  
        if (inspectionInputs?.shift != 'All') {
            query += ' AND shift = ?';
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


  
module.exports = {
    getTotalInspectionsData,
    getVariantwiseInspectionsData,
    getDailyInspectionsData,
    getModelTypewiseInspectionsData,
    getDefectsData
};
