const express = require('express');
const router = express.Router();

const { getAdminDashboard } =
    require('../event-controller/dashboard-controller');

const authenticateUser = require('../middleware/auth-middleware');
const authorizeRoles = require('../middleware/role-middleware');

router.get(
    '/admin',
    authenticateUser,
    authorizeRoles('admin'),
    getAdminDashboard
);

module.exports = router;