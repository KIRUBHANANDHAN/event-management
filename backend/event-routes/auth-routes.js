const express = require('express');
const router = express.Router();

const {register, login} = require('../event-controller/auth-controller');
const {registerValidator, loginvalidator} = require('../validators/auth-validator');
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

router.post('/login',loginvalidator,(req,res,next)=>{
    const errors = validationResult(req);

    if(!errors.isEmpty()){
        return res.status(400).json({
            errors:errors.array()
        })
    }
    next();


},login);

module.exports = router;