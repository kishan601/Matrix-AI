import { useState } from 'react';
import { X, Copy, Check, Code, FileText } from 'lucide-react';
import type { ArtifactItem } from '../../api/matrixServer';
import { MarkdownRenderer, CodeBlock } from '../chat/MarkdownRenderer';


interface ArtifactViewerProps {
  artifact: ArtifactItem | null;
  onClose: () => void;
}

export const ArtifactViewer: React.FC<ArtifactViewerProps> = ({ artifact, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!artifact) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(artifact.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const isCode = artifact.type.toLowerCase() === 'code' || artifact.content.includes('```');

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(8px)',
        zIndex: 120,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        animation: 'modalEnter 0.2s ease-out',
      }}
      onClick={onClose}
    >
      <div
        className="glass-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '860px',
          height: '85vh',
          background: 'rgba(15, 12, 9, 0.96)',
          border: '1px solid var(--border-medium)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.95), 0 0 25px rgba(224, 103, 56, 0.2)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 20px',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {isCode ? <Code size={18} color="#F0894A" /> : <FileText size={18} color="#F0894A" />}
            <div>
              <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {artifact.title}
              </span>
              <span className="matrix-badge matrix-badge-amber" style={{ marginLeft: '8px' }}>
                {artifact.type}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={handleCopy}
              className="matrix-btn matrix-btn-secondary btn-tactile"
              style={{ padding: '6px 12px', fontSize: '0.78rem', gap: '5px' }}
            >
              {copied ? <Check size={14} color="#4ADE80" /> : <Copy size={14} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={onClose}
              className="matrix-btn matrix-btn-ghost btn-tactile"
              style={{ padding: '6px', borderRadius: 'var(--radius-sm)', color: 'var(--text-tertiary)' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content Viewer */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {isCode ? (
            <CodeBlock code={artifact.content.replace(/^```[a-z]*\n/i, '').replace(/```$/, '')} language="typescript" />
          ) : (
            <MarkdownRenderer content={artifact.content} />
          )}
        </div>
      </div>
    </div>
  );
};
