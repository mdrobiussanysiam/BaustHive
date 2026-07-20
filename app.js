


const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const app = express();



// --- Middleware ---
app.use(helmet()); // Security
app.use(cors());
app.use(morgan('dev')); // Logging
app.use(express.json({ limit: '10kb' })); // Body limit for security
app.use(express.urlencoded({ extended: true, limit: '10kb' }));




// --- Routes ---
const authRouter = require('./routes/auth.route');
const postRouter = require('./routes/post.router');
const userRouter = require('./routes/user.route');
const followRouter = require('./routes/follow.route');
const likeRouter = require('./routes/like.route');
const commentRouter = require('./routes/comment.route');
const storyRouter = require('./routes/story.route');
const jobRouter = require('./routes/job.route');




app.use('/api/auth', authRouter);
app.use('/api/posts', postRouter);
app.use('/api/user', userRouter);
app.use('/api/follow', followRouter);
app.use('/api/like', likeRouter);
app.use('/api/comment', commentRouter);
app.use('/api/story', storyRouter);
app.use('/api/job', jobRouter);




// --- 404 Handler ---
app.use((req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
});



// --- Global Error Handler ---
app.use((err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode).json({
        success: false,
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
});



module.exports = app;