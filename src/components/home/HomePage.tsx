import React from 'react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { StarterChips } from './StarterChips';

export const HomePage: React.FC = () => {
  const { userName } = useSettingsStore();

  const getGreetingTime = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const displayName = userName && userName.trim() !== '' ? userName : 'there';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100vh - 200px)',
        padding: '32px 20px',
        maxWidth: '768px',
        width: '100%',
        margin: '0 auto',
        textAlign: 'center',
        position: 'relative',
        zIndex: 2,
        animation: 'fadeUp 0.35s ease-out',
      }}
    >
      {/* Subtle Amber Halo */}
      <div
        style={{
          position: 'absolute',
          top: '25%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '320px',
          height: '180px',
          background: 'radial-gradient(ellipse at center, rgba(224, 103, 56, 0.18) 0%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* Time-aware Greeting */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '10px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div
          style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            background: 'var(--glow-secondary)',
            boxShadow: '0 0 8px rgba(224, 103, 56, 0.7)',
          }}
        />
        <span
          style={{
            fontSize: '0.96rem',
            color: 'var(--text-secondary)',
            fontWeight: 400,
            letterSpacing: '0.02em',
          }}
        >
          {getGreetingTime()}, {displayName}
        </span>
      </div>

      {/* Editorial Headline */}
      <h1
        className="font-editorial headline-greeting"
        style={{
          maxWidth: '680px',
          position: 'relative',
          zIndex: 1,
          fontStyle: 'italic',
          letterSpacing: '-0.02em',
        }}
      >
        What’s on your mind today?
      </h1>

      {/* Quick-starter chips */}
      <div style={{ width: '100%', position: 'relative', zIndex: 1 }}>
        <StarterChips />
      </div>
    </div>
  );
};
