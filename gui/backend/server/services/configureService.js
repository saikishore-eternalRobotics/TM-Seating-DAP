const pool = require('../config/db.js');
const {cancelScheduledJob} = require('../utils/sendEmail.js')
const { scheduleShiftJob } = require('../utils/sendEmail.js');

  const updateShiftsData = (shift,name) => {
    return new Promise((resolve, reject) => {
  
      let checkQuery = 'SELECT id FROM shifts WHERE id = ?';
      let checkParams = [shift?.id];
  
      pool.getConnection((err, connection) => {
        if (err) {
          return reject(err);
        }
  
        connection.query(checkQuery, checkParams, (err, result) => {
          if (err) {
            connection.release();
            return reject(err);
          }  
          if (result?.length > 0) {
            let query = `UPDATE shifts SET `;
            let queryParams = [];
            let updateFields = [];
  
            if (shift?.fromTime) {
              updateFields.push('from_time = ?');
              queryParams.push(shift?.fromTime + ':00');
            }
            if (shift?.toTime) {
              updateFields.push('to_time = ?');
              queryParams.push(shift?.toTime + ':00');
            }

            if(name){
              updateFields.push('user = ?');
              queryParams.push(name);
            }
  
            query += updateFields.join(',');
            query += ` WHERE id = ?`;
            queryParams.push(shift?.id);
  
            connection.query(query, queryParams, (err, result) => {
              connection.release();
              if (err) {
                return reject(err);
              }
              cancelScheduledJob(shift?.id); 
              scheduleShiftJob({...shift,to_time:shift?.toTime,from_time:shift?.fromTime}); 
              return resolve(result);  
            });
  
          } else {
            console.log("here",shift);
            
            if(shift?.fromTime && shift?.toTime){
              let insertQuery = `INSERT INTO shifts (id,shift, from_time, to_time,user) VALUES (?,?, ?, ?,?)`;
              let insertParams = [
                shift?.id,
                String.fromCharCode(64 + shift?.id),
                shift?.fromTime ? shift?.fromTime + ':00' : null,
                shift?.toTime ? shift?.toTime + ':00' : null,
                name
              ];
              console.log(insertQuery,insertParams);
              
              connection.query(insertQuery, insertParams, (err, result) => {
                connection.release();
                  if (err) {
                    return reject(err);
                  }
                  console.log(result,"result");
                  cancelScheduledJob(shift?.id); 
                  scheduleShiftJob({...shift,to_time:shift?.toTime,from_time:shift?.fromTime}); 
                return resolve(result);  
              });
            }
            else{
              return resolve("Both From Time and To Time are required")
            }
          }
        });
      });
    });
  };


  const getShiftsData = () => {
    return new Promise((resolve, reject) => {
      const query = `SELECT 
      id,
      shift,
      DATE_FORMAT(from_time, '%H:%i') AS from_time, 
      DATE_FORMAT(to_time, '%H:%i') AS to_time
      FROM shifts
      ORDER BY id`;
  
      pool.getConnection((err,connection) => {
        if(err) {
          return reject(err);
        }
        connection.query(query, (err, result) => {
          connection.release();
          if (err) {
            return reject(err);
          }
          return resolve(result);
        });
      })
    });
  };

  const getUsers = () => {
    return new Promise((resolve, reject) => {
      const query = 'SELECT id,username,access,email FROM user_credentials';
      pool.getConnection((err,connection) => {
        if(err) {
          return reject(err);
        }
        connection.query(query, (err, result) => {
          connection.release();
          if (err) {
            return reject(err);
          }
          resolve(result);
        });
      })
    });
  };

  const editUserData = (data) => {
    return new Promise((resolve, reject) => {
      
      let query = 'UPDATE user_credentials SET ';
      let queryParams = [];
      const updates = [];

      if (data?.oldMail !== data?.email) {
        updates.push('email = ?');
        queryParams.push(data?.email);
      }
      if (data?.password !== '') {
        updates.push('password = ?');
        queryParams.push(data?.password);
      }
      if (data?.oldUsername !== data?.username) {
        updates.push('username = ?');
        queryParams.push(data?.username);
      }
      if (data?.oldAccess !== data?.access) {
        updates.push('access = ?');
        queryParams.push(data?.access);
      }

      query += updates.join(', ');
      query += ' WHERE email = ?';
      queryParams.push(data?.oldMail);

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

  const deleteUserData = (email) => {
  return new Promise((resolve, reject) => {
    const query = 'DELETE FROM user_credentials WHERE email = ?';
    pool.getConnection((err,connection) => {
      if(err) {
        return reject(err);
      }
      connection.query(query, [email], (err, result) => {
        connection.release();
        if (err) {
          return reject(err);
        }
        return resolve(result);
      });
    })
  });
};


  const addBatteryData = (data) => {
  return new Promise((resolve, reject) => {
    const query = 'INSERT INTO master_copy (customer_name, model_type, model_number, cam_1, cam_2, cam_3, user) VALUES (?,?,?,?,?,?,?)';
    pool.getConnection((err,connection) => {
      if(err) {
        return reject(err);
      }
      connection.query(query, [data?.customer_name, data?.model_type, data?.model_number, JSON.stringify(data?.cam_1), JSON.stringify(data?.cam_2), JSON.stringify(data?.cam_3), data?.user], (err, result) => {
        connection.release();
        if (err) {
          return reject(err);
        }
        return resolve(result);
      });
    })
  });
};


  const editBatteryData = (data) => {
  return new Promise((resolve, reject) => {
    let query = 'UPDATE master_copy SET';
    let queryParams = [];
    if(data?.old_customer_name != data?.customer_name){
      query += ' customer_name = ?,';
      queryParams.push(data?.customer_name);
    }
    if(data?.old_model_type != data?.model_type){
      query += ' model_type = ?,'; 
      queryParams.push(data?.model_type);
    }
    if(data?.old_model_number != data?.model_number){
      query += ' model_number = ?,'; 
      queryParams.push(data?.model_number);
    }
    if (data?.old_cam_1?.postive !== data?.cam_1?.positive) {
      query += " cam_1 = JSON_SET(cam_1, '$.positive', ?),";
      queryParams.push(data?.cam_1?.positive);
    }
    if (data?.old_cam_1?.negative !== data?.cam_1?.negative) {
      query += " cam_1 = JSON_SET(cam_1, '$.negative', ?),";
      queryParams.push(data?.cam_1?.negative);
    }
    if (data?.old_cam_1?.separator !== data?.cam_1?.separator) {
      query += " cam_1 = JSON_SET(cam_1, '$.separator', ?),";
      queryParams.push(data?.cam_1?.separator);
    }
    if (data?.old_cam_2?.postive !== data?.cam_2?.positive) {
      query += " cam_2 = JSON_SET(cam_2, '$.positive', ?),";
      queryParams.push(data?.cam_2?.positive);
    }
    if (data?.old_cam_2?.negative !== data?.cam_2?.negative) {
      query += " cam_2 = JSON_SET(cam_2, '$.negative', ?),";
      queryParams.push(data?.cam_2?.negative);
    }
    if (data?.old_cam_2?.separator !== data?.cam_2?.separator) {
      query += " cam_2 = JSON_SET(cam_2, '$.separator', ?),";
      queryParams.push(data?.cam_2?.separator);
    }
    if (data?.old_cam_3?.postive !== data?.cam_3?.positive) {
      query += " cam_3 = JSON_SET(cam_3, '$.positive', ?),";
      queryParams.push(data?.cam_3?.positive);
    }
    if (data?.old_cam_3?.negative !== data?.cam_3?.negative) {
      query += " cam_3 = JSON_SET(cam_3, '$.negative', ?),";
      queryParams.push(data?.cam_3?.negative);
    }
    if (data?.old_cam_3?.separator !== data?.cam_3?.separator) {
      query += " cam_3 = JSON_SET(cam_3, '$.separator', ?),";
      queryParams.push(data?.cam_3?.separator);
    }
    query += ' user = ?';
    queryParams.push(data?.user);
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


  const deleteBatteryData = (data) => {
    return new Promise((resolve, reject) => {
      const query = 'DELETE FROM master_copy WHERE customer_name = ? AND model_type = ? AND model_number = ?';
      pool.getConnection((err,connection) => {
        if(err) {
          return reject(err);
        }
        connection.query(query, [data?.customer_name, data?.model_type, data?.model_number], (err, result) => {
          connection.release();
          if (err) {
            return reject(err);
          }
          return resolve(result);
        });
      })
    });
  };



const getBatteriesData = () => {
  return new Promise((resolve, reject) => {
    const query = `SELECT customer_name, model_type,model_number,cam_1,cam_2,cam_3 FROM master_copy`;
    pool.getConnection((err, connection) => {
      if (err) return reject(err);
      connection.query(query, (err, result) => {
        connection.release();
        if (err) return reject(err);
        return resolve(result);
      });
    });
  });
};

  const findBatteryData = (data) => {
  return new Promise((resolve, reject) => {
    const query = `SELECT id FROM master_copy WHERE customer_name = ? AND model_type = ? AND model_number = ?`;
    pool.getConnection((err,connection) => {
      if(err) {
        return reject(err);
      }
      connection.query(query, [data?.customer_name, data?.model_type, data?.model_number], (err, result) => {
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
    updateShiftsData,
    getShiftsData,
    getUsers,
    editUserData,
    deleteUserData,
    addBatteryData,
    editBatteryData,
    deleteBatteryData,
    getBatteriesData,
    findBatteryData
};
