const pool = require('../config/db');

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

const findToken = (token) => {
  return new Promise((resolve, reject) => {
    const query = 'SELECT token FROM whitelist_tokens WHERE token = ?';
    pool.getConnection((err,connection) => {
      if(err) {
        return reject(err);
      }
      connection.query(query, [token], (err, result) => {
        connection.release();
        if (err) {
          return reject(err);
        }
        return resolve(result);
      });
    })
  });
};

const deleteToken = (token) => {
  return new Promise((resolve, reject) => {
    const query = 'DELETE FROM whitelist_tokens WHERE token = ?';
    pool.getConnection((err,connection) => {
      if(err) {
        return reject(err);
      }
      connection.query(query, [token], (err, result) => {
        connection.release();
        if (err) {
          return reject(err);
        }
        return resolve(result);
      });
    })
  });
};

const updateToken = (refreshToken, newRefreshToken, newExpiry) => {
  return new Promise((resolve, reject) => {
    const updateQuery = `
      UPDATE whitelist_tokens
      SET token = ?, expires_at = ?
      WHERE token = ?
    `;

    pool.getConnection((err, connection) => {
      if (err) return reject(err);

      connection.query(updateQuery, [newRefreshToken, newExpiry, refreshToken], (err, result) => {
        connection.release();
        if (err) return reject(err);
        return resolve(result);
      });
    });
  });
};



const saveToken = ( refreshToken) => {
  return new Promise((resolve, reject) => {
    const query = `
      INSERT INTO whitelist_tokens (token, expires_at)
      VALUES (?, DATE_ADD(NOW(), INTERVAL 7 DAY))`;

    pool.getConnection((err, connection) => {
      if (err) return reject(err);

      connection.query(
        query,
        [refreshToken],
        (err, result) => {
          connection.release();
          if (err) return reject(err);
          return resolve(result);
        }
      );
    });
  });
};

module.exports = {
    saveUserData,
    findUserByEmail,
    getUserAccess,
    getUserDetails,
    findToken,
    saveToken,
    deleteToken,
    updateToken
};
