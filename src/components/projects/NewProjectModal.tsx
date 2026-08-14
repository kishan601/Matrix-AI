import React, { useState } from 'react';
import { X, FolderPlus } from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [saving, setSaving] = useState(false);
  const { addProject } = useProjectStore();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    await addProject(name.trim(), description.trim(), instructions.trim());
    setSaving(false);
    setName('');
    setDescription('');
    setInstructions('');
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(6px)',
        zIndex: 120,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        animation: 'modalEnter 0.2s ease-out',
      }}
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="glass-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '520px',
          background: 'rgba(17, 14, 11, 0.96)',
          border: '1px solid var(--border-medium)',
          borderRadius: 'var(--radius-lg)',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FolderPlus size={18} color="#F0894A" />
            <span style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>New Project</span>
          </div>
          <button type="button" onClick={onClose} className="matrix-btn matrix-btn-ghost" style={{ padding: '4px' }}>
            <X size={18} color="var(--text-tertiary)" />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)' }}>Project Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Website Redesign or AI Brainstorming"
            style={{
              background: 'var(--bg-surface-3)',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-sm)',
              padding: '9px 12px',
              color: 'var(--text-primary)',
              fontSize: '0.88rem',
              outline: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)' }}>Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief purpose of this project"
            style={{
              background: 'var(--bg-surface-3)',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-sm)',
              padding: '9px 12px',
              color: 'var(--text-primary)',
              fontSize: '0.88rem',
              outline: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)' }}>
            Custom Instructions / System Context
          </label>
          <textarea
            rows={4}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Specify instructions, rules, or domain context that Matrix should always apply for chats in this project..."
            style={{
              background: 'var(--bg-surface-3)',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-sm)',
              padding: '9px 12px',
              color: 'var(--text-primary)',
              fontSize: '0.84rem',
              lineHeight: 1.4,
              outline: 'none',
              resize: 'vertical',
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
          <button type="button" onClick={onClose} className="matrix-btn matrix-btn-ghost btn-tactile" style={{ padding: '8px 14px', fontSize: '0.84rem' }}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !name.trim()}
            className="matrix-btn matrix-btn-primary btn-tactile"
            style={{ padding: '8px 18px', fontSize: '0.84rem' }}
          >
            {saving ? 'Creating...' : 'Create Project'}
          </button>
        </div>
      </form>
    </div>
  );
};
