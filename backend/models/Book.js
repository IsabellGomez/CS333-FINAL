
import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
    title: String,
    author: String,
    genre: String,
    description: String,
    status: String,
    rating: { type: Number, default: 0 },
    review: { type: String, default: '' },
    pages: { type: Number, default: 0 },
    currentPage: { type: Number, default: 0 },
    cover: { type: String, default: '' },
    spineColor: String,
    dateFinished: { type: String, default: '' },
    tags: { type: [String], default: [] },
    order: { type: Number, default: 0 }
});

const Book = mongoose.model('Book', bookSchema);

export default Book;
