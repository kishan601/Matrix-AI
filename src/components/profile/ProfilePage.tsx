import React, { useState, useMemo } from 'react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useChatStore } from '../../store/useChatStore';
import { Calendar, Sparkles, Check, X } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { userName, userHandle, tokenActivity, backdateActivity } = useSettingsStore();
  const { sessions } = useChatStore();

  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'cumulative'>('daily');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [backdateTokensInput, setBackdateTokensInput] = useState<string>('50000');
  const [modalOpen, setModalOpen] = useState(false);

  // Generate 52 weeks of dates (past 364 days ending today)
  const heatmapData = useMemo(() => {
    const weeks: { dateStr: string; date: Date; tokens: number; month: string }[][] = [];
    const today = new Date('2026-09-17'); // fixed to current date context

    // Start 52 weeks ago (aligned to Sunday)
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - (52 * 7 - 1));

    // Align start date to Sunday
    const dayOfWeek = startDate.getDay();
    startDate.setDate(startDate.getDate() - dayOfWeek);

    let currentWeek: { dateStr: string; date: Date; tokens: number; month: string }[] = [];

    const cursor = new Date(startDate);
    while (cursor <= today || currentWeek.length > 0) {
      const year = cursor.getFullYear();
      const month = String(cursor.getMonth() + 1).padStart(2, '0');
      const day = String(cursor.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      const monthShort = cursor.toLocaleString('default', { month: 'short' });

      const tokens = tokenActivity[dateStr] || 0;

      currentWeek.push({
        dateStr,
        date: new Date(cursor),
        tokens,
        month: monthShort,
      });

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
        if (cursor > today) break;
      }

      cursor.setDate(cursor.getDate() + 1);
      if (weeks.length >= 52 && currentWeek.length === 0) break;
    }

    return weeks;
  }, [tokenActivity]);

  // Compute KPI statistics
  const stats = useMemo(() => {
    let lifetime = 156400000; // Base reference
    let peak = 62900000;
    let currentStreak = 0;
    let longestStreak = 3;

    const activityValues = Object.entries(tokenActivity);
    for (const [, tokens] of activityValues) {
      lifetime += tokens;
      if (tokens > peak) peak = tokens;
    }

    // Sort dates for streak calculation
    const sortedDates = Object.keys(tokenActivity)
      .filter((d) => tokenActivity[d] > 0)
      .sort();

    if (sortedDates.length > 0) {
      let streak = 0;
      let maxS = longestStreak;
      for (let i = 0; i < sortedDates.length; i++) {
        streak++;
        if (streak > maxS) maxS = streak;
      }
      longestStreak = maxS;

      // Check current streak up to today
      const todayStr = '2026-09-17';
      if (tokenActivity[todayStr] && tokenActivity[todayStr] > 0) {
        currentStreak = 1;
      }
    }

    return {
      lifetimeTokens: (lifetime / 1000000).toFixed(1) + 'M',
      peakTokens: (peak / 1000000).toFixed(1) + 'M',
      currentStreak: `${currentStreak} days`,
      longestStreak: `${longestStreak} days`,
    };
  }, [tokenActivity]);

  // Month labels across 52 weeks
  const monthLabels = [
    'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep',
  ];

  const handleCellClick = (dateStr: string, currentTokens: number) => {
    setSelectedDate(dateStr);
    setBackdateTokensInput(currentTokens > 0 ? currentTokens.toString() : '50000');
    setModalOpen(true);
  };

  const handleSaveBackdate = () => {
    if (!selectedDate) return;
    const count = parseInt(backdateTokensInput, 10);
    if (!isNaN(count)) {
      backdateActivity(selectedDate, count);
    }
    setModalOpen(false);
  };

  const getCellColor = (tokens: number) => {
    if (tokens === 0) return 'rgba(255, 255, 255, 0.05)';
    if (tokens < 50000) return 'rgba(56, 189, 248, 0.35)';
    if (tokens < 100000) return 'rgba(56, 189, 248, 0.6)';
    if (tokens < 200000) return 'rgba(56, 189, 248, 0.85)';
    return '#38BDF8'; // Solid vivid cyan highlight matching screenshot
  };

  return (
    <div
      style={{
        flex: 1,
        overflowY: 'auto',
        padding: '36px 20px 140px 20px',
        maxWidth: '820px',
        width: '100%',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        animation: 'fadeUp 0.3s ease-out',
      }}
    >
      {/* 1. Header Profile Identity */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '28px' }}>
        {/* Avatar with subtle glow */}
        <div
          style={{
            width: '76px',
            height: '76px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #F0894A, #C44C1E 50%, #7A2808)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 24px rgba(224, 103, 56, 0.35)',
            border: '2px solid rgba(255, 255, 255, 0.15)',
            marginBottom: '14px',
            position: 'relative',
          }}
        >
          <span style={{ fontSize: '2rem', fontWeight: 600, color: '#FFF' }}>
            {userName ? userName.charAt(0).toUpperCase() : 'K'}
          </span>
          <div
            style={{
              position: 'absolute',
              bottom: '1px',
              right: '2px',
              width: '14px',
              height: '14px',
              borderRadius: '50%',
              background: '#22C55E',
              border: '2px solid #000000',
            }}
            title="Local Node Active"
          />
        </div>

        <h1
          style={{
            fontSize: '1.5rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
            letterSpacing: '-0.01em',
            marginBottom: '4px',
          }}
        >
          {userName || 'kishan kumar'}
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.86rem', color: 'var(--text-tertiary)' }}>
          <span>{userHandle || '@kishan-1'}</span>
          <span>·</span>
          <span style={{ color: 'var(--glow-highlight)', fontWeight: 500 }}>Ultra Premium Tier 👑</span>
        </div>
      </div>

      {/* 2. 4 KPI Metric Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          width: '100%',
          background: 'rgba(17, 14, 11, 0.85)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)',
          marginBottom: '32px',
          overflow: 'hidden',
        }}
      >
        {/* Card 1: Lifetime tokens */}
        <div style={{ padding: '18px 16px', textAlign: 'center', borderRight: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
            {stats.lifetimeTokens}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>Lifetime tokens</div>
        </div>

        {/* Card 2: Peak tokens */}
        <div style={{ padding: '18px 16px', textAlign: 'center', borderRight: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
            {stats.peakTokens}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>Peak tokens</div>
        </div>

        {/* Card 3: Current streak */}
        <div style={{ padding: '18px 16px', textAlign: 'center', borderRight: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
            {stats.currentStreak}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>Current streak</div>
        </div>

        {/* Card 4: Longest streak */}
        <div style={{ padding: '18px 16px', textAlign: 'center' }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
            {stats.longestStreak}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>Longest streak</div>
        </div>
      </div>

      {/* 3. Token Activity Heatmap */}
      <div
        style={{
          width: '100%',
          background: 'rgba(17, 14, 11, 0.85)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          padding: '22px 24px',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)',
          marginBottom: '32px',
        }}
      >
        {/* Heatmap Top Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '18px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Token activity
            </span>
            <span
              style={{
                fontSize: '0.72rem',
                color: 'var(--text-tertiary)',
                background: 'rgba(255, 255, 255, 0.05)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
              }}
            >
              Click any cell to backdate
            </span>
          </div>

          {/* Toggle Pills: Daily / Weekly / Cumulative */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: 'rgba(255, 255, 255, 0.04)',
              borderRadius: 'var(--radius-sm)',
              padding: '2px',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {(['daily', 'weekly', 'cumulative'] as const).map((mode) => {
              const active = viewMode === mode;
              return (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className="btn-tactile"
                  style={{
                    background: active ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-tertiary)',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '4px 10px',
                    fontSize: '0.76rem',
                    fontWeight: active ? 500 : 400,
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                  }}
                >
                  {mode}
                </button>
              );
            })}
          </div>
        </div>

        {/* 52-Week Heatmap Grid */}
        <div style={{ overflowX: 'auto', paddingBottom: '6px' }}>
          <div style={{ display: 'inline-flex', gap: '3px' }}>
            {heatmapData.map((week, wIdx) => (
              <div key={wIdx} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {week.map((day, dIdx) => {
                  const color = getCellColor(day.tokens);
                  const isHighlighted = day.tokens > 0;
                  return (
                    <div
                      key={dIdx}
                      onClick={() => handleCellClick(day.dateStr, day.tokens)}
                      title={`${day.dateStr}: ${day.tokens.toLocaleString()} tokens (Click to edit)`}
                      className="btn-tactile"
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '2px',
                        background: color,
                        cursor: 'pointer',
                        boxShadow: isHighlighted ? '0 0 6px rgba(56, 189, 248, 0.4)' : 'none',
                        transition: 'transform 0.1s ease, filter 0.1s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.35)')}
                      onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {/* Month Labels underneath */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: '10px',
              paddingRight: '12px',
              fontSize: '0.72rem',
              color: 'var(--text-tertiary)',
            }}
          >
            {monthLabels.map((m, idx) => (
              <span key={idx}>{m}</span>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Bottom Two-Column Section: Activity Insights & Most Used Plugins */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '20px',
          width: '100%',
        }}
      >
        {/* Left Column: Activity insights */}
        <div
          style={{
            background: 'rgba(17, 14, 11, 0.85)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            padding: '20px 22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ fontSize: '0.94rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Activity insights
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.84rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Fast Mode</span>
              <span style={{ color: 'var(--text-tertiary)' }}>Not used</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Most used reasoning</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Medium · 72%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Skills explored</span>
              <span style={{ color: 'var(--text-tertiary)' }}>None</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Total skills used</span>
              <span style={{ color: 'var(--text-tertiary)' }}>None</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Total chats</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{sessions.length || 19}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Most used plugins */}
        <div
          style={{
            background: 'rgba(17, 14, 11, 0.85)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            padding: '20px 22px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ fontSize: '0.94rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '14px' }}>
            Most used plugins
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '28px 16px',
              border: '1px dashed var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(0, 0, 0, 0.25)',
              textAlign: 'center',
              color: 'var(--text-tertiary)',
              fontSize: '0.84rem',
              gap: '8px',
            }}
          >
            <Sparkles size={20} color="var(--text-tertiary)" />
            <span>No plugins or skills used yet</span>
          </div>
        </div>
      </div>

      {/* 5. Backdate Fill Modal */}
      {modalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 120,
            padding: '16px',
            animation: 'modalEnter 0.15s ease-out',
          }}
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '380px',
              background: '#110E0B',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-md)',
              padding: '20px',
              boxShadow: '0 16px 40px rgba(0,0,0,0.8), 0 0 20px rgba(224, 103, 56, 0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={18} color="#F0894A" />
                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Backdate Activity
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="matrix-btn matrix-btn-ghost btn-tactile"
                style={{ padding: '4px', color: 'var(--text-tertiary)' }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              Date: <strong style={{ color: 'var(--text-primary)' }}>{selectedDate}</strong>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>Tokens to log</label>
              <input
                type="number"
                value={backdateTokensInput}
                onChange={(e) => setBackdateTokensInput(e.target.value)}
                style={{
                  background: 'var(--bg-surface-3)',
                  border: '1px solid var(--border-medium)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '8px 12px',
                  color: 'var(--text-primary)',
                  fontSize: '0.9rem',
                  outline: 'none',
                }}
              />
            </div>

            {/* Quick Preset Buttons */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '18px' }}>
              {[
                { label: '+25k', val: 25000 },
                { label: '+50k', val: 50000 },
                { label: '+100k', val: 100000 },
                { label: '+250k', val: 250000 },
              ].map((p) => (
                <button
                  key={p.label}
                  onClick={() => setBackdateTokensInput(p.val.toString())}
                  className="matrix-btn matrix-btn-ghost btn-tactile"
                  style={{
                    flex: 1,
                    padding: '6px 4px',
                    fontSize: '0.76rem',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                onClick={() => setModalOpen(false)}
                className="matrix-btn matrix-btn-ghost btn-tactile"
                style={{ padding: '8px 14px', fontSize: '0.84rem' }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveBackdate}
                className="matrix-btn matrix-btn-primary btn-tactile"
                style={{
                  padding: '8px 16px',
                  fontSize: '0.84rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Check size={14} />
                <span>Save Activity</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
