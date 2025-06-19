const userService = require('../services/userService.js');
const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
require('dotenv').config();


const registerUser = asyncHandler(async (req, res,next) => {
    try {
       const { name, role, mail, password, user} = req?.body;

        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;

        if (!name || !role || !mail || !password || !user) {
            return res?.json('Please add all fields');
        } else if (!emailRegex.test(mail)){
            return res?.json('Please enter a valid email address');
        } else if (!passwordRegex.test(password)) {
            return res?.json('Password must be at least 8 characters long and include one uppercase letter, one lowercase letter, one number, and one special character');
        } 
        const userExists = await userService?.findUserByEmail(mail);
        if (userExists[0]) {
            res?.status(200)
            return res?.json('User already exists');
        }

        const salt = await bcrypt?.genSalt(10);
        const hashedPassword = await bcrypt?.hash(password, salt);

        const data = await userService?.saveUserData(name, role, mail, hashedPassword, user);
        

        if (data?.affectedRows) {
            res?.status(200)
            return res?.json('User Registered');
        } else {
            throw new Error('Invalid user details');
        }
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });


  const loginUser = asyncHandler(async (req, res,next) => {
    try {
        const { email, password } = req?.body;
        const userExists = await userService?.getUserDetails(email);

        if (!userExists[0]) {
            return res?.json('Email not found');
        }

        const compare = await bcrypt?.compare(password, userExists[0]?.password);

        if (!compare) {
            return res?.json('Invalid Credentials');
        }

        const accessToken = jwt.sign(
            {email,role:userExists[0]?.access,name:userExists[0]?.username},
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: '15m' }
        );

        const refreshToken = jwt.sign(
            {email,role:userExists[0]?.access,name:userExists[0]?.username},
            process.env.REFRESH_TOKEN_SECRET,
            { expiresIn: '7d' }
        );

        const result = await userService?.saveToken(refreshToken);
        if (!result) {
            throw new Error('Failed to save token');
        }

        res.cookie('refreshtoken', refreshToken, { httpOnly: true, secure: false ,sameSite: 'strict'});
        return res.json({ accessToken,refreshToken }); 
    } catch (error) {
      next([error?.message,error?.stack])
    }
  });

const myprofile = asyncHandler(async (req, res,next) => {
  try {
    const id = req?.user?.email;
    console.log("id",id);
    
    
    const userExists = await userService?.getUserAccess(id);
    console.log(userExists);
    

    if (!userExists.length) {
      return res?.json('User logged out');
    }      

    return res?.json(userExists);
  } catch (error) {
   next([error?.message,error?.stack])     
  }
});

const refreshToken = asyncHandler(async (req,res,next)=>{
  try{    
    const refreshToken =  req.cookies['refreshtoken'];   
     
    
    if (!refreshToken) {
      return res.json("no token present"); 
    }

    const tokenExists = await userService?.findToken(refreshToken);
    if (!tokenExists[0]) {
      return res.json("Token not valid!"); 
    }

    jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, async(err, user) => {
      if (err) {
        if (err.name === 'TokenExpiredError') {
        try {
            const result = await userService?.deleteToken(refreshToken)
        } catch (dbErr) {
          console.error('Failed to delete token from DB:', dbErr);
        }
      }
       next([err?.message,err?.stack])
       return
      }

      const newAccessToken = jwt.sign({ email: user?.email, role: user?.role, name: user?.name }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
      const newRefreshToken = jwt.sign({ email: user?.email, role: user?.role,name: user?.name }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '7d' });
      const newExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); 

      const result = await userService?.updateToken(refreshToken,newRefreshToken,newExpiry)


      res.cookie('refreshtoken', newRefreshToken, { httpOnly: true, secure: false, sameSite: 'strict' });

      
      res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    });
  }
  catch(err){
    next([err?.message,err?.stack])
  }
})

const logout = asyncHandler(async (req, res,next) => {
  try{
    const refreshToken = req.cookies?.refreshtoken;
    if (!refreshToken) {
      return res.json({ message: 'No refresh token found in cookies' });
    }
    const data = await userService?.deleteToken(refreshToken)
    console.log("data logged",data);
    res.clearCookie('refreshtoken');
    res.status(200).send('Logged out successfully');
  }catch(err){
    next([err?.message,err?.stack])
  }
})

module.exports = {
    registerUser,
    loginUser,
    myprofile,
    refreshToken,
    logout
};