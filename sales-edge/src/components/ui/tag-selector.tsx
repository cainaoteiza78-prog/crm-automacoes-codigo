'use client';
import { useState } from 'react';
import { Tag } from '@/types/meeting';
import { X, Plus, Trash2 } from 'lucide-react';

const TAG_COLORS = [
  '#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#a855f7',
  '#06b6d4', '#f97316', '#ec4899', '#6366f1', '#14b8a6',
];

interface Props {
  availableTags: Tag[];
  selectedTags: string[];
  onChange: (tags: string[]) => void;
  onCreateTag: (name: string, color: string) => Promise<Tag>;
  onDeleteTag: (id: string) => Promise<void>;
  readOnly?: boolean;
}

export function TagSelector({ availableTags, selectedTags, onChange, onCreateTag, onDeleteTag, readOnly }: Props) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);
  const [showCreate, setShowCreate] = useState(false);

  const toggleTag = (tagName: string) => {
    if (readOnly) return;
    if (selectedTags.includes(tagName)) {
      onChange(selectedTags.filter(t => t !== tagName));
    } else {
      onChange([...selectedTags, tagName]);
    }
  };

  const handleCreate = async () => {
    if (!newTagName.trim()) return;
    try {
      const tag = await onCreateTag(newTagName.trim(), newTagColor);
      onChange([...selectedTags, tag.name]);
      setNewTagName('');
      setShowCreate(false);
    } catch { /* silent */ }
  };

  const handleDelete = async (e: React.MouseEvent, tag: Tag) => {
    e.stopPropagation();
    await onDeleteTag(tag.id);
    onChange(selectedTags.filter(t => t !== tag.name));
  };

  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] text-[var(--text-muted)] uppercase tracking-wide">Tags</label>

      {/* Selected tags display */}
      <div className="flex flex-wrap gap-1.5 min-h-[32px] px-2 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-card)]">
        {selectedTags.map(tagName => {
          const tagDef = availableTags.find(t => t.name === tagName);
          const color = tagDef?.color || '#3b82f6';
          return (
            <span
              key={tagName}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium text-white"
              style={{ backgroundColor: color }}
            >
              {tagName}
              {!readOnly && (
                <button onClick={() => toggleTag(tagName)} className="hover:opacity-70">
                  <X size={10} />
                </button>
              )}
            </span>
          );
        })}
        {!readOnly && (
          <button
            type="button"
            onClick={() => setShowDropdown(!showDropdown)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
          >
            <Plus size={11} />
            {selectedTags.length === 0 ? 'Adicionar tag' : ''}
          </button>
        )}
      </div>

      {/* Dropdown */}
      {showDropdown && !readOnly && (
        <div className="border border-[var(--border)] rounded-lg bg-[var(--bg-card)] shadow-lg p-2 max-h-[200px] overflow-y-auto">
          {availableTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {availableTags.map(tag => {
                const isSelected = selectedTags.includes(tag.name);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.name)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all group ${
                      isSelected ? 'text-white ring-2 ring-white/30' : 'text-white opacity-60 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: tag.color }}
                  >
                    {tag.name}
                    <span
                      onClick={(e) => handleDelete(e, tag)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-200 ml-0.5"
                    >
                      <Trash2 size={10} />
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Create new tag */}
          {!showCreate ? (
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="w-full text-left px-2 py-1.5 text-[12px] text-[var(--accent-blue)] hover:bg-[var(--bg-hover)] rounded flex items-center gap-1.5"
            >
              <Plus size={12} /> Criar nova tag
            </button>
          ) : (
            <div className="flex flex-col gap-2 pt-1 border-t border-[var(--border)]">
              <input
                type="text"
                value={newTagName}
                onChange={e => setNewTagName(e.target.value)}
                placeholder="Nome da tag..."
                className="px-2.5 py-1.5 rounded border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] text-[12px] outline-none focus:border-[var(--accent-blue)]"
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleCreate(); } }}
                autoFocus
              />
              <div className="flex gap-1">
                {TAG_COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewTagColor(c)}
                    className="w-5 h-5 rounded-full transition-transform hover:scale-110"
                    style={{
                      backgroundColor: c,
                      outline: newTagColor === c ? '2px solid white' : 'none',
                      outlineOffset: '1px',
                    }}
                  />
                ))}
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={handleCreate}
                  className="px-3 py-1 rounded text-[11px] font-medium text-white bg-[var(--accent-blue)] hover:opacity-90"
                >
                  Criar
                </button>
                <button
                  type="button"
                  onClick={() => { setShowCreate(false); setNewTagName(''); }}
                  className="px-3 py-1 rounded text-[11px] text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
