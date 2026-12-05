import { useState } from 'react';
import { searchCovers } from '../api.js';

// "Find cover online" - searches Open Library and lets you pick a cover
function CoverSearch({ title, author, onPick }) {
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSearch() {
    if (title.trim() === '') {
      setMessage('Type a title first ♡');
      return;
    }

    setSearching(true);
    setMessage('');
    setResults([]);

    try {
      const covers = await searchCovers(title, author);
      setResults(covers);

      if (covers.length === 0) {
        setMessage('No covers found. Try checking the spelling, or upload your own.');
      }
    } catch {
      setMessage('Could not reach Open Library. Check your internet connection.');
    }

    setSearching(false);
  }

  return (
    <div className="cover-search">
      <button type="button" className="search-cover-button" onClick={handleSearch} disabled={searching}>
        {searching ? 'Searching the archives…' : '🔍 Find cover online'}
      </button>

      {message && <p className="cover-search-message">{message}</p>}

      {results.length > 0 && (
        <>
          <p className="cover-search-message">Pick a cover:</p>
          <div className="cover-results">
            {results.map((result) => (
              <button
                key={result.key}
                type="button"
                className="cover-result"
                title={result.title}
                onClick={() => {
                  onPick(result.cover, result.pages);
                  setResults([]);
                }}
              >
                <img src={result.thumbnail} alt={`Cover of ${result.title}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default CoverSearch;
