const pool = require('../config/db.js');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const os = require('os');
require('dotenv').config();

const getShiftsData = () => {
    return new Promise((resolve, reject) => {
      const query = `SELECT 
      id,
      shift,
      DATE_FORMAT(from_time, '%H:%i') AS from_time, 
      DATE_FORMAT(to_time, '%H:%i') AS to_time
      FROM shifts
      WHERE from_time IS NOT NULL AND to_time IS NOT NULL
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

const getNGReportForShift = (shift) => {
    return new Promise((resolve, reject) => {
        let query = `select 
        inspection_id,
        customer_name,
        model_type,
        model_number,
        shift,
        DATE_FORMAT(inspection_date, '%d-%m-%Y %H:%i:%s') AS date,
        inspection_result,
        defects,
        defects_details
        FROM inspections
        WHERE DATE(inspection_date) = CURDATE()
        AND shift = ?
        AND data_collection = 0`;

        pool.getConnection((err,connection) => {
        if(err) {
            return reject(err);
        }
        connection.query(query,[shift] ,(err, result) => {
            connection.release();
            if (err) {
            return reject(err);
            }
            return resolve(result);
        });
        })
    });
};

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAILER_MAIL,
    pass: process.env.MAILER_PASSKEY
  }
});

function convertToCSV(data) {
  if (!data || data.length === 0) return '';
    const flattenedData = data.map(row => {
        const { defects_details, ...rest } = row;
        return {
            ...rest,
            ...(defects_details || {})
        };
    });

  const headers = Object.keys(flattenedData[0]);
  const csvRows = [headers.join(',')];

  flattenedData.forEach(row => {
    csvRows.push(headers.map(header => JSON.stringify(row[header] ?? '')).join(','));
  });

  return csvRows.join(os.EOL);
}

const sendReportEmail = async (shift, reportData,date) => {
  const csvData = convertToCSV(reportData);

  const filePath = path.join(__dirname, `NG_Report_Shift_${shift.shift}.csv`);
  fs.writeFileSync(filePath, csvData);
  const emails = process.env.TO_MAILS ? process.env.TO_MAILS.split(',') : [];

  const mailOptions = {
    from: process.env.MAILER_MAIL,
    to: emails,
    subject: `NG Report for Shift ${shift.shift} - ${date}`,
    text: `Please find the attached NG report for ${date} with Shift - ${shift.shift}.`,
    attachments: [
      {
        filename: `NG_Report_${date}_Shift_${shift.shift}.csv`,
        path: filePath
      }
    ]
  };

  return new Promise((resolve, reject) => {
    transporter.sendMail(mailOptions, (error, info) => {
      fs.unlink(filePath, () => {}); 
      if (error) return reject(error);
      resolve(info);
    });
  });
};

const getEarliestDate = (shift) => {
    return new Promise((resolve, reject) => {
        let query = `SELECT 
        DATE_FORMAT(inspection_date, '%Y-%m-%d') AS date
        FROM inspections
        ORDER BY inspection_date ASC
        LIMIT 1`;

        pool.getConnection((err,connection) => {
        if(err) {
            return reject(err);
        }
        connection.query(query,[shift] ,(err, result) => {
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
    getNGReportForShift,
    sendReportEmail,
    getShiftsData,
    getEarliestDate
};
