import { useState, useEffect, useRef } from 'react';
import './App.css';

import {
  shelves,
  spineColors,
  moodTags,
  trinkets,
  defaultDecor,
  quotes,
  thisYear,
  starterBooks,
  loadSaved,
  getSpineColor,
  getSpineHeight,
  splitIntoRows,
  withStatus,
  isReadThisYear,
  getMood,
  getProgress,
  sortByOrder,
  nextOrder,
  dateKey,
  getStreak
} from './bookData.js';

import { getBooks, createBook, updateBookOnServer, deleteBookOnServer } from './api.js';

import { CoverFace, Stars } from './components/CoverFace.jsx';
import { ColorPicker, MoodPicker } from './components/Pickers.jsx';
import FairyLights from './components/FairyLights.jsx';
import Fireflies from './components/Fireflies.jsx';
import Rain from './components/Rain.jsx';
import WindowScene from './components/WindowScene.jsx';
import CoverSearch from './components/CoverSearch.jsx';
import ReadingCalendar from './components/ReadingCalendar.jsx';
import YearInBooks from './components/YearInBooks.jsx';

// Fill in any fields that older saved books might be missing
function withDefaults(book, index) {
  return {
    tags: [],
    currentPage: 0,
    pages: 0,
    rating: 0,
    review: '',
    cover: '',
    dateFinished: '',
    ...book,
    order: book.order ?? index
  };
}

function App() {
  /* ========================================
     1. STATE
  ======================================== */

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serverOnline, setServerOnline] = useState(false);

  // Settings saved in this browser
  const [darkMode, setDarkMode] = useState(() => loadSaved('library-dark-mode', false));
  const [raining, setRaining] = useState(() => loadSaved('library-raining', false));
  const [readingGoal, setReadingGoal] = useState(() => loadSaved('library-goal', 12));
  const [readingDays, setReadingDays] = useState(() => loadSaved('library-reading-days', []));
  const [decorChoices, setDecorChoices] = useState(() => loadSaved('library-decor', defaultDecor));
  const [customMoods, setCustomMoods] = useState(() => loadSaved('library-custom-moods', []));

  // Add-a-book form
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState('');
  const [pages, setPages] = useState('');
  const [status, setStatus] = useState('Want to Read');
  const [cover, setCover] = useState('');
  const [spineColor, setSpineColor] = useState(spineColors[0]);
  const [newTags, setNewTags] = useState([]);

  const [selectedBook, setSelectedBook] = useState(null);
  const [pullingBookId, setPullingBookId] = useState(null);

  // Drag and drop
  const [draggedBookId, setDraggedBookId] = useState(null);
  const [dragOverShelf, setDragOverShelf] = useState(null);
  const [dragOverBookId, setDragOverBookId] = useState(null);

  // Goal editing
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(readingGoal);

  // Gallery
  const [search, setSearch] = useState('');
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [moodFilter, setMoodFilter] = useState('All');
  const galleryRef = useRef(null);

  // Pop-ups and magic touches
  const [showCalendar, setShowCalendar] = useState(false);
  const [showWrapUp, setShowWrapUp] = useState(false);
  const [openDecorShelf, setOpenDecorShelf] = useState(null);
  const [quote] = useState(() => quotes[Math.floor(Math.random() * quotes.length)]);
  const [chosenBookId, setChosenBookId] = useState(null);
  const [toast, setToast] = useState(null);
  const [sparkles, setSparkles] = useState([]);


  /* ========================================
     2. LOADING & SAVING
  ======================================== */

  // Load the books from the server once, when the page opens
  const hasLoaded = useRef(false);

  useEffect(() => {
    if (hasLoaded.current) return;
    hasLoaded.current = true;

    async function loadBooks() {
      try {
        let serverBooks = await getBooks();

        // First time using the database: copy in the books from this browser (or the starter books)
        if (serverBooks.length === 0) {
          const startingBooks = loadSaved('library-books', starterBooks).map(withDefaults);
          serverBooks = [];

          for (const book of startingBooks) {
            serverBooks.push(await createBook(book));
          }
        }

        setBooks(sortByOrder(serverBooks.map(withDefaults)));
        setServerOnline(true);
      } catch {
        // No server running: use the books saved in this browser instead
        setBooks(sortByOrder(loadSaved('library-books', starterBooks).map(withDefaults)));
        setServerOnline(false);
        showToast('The library server is asleep, so books are saved in this browser for now.');
      }

      setLoading(false);
    }

    loadBooks();
  }, []);

  // Without the server, keep a copy of the books in the browser
  useEffect(() => {
    if (loading || serverOnline) return;

    try {
      localStorage.setItem('library-books', JSON.stringify(books));
    } catch {
      console.log('Could not save books (the cover images may be too large).');
    }
  }, [books, loading, serverOnline]);

  useEffect(() => {
    localStorage.setItem('library-dark-mode', JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('library-raining', JSON.stringify(raining));
  }, [raining]);

  useEffect(() => {
    localStorage.setItem('library-goal', JSON.stringify(readingGoal));
  }, [readingGoal]);

  useEffect(() => {
    localStorage.setItem('library-reading-days', JSON.stringify(readingDays));
  }, [readingDays]);

  useEffect(() => {
    localStorage.setItem('library-decor', JSON.stringify(decorChoices));
  }, [decorChoices]);

  useEffect(() => {
    localStorage.setItem('library-custom-moods', JSON.stringify(customMoods));
  }, [customMoods]);

  // Press Escape to close any pop-up
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSelectedBook(null);
        setShowAddForm(false);
        setShowCalendar(false);
        setShowWrapUp(false);
        setOpenDecorShelf(null);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Send one book's changes to the server
  function saveBook(book) {
    if (!serverOnline) return;

    updateBookOnServer(book).catch(() => {
      showToast('Could not save that change to the server.');
    });
  }


  /* ========================================
     3. MESSAGES & SPARKLES
  ======================================== */

  // onUndo is optional: when given, the message gets an "Undo" button
  function showToast(message, onUndo = null) {
    const id = Date.now();
    setToast({ id, message, onUndo });

    setTimeout(() => {
      setToast((current) => (current && current.id === id ? null : current));
    }, onUndo ? 6000 : 3500);
  }

  function celebrate(message, onUndo) {
    const symbols = ['✦', '✧', '♡', '★', '❀'];
    const newSparkles = [];

    for (let i = 0; i < 28; i++) {
      newSparkles.push({
        id: `${Date.now()}-${i}`,
        symbol: symbols[i % symbols.length],
        left: Math.random() * 100,
        top: 30 + Math.random() * 50,
        size: 12 + Math.random() * 18,
        delay: Math.random() * 0.6
      });
    }

    setSparkles(newSparkles);
    showToast(message, onUndo);
    setTimeout(() => setSparkles([]), 2600);
  }

  // Called whenever a book lands on the Finished shelf
  function celebrateFinish(book, updatedBooks, onUndo = null) {
    const readCount = updatedBooks.filter(isReadThisYear).length;
    const finishedTotal = updatedBooks.filter((item) => item.status === 'Finished').length;
    const newTrinket = trinkets.find((trinket) => trinket.unlockAt > 0 && trinket.unlockAt === finishedTotal);

    if (readCount === Number(readingGoal)) {
      celebrate(`You reached your ${thisYear} goal of ${readingGoal} books! 🎉`, onUndo);
    } else if (newTrinket) {
      celebrate(`New shelf trinket unlocked: ${newTrinket.icon} ${newTrinket.name}!`, onUndo);
    } else {
      celebrate(`You finished "${book.title}"! ✨`, onUndo);
    }
  }


  /* ========================================
     4. ADDING, EDITING, MOVING BOOKS
  ======================================== */

  function handleCoverUpload(event, onLoaded) {
    const file = event.target.files[0];

    if (file) {
      const reader = new FileReader();

      reader.onloadend = () => {
        onLoaded(reader.result);
      };

      reader.readAsDataURL(file);
    }
  }

  function resetAddForm() {
    setTitle('');
    setAuthor('');
    setGenre('');
    setPages('');
    setStatus('Want to Read');
    setCover('');
    setNewTags([]);
    setSpineColor(spineColors[Math.floor(Math.random() * spineColors.length)]);
  }

  async function addBook() {
    if (title === '' || author === '') {
      alert('Please enter a title and author.');
      return;
    }

    const newBook = {
      title: title,
      author: author,
      status: status,
      genre: genre,
      description: '',
      rating: 0,
      review: '',
      cover: cover,
      pages: Number(pages) || 0,
      currentPage: 0,
      tags: newTags,
      spineColor: spineColor,
      dateFinished: status === 'Finished' ? new Date().toISOString() : '',
      order: nextOrder(books)
    };

    let savedBook = { ...newBook, id: Date.now() };

    if (serverOnline) {
      try {
        savedBook = await createBook(newBook);
      } catch {
        showToast('Could not add the book to the server. Try again?');
        return;
      }
    }

    const updatedBooks = [...books, savedBook];
    setBooks(updatedBooks);

    if (status === 'Finished') {
      celebrateFinish(savedBook, updatedBooks);
    } else {
      showToast(`"${title}" was placed on your ${status} shelf ♡`);
    }

    resetAddForm();
    setShowAddForm(false);
  }

  function updateBook(updatedBook) {
    setBooks(books.map((book) =>
      book.id === updatedBook.id ? updatedBook : book
    ));

    setSelectedBook(updatedBook);
    saveBook(updatedBook);
  }

  function changeSelectedStatus(newStatus) {
    const updatedBook = withStatus(selectedBook, newStatus);
    const updatedBooks = books.map((book) =>
      book.id === updatedBook.id ? updatedBook : book
    );

    setBooks(updatedBooks);
    setSelectedBook(updatedBook);
    saveBook(updatedBook);

    if (newStatus === 'Finished') {
      celebrateFinish(updatedBook, updatedBooks);
    }
  }

  function deleteBook(bookToDelete) {
    setBooks(books.filter((book) => book.id !== bookToDelete.id));
    setSelectedBook(null);

    if (serverOnline) {
      deleteBookOnServer(bookToDelete).catch(() => {
        showToast('Could not remove the book from the server.');
      });
    }

    showToast(`"${bookToDelete.title}" was removed`, () => restoreBook(bookToDelete));
  }

  // Undo for deleting: put the book back
  async function restoreBook(book) {
    let restoredBook = book;

    if (serverOnline) {
      try {
        restoredBook = await createBook(book);
      } catch {
        showToast('Could not bring the book back. Sorry!');
        return;
      }
    }

    setBooks((current) => sortByOrder([...current, restoredBook]));
    showToast(`"${book.title}" is back on the shelf ♡`);
  }

  // Undo for moving: put the old version of the book back
  function restoreOldVersion(oldBook) {
    setBooks((current) => sortByOrder(current.map((book) =>
      book.id === oldBook.id ? oldBook : book
    )));
    saveBook(oldBook);
  }

  // Drag and drop: move a book onto a shelf.
  // If it was dropped on another book, it goes just before that book.
  function moveBook(bookId, newShelf, beforeBookId = null) {
    const book = books.find((item) => item.id === bookId);

    if (!book || bookId === beforeBookId) {
      return;
    }

    const changingShelf = book.status !== newShelf;
    const movedBook = changingShelf ? withStatus(book, newShelf) : { ...book };
    const otherBooks = books.filter((item) => item.id !== bookId);

    let insertAt = otherBooks.length;
    if (beforeBookId !== null) {
      insertAt = otherBooks.findIndex((item) => item.id === beforeBookId);
    }

    // Give the book an "order" number between its new neighbors
    const bookBefore = otherBooks[insertAt - 1];
    const bookAfter = otherBooks[insertAt];

    if (bookBefore && bookAfter) {
      movedBook.order = (bookBefore.order + bookAfter.order) / 2;
    } else if (bookBefore) {
      movedBook.order = bookBefore.order + 1;
    } else if (bookAfter) {
      movedBook.order = bookAfter.order - 1;
    }

    const updatedBooks = [
      ...otherBooks.slice(0, insertAt),
      movedBook,
      ...otherBooks.slice(insertAt)
    ];

    setBooks(updatedBooks);
    saveBook(movedBook);

    if (!changingShelf) {
      return;
    }

    const undo = () => restoreOldVersion(book);

    if (newShelf === 'Finished') {
      celebrateFinish(movedBook, updatedBooks, undo);
    } else {
      showToast(`"${book.title}" moved to ${newShelf}`, undo);
    }
  }

  // Clicking a spine slides the book off the shelf, then opens it
  function openBook(book) {
    setPullingBookId(book.id);

    setTimeout(() => {
      setSelectedBook(book);
      setPullingBookId(null);
    }, 350);
  }

  function pickNextRead() {
    const wantToRead = books.filter((book) => book.status === 'Want to Read');

    if (wantToRead.length === 0) {
      showToast('Your Want to Read shelf is empty! Add a book first ♡');
      return;
    }

    const chosen = wantToRead[Math.floor(Math.random() * wantToRead.length)];
    setChosenBookId(chosen.id);
    showToast(`✨ The library has chosen: "${chosen.title}"`);
    setTimeout(() => setChosenBookId(null), 4500);
  }


  /* ========================================
     5. GOAL, STREAK & STATS
  ======================================== */

  function saveGoal() {
    const newGoal = Number(goalInput);

    if (!newGoal || newGoal < 1) {
      alert('Your goal should be at least 1 book.');
      return;
    }

    setReadingGoal(newGoal);
    setEditingGoal(false);
  }

  function toggleReadingDay(day) {
    if (readingDays.includes(day)) {
      setReadingDays(readingDays.filter((item) => item !== day));
    } else {
      setReadingDays([...readingDays, day]);
    }
  }

  const todayKey = dateKey(new Date());
  const readToday = readingDays.includes(todayKey);
  const streak = getStreak(readingDays);

  function toggleToday() {
    toggleReadingDay(todayKey);

    if (!readToday) {
      const newStreak = getStreak([...readingDays, todayKey]);
      showToast(`🔥 ${newStreak}-day reading streak! Keep it cozy.`);
    }
  }

  const booksReadThisYear = books.filter(isReadThisYear).length;
  const goalPercent = Math.min(100, Math.round((booksReadThisYear / readingGoal) * 100));

  let goalMessage = 'Every story starts with page one ♡';
  if (goalPercent >= 100) {
    goalMessage = 'Goal complete! You are a literary legend ✨';
  } else if (goalPercent >= 75) {
    goalMessage = 'Almost there, just a few more chapters!';
  } else if (goalPercent >= 40) {
    goalMessage = 'Look at you go, bookworm!';
  } else if (goalPercent > 0) {
    goalMessage = 'A lovely start to your reading year.';
  }

  const fiveStarCount = books.filter((book) => book.rating === 5).length;
  const finishedTotal = books.filter((book) => book.status === 'Finished').length;


  /* ========================================
     6. MOODS
  ======================================== */

  // Every mood you can pick: the built-in ones, the ones you made,
  // and any custom moods already on books (from another computer, for example)
  const allMoods = [...moodTags, ...customMoods];

  books.forEach((book) => {
    (book.tags || []).forEach((tagId) => {
      if (!allMoods.some((mood) => mood.id === tagId)) {
        const mood = getMood(tagId);
        if (mood) allMoods.push(mood);
      }
    });
  });

  // Only moods that are on at least one book show up as gallery filters
  const usedMoods = allMoods.filter((mood) =>
    books.some((book) => (book.tags || []).includes(mood.id))
  );

  function createMood(newMood) {
    if (allMoods.some((mood) => mood.id === newMood.id)) {
      return;
    }

    setCustomMoods([...customMoods, newMood]);
    showToast(`New mood created: ${newMood.icon} ${newMood.label}`);
  }

  // Deleting a custom mood also takes it off every book that had it
  function deleteMood(moodToDelete) {
    if (!confirm(`Delete the "${moodToDelete.label}" mood? It will be removed from all your books.`)) {
      return;
    }

    setCustomMoods(customMoods.filter((mood) => mood.id !== moodToDelete.id));
    setNewTags(newTags.filter((id) => id !== moodToDelete.id));

    if (moodFilter === moodToDelete.id) {
      setMoodFilter('All');
    }

    const updatedBooks = books.map((book) => {
      if (!(book.tags || []).includes(moodToDelete.id)) {
        return book;
      }

      const updatedBook = { ...book, tags: book.tags.filter((id) => id !== moodToDelete.id) };
      saveBook(updatedBook);
      return updatedBook;
    });

    setBooks(updatedBooks);

    if (selectedBook) {
      setSelectedBook(updatedBooks.find((book) => book.id === selectedBook.id) || null);
    }
  }


  /* ========================================
     7. GALLERY
  ======================================== */

  const galleryBooks = books.filter((book) => {
    const matchesShelf = galleryFilter === 'All' || book.status === galleryFilter;
    const matchesMood = moodFilter === 'All' || (book.tags || []).includes(moodFilter);
    const searchText = search.toLowerCase();
    const matchesSearch =
      book.title.toLowerCase().includes(searchText) ||
      book.author.toLowerCase().includes(searchText) ||
      (book.genre || '').toLowerCase().includes(searchText);

    return matchesShelf && matchesMood && matchesSearch;
  });

  function scrollGallery(direction) {
    galleryRef.current.scrollBy({ left: direction * 320, behavior: 'smooth' });
  }


  /* ========================================
     8. PIECES OF THE SHELVES
  ======================================== */

  // Lets a bookcase accept dropped books
  function dropZone(shelf) {
    return {
      onDragOver: (event) => {
        event.preventDefault();
        if (dragOverShelf !== shelf) setDragOverShelf(shelf);
        if (dragOverBookId !== null) setDragOverBookId(null);
      },
      onDrop: (event) => {
        event.preventDefault();
        moveBook(draggedBookId, shelf);
        endDrag();
      }
    };
  }

  function endDrag() {
    setDraggedBookId(null);
    setDragOverShelf(null);
    setDragOverBookId(null);
  }

  function renderBook(book, shelf) {
    // Only the first mood fits on a spine (all of them show in the gallery)
    const tags = (book.tags || []).slice(0, 1);
    const showBookmark = book.status === 'Currently Reading' && book.pages > 0;

    let bookClass = 'book';
    if (draggedBookId === book.id) bookClass += ' dragging';
    if (chosenBookId === book.id) bookClass += ' chosen';
    if (pullingBookId === book.id) bookClass += ' pulling';
    if (dragOverBookId === book.id && draggedBookId !== book.id) bookClass += ' drop-before';
    if (book.rating === 5) bookClass += ' favorite';

    return (
      <div
        key={book.id}
        className={bookClass}
        style={{
          '--spine': getSpineColor(book),
          '--height': `${getSpineHeight(book)}px`,
          '--moods': tags.length,
          '--progress': getProgress(book)
        }}
        draggable
        tabIndex={0}
        role="button"
        aria-label={`${book.title} by ${book.author}`}
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = 'move';
          event.dataTransfer.setData('text/plain', String(book.id));
          setDraggedBookId(book.id);
        }}
        onDragEnd={endDrag}
        // Dropping onto a book puts the dragged book right before it
        onDragOver={(event) => {
          event.preventDefault();
          event.stopPropagation();
          if (dragOverShelf !== shelf) setDragOverShelf(shelf);
          if (dragOverBookId !== book.id) setDragOverBookId(book.id);
        }}
        onDrop={(event) => {
          event.preventDefault();
          event.stopPropagation();
          moveBook(draggedBookId, shelf, book.id);
          endDrag();
        }}
        onClick={() => openBook(book)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') openBook(book);
        }}
      >
        {showBookmark && <span className="bookmark" />}

        <div className="spine">
          <span className="spine-title">{book.title}</span>
          <span className="spine-bottom">
            {tags.length > 0 && (
              <span className="spine-moods">
                {tags.map((tagId) => (
                  <span key={tagId}>{getMood(tagId)?.icon}</span>
                ))}
              </span>
            )}
            <span className="spine-author">
              {book.author.split(' ').map((word) => word[0]).join('')}
            </span>
          </span>
        </div>

        <div className="cover">
          <CoverFace book={book} showProgress />
          {book.rating > 0 && <Stars rating={book.rating} />}
        </div>
      </div>
    );
  }

  function renderDecor(shelf) {
    const icon = decorChoices[shelf] || defaultDecor[shelf];
    const trinket = trinkets.find((item) => item.icon === icon);

    return (
      <div className="decor-spot">
        <button
          className={`shelf-decor ${trinket?.className || ''}`}
          onClick={() => setOpenDecorShelf(openDecorShelf === shelf ? null : shelf)}
          title="Change this shelf's trinket"
        >
          {icon}
        </button>

        {openDecorShelf === shelf && (
          <div className="decor-picker">
            <p>Choose a trinket for this shelf</p>
            <div className="decor-options">
              {trinkets.map((item) => {
                const locked = finishedTotal < item.unlockAt;

                return (
                  <button
                    key={item.name}
                    disabled={locked}
                    className={icon === item.icon ? 'decor-option selected' : 'decor-option'}
                    title={locked ? `Finish ${item.unlockAt} books to unlock` : item.name}
                    onClick={() => {
                      setDecorChoices({ ...decorChoices, [shelf]: item.icon });
                      setOpenDecorShelf(null);
                    }}
                  >
                    <span>{locked ? '🔒' : item.icon}</span>
                    <small>{locked ? `${item.unlockAt} books` : item.name}</small>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderRows(shelf) {
    const shelfBooks = books.filter((book) => book.status === shelf);
    const rows = splitIntoRows(shelfBooks);

    return rows.map((row, rowIndex) => (
      <div className="shelf-row" key={rowIndex}>
        <div className="shelf-books">
          {row.length === 0 && (
            <p className="shelf-empty">Drag a book here ♡</p>
          )}

          {row.map((book) => renderBook(book, shelf))}

          {rowIndex === rows.length - 1 && renderDecor(shelf)}
        </div>
        <div className="shelf-plank" />
      </div>
    ));
  }

  /* ========================================
     9. WHAT SHOWS ON THE PAGE
  ======================================== */

  return (
    <div className={darkMode ? 'App dark' : 'App'}>
      <FairyLights />
      {darkMode && <Fireflies />}
      {raining && <Rain />}

      <header>
        <WindowScene darkMode={darkMode} raining={raining} />

        <div className="header-controls">
          <button
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle light and dark mode"
          >
            <span className="toggle-track">
              <span className="toggle-knob">{darkMode ? '☾' : '☀'}</span>
            </span>
            {darkMode ? 'Evening' : 'Daytime'}
          </button>

          <button
            className={raining ? 'rain-toggle on' : 'rain-toggle'}
            onClick={() => setRaining(!raining)}
          >
            {raining ? '🌧️ Rainy day' : '🌤️ Clear skies'}
          </button>
        </div>

        <h1>My Little Library</h1>
        <p className="tagline">A cozy place for all my books ♡</p>
        <p className="quote">“{quote.text}” <span>— {quote.by}</span></p>
      </header>

      <main>
        {/* ---------- Goal + quick stats ---------- */}
        <section className="top-bar">
          <div className="goal-card">
            <div className="goal-heading">
              <h2>{thisYear} Reading Goal</h2>
              {!editingGoal && (
                <button
                  className="link-button"
                  onClick={() => {
                    setGoalInput(readingGoal);
                    setEditingGoal(true);
                  }}
                >
                  edit goal
                </button>
              )}
            </div>

            {editingGoal ? (
              <div className="goal-edit">
                <label htmlFor="goal-input">I want to read</label>
                <input
                  id="goal-input"
                  type="number"
                  min="1"
                  value={goalInput}
                  onChange={(event) => setGoalInput(event.target.value)}
                />
                <span>books this year</span>
                <button onClick={saveGoal}>Save</button>
                <button className="link-button" onClick={() => setEditingGoal(false)}>cancel</button>
              </div>
            ) : (
              <p className="goal-count">
                <strong>{booksReadThisYear}</strong> of {readingGoal} books read
              </p>
            )}

            <div className="goal-bar">
              <div className="goal-fill" style={{ width: `${goalPercent}%` }}>
                {goalPercent > 8 && <span>{goalPercent}%</span>}
              </div>
            </div>
            <p className="goal-message">{goalMessage}</p>

            <div className="streak-row">
              <span className="streak">🔥 <strong>{streak}</strong>-day streak</span>
              <button
                className={readToday ? 'read-today done' : 'read-today'}
                onClick={toggleToday}
              >
                {readToday ? '✓ Read today' : 'I read today'}
              </button>
              <button className="link-button" onClick={() => setShowCalendar(true)}>
                calendar
              </button>
            </div>
          </div>

          <div className="stats">
            <div className="stat">
              <strong>{books.length}</strong>
              <span>books in my library</span>
            </div>
            <div className="stat">
              <strong>{books.filter((book) => book.status === 'Currently Reading').length}</strong>
              <span>open on my nightstand</span>
            </div>
            <div className="stat">
              <strong>{fiveStarCount}</strong>
              <span>{fiveStarCount === 1 ? 'five-star favorite ★' : 'five-star favorites ★'}</span>
            </div>
            <button className="wrap-up-button" onClick={() => setShowWrapUp(true)}>
              ✨ My {thisYear} in Books
            </button>
          </div>

          <button className="add-button" onClick={() => setShowAddForm(true)}>
            <span>+</span> Add a Book
          </button>
        </section>

        <p className="hint">
          Drag books between shelves (or onto another book to reorder) · hover to peek at the cover · click to open
        </p>

        {/* ---------- The bookcases ---------- */}
        {loading ? (
          <p className="loading">Dusting off the shelves…</p>
        ) : (
          <div className="shelves">
            {shelves.map((shelf) => {
              const count = books.filter((book) => book.status === shelf).length;

              return (
                <section
                  key={shelf}
                  className={dragOverShelf === shelf ? 'bookcase drop-target' : 'bookcase'}
                  {...dropZone(shelf)}
                >
                  <div className="bookcase-crown">
                    <h2 className="plaque">
                      {shelf}
                      <span>{count} {count === 1 ? 'book' : 'books'}</span>
                    </h2>

                    {shelf === 'Want to Read' && (
                      <button className="pick-button" onClick={pickNextRead}>
                        ✨ Pick my next read
                      </button>
                    )}
                  </div>

                  <div className="bookcase-inner">
                    {renderRows(shelf)}
                  </div>

                  <div className="bookcase-base" />
                </section>
              );
            })}
          </div>
        )}

        <p className="save-status">
          {serverOnline
            ? '☁️ Your library is saved to the database'
            : '💾 Saving in this browser (start the backend server to use the database)'}
        </p>

        {/* ---------- All books gallery ---------- */}
        <section className="gallery">
          <div className="gallery-header">
            <h2>All My Books</h2>

            <input
              type="text"
              placeholder="Search title, author, or genre..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="gallery-filters">
            {['All', ...shelves].map((filter) => (
              <button
                key={filter}
                className={galleryFilter === filter ? 'chip active' : 'chip'}
                onClick={() => setGalleryFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          {usedMoods.length > 0 && (
          <div className="gallery-filters moods">
            <button
              className={moodFilter === 'All' ? 'chip small active' : 'chip small'}
              onClick={() => setMoodFilter('All')}
            >
              Any mood
            </button>
            {usedMoods.map((tag) => (
              <button
                key={tag.id}
                className={moodFilter === tag.id ? 'chip small active' : 'chip small'}
                onClick={() => setMoodFilter(tag.id)}
              >
                {tag.icon} {tag.label}
              </button>
            ))}
          </div>
          )}

          <div className="carousel">
            <button className="carousel-arrow" onClick={() => scrollGallery(-1)} aria-label="Scroll left">‹</button>

            <div className="carousel-track" ref={galleryRef}>
              {galleryBooks.length === 0 && (
                <p className="gallery-empty">No books found… yet ♡</p>
              )}

              {galleryBooks.map((book) => (
                <button
                  className="gallery-card"
                  key={book.id}
                  onClick={() => setSelectedBook(book)}
                >
                  <div className="cover gallery-cover" style={{ '--spine': getSpineColor(book) }}>
                    <CoverFace book={book} showProgress />
                  </div>
                  <h3>{book.title}</h3>
                  <p>{book.author}</p>
                  <Stars rating={book.rating} />
                  <span className="tag">
                    {book.status}
                    {(book.tags || []).map((tagId) => ` ${getMood(tagId)?.icon || ''}`)}
                  </span>
                </button>
              ))}
            </div>

            <button className="carousel-arrow" onClick={() => scrollGallery(1)} aria-label="Scroll right">›</button>
          </div>
        </section>

        {/* ---------- Add a book pop-up ---------- */}
        {showAddForm && (
          <div className="modal-background" onClick={() => setShowAddForm(false)}>
            <div className="book-details add-book" onClick={(event) => event.stopPropagation()}>
              <button className="close-button" onClick={() => setShowAddForm(false)}>×</button>

              <h2>Add a Book 📖</h2>

              <div className="details-top">
                <div className="cover details-cover" style={{ '--spine': spineColor }}>
                  <CoverFace book={{ title: title, author: author, cover: cover }} />
                </div>

                <div className="details-fields">
                  <label>Book Title</label>
                  <input
                    type="text"
                    placeholder="Book title"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                  />

                  <label>Author</label>
                  <input
                    type="text"
                    placeholder="Author"
                    value={author}
                    onChange={(event) => setAuthor(event.target.value)}
                  />
                </div>
              </div>

              <CoverSearch
                title={title}
                author={author}
                onPick={(coverUrl, coverPages) => {
                  setCover(coverUrl);
                  if (coverPages && !pages) setPages(coverPages);
                }}
              />

              <div className="two-columns">
                <div>
                  <label>Genre</label>
                  <input
                    type="text"
                    placeholder="Book genre"
                    value={genre}
                    onChange={(event) => setGenre(event.target.value)}
                  />
                </div>

                <div>
                  <label>Pages</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={pages}
                    onChange={(event) => setPages(event.target.value)}
                  />
                </div>
              </div>

              <label>Which shelf?</label>
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                {shelves.map((shelf) => (
                  <option key={shelf} value={shelf}>
                    {shelf}
                  </option>
                ))}
              </select>

              <label>Moods</label>
              <MoodPicker
                moods={allMoods}
                selected={newTags}
                onChange={setNewTags}
                onCreateMood={createMood}
                onDeleteMood={deleteMood}
              />

              <label>Spine Color</label>
              <ColorPicker selected={spineColor} onPick={setSpineColor} />

              <label className="upload-cover">
                Or upload your own cover
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => handleCoverUpload(event, setCover)}
                />
              </label>

              <button className="primary-button" onClick={addBook}>
                Add to My Library
              </button>
            </div>
          </div>
        )}

        {/* ---------- Book details pop-up ---------- */}
        {selectedBook && (
          <div className="modal-background" onClick={() => setSelectedBook(null)}>
            <div className="book-details" onClick={(event) => event.stopPropagation()}>
              <button
                className="close-button"
                onClick={() => setSelectedBook(null)}
              >
                ×
              </button>

              <div className="details-top">
                <div className="cover details-cover" style={{ '--spine': getSpineColor(selectedBook) }}>
                  <CoverFace book={selectedBook} />
                </div>

                <div className="details-fields">
                  <label>Book Title</label>
                  <input
                    type="text"
                    value={selectedBook.title}
                    onChange={(event) => updateBook({
                      ...selectedBook,
                      title: event.target.value
                    })}
                  />

                  <label>Author</label>
                  <input
                    type="text"
                    value={selectedBook.author}
                    onChange={(event) => updateBook({
                      ...selectedBook,
                      author: event.target.value
                    })}
                  />
                </div>
              </div>

              <div className="two-columns">
                <div>
                  <label>Genre</label>
                  <input
                    type="text"
                    placeholder="Book genre"
                    value={selectedBook.genre}
                    onChange={(event) => updateBook({
                      ...selectedBook,
                      genre: event.target.value
                    })}
                  />
                </div>

                <div>
                  <label>Pages</label>
                  <input
                    type="number"
                    min="0"
                    value={selectedBook.pages || ''}
                    onChange={(event) => updateBook({
                      ...selectedBook,
                      pages: Number(event.target.value)
                    })}
                  />
                </div>
              </div>

              <div className="two-columns">
                <div>
                  <label>Reading Status</label>
                  <select
                    value={selectedBook.status}
                    onChange={(event) => changeSelectedStatus(event.target.value)}
                  >
                    {shelves.map((shelf) => (
                      <option key={shelf} value={shelf}>
                        {shelf}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedBook.status === 'Finished' && (
                  <div>
                    <label>Date Finished</label>
                    <input
                      type="date"
                      value={(selectedBook.dateFinished || '').slice(0, 10)}
                      onChange={(event) => updateBook({
                        ...selectedBook,
                        dateFinished: event.target.value
                      })}
                    />
                  </div>
                )}

                {selectedBook.status === 'Currently Reading' && (
                  <div>
                    <label>Page I'm On</label>
                    <input
                      type="number"
                      min="0"
                      max={selectedBook.pages || undefined}
                      value={selectedBook.currentPage || ''}
                      placeholder="0"
                      onChange={(event) => updateBook({
                        ...selectedBook,
                        currentPage: Number(event.target.value)
                      })}
                    />
                  </div>
                )}
              </div>

              {selectedBook.status === 'Currently Reading' && (
                selectedBook.pages > 0 ? (
                  <div className="reading-progress">
                    <div className="goal-bar">
                      <div className="goal-fill" style={{ width: `${getProgress(selectedBook) * 100}%` }} />
                    </div>
                    <span>{Math.round(getProgress(selectedBook) * 100)}% read · the bookmark on the spine moves up as you go</span>
                  </div>
                ) : (
                  <p className="field-hint">Add the page count to track your progress with a bookmark ribbon.</p>
                )
              )}

              <label>Moods</label>
              <MoodPicker
                moods={allMoods}
                onCreateMood={createMood}
                onDeleteMood={deleteMood}
                selected={selectedBook.tags || []}
                onChange={(tags) => updateBook({ ...selectedBook, tags: tags })}
              />

              <label>Spine Color</label>
              <ColorPicker
                selected={getSpineColor(selectedBook)}
                onPick={(color) => updateBook({ ...selectedBook, spineColor: color })}
              />

              <label>Cover</label>
              <CoverSearch
                title={selectedBook.title}
                author={selectedBook.author}
                onPick={(coverUrl, coverPages) => updateBook({
                  ...selectedBook,
                  cover: coverUrl,
                  pages: selectedBook.pages || coverPages
                })}
              />

              <label className="upload-cover">
                {selectedBook.cover ? 'Upload a different cover' : 'Or upload your own cover'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => handleCoverUpload(event, (image) => updateBook({
                    ...selectedBook,
                    cover: image
                  }))}
                />
              </label>
              {selectedBook.cover && (
                <button
                  className="link-button"
                  onClick={() => updateBook({ ...selectedBook, cover: '' })}
                >
                  remove cover
                </button>
              )}

              <label>Description</label>
              <textarea
                className="short"
                placeholder="What is this book about?"
                value={selectedBook.description}
                onChange={(event) => updateBook({
                  ...selectedBook,
                  description: event.target.value
                })}
              />

              <hr />

              <h3>Your Rating</h3>
              <div className="rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => updateBook({
                      ...selectedBook,
                      // Clicking the same star again clears the rating
                      rating: selectedBook.rating === star ? 0 : star
                    })}
                    className={star <= selectedBook.rating ? 'star selected' : 'star'}
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                  >
                    ★
                  </button>
                ))}
              </div>

              <h3>Your Review</h3>
              <textarea
                placeholder="Write your thoughts about this book..."
                value={selectedBook.review}
                onChange={(event) => updateBook({
                  ...selectedBook,
                  review: event.target.value
                })}
              />

              <button className="delete-button" onClick={() => deleteBook(selectedBook)}>
                Remove from library
              </button>
            </div>
          </div>
        )}

        {showCalendar && (
          <ReadingCalendar
            readingDays={readingDays}
            onToggleDay={toggleReadingDay}
            onClose={() => setShowCalendar(false)}
          />
        )}

        {showWrapUp && (
          <YearInBooks
            books={books}
            readingGoal={readingGoal}
            readingDays={readingDays}
            onClose={() => setShowWrapUp(false)}
          />
        )}
      </main>

      {/* ---------- Magic: messages and sparkles ---------- */}
      {toast && (
        <div className="toast" key={toast.id}>
          {toast.message}
          {toast.onUndo && (
            <button
              className="undo-button"
              onClick={() => {
                toast.onUndo();
                setToast(null);
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}

      {sparkles.length > 0 && (
        <div className="sparkles" aria-hidden="true">
          {sparkles.map((sparkle) => (
            <span
              key={sparkle.id}
              style={{
                left: `${sparkle.left}%`,
                top: `${sparkle.top}%`,
                fontSize: `${sparkle.size}px`,
                animationDelay: `${sparkle.delay}s`
              }}
            >
              {sparkle.symbol}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
