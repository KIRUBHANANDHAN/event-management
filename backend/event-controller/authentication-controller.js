const User = require('../models/user-model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


const register = async(req,res,next)=>{
    try{
        const {name,email,password} = req.body;
        const exitingUser = await User.findOne({email});

        if(exitingUser){
            return res.status(409).json({
                message:'User already registered'
            })
        }

        const hashedPassword = await bcrypt.hash(password,12);

        const user = await User.create({
            name,
            email,
            password:hashedPassword,
            role:'user'
        });

        return res.status(201).json({
            message:'Registration successful',
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role
            }
        });
    }catch(error){
        next(error);
    }
    
};

const login = async(req,res,next)=>{
    try{
        const {email,password} = req.body;

        // const user = await User.findOne({email:email.trim().toLowerCase()}).select('+password');
        const user = await User.findOne({ email }).select('+password');

        if(!user){
            return res.status(401).json({
                message:'Invalid email or password'
            })
        }

        const isPasswordValid = await bcrypt.compare(password,user.password);

        if(!isPasswordValid){
            return res.status(401).json({message:'Invalid email or password'});
        }

        const token = jwt.sign({
            sub:user._id.toString(),
            role:user.role
        },
        process.env.jwt_secret,
        {
            expiresIn:process.env.expiresIn || '1d'
        }
    
    );

    return res.status(200).json({
        message:'Login successful',
        token,
        user:{
            id:user._id,
            name:user.name,
            email:user.email,
            role:user.role
        }
    });
    }catch(error){
        next(error);
    }
}



module.exports = { register, login }