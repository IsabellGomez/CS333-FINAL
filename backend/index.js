import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import Book from './models/Book.js';

dotenv.config();

const app = express();

app.use(cors());
// Bigger limit so uploaded cover pictures fit in the request
app.use(express.json({ limit: '10mb' }));


// Get all books (in shelf order)
app.get('/books', async (req, res) => {
    try {
        const books = await Book.find().sort({ order: 1 });
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: 'Error getting books' });
    }
});


// Add a new book
app.post('/books', async (req, res) => {
    try {
        const newBook = new Book(req.body);
        const savedBook = await newBook.save();
        res.status(201).json(savedBook);
    } catch (error) {
        res.status(400).json({ message: 'Error adding book' });
    }
});


// Update a book (rating, review, shelf, cover, etc.)
app.put('/books/:id', async (req, res) => {
    try {
        const updatedBook = await Book.findByIdAndUpdate(
            req.params.id,
            req.body,
            { returnDocument: 'after' }
        );

        if (!updatedBook) {
            return res.status(404).json({ message: 'Book not found' });
        }

        res.json(updatedBook);
    } catch (error) {
        res.status(400).json({ message: 'Error updating book' });
    }
});


// Delete a book
app.delete('/books/:id', async (req, res) => {
    try {
        const deletedBook = await Book.findByIdAndDelete(req.params.id);

        if (!deletedBook) {
            return res.status(404).json({ message: 'Book not found' });
        }

        res.json({ message: 'Book deleted' });
    } catch (error) {
        res.status(400).json({ message: 'Error deleting book' });
    }
});


// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB!'))
    .catch((error) => console.log('MongoDB connection error:', error));

// Test route
app.get('/', (req, res) => {
    res.send('Personal Book Tracker API is running!');
});

// Start server
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`Book Tracker server running on port ${PORT}`);
});
