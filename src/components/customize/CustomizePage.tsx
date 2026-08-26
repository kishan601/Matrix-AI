import React, { useState } from 'react';
import { Sparkles, Terminal, Code, Cpu, Database, Search, Check, Plus } from 'lucide-react';

interface SkillItem {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  category: string;
  added: boolean;
}

const INITIAL_SKILLS: SkillItem[] = [
  {
    id: 'deep-research',
    name: 'Deep Research & Synthesis',
    description: 'Autonomous multi-step investigation, source cross-checking, and structured executive reports.',
    icon: <Search size={18} color="#F0894A" />,
    category: 'Analysis',
    added: true,
  },
  {
    id: 'code-architect',
    name: 'Code Architecture & Refactoring',
    description: 'Expert software system design, design patterns, clean code auditing, and performance tuning.',
    icon: <Code size={18} color="#E06738" />,
    category: 'Engineering',
    added: true,
  },
  {
    id: 'sql-master',
    name: 'Neon PostgreSQL Query Optimizer',
    description: 'Crafts high-performance SQL queries, index suggestions, and schema migrations for Neon DB.',
    icon: <Database size={18} color="#F0894A" />,
    category: 'Database',
    added: false,
  },
  {
    id: 'creative-writing',
    name: 'Prose & Editorial Brainstormer',
    description: 'Elevates narrative style, persuasive essays, metaphors, and evocative editorial tone.',
    icon: <Sparkles size={18} color="#E06738" />,
    category: 'Writing',
    added: false,
  },
  {
    id: 'terminal-executor',
    name: 'Local Shell Diagnostics',
    description: 'Assists with local CLI command chains, git workflows, and cross-platform terminal scripting.',
    icon: <Terminal size={18} color="#F0894A" />,
    category: 'Tools',
    added: false,
  },
  {
    id: 'model-fine-tune',
    name: 'Local LLM Prompt Engineering',
    description: 'Specialized system instructions tailored for quantized local models in LM Studio.',
    icon: <Cpu size={18} color="#E06738" />,
    category: 'AI Tuning',
    added: true,
  },
];

export const CustomizePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'skills' | 'connectors' | 'plugins' | 'yours'>('skills');
  const [skills, setSkills] = useState<SkillItem[]>(INITIAL_SKILLS);

  const toggleSkill = (id: string) => {
    setSkills((prev) =>
      prev.map((s) => (s.id === id ? { ...s, added: !s.added } : s))
    );
  };

  const displayedSkills = activeTab === 'yours' ? skills.filter((s) => s.added) : skills;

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
      {/* Title */}
      <div style={{ marginBottom: '20px' }}>
        <h1 className="font-editorial" style={{ fontSize: '1.9rem', color: 'var(--text-primary)', fontStyle: 'italic' }}>
          Customize Matrix
        </h1>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          Enhance your local AI companion with specialized reasoning skills, connectors, and behaviors.
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        {[
          { id: 'skills', label: 'Skills' },
          { id: 'connectors', label: 'Connectors' },
          { id: 'plugins', label: 'Plugins' },
          { id: 'yours', label: `Yours (${skills.filter((s) => s.added).length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className="matrix-btn btn-tactile"
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.8rem',
              background: activeTab === tab.id ? 'var(--glow-secondary)' : 'var(--bg-surface-3)',
              color: activeTab === tab.id ? '#FFFFFF' : 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Featured Banner Card */}
      <div
        className="glass-card"
        style={{
          padding: '22px 24px',
          borderRadius: 'var(--radius-lg)',
          borderLeft: '4px solid var(--glow-highlight)',
          marginBottom: '28px',
          background: 'linear-gradient(135deg, rgba(26, 21, 16, 0.9), rgba(17, 14, 11, 0.7))',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span className="matrix-badge matrix-badge-amber" style={{ marginBottom: '8px' }}>
              Featured System
            </span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', margin: '4px 0' }}>
              Neon PostgreSQL Context Synapse
            </h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', maxWidth: '580px', lineHeight: 1.45 }}>
              Automatically binds conversation history into persistent memory blocks for instant retrieval across sessions.
            </p>
          </div>

          <div
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(74, 222, 128, 0.12)',
              border: '1px solid rgba(74, 222, 128, 0.3)',
              color: '#4ADE80',
              fontSize: '0.78rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Check size={14} />
            <span>Active & Synced</span>
          </div>
        </div>
      </div>

      {/* Skills Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '16px',
        }}
      >
        {displayedSkills.map((s) => (
          <div
            key={s.id}
            className="glass-card"
            style={{
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '140px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(224, 103, 56, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {s.icon}
                </div>
                <span className="matrix-badge matrix-badge-muted">{s.category}</span>
              </div>

              <h3 style={{ fontSize: '0.94rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                {s.name}
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {s.description}
              </p>
            </div>

            <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => toggleSkill(s.id)}
                className={`matrix-btn btn-tactile ${s.added ? 'matrix-btn-secondary' : 'matrix-btn-primary'}`}
                style={{
                  padding: '5px 12px',
                  fontSize: '0.78rem',
                  gap: '4px',
                  color: s.added ? '#4ADE80' : '#FFFFFF',
                  borderColor: s.added ? 'rgba(74, 222, 128, 0.3)' : undefined,
                }}
              >
                {s.added ? <Check size={13} /> : <Plus size={13} />}
                <span>{s.added ? 'Added' : 'Add'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
