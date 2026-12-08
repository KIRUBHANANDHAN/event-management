const express = require('express');
const router = express.Router();

const {
    getAdminDashboard,
    getUserDashboard
} = require('../event-controller/dashboard-controller');

const authenticateUser = require('../middleware/auth-middleware');
const authorizeRoles = require('../middleware/role-middleware');

router.get('/admin',
    authenticateUser,
    authorizeRoles('admin'),
    getAdminDashboard
);

router.get('/user',
    authenticateUser,
    authorizeRoles('user'),
    getUserDashboard
);

module.exports = router;