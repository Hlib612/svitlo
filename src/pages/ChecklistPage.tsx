import { useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { DEFAULT_ITEMS, restoreDefaults } from '../data/checklist-data';
import './ChecklistPage.css';

export default function ChecklistPage() {
  const [items, setItems] = useState(DEFAULT_ITEMS);
  const [newText, setNewText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const doneCount = items.filter((i) => i.done).length;
  const percent = items.length ? Math.round((doneCount / items.length) * 100) : 0;

  
  const missingCount = DEFAULT_ITEMS.filter(
    (d) => !items.some((i) => i.id === d.id)
  ).length;

  const toggle = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    );
  };


  const resetAll = () => {
    setItems((prev) => prev.map((item) => ({ ...item, done: false })));
  };


  const restoreBase = () => {
    setItems((prev) => restoreDefaults(prev));
  };

  
  const addItem = (e: FormEvent) => {
    e.preventDefault();
    const text = newText.trim();
    if (!text) return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setItems((prev) => [...prev, { id, text, done: false, isDefault: false }]);
    setNewText('');
  };

  
  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const startEdit = (id: string, text: string) => {
    setEditingId(id);
    setDraft(text);
  };

  const cancelEdit = () => setEditingId(null);

  const saveEdit = (id: string) => {
    const text = draft.trim();
    if (text) {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, text } : item))
      );
    }
    setEditingId(null);
  };

  const onEditKeyDown = (e: KeyboardEvent<HTMLInputElement>, id: string) => {
    if (e.key === 'Enter') saveEdit(id);
    if (e.key === 'Escape') cancelEdit();
  };

  return (
    <section className="checklist">
      <div className="checklist__header">
        <h2 className="checklist__title">Підготуйся</h2>
        <div className="checklist__count">
          <b>{doneCount}</b> / {items.length}
        </div>
      </div>

      <div
        className="checklist__progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label="Готовність"
      >
        <div className="checklist__progress-fill" style={{ width: `${percent}%` }} />
      </div>

      <div className="checklist__meta">
        <p className="checklist__percent">Готово на {percent}%</p>
        <button
          type="button"
          className="checklist__reset"
          aria-label="Скинути чекліст"
          onClick={resetAll}
          disabled={doneCount === 0}
        >
          Скинути
        </button>
      </div>

      <ul className="checklist__list">
        {items.map((item) => (
          <li key={item.id} className="checklist__row">
            {editingId === item.id ? (
              <>
                <input
                  className="checklist__edit"
                  value={draft}
                  maxLength={60}
                  autoFocus
                  aria-label="Текст пункту"
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => onEditKeyDown(e, item.id)}
                />
                <div className="checklist__actions">
                  <button
                    type="button"
                    className="checklist__icon-btn"
                    aria-label="Зберегти"
                    onClick={() => saveEdit(item.id)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="checklist__icon-btn"
                    aria-label="Скасувати"
                    onClick={cancelEdit}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={item.done}
                  className={`checklist__item${item.isDefault ? ' checklist__item--default' : ' checklist__item--custom'}`}
                  onClick={() => toggle(item.id)}
                >
                  <span className="checklist__box" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  </span>
                  <span className="checklist__label">{item.text}</span>
                </button>

                <div className="checklist__actions">
                  {!item.isDefault && (
                    <button
                      type="button"
                      className="checklist__icon-btn"
                      aria-label="Редагувати"
                      onClick={() => startEdit(item.id, item.text)}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 20h4L19 9l-4-4L4 16v4z" />
                      </svg>
                    </button>
                  )}
                  <button
                    type="button"
                    className="checklist__icon-btn"
                    aria-label="Видалити"
                    onClick={() => removeItem(item.id)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                    </svg>
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>

      {missingCount > 0 && (
        <button
          type="button"
          className="checklist__restore"
          onClick={restoreBase}
        >
          Відновити базові шаблони ({missingCount})
        </button>
      )}

      <form className="checklist__form" onSubmit={addItem}>
        <input
          className="checklist__input"
          value={newText}
          maxLength={60}
          placeholder="Свій пункт…"
          aria-label="Новий пункт"
          onChange={(e) => setNewText(e.target.value)}
        />
        <button
          type="submit"
          className="checklist__add"
          aria-label="Додати пункт"
          disabled={!newText.trim()}
        >
          +
        </button>
      </form>
    </section>
  );
}