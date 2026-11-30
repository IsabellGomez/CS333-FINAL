
import './App.css';

function App() {
  const shelves = [
    {
      name: 'Want to Read',
      description: 'Books waiting for their turn',
      books: [
        'The Next Chapter',
        'A Little Romance',
        'Somewhere New'
      ]
    },
    {
      name: 'Currently Reading',
      description: 'What I am reading right now',
      books: [
        'The Midnight Library',
        'A Cozy Mystery'
      ]
    },
    {
      name: 'Finished',
      description: 'Stories I have completed',
      books: [
        'The Great Adventure',
        'A Summer Story',
        'The Last Page'
      ]
    }
  ];

  return (
    <div className="App">
      <header>
        <h1>My Little Library</h1>
        <p>A cozy place for all my books ♡</p>
      </header>

      <main>
        <div className="welcome">
          <h2>Welcome to My Bookshelf</h2>
          <p>Keep track of the stories you love.</p>
        </div>

        <div className="shelves">
          {shelves.map((shelf, index) => (
            <section className="shelf-section" key={index}>
              <h2>{shelf.name}</h2>
              <p>{shelf.description}</p>

              <div className="bookshelf">
                {shelf.books.map((book, bookIndex) => (
                  <div className="book" key={bookIndex}>
                    <span>{book}</span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;
