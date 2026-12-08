
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    event: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        min: [1, 'At least one ticket is required'],
        default: 1
    },

    status: {
        type: String,
        enum: ['confirmed', 'cancelled'],
        default: 'confirmed'
    },

    bookingDate: {
        type: Date,
        default: Date.now
    }

}, { timestamps: true });

// Prevent duplicate active bookings for the same user and event
bookingSchema.index(
    { user: 1, event: 1 },
    { unique: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
