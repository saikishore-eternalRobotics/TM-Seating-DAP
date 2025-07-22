const pool = require('../config/db.js');

const findUserByEmail = (email) => {
    return new Promise((resolve, reject) => {
      const query = 'SELECT email FROM user_credentials WHERE email = ?';
  
      pool.getConnection((err,connection) => {
        if(err) {
          return reject(err);
        }
        connection.query(query, [email], (err, result) => {
          connection.release();
          if (err) {
            return reject(err);
          }
          resolve(result);
        });
      })
    });
  };
  
  const saveUserData = (name, role, email, password, user) => {
    return new Promise((resolve, reject) => {
      const query = 'INSERT INTO user_credentials (username,access, email, password, user) VALUES (?, ?, ?, ?, ?)';
      pool.getConnection((err,connection) => {
        if(err) {
          return reject(err);
        }
        connection.query(query, [name, role, email, password, user], (err, result) => {
          connection.release();
          if (err) {
            return reject(err);
          }
          resolve(result);
        });
      })
    });
  };

const getUserDetails = (email) => {
  return new Promise((resolve, reject) => {
    const query = 'SELECT * FROM user_credentials WHERE email = ?';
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

const getUserAccess = (email) => {
  return new Promise((resolve, reject) => {
    const query = 'SELECT username,email,access FROM user_credentials WHERE email = ?';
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
    saveUserData,
    findUserByEmail,
    getUserAccess,
    getUserDetails
};
