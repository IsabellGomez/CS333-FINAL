
import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
    title: String,
    author: String,
    genre: String,
    description: String,
    status: String,
    rating: Number,
    review: String,
    pages: Number
});

const Book = mongoose.model('Book', bookSchema);

export default Book;
