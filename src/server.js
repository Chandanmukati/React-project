const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');
require('dotenv').config();

const connectDB = require('./config/db');
const initEventHandlers = require('./utils/eventHandlers');

// Routes
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');

// Initialize App
const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Connect to MongoDB
connectDB();

// Initialize Event Listeners
initEventHandlers();

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());

// Session Setup
app.use(session({
    secret: process.env.SESSION_SECRET || 'secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 day
}));

// Static Files
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/appointments', appointmentRoutes);

// Socket.IO Logic
const activeUsers = {};

io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Join user to their own room
    socket.on('join', (userId) => {
        socket.join(userId);
        activeUsers[userId] = socket.id;
        console.log(`User ${userId} joined room ${userId}`);
    });

    // Handle Chat Message
    socket.on('chatMessage', ({ fromId, toId, message, fromName }) => {
        // Send to recipient
        io.to(toId).emit('message', {
            fromId,
            fromName,
            message,
            timestamp: new Date()
        });

        // Also send back to sender for confirmation/display (optional, usually handled by frontend optimistically)
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected', socket.id);
        // clean up activeUsers if needed
    });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
