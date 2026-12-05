import { useState } from 'react';
import { dateKey, getStreak } from '../bookData.js';

const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// A month calendar: click a day to mark that you read
function ReadingCalendar({ readingDays, onToggleDay, onClose }) {
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const blankDays = viewMonth.getDay();

  const days = [];
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(new Date(year, month, day));
  }

  const monthPrefix = dateKey(viewMonth).slice(0, 7);
  const daysReadThisMonth = readingDays.filter((day) => day.startsWith(monthPrefix)).length;
  const streak = getStreak(readingDays);
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();

  function changeMonth(amount) {
    setViewMonth(new Date(year, month + amount, 1));
  }

  return (
    <div className="modal-background" onClick={onClose}>
      <div className="book-details calendar-card" onClick={(event) => event.stopPropagation()}>
        <button className="close-button" onClick={onClose}>×</button>

        <h2>Reading Calendar</h2>
        <p className="calendar-streak">
          🔥 <strong>{streak}</strong> {streak === 1 ? 'day' : 'days'} in a row
        </p>

        <div className="calendar-nav">
          <button onClick={() => changeMonth(-1)} aria-label="Previous month">‹</button>
          <h3>{viewMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
          <button onClick={() => changeMonth(1)} disabled={isCurrentMonth} aria-label="Next month">›</button>
        </div>

        <div className="calendar-grid">
          {weekdays.map((weekday, index) => (
            <span className="weekday" key={index}>{weekday}</span>
          ))}

          {Array.from({ length: blankDays }).map((_, index) => (
            <span key={`blank-${index}`} />
          ))}

          {days.map((day) => {
            const key = dateKey(day);
            const isFuture = day > today;
            let dayClass = 'calendar-day';
            if (readingDays.includes(key)) dayClass += ' read';
            if (key === dateKey(today)) dayClass += ' today';

            return (
              <button
                key={key}
                className={dayClass}
                disabled={isFuture}
                onClick={() => onToggleDay(key)}
                aria-label={`${key}${readingDays.includes(key) ? ', read' : ''}`}
              >
                {day.getDate()}
              </button>
            );
          })}
        </div>

        <p className="goal-message">
          {daysReadThisMonth} {daysReadThisMonth === 1 ? 'day' : 'days'} of reading this month · click a day to mark it
        </p>
      </div>
    </div>
  );
}

export default ReadingCalendar;
