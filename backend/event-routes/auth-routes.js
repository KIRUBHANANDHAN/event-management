const express = require('express');
const router = express.Router();

const {register, login ,forgotPassword , resetPassword , getProfile , updateProfile , changePassword} = require('../event-controller/authentication-controller');

const authenticateUser  = require('../middleware/auth-middleware');

const {registerValidator, loginValidator , updateProfileValidator} = require('../validators/auth-validators');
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

router.post('/forgot-password', async (req, res, next) => {
    if (!req.body.email || !req.body.email.trim()) {
        return res.status(400).json({
            message: 'Email is required'
        });
    }

    next();
}, forgotPassword);

router.post('/reset-password/:token', resetPassword);

router.get('/profile', authenticateUser, getProfile);

router.put(
    '/profile',
    authenticateUser,
    updateProfileValidator,
    (req, res, next) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                errors: errors.array()
            });
        }

        next();
    },
    updateProfile
);

router.patch(
    '/change-password',
    authenticateUser,
    changePassword
);

module.exports = router;