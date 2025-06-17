const jwt= require('jsonwebtoken');
require('dotenv').config();

module.exports= async function(req,res,next)
{
    try{
        let token= req.header('x-token')
        if(!token){
            return res.json('no token present')        
        }

        let decoder=jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)

        console.log(decoder,"decoder");
        
        
        req.user= decoder
        next()

    }catch(err){
        console.log("access token middlewrae error",err);
        if (err.name === 'TokenExpiredError') {
            return res.json('Token Expired');
        }
        next([err?.message,err?.stack])
    }
}