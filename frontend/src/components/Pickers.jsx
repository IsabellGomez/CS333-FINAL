import { useState } from 'react';
import { spineColors, emojiSuggestions, makeCustomMood, firstEmoji } from '../bookData.js';

export function ColorPicker({ selected, onPick }) {
  return (
    <div className="swatches">
      {spineColors.map((color) => (
        <button
          key={color}
          type="button"
          className={selected === color ? 'swatch selected' : 'swatch'}
          style={{ background: color }}
          onClick={() => onPick(color)}
          aria-label={`Spine color ${color}`}
        />
      ))}
    </div>
  );
}

// Click a mood to add it, click again to remove it.
// "+ Custom mood" lets you make your own with any emoji and name.
export function MoodPicker({ moods, selected, onChange, onCreateMood, onDeleteMood }) {
  const [creating, setCreating] = useState(false);
  const [icon, setIcon] = useState('✨');
  const [label, setLabel] = useState('');

  function toggleMood(tagId) {
    if (selected.includes(tagId)) {
      onChange(selected.filter((id) => id !== tagId));
    } else {
      onChange([...selected, tagId]);
    }
  }

  function createMood() {
    const name = label.trim();

    if (name === '') {
      alert('Give your mood a name ♡');
      return;
    }

    const newMood = makeCustomMood(firstEmoji(icon) || '✨', name);
    onCreateMood(newMood);

    // Pick the new mood for this book right away
    if (!selected.includes(newMood.id)) {
      onChange([...selected, newMood.id]);
    }

    setLabel('');
    setIcon('✨');
    setCreating(false);
  }

  return (
    <div className="mood-picker-wrapper">
      <div className="mood-picker">
        {moods.map((tag) => (
          <span key={tag.id} className="mood-chip-holder">
            <button
              type="button"
              className={selected.includes(tag.id) ? 'chip active' : 'chip'}
              onClick={() => toggleMood(tag.id)}
            >
              {tag.icon} {tag.label}
            </button>

            {tag.custom && (
              <button
                type="button"
                className="delete-mood"
                onClick={() => onDeleteMood(tag)}
                aria-label={`Delete the ${tag.label} mood`}
                title="Delete this custom mood"
              >
                ×
              </button>
            )}
          </span>
        ))}

        {!creating && (
          <button type="button" className="chip add-mood" onClick={() => setCreating(true)}>
            + Custom mood
          </button>
        )}
      </div>

      {creating && (
        <div className="custom-mood-form">
          <div className="custom-mood-inputs">
            <input
              type="text"
              className="emoji-input"
              value={icon}
              onChange={(event) => setIcon(event.target.value)}
              aria-label="Mood emoji"
            />
            <input
              type="text"
              placeholder="Mood name, like Whimsical"
              maxLength={24}
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') createMood();
              }}
            />
          </div>

          <div className="emoji-suggestions">
            {emojiSuggestions.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className={icon === emoji ? 'selected' : ''}
                onClick={() => setIcon(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>

          <div className="custom-mood-actions">
            <button type="button" className="save-mood" onClick={createMood}>Add mood</button>
            <button type="button" className="link-button" onClick={() => setCreating(false)}>cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
