const { get } = require('../app.js');
const pool = require('../config/db.js');

const getPastInspectionsData = (customerName, modelType, modelNumber) => {
  return new Promise((resolve, reject) => {
    let query = `SELECT 
      inspection_id,
      model_type,
      model_number,
      customer_name,
      shift,
      DATE_FORMAT(inspection_date, '%d-%m-%Y %H:%i:%s') AS date,
      inspection_result,
      defects,
      defects_details,
      ros_details
      FROM inspections
      WHERE DATE(inspection_date) = CURDATE()
      AND customer_name = ?
      AND model_number = ?
      AND model_type = ?
      AND data_collection = 0
      ORDER BY inspection_date DESC
      LIMIT 3;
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
      inspection_id,
      model_type,
      model_number,
      customer_name,
      shift,
      DATE_FORMAT(inspection_date, '%d-%m-%Y %H:%i:%s') AS date,
      inspection_result,
      defects,
      defects_details,
      ros_details
      FROM inspections
      WHERE DATE(inspection_date) = CURDATE()
      AND customer_name = ?
      AND model_number = ?
      AND model_type = ?
      AND data_collection = 0
    `;

    if(title === "OK"){
      query += ` AND inspection_result = 'OK'`;
    }else if(title === "NG"){
      query += ` AND inspection_result = 'NG'`;
    }

    query += ` ORDER BY inspection_date DESC`;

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

const getInspectionCount = () => {
  return new Promise((resolve, reject) => {
    const query = `SELECT COUNT(*) AS count FROM detections`;  
    pool.getConnection((err, connection) => {
      if (err) {
        return reject(err);
      }
      connection.query(query, (err, result) => {
        connection.release();
        if (err) {
          return reject(err);
        }
        return resolve(result[0].count);
      });
    });
  });
};


  const getPastInspectionsSummary = (customerName, modelType, modelNumber) => {
  return new Promise((resolve, reject) => {

    let query = `SELECT 
            COUNT(*) AS total_inspections,
            CAST(SUM(CASE WHEN inspection_result = 'OK' THEN 1 ELSE 0 END) AS SIGNED) AS ok_inspections,
            CAST(SUM(CASE WHEN inspection_result = 'NG' THEN 1 ELSE 0 END) AS SIGNED) AS ng_inspections
        FROM 
            inspections
        WHERE 
            DATE(inspection_date) = CURDATE()
        AND customer_name = ?
        AND model_number = ?
        AND model_type = ?
        AND data_collection = 0`;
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

      connection.beginTransaction(() => {
        const {
          inspection_id,
          customerName,
          modelType,
          modelNumber,
          inspection_date,
          overall_result,
          Zig_Zag_pattern,
          camera_1,
          camera_2,
          camera_3,
          dataCollection,
          user,
        } = inputs;
        let defects = 0;
        const defects_details = {};

        if (Zig_Zag_pattern === false) {
          defects += 1;
          defects_details.pattern = "NG";
        } else if (Zig_Zag_pattern === true) {
          defects_details.pattern = "OK";
        }

        const cameras = [camera_1, camera_2, camera_3].filter(Boolean); 

        if (cameras.length) {
          const markingIssue = cameras.some(cam => cam?.polarity_marking === false);
          if (markingIssue) {
            defects += 1;
            defects_details.marking = "NG";
          } else {
            defects_details.marking = "OK";
          }

          const separatorIssue = cameras.some(cam => cam?.separator_missing === false);
          if (separatorIssue) {
            defects += 1;
            defects_details.separator = "NG";
          } else {
            defects_details.separator = "OK";
          }
        }



        const inspectionDate = new Date(inspection_date);
        const inspectionTime = inspectionDate.toTimeString().split(' ')[0];

        // Get shift enum value (A, B, C) from time
        const getShiftQuery = `
          SELECT shift FROM shifts
          WHERE (
            from_time < to_time AND TIME(?) BETWEEN from_time AND to_time
          ) OR (
            from_time > to_time AND (TIME(?) >= from_time OR TIME(?) <= to_time)
          )
        `;

        connection.query(getShiftQuery, [inspectionTime, inspectionTime, inspectionTime], (err, shiftRows) => {
          if (err) {
            return connection.rollback(() => {
              connection.release();
              reject(err);
            });
          }

          if (shiftRows.length === 0) {
            return connection.rollback(() => {
              connection.release();
              reject(new Error("No matching shift found for inspection time"));
            });
          }

          const shift = shiftRows[0].shift;

          const rosDetails = Zig_Zag_pattern || camera_1 || camera_2 || camera_3
            ? JSON.stringify({ Zig_Zag_pattern, camera_1, camera_2, camera_3 })
            : JSON.stringify({});


          const insertQuery = `
            INSERT INTO inspections (
              inspection_id,
              customer_name,
              model_type,
              model_number,
              shift,
              inspection_date,
              inspection_result,
              defects,
              defects_details,
              ros_details,
              data_collection,
              user
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `;

          const values = [
            inspection_id,
            customerName,
            modelType,
            modelNumber,
            shift,
            inspection_date,
            overall_result ? 'OK' : 'NG',
            defects,
            JSON.stringify(defects_details),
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
};

  const getLastInspectionTime = (type) => {
  return new Promise((resolve, reject) => {
    const params = (type === "Data Collection Mode") ? [1] : [0];
    let query = `SELECT 
            DATE_FORMAT(inspection_date, '%d-%m-%Y %H:%i:%s') AS date
        FROM 
            inspections 
        WHERE data_collection = ? 
        ORDER BY inspection_date DESC LIMIT 1`;
    pool.getConnection((err,connection) => {
      if(err) {
        return reject(err);
      }
      connection.query(query,params, (err, result) => {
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
        customer_name,
        model_type,
        model_number,
        cam_1,
        cam_2,
        cam_3,
        user
      FROM master_copy
      WHERE customer_name = ? AND model_type = ? AND model_number = ?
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

  const getPastDataCollectedCount = (customerName, modelType, modelNumber) => {
  return new Promise((resolve, reject) => {

    let query = `SELECT 
            COUNT(*) AS total_inspections
        FROM 
            inspections
        WHERE 
            DATE(inspection_date) = CURDATE()
        AND customer_name = ?
        AND model_number = ?
        AND model_type = ?
        AND data_collection = 1`;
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

const removeData = (startDate, endDate) => {
  return new Promise((resolve, reject) => {
    const startDateTime = `${startDate} 00:00:00`;
    const endDateTime = `${endDate} 23:59:59`;

    const query = `DELETE FROM inspections WHERE inspection_date BETWEEN ? AND ?`;

    pool.getConnection((err, connection) => {
      if (err) return reject(err);

      connection.query(query, [startDateTime, endDateTime], (err, result) => {
        connection.release();
        if (err) return reject(err);

        return resolve(result);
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
    getInspectionsData,
    getPastDataCollectedCount,
    removeData,
    getInspectionCount
};
