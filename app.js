const express = require('express');
const app = express();

app.use(express.json());

const authRoutes = require('./src/routes/auth.routes');
const contentRoutes = require('./src/routes/content.routes');
const principalRoutes = require('./src/routes/principal.routes');
const publicRoutes = require('./src/routes/public.routes');

app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/principal', principalRoutes);
app.use('/api/public', publicRoutes);





app.get('/', (req, res) => {
  res.json({ message: 'Content Broadcasting System is running!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    if (err instanceof require('multer').MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: "File size too large. Max limit is 10MB."
            });
        }
        return res.status(400).json({
            success: false,
            message: err.message
        });
    } else if (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
    next();
});

module.exports = app;