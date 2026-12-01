
const express = require('express');
const router = express.Router();

const {
    getAllEvents,
    getSingleEventId,
    addNewEvent,
    updateEvent,
    deleteEvent
} = require('../event-controller/event-controller');

const authenticateUser = require('../middleware/auth-middleware');
const authorizeRoles = require('../middleware/role-middleware');

// View all events - Public
router.get('/events', getAllEvents);

// View single event - Public
router.get('/events/:id', getSingleEventId);

// Create event - Admin only
router.post(
    '/add',
    authenticateUser,
    authorizeRoles('admin'),
    addNewEvent
);

// Update event - Admin only
router.put(
    '/update/:id',
    authenticateUser,
    authorizeRoles('admin'),
    updateEvent
);

// Delete event - Admin only
router.delete(
    '/delete/:id',
    authenticateUser,
    authorizeRoles('admin'),
    deleteEvent
);

module.exports = router;
