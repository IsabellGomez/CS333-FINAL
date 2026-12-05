/* ========================================
   SETTINGS, STARTER DATA & HELPER FUNCTIONS
   (shared by App.jsx and the components)
======================================== */

// The backend server (cd backend && npm start)
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// The three main bookcases
export const shelves = [
  'Want to Read',
  'Currently Reading',
  'Finished'
];

export const spineColors = [
  '#C98A93', // dusty rose
  '#9E7FA0', // mauve
  '#8A9A7E', // sage
  '#7D3C47', // burgundy
  '#C9A26B', // honey
  '#5E6C84', // twilight blue
  '#D4A5A0', // blush
  '#4F6B5A'  // forest
];

export const moodTags = [
  { id: 'rainy', icon: '🌧️', label: 'Rainy day' },
  { id: 'dark-academia', icon: '🕯️', label: 'Dark academia' },
  { id: 'romance', icon: '🌸', label: 'Romance' },
  { id: 'thriller', icon: '🔪', label: 'Thriller' },
  { id: 'comfort', icon: '☕', label: 'Comfort read' },
  { id: 'fantasy', icon: '🧚', label: 'Fantasy' },
  { id: 'tearjerker', icon: '💧', label: 'Tearjerker' },
  { id: 'autumn', icon: '🍂', label: 'Autumn vibes' },
  { id: 'spooky', icon: '👻', label: 'Spooky' },
  { id: 'spicy', icon: '🔥', label: 'Spicy' },
  { id: 'funny', icon: '😂', label: 'Laugh out loud' },
  { id: 'historical', icon: '🏰', label: 'Historical' },
  { id: 'coming-of-age', icon: '🦋', label: 'Coming of age' },
  { id: 'thought-provoking', icon: '🧠', label: 'Thought-provoking' },
  { id: 'beach', icon: '🌊', label: 'Beach read' }
];

// Emoji ideas shown when making a custom mood
export const emojiSuggestions = ['✨', '🎀', '🍓', '🌙', '🐉', '🎻', '🗝️', '🍵', '🌿', '💌', '🧸', '⚔️'];

// Shelf trinkets: some unlock after finishing a certain number of books
export const trinkets = [
  { icon: '🪴', name: 'Potted plant', unlockAt: 0 },
  { icon: '🕯️', name: 'Candle', unlockAt: 0, className: 'candle' },
  { icon: '🫖', name: 'Teapot', unlockAt: 0 },
  { icon: '✉️', name: 'Stack of letters', unlockAt: 1 },
  { icon: '🌷', name: 'Tulips', unlockAt: 2 },
  { icon: '🖼️', name: 'Pressed flowers', unlockAt: 3 },
  { icon: '🐈', name: 'Sleepy cat', unlockAt: 5, className: 'cat' },
  { icon: '🦉', name: 'Wise owl', unlockAt: 8 },
  { icon: '🔮', name: 'Crystal ball', unlockAt: 12 },
  { icon: '🏆', name: 'Golden trophy', unlockAt: 20 }
];

export const defaultDecor = {
  'Want to Read': '🪴',
  'Currently Reading': '🕯️',
  'Finished': '🫖'
};

export const bulbColors = ['#FFD98A', '#FFB7C5', '#FFF1C9', '#F7A8B8'];

export const quotes = [
  { text: 'I declare after all there is no enjoyment like reading!', by: 'Jane Austen' },
  { text: 'A reader lives a thousand lives before he dies.', by: 'George R.R. Martin' },
  { text: 'Books are a uniquely portable magic.', by: 'Stephen King' },
  { text: 'I have always imagined that Paradise will be a kind of library.', by: 'Jorge Luis Borges' },
  { text: 'Sleep is good, he said, and books are better.', by: 'George R.R. Martin' },
  { text: 'Words have the power to change us.', by: 'Cassandra Clare' }
];

// Fewer books per shelf row on small screens
export const booksPerRow = window.innerWidth < 700 ? 6 : 12;

export const thisYear = new Date().getFullYear();

export const starterBooks = [
  {
    id: 1,
    title: 'The Midnight Library',
    author: 'Matt Haig',
    status: 'Currently Reading',
    genre: 'Fiction',
    description: 'A library filled with different possibilities and lives.',
    rating: 0,
    review: '',
    cover: '',
    pages: 288,
    currentPage: 96,
    tags: ['comfort'],
    dateFinished: '',
    order: 0
  },
  {
    id: 2,
    title: 'A Cozy Mystery',
    author: 'Sample Author',
    status: 'Want to Read',
    genre: 'Mystery',
    description: 'A sample book in your reading list.',
    rating: 0,
    review: '',
    cover: '',
    pages: 0,
    currentPage: 0,
    tags: ['rainy'],
    dateFinished: '',
    order: 1
  },
  {
    id: 3,
    title: 'The Great Adventure',
    author: 'Sample Author',
    status: 'Finished',
    genre: 'Adventure',
    description: 'A sample finished book.',
    rating: 4,
    review: '',
    cover: '',
    pages: 0,
    currentPage: 0,
    tags: [],
    dateFinished: new Date().toISOString(),
    order: 2
  }
];


/* ---------- Helper functions ---------- */

// Read something saved in the browser, or use the fallback
export function loadSaved(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

// Turns any id (a number, or a MongoDB id string) into a number
function idToNumber(id) {
  const text = String(id);
  let total = 0;

  for (let i = 0; i < text.length; i++) {
    total += text.charCodeAt(i) * (i + 1);
  }

  return total;
}

export function getSpineColor(book) {
  return book.spineColor || spineColors[idToNumber(book.id) % spineColors.length];
}

// Taller spines for longer titles, so the shelf looks natural
export function getSpineHeight(book) {
  return 150 + (book.title.length * 7) % 28;
}

// Split a list of books into rows for the shelf
export function splitIntoRows(shelfBooks) {
  const rows = [];

  for (let i = 0; i < shelfBooks.length; i += booksPerRow) {
    rows.push(shelfBooks.slice(i, i + booksPerRow));
  }

  // An empty shelf still needs one row to drop books onto
  if (rows.length === 0) {
    rows.push([]);
  }

  return rows;
}

// Returns a copy of the book on a new shelf
export function withStatus(book, newStatus) {
  return {
    ...book,
    status: newStatus,
    dateFinished: newStatus === 'Finished' ? new Date().toISOString() : ''
  };
}

export function isReadThisYear(book) {
  return book.status === 'Finished' &&
    book.dateFinished &&
    book.dateFinished.slice(0, 4) === String(thisYear);
}

// Custom moods keep their emoji and name inside the id, like "custom:🦋:Whimsical",
// so a book's custom moods still show up on any computer
export function makeCustomMood(icon, label) {
  return { id: `custom:${icon}:${label}`, icon: icon, label: label, custom: true };
}

export function getMood(tagId) {
  const preset = moodTags.find((tag) => tag.id === tagId);

  if (preset) {
    return preset;
  }

  if (tagId && tagId.startsWith('custom:')) {
    const parts = tagId.split(':');
    return makeCustomMood(parts[1], parts.slice(2).join(':'));
  }

  return null;
}

// The first emoji (or letter) someone typed
export function firstEmoji(text) {
  const pieces = [...new Intl.Segmenter().segment(text.trim())];
  return pieces.length > 0 ? pieces[0].segment : '';
}

// Reading progress from 0 to 1 (only for books with a page count)
export function getProgress(book) {
  if (!book.pages || book.pages <= 0) {
    return 0;
  }

  return Math.min(1, (book.currentPage || 0) / book.pages);
}

export function sortByOrder(bookList) {
  return [...bookList].sort((a, b) => a.order - b.order);
}

export function nextOrder(bookList) {
  if (bookList.length === 0) {
    return 0;
  }

  return Math.max(...bookList.map((book) => book.order)) + 1;
}

// "2026-12-04" style key for a date, using local time
export function dateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// How many days in a row you've read, counting back from today
// (if you haven't logged today yet, the streak from yesterday still counts)
export function getStreak(readingDays) {
  const day = new Date();

  if (!readingDays.includes(dateKey(day))) {
    day.setDate(day.getDate() - 1);
  }

  let streak = 0;

  while (readingDays.includes(dateKey(day))) {
    streak++;
    day.setDate(day.getDate() - 1);
  }

  return streak;
}
