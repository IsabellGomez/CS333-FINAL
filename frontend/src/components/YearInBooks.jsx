import { thisYear, isReadThisYear, getMood, getSpineColor } from '../bookData.js';
import { CoverFace } from './CoverFace.jsx';

// Finds the most common item in a list (like the top genre)
function mostCommon(items) {
  const counts = {};
  let winner = null;

  items.forEach((item) => {
    if (!item) return;
    counts[item] = (counts[item] || 0) + 1;

    if (winner === null || counts[item] > counts[winner]) {
      winner = item;
    }
  });

  return winner;
}

// A scrapbook-style "year in books" summary
function YearInBooks({ books, readingGoal, readingDays, onClose }) {
  const finished = books
    .filter(isReadThisYear)
    .sort((a, b) => a.dateFinished.localeCompare(b.dateFinished));

  const pagesRead = finished.reduce((total, book) => total + (book.pages || 0), 0);
  const favorites = finished.filter((book) => book.rating === 5);
  const topGenre = mostCommon(finished.map((book) => book.genre));
  const topMood = getMood(mostCommon(finished.flatMap((book) => book.tags || [])));
  const daysRead = readingDays.filter((day) => day.startsWith(String(thisYear))).length;

  let longestBook = null;
  finished.forEach((book) => {
    if (book.pages > 0 && (!longestBook || book.pages > longestBook.pages)) {
      longestBook = book;
    }
  });

  const firstBook = finished[0];
  const latestBook = finished[finished.length - 1];

  return (
    <div className="modal-background" onClick={onClose}>
      <div className="book-details wrap-up" onClick={(event) => event.stopPropagation()}>
        <button className="close-button" onClick={onClose}>×</button>

        <h2 className="wrap-up-title">My {thisYear} in Books</h2>

        {finished.length === 0 ? (
          <p className="wrap-up-empty">
            Your scrapbook is waiting for its first page. Finish a book and come back ♡
          </p>
        ) : (
          <>
            <div className="scrapbook">
              <div className="polaroid">
                <strong>{finished.length}</strong>
                <span>{finished.length === 1 ? 'book' : 'books'} finished</span>
                <small>{finished.length >= readingGoal ? 'goal reached! ✨' : `of my ${readingGoal}-book goal`}</small>
              </div>

              <div className="polaroid">
                <strong>{pagesRead.toLocaleString()}</strong>
                <span>pages turned</span>
              </div>

              <div className="polaroid">
                <strong>{daysRead}</strong>
                <span>{daysRead === 1 ? 'day' : 'days'} spent reading</span>
              </div>

              <div className="polaroid">
                <strong>{favorites.length}</strong>
                <span>five-star {favorites.length === 1 ? 'favorite' : 'favorites'}</span>
              </div>

              {topGenre && (
                <div className="polaroid">
                  <strong className="word">{topGenre}</strong>
                  <span>my top genre</span>
                </div>
              )}

              {topMood && (
                <div className="polaroid">
                  <strong>{topMood.icon}</strong>
                  <span>my reading mood: {topMood.label.toLowerCase()}</span>
                </div>
              )}
            </div>

            {favorites.length > 0 && (
              <>
                <h3>Five-Star Favorites</h3>
                <div className="wrap-up-covers">
                  {favorites.map((book) => (
                    <div className="cover wrap-up-cover" key={book.id} style={{ '--spine': getSpineColor(book) }}>
                      <CoverFace book={book} />
                    </div>
                  ))}
                </div>
              </>
            )}

            <ul className="wrap-up-notes">
              {firstBook && <li>📖 First book of the year: <em>{firstBook.title}</em></li>}
              {latestBook && latestBook !== firstBook && <li>🌙 Most recently finished: <em>{latestBook.title}</em></li>}
              {longestBook && <li>🏔️ Longest adventure: <em>{longestBook.title}</em> ({longestBook.pages} pages)</li>}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

export default YearInBooks;
