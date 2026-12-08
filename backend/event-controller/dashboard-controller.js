const Event = require('../models/event-model');

// Admin Dashboard
const getAdminDashboard = async (req, res) => {
    try {
        const today = new Date();

        const [totalEvents, upcomingEvents, recentEvents] =
            await Promise.all([
                Event.countDocuments(),
                Event.countDocuments({
                    date: { $gte: today }
                }),
                Event.find().sort({ createdAt: -1 }).limit(5)
            ]);

        return res.status(200).json({
            success: true,
            message: 'Admin dashboard data retrieved successfully',
            data: {
                totalEvents,
                upcomingEvents,
                recentEvents
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve admin dashboard data',
            error: error.message
        });
    }
};

// User Dashboard
const getUserDashboard = async (req, res) => {
    try {
        const today = new Date();

        const [totalEvents, upcomingEvents, recentEvents] =
            await Promise.all([
                Event.countDocuments(),
                Event.countDocuments({
                    date: { $gte: today }
                }),
                Event.find().sort({ createdAt: -1 }).limit(5)
            ]);

        return res.status(200).json({
            success: true,
            message: 'User dashboard data retrieved successfully',
            data: {
                totalEvents,
                upcomingEvents,
                recentEvents
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve user dashboard data',
            error: error.message
        });
    }
};

module.exports = {
    getAdminDashboard,
    getUserDashboard
};