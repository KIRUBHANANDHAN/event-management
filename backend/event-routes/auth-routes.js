const express = require('express');
const router = express.Router();

const {register, login} = require('../event-controller/authentication-controller');
const {registerValidator, loginValidator} = require('../validators/auth-validators');
const {validationResult} = require('express-validator');

router.post('/register',registerValidator,(req,res,next)=>{
    const errors = validationResult(req);

    if(!errors.isEmpty()){
        return res.status(400).json({
            errors:errors.array()
        })
    }
    next();
},register);

router.post('/login',loginValidator,(req,res,next)=>{
    const errors = validationResult(req);

    if(!errors.isEmpty()){
        return res.status(400).json({
            errors:errors.array()
        })
    }
    next();
},login);

module.exports = router;