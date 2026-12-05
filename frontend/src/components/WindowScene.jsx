// An arched window in the header: sunny by day, moon and stars at night,
// and raindrops on the glass when it's a rainy day
function WindowScene({ darkMode, raining }) {
  let windowClass = 'window-scene';
  if (darkMode) windowClass += ' night';
  if (raining) windowClass += ' raining';

  return (
    <div className={windowClass} aria-hidden="true">
      <div className="window-glass">
        {darkMode ? (
          <>
            <span className="moon" />
            <span className="window-star s1">✦</span>
            <span className="window-star s2">✧</span>
            <span className="window-star s3">✦</span>
            <span className="window-star s4">·</span>
          </>
        ) : (
          !raining && <span className="sun" />
        )}

        <span className="cloud c1" />
        <span className="cloud c2" />

        {raining && (
          <div className="window-rain">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((drop) => (
              <span key={drop} style={{ left: `${drop * 9}%`, animationDelay: `${drop * 0.13}s` }} />
            ))}
          </div>
        )}
      </div>
      <div className="window-sill" />
    </div>
  );
}

export default WindowScene;
