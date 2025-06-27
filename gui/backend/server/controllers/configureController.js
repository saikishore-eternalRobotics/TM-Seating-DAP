const configureService = require('../services/configureService.js');
const userService = require('../services/userService.js');
const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
require('dotenv').config();

const getShifts = asyncHandler(async (req, res,next) => {
    try {
      const tokenUser = req.user
      console.log(tokenUser,"tokenuser");
      if(tokenUser?.role === "Super Admin"){
        const shiftsData = await configureService.getShiftsData()
        return res.json(shiftsData);
      }else{
        return res.json('Access Denied');
      }
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });

  const updateShifts = asyncHandler(async (req, res, next) => {
    try {
      const shiftsData = req?.body;
      const tokenUser = req.user;

      if (tokenUser?.role === "Super Admin") {
        const validShifts = shiftsData.filter(shift => shift?.fromTime || shift?.toTime);
        console.log(validShifts);
        

        const errorMessages = [];

        await Promise.all(validShifts.map(async (shift) => {
          const result = await configureService.updateShiftsData(shift,tokenUser?.name);
          console.log(result);
          
          if (result === "Both From Time and To Time are required") {
            errorMessages.push(`Shift ID ${shift?.id}: From Time and To Time are required`);
          }
        }));

        if (errorMessages.length > 0) {
          return res.json(errorMessages);
        }

        return res.json("Updating Shifts successful");
      }

      return res.status(403).json('Access Denied');
    } catch (error) {
      next([error?.message, error?.stack]);
    }
  });


  const getUsers = asyncHandler(async (req, res,next) => {
    try {
      const tokenUser = req.user
      console.log(tokenUser,"tokenuser");
      if(tokenUser?.role === "Super Admin"){
        const users = await configureService?.getUsers();
        return res?.json(users)
      }else{
        res?.json('Access Denied')
      }
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });

  const addUser = asyncHandler(async (req, res,next) => {
    try {
       const { username, access, email, password, user} = req?.body;
       const tokenUser = req.user
       console.log(tokenUser,"tokenuser");
       
       if(tokenUser?.role === "Super Admin"){
        const decodedPassowrd = atob(password);
        console.log(decodedPassowrd);
        
          const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
          const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;

          if (!emailRegex.test(email)){
            return res?.json('Please enter a valid email address');
          } else if (!passwordRegex.test(decodedPassowrd)) {
            return res?.json('Password must be at least 8 characters long and include one uppercase letter, one lowercase letter, one number, and one special character');
          } 
          const userExists = await userService?.findUserByEmail(email);
          if (userExists[0]) {
              res?.status(200)
              return res?.json('User already exists');
          }

          const salt = await bcrypt?.genSalt(10);
          const hashedPassword = await bcrypt?.hash(decodedPassowrd, salt);
          console.log(username, access, email, hashedPassword);
          

          const data = await userService?.saveUserData(username, access, email, hashedPassword,user);
          

          if (data?.affectedRows) {
              res?.status(200)
              return res?.json('User Registered');
          } else {
              throw new Error('Invalid user details');
          }
        }else{
          return res?.json('Access Denied')
        }
      
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });


  const editUser = asyncHandler(async (req, res,next) => {
    try {
      let {  oldMail,email, password,username,oldUsername,access,oldAccess} = req?.body;
      
      const tokenUser = req.user
      console.log(tokenUser,"tokenuser");
      if(tokenUser?.role === "Super Admin"){
        const userExists = await userService?.findUserByEmail(oldMail);
        if (!userExists[0]) {
          res?.status(200)
          return res?.json('User not found');
        }
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;

        if(oldMail !== email){
          if (!emailRegex.test(email)){
            return res?.json('Please enter a valid email address');
          } 
          const newuserExists = await userService?.findUserByEmail(email);
          if (newuserExists[0]) {
            res?.status(200)
            return res?.json('User already exists');
          }
        }
    
        if(password !== ''){
          const decodedPassowrd = atob(password)
          if (!passwordRegex.test(decodedPassowrd)) {
            return res?.json('Password must be at least 8 characters long and include one uppercase letter, one lowercase letter, one number, and one special character');
          } 
          const salt = await bcrypt?.genSalt(10);
          password = await bcrypt?.hash(decodedPassowrd, salt);
        }
    
        const data = await configureService?.editUserData({oldMail,email,password,username,oldUsername,access,oldAccess});
        console.log(data);
        
        if (data?.changedRows) {
          res?.status(200)
          return res?.json('User Details have been changed successfully');
        } else {
          throw new Error('Error occured while changing the password');
        }
      }
      else{
        return res?.json('Access Denied')
      }
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });

  const deleteUser = asyncHandler(async (req, res,next) => {
    try {
      const {  email} = req?.body;
      const tokenUser = req.user
      if(tokenUser?.role === "Super Admin"){
        const userExists = await userService?.findUserByEmail(email);
        if ( !email || !userExists[0] ) {
          return res?.json('User not found');
        } 
        const data = await configureService?.deleteUserData( email);
        console.log(data);
        
    
        if (data?.affectedRows) {
          res?.status(200)
          return res?.json('User Deleted');
        } else {
          throw new Error('Error occured while deleting the user');
        }
      }else{
        return res?.json('Access Denied')
      }
      
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });

  const addBattery = asyncHandler(async (req, res,next) => {
    try {
      const data = req.body;
      console.log(data);
      
      const existData = await configureService?.findBatteryData(data);
      if (existData[0]) {
        return res?.json('Battery already exists');
      }
      const result = await configureService?.addBatteryData(data);
      return res?.json("Battery has been created Successfully")
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });

  const editBattery = asyncHandler(async (req, res,next) => {
    try {
      const data = req.body;
      console.log(data);
      
      if(data?.old_customer_name === data?.customer_name && data?.old_model_type === data?.model_type && data?.old_model_number === data?.model_number){
        const result = await configureService?.editBatteryData(data);
        return res?.json("Battery has been edited Successfully")
      }
      const existData = await configureService?.findBatteryData(data);
      if (existData[0]) {
        return res?.json('Battery already exists');
      }
      const result = await configureService?.editBatteryData(data);
      return res?.json("Battery has been edited Successfully")
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });

  const deleteBattery = asyncHandler(async (req, res,next) => {
    try {
      const data = req.body;
      const result = await configureService?.deleteBatteryData(data);
      return res?.json("Battery has been deleted Successfully")
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });

  const getBatteries = asyncHandler(async (req, res,next) => {
    try {
      const tokenUser = req.user
      console.log(tokenUser,"tokenuser");
      if(tokenUser?.role === "Super Admin"){
        const result = await configureService?.getBatteriesData();
        return res?.json(result)
      }else{
        return res?.json('Access Denied')
      }
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });

module.exports = {
    getShifts,
    updateShifts,
    getUsers,
    editUser,
    deleteUser,
    addBattery,
    editBattery,
    deleteBattery,
    getBatteries,
    addUser
};
