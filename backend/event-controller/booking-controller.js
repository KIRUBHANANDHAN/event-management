
const Booking = require('../models/booking-model');
const Event = require('../models/event-model');

// Create a booking
const createBooking = async (req, res) => {
    try {
        const { eventId, quantity } = req.body;

        if (!eventId) {
            return res.status(400).json({
                success: false,
                message: 'Event ID is required'
            });
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: 'Quantity must be at least 1'
            });
        }

        const event = await Event.findById(eventId);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        const existingBooking = await Booking.findOne({
            user: req.user._id,
            event: eventId
        });

        if (existingBooking) {
            if (existingBooking.status === 'confirmed') {
                return res.status(409).json({
                    success: false,
                    message: 'You have already booked this event'
                });
            }

            existingBooking.quantity = quantity;
            existingBooking.status = 'confirmed';
            existingBooking.bookingDate = new Date();

            await existingBooking.save();

            return res.status(200).json({
                success: true,
                message: 'Booking confirmed again',
                data: existingBooking
            });
        }

        const booking = await Booking.create({
            user: req.user._id,
            event: eventId,
            quantity
        });

        return res.status(201).json({
            success: true,
            message: 'Event booked successfully',
            data: booking
        });

    } catch (error) {
        console.error('Booking error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to create booking'
        });
    }
};


const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            user: req.user._id
        })
        .populate('event', 'title date location description')
        .sort({ bookingDate: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings
        });

    } catch (error) {
        console.error('Get bookings error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch bookings'
        });
    }
};


const cancelBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;

        const booking = await Booking.findOne({
            _id: bookingId,
            user: req.user._id
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        if (booking.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Booking is already cancelled'
            });
        }

        booking.status = 'cancelled';
        await booking.save();

        return res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            data: booking
        });

    } catch (error) {
        console.error('Cancel booking error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to cancel booking'
        });
    }
};

// Admin: Get all bookings
const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('user', 'name email')
            .populate('event', 'title date location')
            .sort({ bookingDate: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings
        });

    } catch (error) {
        console.error('Get all bookings error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch all bookings'
        });
    }
};



module.exports = { createBooking,getMyBookings,cancelBooking,getAllBookings };
