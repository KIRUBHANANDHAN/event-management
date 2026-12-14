
const express = require('express');
const router = express.Router();

const authenticateUser = require('../middleware/auth-middleware');
const authorizeRoles = require('../middleware/role-middleware');

const {
    createBooking,
    getMyBookings,
    cancelBooking
} = require('../event-controller/booking-controller');

// Create booking
router.post(
    '/create',
    authenticateUser,
    authorizeRoles('user'),
    createBooking
);

// Get logged-in user's bookings
router.get(
    '/my-bookings',
    authenticateUser,
    authorizeRoles('user'),
    getMyBookings
);

// Cancel booking
router.patch(
    '/cancel/:bookingId',
    authenticateUser,
    authorizeRoles('user'),
    cancelBooking
);

module.exports = router;
