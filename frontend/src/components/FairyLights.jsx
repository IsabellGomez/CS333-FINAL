import { bulbColors } from '../bookData.js';

function FairyLights() {
  const swags = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <div className="fairy-lights" aria-hidden="true">
      {swags.map((swag) => (
        <div className="swag" key={swag}>
          {['left', 'middle', 'right'].map((spot, index) => {
            const bulbNumber = swag * 3 + index;

            return (
              <span
                key={spot}
                className={`bulb ${spot}`}
                style={{
                  '--bulb-color': bulbColors[bulbNumber % bulbColors.length],
                  '--delay': `${(bulbNumber * 0.37) % 3}s`
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default FairyLights;
