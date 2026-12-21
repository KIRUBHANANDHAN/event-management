require('dotenv').config();
const express = require('express');

const connectDB = require('./database/db');

const eventRoutes = require('./event-routes/event-routes');

const authRoutes = require('./event-routes/auth-routes');
const bookingRoutes = require('./event-routes/booking-routes');

const authenticateUser = require('./middleware/auth-middleware');

const { connectRedis } = require('./config/redis');

const cors = require('cors');

const app = express();

const port = process.env.PORT || 1997;


const allowedOrigins = [
    'http://localhost:4200',
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    }
}));

app.use(express.json());

const dashboardRoutes = require('./event-routes/dashboard-routes');

app.use('/api/dashboard', dashboardRoutes);

app.use('/api/manageEvents', eventRoutes);

app.use('/api/auth', authRoutes)

app.use('/api/bookings', bookingRoutes);


const transporter = require('./config/email-config');

transporter.verify((error, success) => {
    if (error) {
        console.log('Email configuration failed:', error);
    } else {
        console.log('Email server is ready');
    }
});


// Connect to the database
// try {
//   connectDB();

// }
// catch (error) {
//   console.error("MonogoDB connection failed");
//   console.error(error)
// }


// Connect to MongoDB and Redis, then start the server
const startServer = async () => {
    try {
        await connectDB();
        console.log('MongoDB connected successfully');

        await connectRedis();

        app.listen(port, () => {
            console.log(`Server is running on ${port}`);
        });

    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

startServer();


app.get('/api/auth/profile', authenticateUser, (req, res) => {
  res.status(200).json({
    message: 'Authenticated successfully',
    user: req.user
  })
})


// // Start the server
// app.listen(port, () => {
//   console.log(`Server is running on ${port}`);
// });