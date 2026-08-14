import React, { useEffect, useState } from 'react';
import { Plus, Search, FolderKanban, Trash2, ArrowRight } from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useChatStore } from '../../store/useChatStore';
import { NewProjectModal } from './NewProjectModal';

export const ProjectsPage: React.FC = () => {
  const { projects, loadProjects, selectProject, removeProject } = useProjectStore();
  const { setActiveTab } = useSettingsStore();
  const { createNewSession } = useChatStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadProjects();
  }, []);

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.description && p.description.toLowerCase().includes(search.toLowerCase()))
  );

  const handleOpenProject = async (projectId: string) => {
    selectProject(projectId);
    setActiveTab('chat');
    await createNewSession();
  };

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
      {/* Top Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <h1 className="font-editorial" style={{ fontSize: '1.9rem', color: 'var(--text-primary)', fontStyle: 'italic' }}>
            Projects
          </h1>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Curate dedicated workspaces with custom domain knowledge and instructions.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="matrix-btn matrix-btn-primary btn-tactile"
          style={{ padding: '8px 16px', fontSize: '0.84rem', gap: '6px' }}
        >
          <Plus size={16} />
          <span>New project</span>
        </button>
      </div>

      {/* Search Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '8px 14px',
          background: 'var(--bg-surface-3)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          marginBottom: '24px',
          maxWidth: '380px',
        }}
      >
        <Search size={16} color="var(--text-tertiary)" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects..."
          style={{
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: 'var(--text-primary)',
            fontSize: '0.86rem',
            width: '100%',
          }}
        />
      </div>

      {/* Empty State */}
      {projects.length === 0 ? (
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
            <FolderKanban size={24} color="#F0894A" />
          </div>
          <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 600 }}>
            Looking to start a project?
          </h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', maxWidth: '440px', lineHeight: 1.5 }}>
            Projects organize conversations, share context, and embed custom system rules for your local model.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="matrix-btn matrix-btn-primary btn-tactile"
            style={{ marginTop: '8px', padding: '8px 18px', fontSize: '0.84rem', gap: '6px' }}
          >
            <Plus size={16} />
            <span>Create your first project</span>
          </button>
        </div>
      ) : (
        /* Projects Grid */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '16px',
          }}
        >
          {filtered.map((p) => (
            <div
              key={p.id}
              className="glass-card btn-tactile"
              style={{
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '140px',
                cursor: 'pointer',
              }}
              onClick={() => handleOpenProject(p.id)}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeProject(p.id);
                    }}
                    className="matrix-btn matrix-btn-ghost btn-tactile"
                    style={{ padding: '4px', color: 'var(--text-tertiary)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.45, marginBottom: '12px' }}>
                  {p.description || 'No description provided.'}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '8px',
                  borderTop: '1px solid var(--border-subtle)',
                  fontSize: '0.74rem',
                  color: 'var(--text-tertiary)',
                }}
              >
                <span>{new Date(p.created_at).toLocaleDateString()}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--glow-highlight)' }}>
                  Open <ArrowRight size={12} />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <NewProjectModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
};
