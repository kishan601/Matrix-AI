import React, { useState } from 'react';
import { marked } from 'marked';
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';
import { Check, Copy } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  // Extract fenced code blocks to render customized interactive code boxes
  const renderFormattedMarkdown = () => {
    // Configure marked to format standard tokens
    marked.setOptions({
      gfm: true,
      breaks: true,
    });

    const rawHtml = marked.parse(content) as string;
    return { __html: rawHtml };
  };

  return (
    <div
      className="markdown-content"
      dangerouslySetInnerHTML={renderFormattedMarkdown()}
      style={{
        lineHeight: 1.68,
        fontSize: 'var(--chat-font-size, 15px)',
        wordBreak: 'break-word',
      }}
    />
  );
};

export const CodeBlock: React.FC<{ code: string; language?: string }> = ({ code, language }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API unavailable
    }
  };

  const highlightedCode = language && hljs.getLanguage(language)
    ? hljs.highlight(code, { language }).value
    : hljs.highlightAuto(code).value;

  return (
    <div
      style={{
        margin: '14px 0',
        borderRadius: 'var(--radius-md)',
        background: '#0D0B09',
        border: '1px solid var(--border-subtle)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '8px 14px',
          background: 'rgba(255, 255, 255, 0.03)',
          borderBottom: '1px solid var(--border-subtle)',
          fontSize: '0.78rem',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-tertiary)',
        }}
      >
        <span>{language || 'code'}</span>
        <button
          onClick={handleCopy}
          className="matrix-btn matrix-btn-ghost btn-tactile"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '0.75rem',
            padding: '3px 8px',
            borderRadius: 'var(--radius-sm)',
            color: copied ? '#4ADE80' : 'var(--text-secondary)',
          }}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre
        style={{
          margin: 0,
          padding: '14px',
          overflowX: 'auto',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.88rem',
          lineHeight: 1.5,
          color: '#E6EDF3',
        }}
      >
        <code dangerouslySetInnerHTML={{ __html: highlightedCode }} />
      </pre>
    </div>
  );
};
