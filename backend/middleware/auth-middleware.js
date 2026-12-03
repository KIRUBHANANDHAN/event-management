const jwt = require('jsonwebtoken');
const User = require('../models/user-model');

const authenticateUser = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Authentication token required'
            });
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(
            token,
            process.env.jwt_secret
        );

        if(!decoded.sub){
            return res.status(401).json({
                message:'Invalid token payload'
            })
        }

        console.log('JWT verified successfully');
        console.log('Decoded user ID:', decoded.sub);

        const user = await User.findById(decoded.sub)
            .select('_id name email role');

        if (!user) {
            return res.status(401).json({
                message: 'User not found'
            });
        }

        req.user = user;
        next();

    } catch (error) {
        console.error('Authentication error:', error.message);

        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
};

module.exports = authenticateUser;