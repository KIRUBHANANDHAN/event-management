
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

        if (!decoded.sub || !decoded.iat) {
            return res.status(401).json({
                message: 'Invalid token payload'
            });
        }

        const user = await User.findById(decoded.sub)
            .select('_id name email role passwordChangedAt');

        if (!user) {
            return res.status(401).json({
                message: 'User not found'
            });
        }

        // Reject tokens issued before the password was changed
        if (user.passwordChangedAt) {
            const passwordChangedTimestamp = Math.floor(
                user.passwordChangedAt.getTime() / 1000
            );

            if (decoded.iat < passwordChangedTimestamp) {
                return res.status(401).json({
                    message: 'Password changed. Please login again.'
                });
            }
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
