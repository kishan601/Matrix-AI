import React, { useState, useEffect } from 'react';

export const THINKING_VERBS = [
  // 1. Whimsical & Slang / Goofy
  'Flibbertigibbeting', 'Hullaballooing', 'Discombobulating', 'Booping',
  "Beboppin'", 'Boogieing', 'Canoodling', 'Lollygagging', 'Razzmatazzing',
  'Boondoggling', 'Shenaniganing', 'Kerfuffling', 'Befuddling',
  'Flummoxing', 'Recombobulating',

  // 2. Science & Biology
  'Photosynthesizing', 'Crystallizing', 'Ionizing', 'Nebulizing',
  'Nucleating', 'Osmosing', 'Quantumizing', 'Precipitating',
  'Sublimating', 'Synthesizing',

  // 3. Culinary & Kitchen
  'Baking', 'Brewing', 'Caramelizing', 'Sautéing', 'Marinating',
  'Simmering', 'Fermenting', 'Kneading', 'Zesting',

  // 4. Cerebral / Thinking
  'Cogitating', 'Contemplating', 'Pondering', 'Inferring',
  'Deliberating', 'Ideating', 'Ruminating', 'Musing',
  'Cerebrating', 'Doodling',

  // 5. Dance & Movement
  'Moonwalking', 'Gallivanting', 'Shimmying', 'Skedaddling',
  'Frolicking', 'Pirouetting', 'Sashaying', 'Jitterbugging',

  // 6. Magic & Esoteric
  'Prestidigitating', 'Conjuring', 'Transmuting', 'Divining',

  // 7. Practical / Tech
  'Computing', 'Analyzing', 'Processing', 'Calculating',
  'Bootstrapping', 'Compiling', 'Generating',
] as const;

export const ThinkingIndicator: React.FC = () => {
  const [currentVerbIndex, setCurrentVerbIndex] = useState(() =>
    Math.floor(Math.random() * THINKING_VERBS.length)
  );
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentVerbIndex((prev) => {
        let next: number;
        do {
          next = Math.floor(Math.random() * THINKING_VERBS.length);
        } while (next === prev && THINKING_VERBS.length > 1);
        return next;
      });
      setAnimKey((prev) => prev + 1);
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  const verb = THINKING_VERBS[currentVerbIndex];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', userSelect: 'none' }}>
      {/* Glowing amber orb with pulse */}
      <div
        style={{
          width: '14px',
          height: '14px',
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 35%, #F0894A 0%, #E06738 55%, #C44C1E 100%)',
          animation: 'orbPulse 2.2s infinite ease-in-out',
          flexShrink: 0,
        }}
      />

      {/* Rotating verb with crossfade */}
      <span
        key={animKey}
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1.08rem',
          fontStyle: 'italic',
          color: 'var(--text-secondary)',
          animation: 'verbCrossfade 1.8s ease-in-out',
          letterSpacing: '0.01em',
        }}
      >
        {verb}…
      </span>

      {/* Rhythmic bouncing dots */}
      <div style={{ display: 'flex', gap: '3px', marginLeft: '-4px' }}>
        <span style={{ width: '3px', height: '3px', borderRadius: '50%', background: 'var(--glow-secondary)', animation: 'thinkingDots 1.4s infinite ease-in-out 0s' }} />
        <span style={{ width: '3px', height: '3px', borderRadius: '50%', background: 'var(--glow-secondary)', animation: 'thinkingDots 1.4s infinite ease-in-out 0.2s' }} />
        <span style={{ width: '3px', height: '3px', borderRadius: '50%', background: 'var(--glow-secondary)', animation: 'thinkingDots 1.4s infinite ease-in-out 0.4s' }} />
      </div>
    </div>
  );
};
