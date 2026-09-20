import React from 'react';
import { useSettingsStore } from '../../store/useSettingsStore';

interface BreathingLEDProps {
  showLabel?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const BreathingLED: React.FC<BreathingLEDProps> = ({ showLabel = false, className = '', style }) => {
  const { isLMStudioConnected, activeLMStudioModel, setSettingsModalOpen } = useSettingsStore();

  const tooltipText = isLMStudioConnected
    ? `Matrix-1 Ultra · Online (LM Studio: ${activeLMStudioModel || 'Connected'})`
    : 'LM Studio Disconnected · Click to check settings';

  return (
    <div
      onClick={() => {
        if (!isLMStudioConnected) {
          setSettingsModalOpen(true);
        }
      }}
      className={`btn-tactile ${className}`}
      title={tooltipText}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '4px 8px',
        borderRadius: 'var(--radius-full)',
        background: isLMStudioConnected
          ? 'rgba(255, 255, 255, 0.03)'
          : 'rgba(239, 68, 68, 0.12)',
        border: isLMStudioConnected
          ? '1px solid rgba(255, 255, 255, 0.08)'
          : '1px solid rgba(239, 68, 68, 0.35)',
        cursor: isLMStudioConnected ? 'default' : 'pointer',
        userSelect: 'none',
        transition: 'background 0.2s ease, border 0.2s ease',
        ...style,
      }}
    >
      {/* LED Orb with color-shifting breathing animation */}
      <div
        style={{
          width: '10px',
          height: '10px',
          borderRadius: '50%',
          flexShrink: 0,
          animation: isLMStudioConnected
            ? 'ledBreathingCycle 8s infinite cubic-bezier(0.4, 0, 0.2, 1)'
            : 'ledDisconnectedRed 1.8s infinite ease-in-out',
        }}
      />

      {showLabel && (
        <span
          style={{
            fontSize: '0.74rem',
            fontFamily: 'var(--font-mono)',
            letterSpacing: '0.02em',
            color: isLMStudioConnected ? 'var(--text-secondary)' : '#F87171',
            fontWeight: 500,
          }}
        >
          {isLMStudioConnected ? 'Online' : 'Disconnected'}
        </span>
      )}
    </div>
  );
};
