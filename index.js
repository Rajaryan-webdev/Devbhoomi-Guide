require('dotenv').config({ path: '../.env' });
const express = require('express');
const cors = require('cors');

const chatRoutes = require('./routes/chat');
const cafesRoutes = require('./routes/cafes');
const photoRoutes = require('./routes/photos');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/places', require('./routes/places'));
app.use('/api', cafesRoutes); // Handles /api/cafes, /api/hotels, etc.
app.use('/api/traffic', require('./routes/traffic'));// Routes
app.use('/api/chat', chatRoutes);
app.use('/api/photos', photoRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'देवभूमि Guide API running' }));

app.listen(PORT, () => {
    console.log(`🌄 देवभूमि Guide server running on port ${PORT}`);
});
