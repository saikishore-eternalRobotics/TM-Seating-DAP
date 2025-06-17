const configureService = require('../services/configureService.js');
const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
require('dotenv').config();

const getShifts = asyncHandler(async (req, res,next) => {
    try {
      const shiftsData = await configureService.getShiftsData()
      
      return res.json(shiftsData);
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });

  const updateShifts = asyncHandler(async (req, res,next) => {
    try {
      const shiftsData = req?.body 
      const validShifts = shiftsData.filter(shift => shift?.fromTime || shift?.toTime);
      await Promise.all(validShifts.map(async (shift) => {
        await configureService.updateShiftsData(shift);
      }));
      return res.json("Updating Shifts successful");
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });

  const getUsers = asyncHandler(async (req, res,next) => {
    try {
      const users = await configureService?.getUsers();
      return res?.json(users)
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });

  const resetPassword = asyncHandler(async (req, res,next) => {
    try {
      const {  email, password} = req?.body;
      const userExists = await configureService?.findUserByEmail(email);
  
      if ( !email || !password) {
        return res?.json('Please add all fields');
      }  else if (!userExists[0]) {
        res?.status(200)
        return res?.json('Email not found');
      }
  
      const salt = await bcrypt?.genSalt(10);
      const hashedPassword = await bcrypt?.hash(password, salt);
  
      const data = await userService?.resetUserData( email, hashedPassword);
      
      
  
      if (data?.changedRows) {
        res?.status(200)
        return res?.json('Password Changed');
      } else {
        throw new Error('Error occured while changing the password');
      }
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });

  const deleteUser = asyncHandler(async (req, res,next) => {
    try {
      const {  email} = req?.body;
      const userExists = await configureService?.findUserByEmail(email);
  
      if ( !email || !userExists[0] ) {
        return res?.json('No email found');
      } 
      const data = await userService?.deleteUserData( email);
  
      if (data?.changedRows) {
        res?.status(200)
        return res?.json('User Deleted');
      } else {
        throw new Error('Error occured while deleting the user');
      }
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });

module.exports = {
    getShifts,
    updateShifts,
    getUsers,
    resetPassword,
    deleteUser
};
