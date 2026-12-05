/* ========================================
   TALKING TO THE BACKEND (Express + MongoDB)
======================================== */

import { API_URL } from './bookData.js';

// MongoDB calls the id "_id"; the app uses "id"
function fromServer(book) {
  return { ...book, id: book._id };
}

// Leave out the ids when sending a book to the server
function toServer(book) {
  const bookData = { ...book };
  delete bookData.id;
  delete bookData._id;
  delete bookData.__v;
  return bookData;
}

export async function getBooks() {
  const response = await fetch(`${API_URL}/books`);

  if (!response.ok) {
    throw new Error('Could not load books');
  }

  const books = await response.json();
  return books.map(fromServer);
}

export async function createBook(book) {
  const response = await fetch(`${API_URL}/books`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toServer(book))
  });

  if (!response.ok) {
    throw new Error('Could not add book');
  }

  const savedBook = await response.json();
  return fromServer(savedBook);
}

export async function updateBookOnServer(book) {
  const response = await fetch(`${API_URL}/books/${book.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toServer(book))
  });

  if (!response.ok) {
    throw new Error('Could not save book');
  }
}

export async function deleteBookOnServer(book) {
  const response = await fetch(`${API_URL}/books/${book.id}`, {
    method: 'DELETE'
  });

  if (!response.ok) {
    throw new Error('Could not delete book');
  }
}

// Search Open Library for covers that match a title (and author)
export async function searchCovers(title, author) {
  const params = new URLSearchParams({
    title: title,
    limit: '12',
    fields: 'key,title,author_name,cover_i,number_of_pages_median'
  });

  if (author) {
    params.set('author', author);
  }

  const response = await fetch(`https://openlibrary.org/search.json?${params}`);

  if (!response.ok) {
    throw new Error('Cover search failed');
  }

  const data = await response.json();

  return data.docs
    .filter((result) => result.cover_i)
    .slice(0, 6)
    .map((result) => ({
      key: result.key,
      title: result.title,
      thumbnail: `https://covers.openlibrary.org/b/id/${result.cover_i}-M.jpg`,
      cover: `https://covers.openlibrary.org/b/id/${result.cover_i}-L.jpg`,
      pages: result.number_of_pages_median || 0
    }));
}
