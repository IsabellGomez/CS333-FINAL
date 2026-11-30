import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

app.use(express.json());

// Test route
app.get('/', (req, res) => {
    res.send('Personal Book Tracker API is running!');
});

// Start server
app.listen(3001, () => {
    console.log('Book Tracker server running on port 3001');
});
