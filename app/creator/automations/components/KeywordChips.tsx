'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface Props {
  keywords: string[];
  onChange: (keywords: string[]) => void;
  disabled?: boolean;
}

export default function KeywordChips({ keywords, onChange, disabled = false }: Props) {
  const [draft, setDraft] = useState('');

  const addKeyword = () => {
    if (disabled) return;
    // Keep internal spaces: "Orange Flow" is one phrase trigger, not two words.
    const keyword = draft.normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g, '').trim().replace(/\s+/g, ' ');
    if (!keyword) return;
    const exists = keywords.some((item) => item.toLocaleLowerCase() === keyword.toLocaleLowerCase());
    if (!exists) onChange([...keywords, keyword]);
    setDraft('');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addKeyword();
    }
  };

  return (
    <div style={{ display: 'grid', gap: 10, opacity: disabled ? 0.55 : 1, transition: 'opacity 0.2s ease' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {keywords.map((keyword) => (
          <span key={keyword.toLocaleLowerCase()} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 9px 7px 12px', borderRadius: 999, background: 'var(--brand-subtle)', color: 'var(--brand-from)', fontSize: 13, fontWeight: 700 }}>
            {keyword}
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange(keywords.filter((item) => item !== keyword))}
              aria-label={`Remove ${keyword}`}
              style={{ display: 'inline-flex', padding: 0, border: 0, background: 'transparent', color: 'inherit', cursor: disabled ? 'not-allowed' : 'pointer' }}
            >
              <X size={14} />
            </button>
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input
          className="input-field"
          value={draft}
          disabled={disabled}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? 'Disabled while “Any comment” is enabled' : 'Type a trigger phrase'}
          aria-label="New trigger phrase"
          style={{ flex: 1, fontWeight: 600, cursor: disabled ? 'not-allowed' : undefined }}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={addKeyword}
          className="btn-secondary"
          aria-label="Add this whole trigger phrase"
          title="Add this whole trigger phrase"
          style={{ minWidth: 44, paddingInline: 12, cursor: disabled ? 'not-allowed' : undefined }}
        >
          <Plus size={17} />
        </button>
      </div>
      <p style={{ color: 'var(--text-muted)', fontSize: 12, margin: 0 }}>
        {disabled
          ? 'Disabled because “Any comment” is enabled — every comment on the selected post will trigger this automation.'
          : 'Click + to save the full phrase as one trigger. For example, “Orange Flow” stays together.'}
      </p>
    </div>
  );
}
