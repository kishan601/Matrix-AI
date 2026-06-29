import React from 'react';
import { Lightbulb, Compass, PenTool, Search, MessageSquare, BookOpen } from 'lucide-react';
import { useChatStore } from '../../store/useChatStore';

interface StarterChipItem {
  icon: React.ReactNode;
  label: string;
  prompt: string;
}

const STARTER_CHIPS: StarterChipItem[] = [
  {
    icon: <Lightbulb size={16} color="#F0894A" />,
    label: 'Brainstorm an idea with me',
    prompt: 'Brainstorm creative, unconventional ideas with me for: ',
  },
  {
    icon: <Compass size={16} color="#E06738" />,
    label: 'Help me plan something',
    prompt: 'Help me structure a realistic step-by-step execution plan for: ',
  },
  {
    icon: <PenTool size={16} color="#F0894A" />,
    label: 'Write something together',
    prompt: "Let's draft a well-crafted piece of writing together. What I have in mind is: ",
  },
  {
    icon: <Search size={16} color="#E06738" />,
    label: 'Help me think this through',
    prompt: "I need to analyze a problem and weigh different perspectives. Here's the situation: ",
  },
  {
    icon: <MessageSquare size={16} color="#F0894A" />,
    label: "Let's have a deep conversation",
    prompt: "Let's explore a thoughtful discussion on: ",
  },
  {
    icon: <BookOpen size={16} color="#E06738" />,
    label: 'Summarize or explain this',
    prompt: 'Explain this concept to me with deep clarity and intuitive metaphors: ',
  },
];

export const StarterChips: React.FC = () => {
  const { sendMessage } = useChatStore();

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '12px',
        width: '100%',
        maxWidth: '720px',
        margin: '28px auto 0 auto',
      }}
    >
      {STARTER_CHIPS.map((chip, idx) => (
        <button
          key={idx}
          onClick={() => sendMessage(chip.prompt)}
          className="glass-card matrix-btn-ghost btn-tactile"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '14px 16px',
            textAlign: 'left',
            cursor: 'pointer',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(17, 14, 11, 0.65)',
            transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(224, 103, 56, 0.12)',
              border: '1px solid rgba(224, 103, 56, 0.25)',
              flexShrink: 0,
            }}
          >
            {chip.icon}
          </div>
          <span
            style={{
              fontSize: '0.9rem',
              color: 'var(--text-primary)',
              fontWeight: 400,
              lineHeight: 1.35,
            }}
          >
            {chip.label}
          </span>
        </button>
      ))}
    </div>
  );
};
