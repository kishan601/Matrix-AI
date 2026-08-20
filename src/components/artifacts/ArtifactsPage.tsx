import { useState, useEffect } from 'react';
import { Layers, Search, Code, FileText, Trash2, ExternalLink } from 'lucide-react';
import { useArtifactStore } from '../../store/useArtifactStore';
import type { ArtifactItem } from '../../api/matrixServer';
import { ArtifactViewer } from './ArtifactViewer';

export const ArtifactsPage: React.FC = () => {
  const { artifacts, loadArtifacts, removeArtifact } = useArtifactStore();
  const [selectedArtifact, setSelectedArtifact] = useState<ArtifactItem | null>(null);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'code' | 'document'>('all');

  useEffect(() => {
    loadArtifacts();
  }, []);

  const filtered = artifacts.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.content.toLowerCase().includes(search.toLowerCase());
    const matchesType = activeFilter === 'all' || a.type.toLowerCase() === activeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div
      style={{
        flex: 1,
        overflowY: 'auto',
        padding: '24px 20px 120px 20px',
        maxWidth: '960px',
        width: '100%',
        margin: '0 auto',
        animation: 'fadeUp 0.3s ease-out',
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <h1 className="font-editorial" style={{ fontSize: '1.9rem', color: 'var(--text-primary)', fontStyle: 'italic' }}>
          Artifacts
        </h1>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          Snippets, structured documents, and standalone modules created during conversations.
        </p>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', gap: '6px' }}>
          {[
            { id: 'all', label: 'All Artifacts' },
            { id: 'code', label: 'Code' },
            { id: 'document', label: 'Documents' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as any)}
              className="matrix-btn btn-tactile"
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.8rem',
                background: activeFilter === tab.id ? 'var(--glow-secondary)' : 'var(--bg-surface-3)',
                color: activeFilter === tab.id ? '#FFFFFF' : 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '7px 12px',
            background: 'var(--bg-surface-3)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            width: '100%',
            maxWidth: '300px',
          }}
        >
          <Search size={15} color="var(--text-tertiary)" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search artifacts..."
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontSize: '0.84rem',
              width: '100%',
            }}
          />
        </div>
      </div>

      {/* Empty State */}
      {artifacts.length === 0 ? (
        <div
          className="glass-card"
          style={{
            padding: '48px 24px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
            marginTop: '20px',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: 'rgba(224, 103, 56, 0.12)',
              border: '1px solid rgba(224, 103, 56, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Layers size={24} color="#F0894A" />
          </div>
          <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 600 }}>
            What will you build with artifacts?
          </h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', maxWidth: '440px', lineHeight: 1.5 }}>
            While chatting with Matrix, click "Save as Artifact" on any assistant answer to store code or notes for instant reuse.
          </p>
        </div>
      ) : (
        /* Artifact Grid */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '16px',
          }}
        >
          {filtered.map((a) => {
            const isCode = a.type.toLowerCase() === 'code' || a.content.includes('```');
            return (
              <div
                key={a.id}
                className="glass-card btn-tactile"
                onClick={() => setSelectedArtifact(a)}
                style={{
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '130px',
                  cursor: 'pointer',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {isCode ? <Code size={15} color="#F0894A" /> : <FileText size={15} color="#E06738" />}
                      <span style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-primary)' }}>{a.title}</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeArtifact(a.id);
                      }}
                      className="matrix-btn matrix-btn-ghost btn-tactile"
                      style={{ padding: '3px', color: 'var(--text-tertiary)' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                      fontFamily: isCode ? 'var(--font-mono)' : 'inherit',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      lineHeight: 1.4,
                      background: 'rgba(0,0,0,0.3)',
                      padding: '6px 8px',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    {a.content.slice(0, 140)}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '10px',
                    paddingTop: '8px',
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: '0.72rem',
                    color: 'var(--text-tertiary)',
                  }}
                >
                  <span className="matrix-badge matrix-badge-muted">{a.type}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--glow-highlight)' }}>
                    View <ExternalLink size={11} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ArtifactViewer artifact={selectedArtifact} onClose={() => setSelectedArtifact(null)} />
    </div>
  );
};
