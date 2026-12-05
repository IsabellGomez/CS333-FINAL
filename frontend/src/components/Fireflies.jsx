import { useState } from 'react';

// Little glowing fireflies that drift around in evening mode
function Fireflies() {
  // Pick random spots once, when the fireflies first appear
  const [flies] = useState(() => {
    const list = [];

    for (let i = 0; i < 16; i++) {
      list.push({
        id: i,
        left: Math.random() * 100,
        top: 15 + Math.random() * 80,
        duration: 9 + Math.random() * 10,
        delay: Math.random() * -15
      });
    }

    return list;
  });

  return (
    <div className="fireflies" aria-hidden="true">
      {flies.map((fly) => (
        <span
          key={fly.id}
          style={{
            left: `${fly.left}%`,
            top: `${fly.top}%`,
            animationDuration: `${fly.duration}s, 2.5s`,
            animationDelay: `${fly.delay}s, ${fly.delay / 3}s`
          }}
        />
      ))}
    </div>
  );
}

export default Fireflies;
