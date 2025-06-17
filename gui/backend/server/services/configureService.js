const pool = require('../config/db');

  const updateShiftsData = (shift) => {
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
            let insertQuery = `INSERT INTO shifts (id,shift, from_time, to_time) VALUES (?,?, ?, ?)`;
            let insertParams = [
              shift?.id,
              String.fromCharCode(64 + shift?.id),
              shift?.fromTime ? shift?.fromTime + ':00' : null,
              shift?.toTime ? shift?.toTime + ':00' : null
            ];
  
            connection.query(insertQuery, insertParams, (err, result) => {
              connection.release();
              if (err) {
                return reject(err);
              }
              return resolve(result);  
            });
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

  const resetUserData = (email, password) => {
    return new Promise((resolve, reject) => {
      const query = 'UPDATE user_credentials SET password = ? where email = ?';
      pool.getConnection((err,connection) => {
        if(err) {
          return reject(err);
        }
        connection.query(query, [ password,email], (err, result) => {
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


  
module.exports = {
    updateShiftsData,
    getShiftsData,
    getUsers,
    resetUserData,
    deleteUserData
};
