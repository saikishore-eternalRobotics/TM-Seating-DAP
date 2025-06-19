const pool = require('../config/db');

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

  const editUserData = (oldMail, access, username, email, hashedPassword) => {
    return new Promise((resolve, reject) => {
      const query = 'UPDATE user_credentials SET username = ?, access = ?, email = ?, password = ? where email = ?';
      pool.getConnection((err,connection) => {
        if(err) {
          return reject(err);
        }
        connection.query(query, [ username, access, email, hashedPassword,oldMail], (err, result) => {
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
    const {
      customer_name,
      model_type,
      model_number,
      cam_1_sandwich_count,
      cam_2_sandwich_count,
      cam_3_sandwich_count,
      user
    } = data;

    pool.getConnection((err, connection) => {
      if (err) return reject(err);

      connection.beginTransaction((err) => {
        if (err) {
          connection.release();
          return reject(err);
        }

        // Insert into master_copy
        const masterCopyQuery = `
          INSERT INTO master_copy (customer_name, model_type, model_number)
          VALUES (?, ?, ?)
        `;

        connection.query(
          masterCopyQuery,
          [customer_name, model_type, model_number],
          (err, result) => {
            if (err) {
              return connection.rollback(() => {
                connection.release();
                reject(err);
              });
            }

            const master_copy_id = result.insertId;

            console.log(master_copy_id);
            

            // Insert into master_copy_data
            const dataQuery = `
              INSERT INTO master_copy_data (
                master_copy_id,
                cam_1_sandwich_count,
                cam_2_sandwich_count,
                cam_3_sandwich_count,
                user
              )
              VALUES (?, ?, ?, ?, ?)
            `;

            connection.query(
              dataQuery,
              [
                master_copy_id,
                cam_1_sandwich_count,
                cam_2_sandwich_count,
                cam_3_sandwich_count,
                user
              ],
              (err, result) => {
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
              }
            );
          }
        );
      });
    });
  });
};


const editBatteryData = (data) => {
  return new Promise((resolve, reject) => {
    const {
      old_customer_name,
      old_model_type,
      old_model_number,
      customer_name,
      model_type,
      model_number,
      cam_1_sandwich_count,
      cam_2_sandwich_count,
      cam_3_sandwich_count,
      user
    } = data;

    pool.getConnection((err, connection) => {
      if (err) return reject(err);

      connection.beginTransaction((err) => {
        if (err) {
          connection.release();
          return reject(err);
        }

        const getIdQuery = `
          SELECT id FROM master_copy
          WHERE customer_name = ? AND model_type = ? AND model_number = ?
        `;

        connection.query(
          getIdQuery,
          [old_customer_name, old_model_type, old_model_number],
          (err, result) => {
            if (err || result.length === 0) {
              return connection.rollback(() => {
                connection.release();
                reject(err || new Error("Original battery not found"));
              });
            }

            const master_copy_id = result[0].id;

            const updateMasterQuery = `
              UPDATE master_copy
              SET customer_name = ?, model_type = ?, model_number = ?
              WHERE id = ?
            `;

            connection.query(
              updateMasterQuery,
              [customer_name, model_type, model_number, master_copy_id],
              (err) => {
                if (err) {
                  return connection.rollback(() => {
                    connection.release();
                    reject(err);
                  });
                }

                const updateDataQuery = `
                  UPDATE master_copy_data
                  SET cam_1_sandwich_count = ?, cam_2_sandwich_count = ?, cam_3_sandwich_count = ?, user = ?
                  WHERE master_copy_id = ?
                `;

                connection.query(
                  updateDataQuery,
                  [
                    cam_1_sandwich_count,
                    cam_2_sandwich_count,
                    cam_3_sandwich_count,
                    user,
                    master_copy_id
                  ],
                  (err) => {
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
                      resolve("Battery updated successfully");
                    });
                  }
                );
              }
            );
          }
        );
      });
    });
  });
};


const deleteBatteryData = (data) => {
  return new Promise((resolve, reject) => {
    const { customer_name, model_type, model_number } = data;

    pool.getConnection((err, connection) => {
      if (err) return reject(err);

      connection.beginTransaction((err) => {
        if (err) {
          connection.release();
          return reject(err);
        }

        // Get battery ID
        const getIdQuery = `
          SELECT id FROM master_copy
          WHERE customer_name = ? AND model_type = ? AND model_number = ?
        `;

        connection.query(
          getIdQuery,
          [customer_name, model_type, model_number],
          (err, result) => {
            if (err || result.length === 0) {
              return connection.rollback(() => {
                connection.release();
                reject(err || new Error("Battery not found"));
              });
            }

            const master_copy_id = result[0].id;

            // Delete from master_copy_data
            const deleteDataQuery = `
              DELETE FROM master_copy_data WHERE master_copy_id = ?
            `;

            connection.query(deleteDataQuery, [master_copy_id], (err) => {
              if (err) {
                return connection.rollback(() => {
                  connection.release();
                  reject(err);
                });
              }

              // Step 3: Delete from master_copy
              const deleteMasterQuery = `
                DELETE FROM master_copy WHERE id = ?
              `;

              connection.query(deleteMasterQuery, [master_copy_id], (err) => {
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
                  resolve("Battery deleted successfully");
                });
              });
            });
          }
        );
      });
    });
  });
};


const getBatteriesData = () => {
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
      INNER JOIN master_copy_data mcd
        ON mc.id = mcd.master_copy_id
    `;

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
