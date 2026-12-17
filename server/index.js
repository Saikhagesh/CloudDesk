require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const ticketRoutes = require('./routes/ticketRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        process.env.FRONTEND_URL
    ].filter(Boolean)
}));

app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
    res.json({
        message: 'CloudDesk API is running'
    });
});

app.get('/api/health', (req, res) => {
    const connected = mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        status: connected ? 'OK' : 'Unavailable',
        database: connected ? 'Connected' : 'Disconnected'
    });
});

app.use('/api/tickets', ticketRoutes);

app.use((req, res) => {
    res.status(404).json({
        message: 'Route not found'
    });
});

app.use((err, req, res, next) => {
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            message: err.message
        });
    }

    if (err.name === 'CastError') {
        return res.status(400).json({
            message: 'Invalid ticket ID'
        });
    }

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            message: 'Invalid JSON data'
        });
    }

    if (err.type === 'entity.too.large') {
        return res.status(413).json({
            message: 'Request is too large'
        });
    }

    console.error(err.name);

    res.status(500).json({
        message: 'Internal server error'
    });
});

async function startServer() {
    try {
        await connectDB();

        app.listen(PORT, process.env.HOST || '127.0.0.1', () => {
            console.log(`CloudDesk server running on port ${PORT}`);
        });
    } catch (error) {
        console.error(
    'Server startup failed:',
    error.message === 'MONGODB_URI is required in the .env file'
        ? error.message
        : error.name
);
        process.exit(1);
    }
}

startServer();