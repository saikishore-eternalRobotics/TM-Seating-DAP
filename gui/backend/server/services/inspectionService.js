const pool = require('../config/db.js');

const getPastInspectionsData = (customerName, modelType, modelNumber) => {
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
      WHERE DATE(i.inspection_date) = CURDATE()
      AND m.customer_name = ?
      AND m.model_number = ?
      AND m.model_type = ?
      AND i.data_collection = 0
      ORDER BY i.inspection_date DESC
      LIMIT 4;
    `;

    pool.getConnection((err, connection) => {
      if (err) {
        return reject(err);
      }

      connection.query(query,[customerName,modelNumber, modelType], (err, result) => {  
        connection.release();
        if (err) {
          return reject(err);
        }
        resolve(result);
      });
    });
  });
};

const getInspectionsData = (title,customerName, modelType, modelNumber) => {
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
      WHERE DATE(i.inspection_date) = CURDATE()
      AND m.customer_name = ?
      AND m.model_number = ?
      AND m.model_type = ?
      AND i.data_collection = 0
    `;

    if(title === "ok"){
      query += ` AND i.inspection_result = 'OK'`;
    }else if(title === "ng"){
      query += ` AND i.inspection_result = 'NG'`;
    }

    query += ` ORDER BY i.inspection_date DESC`;

    pool.getConnection((err, connection) => {
      if (err) {
        return reject(err);
      }

      connection.query(query,[customerName,modelNumber, modelType], (err, result) => {  
        connection.release();
        if (err) {
          return reject(err);
        }
        resolve(result);
      });
    });
  });
};

  const getPastInspectionsSummary = (customerName, modelType, modelNumber) => {
  return new Promise((resolve, reject) => {

    let query = `SELECT 
            COUNT(*) AS total_inspections,
            CAST(SUM(CASE WHEN i.inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
            CAST(SUM(CASE WHEN i.inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections
        FROM 
            inspections i
        JOIN 
            master_copy m ON i.master_copy_id = m.id
        WHERE 
            DATE(i.inspection_date) = CURDATE()
        AND m.customer_name = ?
        AND m.model_number = ?
        AND m.model_type = ?
        AND i.data_collection = 0`;
    pool.getConnection((err,connection) => {
      if(err) {
        return reject(err);
      }
      connection.query(query,[customerName, modelNumber, modelType], (err, result) => {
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
    pool.getConnection((err, connection) => {
      if (err) return reject(err);

      connection.beginTransaction(async (err) => {
        if (err) {
          connection.release();
          return reject(err);
        }

        const {
          inspection_id,
          customerName,
          modelType,
          modelNumber,
          inspection_date,
          overall_result,
          marking_point,
          camera_1,
          camera_2,
          camera_3,
          dataCollection,
          user
        } = inputs;

        const getMasterIdQuery = `
          SELECT id FROM master_copy 
          WHERE customer_name = ? AND model_type = ? AND model_number = ?
        `;

        connection.query(getMasterIdQuery, [customerName, modelType, modelNumber], (err, masterRows) => {
          if (err) {
            return connection.rollback(() => {
              connection.release();
              reject(err);
            });
          }

          if (masterRows.length === 0) {
            return connection.rollback(() => {
              connection.release();  
              reject(new Error("Battery not found in master_copy"));
            });
          }

          const master_copy_id = masterRows[0].id;

          const inspectionDate = new Date(inspection_date);
          inspectionDate.setMinutes(inspectionDate.getMinutes());
          const inspectionTime = inspectionDate.toTimeString().split(' ')[0];
          
          const getShiftQuery = `
            SELECT id FROM shifts
            WHERE (
              from_time < to_time AND TIME(?) BETWEEN from_time AND to_time
            ) OR (
              from_time > to_time AND (TIME(?) >= from_time OR TIME(?) <= to_time)
            )
          `;

          connection.query(getShiftQuery, [inspectionTime,inspectionTime,inspectionTime], (err, shiftRows) => {
            if (err) {
              return connection.rollback(() => {
                connection.release();
                reject(err);
              });
            }

            if (shiftRows.length === 0) {
              return connection.rollback(() => {
                connection.release(); 
                reject(new Error("No shift matched the inspection time"));
              });
            }

            const shift_id = shiftRows[0].id;

            const insertQuery = `
              INSERT INTO inspections (
                inspection_id, master_copy_id, shift_id, inspection_date, 
                inspection_result, ros_details, data_collection, user
              )
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `;

            let rosDetails;

            const hasRosData =
              typeof marking_point !== 'undefined' ||
              typeof camera_1 !== 'undefined' ||
              typeof camera_2 !== 'undefined' ||
              typeof camera_3 !== 'undefined';

            if (hasRosData) {
              rosDetails = JSON.stringify({
                marking_point,
                camera_1,
                camera_2,
                camera_3
              });
            } else {
              rosDetails = JSON.stringify({});
            }


            const values = [
              inspection_id,
              master_copy_id,
              shift_id,
              inspection_date,
              overall_result ? 'OK' : 'NG',
              rosDetails,
              dataCollection,
              user
            ];

            connection.query(insertQuery, values, (err, result) => {
              if (err) {
                return connection.rollback(() => {
                  connection.release();
                  reject(err);
                });
              }

              connection.commit((err) => {
                if (err) {
                  return connection.rollback(() => {
                    connection.release();
                    reject(err);
                  });
                }
                connection.release(); 
                resolve(result);
              });
            });
          });
        });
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
        WHERE data_collection = 0 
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

const getMasterList = ({ customer, model, model_number }) => {
  return new Promise((resolve, reject) => {
    let baseQuery = 'SELECT DISTINCT customer_name, model_type, model_number FROM master_copy';
    const filters = [];
    const params = [];

    if (customer) {
      filters.push('customer_name = ?');
      params.push(customer);
    }
    if (model) {
      filters.push('model_type = ?');
      params.push(model);
    }
    if (model_number) {
      filters.push('model_number = ?');
      params.push(model_number);
    }

    if (filters.length > 0) {
      baseQuery += ' WHERE ' + filters.join(' AND ');
    }
    console.log(baseQuery, params);
    
    pool.getConnection((err, connection) => {
      if (err) return reject(err);

      connection.query(baseQuery, params, (err, rows) => {
        connection.release();
        if (err) return reject(err);

        const customers = [...new Set(rows.map(row => row.customer_name))];
        const models = [...new Set(rows.map(row => row.model_type))];
        const modelNumbers = [...new Set(rows.map(row => row.model_number))];

        resolve({ customers, models, modelNumbers });
      });
    });
  });
};

const getMasterData = ({ customer, model, model_number }) => {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT 
        mc.customer_name,
        mc.model_type,
        mc.model_number,
        mcd.cam_1_sandwich_count,
        mcd.cam_2_sandwich_count,
        mcd.cam_3_sandwich_count,
        mcd.user
      FROM master_copy mc
      JOIN master_copy_data mcd ON mc.id = mcd.master_copy_id
      WHERE mc.customer_name = ? AND mc.model_type = ? AND mc.model_number = ?
    `;

    pool.getConnection((err, connection) => {
      if (err) {
        return reject(err);
      }

      connection.query(query, [customer, model, model_number], (err, rows) => {
        connection.release();
        if (err) return reject(err);
        resolve(rows);
      });
    });
  });
};
  
module.exports = {
    getPastInspectionsData,
    insertInspectionsData,
    getPastInspectionsSummary,
    getLastInspectionTime,
    getMasterList,
    getMasterData,
    getInspectionsData
};
