import { useState } from 'react';
import { Copy, Check, RotateCcw, ThumbsUp, ThumbsDown, BookmarkPlus, Pencil, ChevronLeft, ChevronRight } from 'lucide-react';
import type { MessageItem } from '../../api/matrixServer';
import { MarkdownRenderer } from './MarkdownRenderer';
import { useArtifactStore } from '../../store/useArtifactStore';

interface MessageBubbleProps {
  message: MessageItem;
  slotKey?: string;
  versionEntry?: { versions: string[]; currentIndex: number };
  onRegenerate?: () => void;
  onEdit?: (messageId: string, newContent: string) => void;
  onNavigateVersion?: (direction: 'prev' | 'next') => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  versionEntry,
  onRegenerate,
  onEdit,
  onNavigateVersion,
}) => {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.content);
  const [hovered, setHovered] = useState(false);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [artifactSaved, setArtifactSaved] = useState(false);
  const { saveArtifact } = useArtifactStore();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleSaveAsArtifact = async () => {
    const title = message.content.slice(0, 32).replace(/[#*`]/g, '').trim() || 'Artifact Snippet';
    const isCode = message.content.includes('```');
    const type = isCode ? 'code' : 'document';
    await saveArtifact(title, type, message.content, message.conversation_id);
    setArtifactSaved(true);
    setTimeout(() => setArtifactSaved(false), 2500);
  };

  if (isUser) {
    if (isEditing) {
      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            margin: '16px 0',
            width: '100%',
            animation: 'fadeUp 0.2s ease-out',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '85%',
              background: 'var(--bg-surface-2)',
              border: '1px solid var(--border-accent)',
              borderRadius: 'var(--radius-md)',
              padding: '12px 14px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
            }}
          >
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              rows={3}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text-primary)',
                fontSize: 'var(--chat-font-size, 15px)',
                lineHeight: 1.55,
                resize: 'vertical',
                fontFamily: 'var(--font-sans)',
              }}
              autoFocus
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  setEditText(message.content);
                  setIsEditing(false);
                }}
                className="matrix-btn matrix-btn-ghost btn-tactile"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (editText.trim() && onEdit) {
                    onEdit(message.id, editText.trim());
                  }
                  setIsEditing(false);
                }}
                className="matrix-btn matrix-btn-primary btn-tactile"
                style={{ padding: '6px 14px', fontSize: '0.8rem', gap: '6px' }}
              >
                <Check size={14} />
                <span>Save & Submit</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          margin: '16px 0',
          paddingLeft: '48px',
          animation: 'fadeUp 0.25s ease-out',
          position: 'relative',
        }}
      >
        <div
          className="user-message-bubble"
          style={{
            padding: '12px 18px',
            maxWidth: '85%',
            fontSize: 'var(--chat-font-size, 15px)',
            lineHeight: 1.55,
            wordBreak: 'break-word',
          }}
        >
          {message.content}
        </div>

        {/* Hover Action Bar: Copy & Edit */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            marginTop: '4px',
            opacity: hovered || copied ? 1 : 0,
            transition: 'opacity 0.15s ease',
          }}
        >
          <button
            onClick={handleCopy}
            className="matrix-btn matrix-btn-ghost"
            style={{
              padding: '3px 8px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.74rem',
              color: copied ? '#4ADE80' : 'var(--text-tertiary)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              cursor: 'pointer',
            }}
            title={copied ? 'Copied to clipboard' : 'Copy prompt'}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={() => {
              setEditText(message.content);
              setIsEditing(true);
            }}
            className="matrix-btn matrix-btn-ghost"
            style={{
              padding: '3px 8px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.74rem',
              color: 'var(--text-tertiary)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              cursor: 'pointer',
            }}
            title="Edit prompt"
          >
            <Pencil size={12} />
            <span>Edit</span>
          </button>
        </div>
      </div>
    );
  }

  // Assistant Message
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        margin: '18px 0',
        paddingRight: '24px',
        animation: 'fadeUp 0.25s ease-out',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        {/* Amber glowing orb avatar */}
        <div
          style={{
            width: '18px',
            height: '18px',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 35%, #F0894A 0%, #E06738 60%, #7A2808 100%)',
            boxShadow: '0 0 10px rgba(224, 103, 56, 0.4)',
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1rem',
            fontStyle: 'italic',
            color: 'var(--text-primary)',
            letterSpacing: '0.01em',
          }}
        >
          Matrix
        </span>
      </div>

      <div style={{ paddingLeft: '26px' }}>
        <MarkdownRenderer content={message.content} />

        {/* Action Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginTop: '12px',
            paddingTop: '6px',
          }}
        >
          {/* Version Switcher (Back / Forward) if multiple versions exist */}
          {versionEntry && versionEntry.versions.length > 1 && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '2px',
                padding: '2px 6px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
                userSelect: 'none',
              }}
            >
              <button
                onClick={() => onNavigateVersion?.('prev')}
                disabled={versionEntry.currentIndex <= 0}
                className="matrix-btn matrix-btn-ghost btn-tactile"
                style={{
                  padding: '2px 4px',
                  borderRadius: '3px',
                  opacity: versionEntry.currentIndex <= 0 ? 0.35 : 1,
                  cursor: versionEntry.currentIndex <= 0 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  color: 'inherit',
                }}
                title="Previous response"
              >
                <ChevronLeft size={14} />
              </button>
              <span
                style={{
                  minWidth: '28px',
                  textAlign: 'center',
                  fontWeight: 500,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.74rem',
                  color: 'var(--text-primary)',
                }}
              >
                {versionEntry.currentIndex + 1}/{versionEntry.versions.length}
              </span>
              <button
                onClick={() => onNavigateVersion?.('next')}
                disabled={versionEntry.currentIndex >= versionEntry.versions.length - 1}
                className="matrix-btn matrix-btn-ghost btn-tactile"
                style={{
                  padding: '2px 4px',
                  borderRadius: '3px',
                  opacity: versionEntry.currentIndex >= versionEntry.versions.length - 1 ? 0.35 : 1,
                  cursor: versionEntry.currentIndex >= versionEntry.versions.length - 1 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  color: 'inherit',
                }}
                title="Next response"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="matrix-btn matrix-btn-ghost btn-tactile"
            style={{ padding: '6px', borderRadius: 'var(--radius-sm)', color: copied ? '#4ADE80' : 'var(--text-tertiary)' }}
            title="Copy response"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
          </button>

          {/* Regenerate Button */}
          {onRegenerate && (
            <button
              onClick={onRegenerate}
              className="matrix-btn matrix-btn-ghost btn-tactile"
              style={{ padding: '6px', borderRadius: 'var(--radius-sm)', color: 'var(--text-tertiary)' }}
              title="Regenerate response"
            >
              <RotateCcw size={15} />
            </button>
          )}

          {/* Like Button */}
          <button
            onClick={() => setFeedback((prev: 'up' | 'down' | null) => (prev === 'up' ? null : 'up'))}
            className="matrix-btn matrix-btn-ghost btn-tactile"
            style={{
              padding: '6px',
              borderRadius: 'var(--radius-sm)',
              color: feedback === 'up' ? 'var(--glow-highlight)' : 'var(--text-tertiary)',
            }}
            title="Good response"
          >
            <ThumbsUp size={15} />
          </button>

          {/* Dislike Button */}
          <button
            onClick={() => setFeedback((prev: 'up' | 'down' | null) => (prev === 'down' ? null : 'down'))}
            className="matrix-btn matrix-btn-ghost btn-tactile"
            style={{
              padding: '6px',
              borderRadius: 'var(--radius-sm)',
              color: feedback === 'down' ? '#F87171' : 'var(--text-tertiary)',
            }}
            title="Bad response"
          >
            <ThumbsDown size={15} />
          </button>

          {/* Save as Artifact Button */}
          <button
            onClick={handleSaveAsArtifact}
            className="matrix-btn matrix-btn-ghost btn-tactile"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 8px',
              fontSize: '0.78rem',
              borderRadius: 'var(--radius-sm)',
              color: artifactSaved ? '#4ADE80' : 'var(--text-tertiary)',
            }}
            title="Save as Artifact"
          >
            {artifactSaved ? <Check size={14} /> : <BookmarkPlus size={14} />}
            <span>{artifactSaved ? 'Saved to Artifacts' : 'Save as Artifact'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
