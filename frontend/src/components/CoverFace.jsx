import { getProgress } from '../bookData.js';

export function Stars({ rating }) {
  return (
    <span className="mini-stars">
      {'★'.repeat(rating)}
      <span className="empty">{'★'.repeat(5 - rating)}</span>
    </span>
  );
}

// The front of a book: the uploaded picture, or a pretty title page.
// Five-star favorites get a wax seal in the corner.
export function CoverFace({ book, showProgress = false }) {
  const progress = getProgress(book);

  return (
    <>
      {book.cover ? (
        <img className="cover-image" src={book.cover} alt={`Cover of ${book.title}`} />
      ) : (
        <div className="cover-text">
          <span className="cover-title">{book.title || 'Untitled'}</span>
          <span className="cover-divider">❦</span>
          <span className="cover-author">{book.author}</span>
        </div>
      )}

      {book.rating === 5 && (
        <span className="wax-seal" title="Five-star favorite">♥</span>
      )}

      {showProgress && book.status === 'Currently Reading' && book.pages > 0 && (
        <div className="cover-progress">
          <span>Page {book.currentPage || 0} of {book.pages}</span>
          <div className="cover-progress-bar">
            <div style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
      )}
    </>
  );
}
