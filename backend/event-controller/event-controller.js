const Event = require("../models/event-model");
const { redisClient } = require('../config/redis');

// Get all events

const getAllEvents = async (req, res) => {
    try {
        const cacheKey = 'events:all';

        // Step 1: Check Redis cache
        const cachedEvents = await redisClient.get(cacheKey);

        if (cachedEvents) {
            console.log('Redis Cache HIT');

            return res.status(200).json({
                success: true,
                message: 'All events retrieved from cache',
                data: JSON.parse(cachedEvents)
            });
        }

        console.log('Redis Cache MISS');

        // Step 2: Fetch events from MongoDB
        const allEvents = await Event.find();

        // Step 3: Store events in Redis for 60 seconds
        await redisClient.set(
            cacheKey,
            JSON.stringify(allEvents),
            {
                EX: 60
            }
        );

        // Step 4: Return events
        return res.status(200).json({
            success: true,
            message: 'All events retrieved successfully',
            data: allEvents
        });

    } catch (error) {
        console.error('Get all events error:', error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const getSingleEventId = async (req, res) => {
    try {
        const currentEventId = req.params.id;

        // Create unique cache key for this event
        const cacheKey = `event:${currentEventId}`;

        // Step 1: Check Redis
        const cachedEvent = await redisClient.get(cacheKey);

        if (cachedEvent) {
            console.log('Single Event Cache HIT');

            return res.status(200).json({
                success: true,
                message: 'Event retrieved from cache',
                data: JSON.parse(cachedEvent)
            });
        }

        console.log('Single Event Cache MISS');

        // Step 2: Fetch from MongoDB
        const event = await Event.findById(currentEventId);

        if (event) {

            // Step 3: Store in Redis for 60 seconds
            await redisClient.set(
                cacheKey,
                JSON.stringify(event),
                {
                    EX: 60
                }
            );

            return res.status(200).json({
                success: true,
                message: 'Event retrieved successfully',
                data: event
            });
        }
        else {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error.message
        });
    }
};

const addNewEvent = async (req, res) => {

    try {
        const newEvent = req.body;

        const event = await Event.create(newEvent);


        if (event) {

            // Clear cached events after creating a new event
            await redisClient.del('events:all');

            console.log('Events cache invalidated');

            return res.status(201).json({
                success: true,
                message: 'Event added successfully',
                data: event
            });
        }
        else {
            return res.status(400).json({
                success: false,
                message: 'Failed to add event'
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error.message
        });
    }

}

const updateEvent = async (req, res) => {
    try {
        const currentEventId = req.params.id;
        const updatedData = req.body;

        const updatedEvent = await Event.findByIdAndUpdate(
            currentEventId,
            updatedData,
            { new: true }
        );

        if (updatedEvent) {

            // Clear cached event list
            await redisClient.del('events:all');

            // Clear individual event cache
            await redisClient.del(`event:${currentEventId}`);

            console.log('Events and individual event cache invalidated after update');

            return res.status(200).json({
                success: true,
                message: 'Event updated successfully',
                data: updatedEvent
            });
        }
        else {
            return res.status(404).json({
                success: false,
                message: 'Event not found with the given id'
            });
        }
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error.message
        });
    }
};

const deleteEvent = async (req, res) => {
    try {
        const currentEventId = req.params.id;

        const deletedEvent = await Event.findByIdAndDelete(currentEventId);

        if (deletedEvent) {

            // Clear cached event list
            await redisClient.del('events:all');
            // Clear individual event cache
            await redisClient.del(`event:${currentEventId}`);

            console.log('Events and individual event cache invalidated after delete');

            return res.status(200).json({
                success: true,
                message: 'Event deleted successfully',
                data: deletedEvent
            });
        }
        else {
            return res.status(404).json({
                success: false,
                message: 'Event not deleted'
            });
        }
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error.message
        });
    }
};

module.exports = {
    getAllEvents,
    getSingleEventId,
    addNewEvent,
    updateEvent,
    deleteEvent
};