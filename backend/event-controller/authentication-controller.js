const User = require('../models/user-model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const crypto = require('crypto');
const transporter = require('../config/email-config');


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


const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        // Do not reveal whether an account exists
        const responseMessage =
            'If an account exists with this email, a password reset link will be sent.';

        if (!user) {
            return res.status(200).json({
                message: responseMessage
            });
        }

        // Generate secure random token
        const resetToken = crypto.randomBytes(32).toString('hex');

        // Hash token before storing in database
        const hashedToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        user.resetPasswordToken = hashedToken;

        // Token expires in 15 minutes
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        // Generate reset link
        const resetLink =
            `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'VenueGuard - Password Reset',
            html: `
                <h2>Password Reset Request</h2>
                <p>You requested a password reset.</p>
                <p>Click the link below to reset your password:</p>
                <a href="${resetLink}">Reset Password</a>
                <p>This link expires in 15 minutes.</p>
                <p>If you did not request this, ignore this email.</p>
            `
        });

        return res.status(200).json({
            message: responseMessage
        });

    } catch (error) {
        next(error);
    }
};


const resetPassword = async (req, res, next) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!password || password.length < 8) {
            return res.status(400).json({
                message: 'Password must contain at least 8 characters'
            });
        }

        // Hash the token received from the email link
        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        // Find user with valid, unexpired token
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        }).select('+resetPasswordToken +resetPasswordExpires');

        if (!user) {
            return res.status(400).json({
                message: 'Invalid or expired reset link'
            });
        }

        // Hash new password
        user.password = await bcrypt.hash(password, 12);

        // Clear reset token after successful reset
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        return res.status(200).json({
            message: 'Password reset successful. Please login with your new password.'
        });

    } catch (error) {
        next(error);
    }
};


const getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id)
            .select('name email role createdAt');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        next(error);
    }
};


const updateProfile = async (req, res, next) => {
    try {
        const { name, email } = req.body;

        const normalizedEmail = email.trim().toLowerCase();

        // Check whether another user already uses this email
        const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: req.user._id }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            {
                name: name.trim(),
                email: normalizedEmail
            },
            {
                new: true,
                runValidators: true
            }
        ).select('name email role createdAt');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: user
        });

    } catch (error) {
        next(error);
    }
};


const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password and new password are required'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'New password must contain at least 8 characters'
            });
        }

        const user = await User.findById(req.user._id)
            .select('+password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);

        // Record password change time
        user.passwordChangedAt = new Date();
        
        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Password changed successfully. Please login again.'
        });

    } catch (error) {
        next(error);
    }
};





module.exports = { register, login , forgotPassword , resetPassword , getProfile , updateProfile , changePassword} 