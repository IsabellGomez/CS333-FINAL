import { useState } from 'react';

// Soft rain streaks falling over the whole page on a rainy day
function Rain() {
  const [drops] = useState(() => {
    const list = [];

    for (let i = 0; i < 70; i++) {
      list.push({
        id: i,
        left: Math.random() * 100,
        duration: 0.7 + Math.random() * 0.6,
        delay: Math.random() * -2,
        opacity: 0.15 + Math.random() * 0.3
      });
    }

    return list;
  });

  return (
    <div className="rain" aria-hidden="true">
      {drops.map((drop) => (
        <span
          key={drop.id}
          style={{
            left: `${drop.left}%`,
            opacity: drop.opacity,
            animationDuration: `${drop.duration}s`,
            animationDelay: `${drop.delay}s`
          }}
        />
      ))}
    </div>
  );
}

export default Rain;
