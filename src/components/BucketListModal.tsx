import { useEffect, useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import type { BucketListItem } from '../types';

interface BucketListModalProps {
  items: BucketListItem[];
  isCloudSynced: boolean;
  onAddItem: (title: string, note: string) => void;
  onToggleItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onClose: () => void;
}

export function BucketListModal({
  items,
  isCloudSynced,
  onAddItem,
  onToggleItem,
  onDeleteItem,
  onClose,
}: BucketListModalProps) {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const completedCount = items.filter((item) => item.completed).length;
  const sortedItems = [...items].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return b.createdAt.localeCompare(a.createdAt);
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    onAddItem(cleanTitle, note.trim());
    setTitle('');
    setNote('');
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-[#040610]/68 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <article
        role="dialog"
        aria-modal="true"
        aria-label="Message in a bottle bucket list"
        onClick={(e) => e.stopPropagation()}
        className="glass-surface animate-slide-up relative flex max-h-[88dvh] w-full max-w-[490px] flex-col overflow-hidden rounded-t-3xl px-5 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] pt-5 sm:rounded-2xl sm:p-7"
      >
        {/* Warm candlelight top halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-44 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(248, 214, 152, 0.22) 0%, rgba(0,0,0,0) 72%)',
          }}
        />

        {/* Header */}
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#f2d091]">
              Message in a Bottle
            </p>
            <h2 className="font-display mt-0.5 text-[30px] font-medium leading-none text-[#fff8ee] sm:text-[34px]">
              Our Bucket List
            </h2>
            <p className="mt-1.5 text-[12px] text-[#cbbda9]/85 tabular-nums">
              {items.length === 0
                ? 'Tuck our first dream or date idea inside.'
                : `${completedCount} of ${items.length} crossed off`}
              {isCloudSynced ? ' · Synced between both phones' : ' · Saved on this device'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close bucket list"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#fff0d4]/14 text-[#e5d9c9]/80 transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Add item form */}
        <form onSubmit={handleSubmit} className="relative mt-5 space-y-2.5">
          <div className="flex gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={140}
              placeholder="Add a dream, trip, or date idea..."
              className="h-11 min-w-0 flex-1 rounded-xl border border-[#fff0d4]/14 bg-white/[0.04] px-3.5 text-[14px] text-[#fff8ee] placeholder:text-[#b5a795]/65 focus:border-[#f2d091]/55 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!title.trim()}
              aria-label="Add item to bucket list"
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-[#f2d091]/45 bg-[#f2d091] px-4 text-[13px] font-medium text-[#1b140b] transition-colors hover:bg-[#f7dc9e] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={180}
            placeholder="Optional little detail (place, season, or why)"
            className="h-9 w-full rounded-xl border border-[#fff0d4]/10 bg-white/[0.025] px-3.5 text-[12.5px] text-[#e8dccb] placeholder:text-[#b5a795]/55 focus:border-[#f2d091]/40 focus:outline-none"
          />
        </form>

        {/* Scrollable bucket list */}
        <div className="starlight-scrollbar relative mt-4 min-h-[120px] flex-1 space-y-2 overflow-y-auto overscroll-contain pr-1">
          {sortedItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#f2d091]/20 px-5 py-10 text-center">
              <p className="font-display text-[22px] text-[#ffefd2]">Empty Bottle, Wide Sky</p>
              <p className="mt-1 text-[12.5px] text-[#cbbda9]/75">
                Start adding everything we want to do together — and tap items to cross them off as we live them.
              </p>
            </div>
          ) : (
            sortedItems.map((item) => (
              <div
                key={item.id}
                className={`group flex items-start gap-3 rounded-xl border px-3.5 py-3 transition-all duration-200 ${
                  item.completed
                    ? 'border-[#f2d091]/14 bg-[#f2d091]/[0.035]'
                    : 'border-[#fff0d4]/12 bg-white/[0.035] hover:border-[#f2d091]/32'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleItem(item.id)}
                  aria-label={item.completed ? `Mark "${item.title}" not done` : `Cross off "${item.title}"`}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all ${
                    item.completed
                      ? 'border-[#f2d091] bg-[#f2d091] text-[#1b140b]'
                      : 'border-[#f2d091]/45 bg-transparent text-transparent hover:border-[#f2d091]'
                  }`}
                >
                  <Check className="h-3 w-3 stroke-[2.8]" />
                </button>

                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onToggleItem(item.id)}
                    className="w-full text-left focus:outline-none"
                  >
                    <p
                      className={`text-[14px] leading-snug transition-all duration-300 ${
                        item.completed
                          ? 'text-[#c9bba7]/65 line-through decoration-[#f2d091]/80 decoration-[1.6px]'
                          : 'text-[#fff7ec]'
                      }`}
                    >
                      {item.title}
                    </p>
                    {item.note && (
                      <p
                        className={`mt-0.5 text-[12px] leading-snug ${
                          item.completed ? 'text-[#b5a795]/48 line-through' : 'text-[#cbbda9]/78'
                        }`}
                      >
                        {item.note}
                      </p>
                    )}
                    {item.completed && item.completedAt && (
                      <p className="mt-1 text-[10.5px] tracking-[0.04em] text-[#f2d091]/72">
                        Crossed off ·{' '}
                        {new Date(item.completedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  aria-label={`Delete "${item.title}"`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#cbbda9]/45 transition-colors hover:bg-white/[0.06] hover:text-[#ff9fb0]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </article>
    </div>
  );
}
