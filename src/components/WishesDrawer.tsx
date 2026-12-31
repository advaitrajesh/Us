import { useMemo, useState } from 'react';
import { Flame, Send, Sparkles, Trash2, X } from 'lucide-react';
import type { LanternGlow, MemoryGlow, SparkleNote, WishLantern } from '../types';
import { formatRitualTimestamp } from '../utils/liveSky';

interface WishesDrawerProps {
  defaultTab?: 'lanterns' | 'sparkles';
  partnerFirstName: string;
  ownerFirstName: string;
  suggestedSenderName: string;
  lanterns: WishLantern[];
  sparkles: SparkleNote[];
  isCloudSynced: boolean;
  now: Date;
  onReleaseLantern: (authorName: string, wish: string, glow: LanternGlow) => void;
  onSelectLantern?: (id: string) => void;
  onDeleteLantern: (id: string) => void;
  onSendSparkle: (senderName: string, message: string, glow: MemoryGlow) => void;
  onDeleteSparkle: (id: string) => void;
  onClose: () => void;
}

const LANTERN_GLOW_OPTIONS: Array<{ id: LanternGlow; label: string; color: string }> = [
  { id: 'gold', label: 'Gold', color: '#f8d278' },
  { id: 'rose', label: 'Rose', color: '#f6a8c0' },
  { id: 'pearl', label: 'Pearl', color: '#fff4e4' },
];

const SPARKLE_GLOW_OPTIONS: Array<{ id: MemoryGlow; label: string; color: string }> = [
  { id: 'gold', label: 'Gold', color: '#f8d278' },
  { id: 'rose', label: 'Rose', color: '#f6a8c0' },
  { id: 'pearl', label: 'Pearl', color: '#fff4e4' },
  { id: 'lavender', label: 'Lavender', color: '#ccb8f8' },
];

const QUICK_WHISPERS = ['Missing you', 'Thinking of you', 'Love you'];

export function WishesDrawer({
  defaultTab = 'lanterns',
  partnerFirstName,
  ownerFirstName,
  suggestedSenderName,
  lanterns,
  sparkles,
  isCloudSynced,
  now,
  onReleaseLantern,
  onSelectLantern,
  onDeleteLantern,
  onSendSparkle,
  onDeleteSparkle,
  onClose,
}: WishesDrawerProps) {
  const [tab, setTab] = useState<'lanterns' | 'sparkles'>(defaultTab);
  const [senderName, setSenderName] = useState<string>(suggestedSenderName || partnerFirstName);
  const [wishText, setWishText] = useState('');
  const [lanternGlow, setLanternGlow] = useState<LanternGlow>('gold');
  const [sparkleText, setSparkleText] = useState('');
  const [sparkleGlow, setSparkleGlow] = useState<MemoryGlow>('rose');
  const [feedback, setFeedback] = useState('');

  const nameChoices = useMemo(() => {
    const names = [partnerFirstName, ownerFirstName].filter(Boolean);
    return Array.from(new Set(names));
  }, [partnerFirstName, ownerFirstName]);

  const handleLanternSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = wishText.trim();
    if (!cleaned) return;
    onReleaseLantern(senderName.trim() || partnerFirstName, cleaned.slice(0, 280), lanternGlow);
    setWishText('');
    setFeedback('Your lantern is drifting into the sky.');
    window.setTimeout(() => setFeedback(''), 3200);
  };

  const handleSparkleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sparkleText.trim();
    if (!cleaned) return;
    onSendSparkle(senderName.trim() || partnerFirstName, cleaned.slice(0, 240), sparkleGlow);
    setSparkleText('');
    setFeedback('Sparkle sent across the sky.');
    window.setTimeout(() => setFeedback(''), 3200);
  };

  const handleQuickWhisper = (msg: string) => {
    onSendSparkle(senderName.trim() || partnerFirstName, msg, sparkleGlow);
    setFeedback(`Sent “${msg}” across the stars.`);
    window.setTimeout(() => setFeedback(''), 3200);
  };

  return (
    <aside
      role="dialog"
      aria-label="Wish lanterns and sparkles"
      className="glass-surface animate-slide-up fixed inset-x-3 bottom-3 z-30 flex max-h-[86dvh] flex-col overflow-hidden rounded-2xl px-5 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] pt-5 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:top-[76px] sm:max-h-[calc(100dvh-100px)] sm:w-[400px] sm:p-6"
    >
      <div className="flex shrink-0 items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[32px] font-medium leading-none text-[#fff8ee]">
            Wishes &amp; Sparkles
          </h2>
          <p className="mt-1.5 text-[12px] text-[#cbbda9]">
            Float New Year lanterns or send a live shooting star.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close wishes panel"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#fff0d4]/14 text-[#e5d9c9]/80 transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-4 grid shrink-0 grid-cols-2 gap-1.5 rounded-xl border border-[#fff0d4]/10 bg-[#090c19]/50 p-1">
        <button
          type="button"
          onClick={() => setTab('lanterns')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-[12px] font-medium transition-colors ${
            tab === 'lanterns'
              ? 'bg-[#f2d091]/20 text-[#fff6e5]'
              : 'text-[#cbbda9] hover:text-[#fff8ee]'
          }`}
        >
          <Flame className="h-3.5 w-3.5 text-[#f2d091]" />
          <span>Wish Lanterns</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('sparkles')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-[12px] font-medium transition-colors ${
            tab === 'sparkles'
              ? 'bg-[#f6a8c0]/20 text-[#fff6e5]'
              : 'text-[#cbbda9] hover:text-[#fff8ee]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 text-[#f6a8c0]" />
          <span>Sparkles</span>
        </button>
      </div>

      {/* Scrollable body so short phones never squish the list to a tiny strip */}
      <div className="starlight-scrollbar mt-3.5 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
      {/* Shared sender name selector */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] tracking-[0.02em] text-[#b9ab98]">From</span>
        <div className="flex items-center gap-1.5">
          {nameChoices.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setSenderName(n)}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                senderName === n
                  ? 'border border-[#f2d091]/60 bg-[#f2d091]/18 text-[#fff6e5]'
                  : 'border border-[#fff0d4]/14 text-[#cfc2b1] hover:border-[#fff0d4]/30 hover:text-[#fff8ee]'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <p role="status" className="mt-2.5 text-center text-[12px] text-[#f2d091]">
          {feedback}
        </p>
      )}

      {tab === 'lanterns' ? (
        <div className="mt-3.5 flex flex-col">
          <form onSubmit={handleLanternSubmit} className="space-y-3">
            <label htmlFor="lantern-wish-input" className="sr-only">
              Write a wish to release into the sky
            </label>
            <textarea
              id="lantern-wish-input"
              rows={2}
              maxLength={280}
              value={wishText}
              onChange={(e) => setWishText(e.target.value)}
              placeholder="Write a wish for 2027..."
              className="w-full resize-none rounded-xl border border-[#fff0d4]/14 bg-[#090c19]/80 px-3.5 py-2.5 text-[13px] leading-relaxed text-[#fff8ee] placeholder:text-[#9c8e7c]"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {LANTERN_GLOW_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-label={`${opt.label} lantern glow`}
                    onClick={() => setLanternGlow(opt.id)}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border transition-transform ${
                      lanternGlow === opt.id
                        ? 'scale-110 border-[#fff8ee]'
                        : 'border-white/20 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full"
                      style={{ backgroundColor: opt.color }}
                    />
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={!wishText.trim()}
                className="flex items-center gap-1.5 rounded-full bg-[#f2d091] px-4 py-2 text-[12px] font-medium text-[#18120c] transition-opacity hover:opacity-92 disabled:opacity-45"
              >
                <Flame className="h-3.5 w-3.5" />
                <span>Release Lantern</span>
              </button>
            </div>
          </form>

          <div className="mt-4 divide-y divide-[#fff0d4]/10">
            {lanterns.length > 0 ? (
              lanterns.map((item) => (
                <article key={item.id} className="group py-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#f2d091] tabular-nums">
                    <span className="flex items-center gap-1.5 truncate">
                      <span
                        className="inline-block h-2 w-2 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            item.glow === 'rose'
                              ? '#f6a8c0'
                              : item.glow === 'pearl'
                                ? '#fff4e4'
                                : '#f8d278',
                        }}
                      />
                      <span className="font-medium text-[#fff4de]">{item.authorName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#cbbda9]">{formatRitualTimestamp(item.createdAt, now)}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteLantern(item.id)}
                      aria-label={`Remove wish by ${item.authorName}`}
                      className="shrink-0 p-1 text-[#b8aa96]/70 opacity-70 transition-colors hover:text-[#ffadb8] hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectLantern?.(item.id)}
                    className="font-display mt-1 block w-full text-left text-[19px] leading-snug text-[#fff8ee] transition-colors hover:text-[#ffeac2]"
                  >
                    “{item.wish}”
                  </button>
                </article>
              ))
            ) : (
              <p className="py-8 text-center text-[13px] text-[#b8aa96]">
                Release your first lantern into the twilight sky.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-3.5 flex flex-col">
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {QUICK_WHISPERS.map((msg) => (
              <button
                key={msg}
                type="button"
                onClick={() => handleQuickWhisper(msg)}
                className="rounded-full border border-[#fff0d4]/14 bg-white/[0.03] px-3 py-1 text-[11px] text-[#f2e8da] transition-colors hover:border-[#f6a8c0]/55 hover:bg-[#f6a8c0]/14 hover:text-[#fff8ee]"
              >
                {msg}
              </button>
            ))}
          </div>

          <form onSubmit={handleSparkleSubmit} className="space-y-3">
            <label htmlFor="sparkle-message-input" className="sr-only">
              Write a whisper note to send as a shooting star
            </label>
            <textarea
              id="sparkle-message-input"
              rows={2}
              maxLength={240}
              value={sparkleText}
              onChange={(e) => setSparkleText(e.target.value)}
              placeholder="Write a sweet whisper..."
              className="w-full resize-none rounded-xl border border-[#fff0d4]/14 bg-[#090c19]/80 px-3.5 py-2.5 text-[13px] leading-relaxed text-[#fff8ee] placeholder:text-[#9c8e7c]"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {SPARKLE_GLOW_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-label={`${opt.label} sparkle glow`}
                    onClick={() => setSparkleGlow(opt.id)}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border transition-transform ${
                      sparkleGlow === opt.id
                        ? 'scale-110 border-[#fff8ee]'
                        : 'border-white/20 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full"
                      style={{ backgroundColor: opt.color }}
                    />
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={!sparkleText.trim()}
                className="flex items-center gap-1.5 rounded-full bg-[#f6a8c0] px-4 py-2 text-[12px] font-medium text-[#1c1016] transition-opacity hover:opacity-92 disabled:opacity-45"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send Sparkle</span>
              </button>
            </div>
          </form>

          <div className="mt-4 divide-y divide-[#fff0d4]/10">
            {sparkles.length > 0 ? (
              sparkles.map((item) => (
                <article key={item.id} className="group py-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
                    <span className="flex items-center gap-1.5 truncate">
                      <span
                        className="inline-block h-2 w-2 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            item.glow === 'rose'
                              ? '#f6a8c0'
                              : item.glow === 'pearl'
                                ? '#fff4e4'
                                : item.glow === 'lavender'
                                  ? '#ccb8f8'
                                  : '#f8d278',
                        }}
                      />
                      <span className="font-medium text-[#fff4de]">{item.senderName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#cbbda9]">{formatRitualTimestamp(item.createdAt, now)}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteSparkle(item.id)}
                      aria-label={`Remove sparkle from ${item.senderName}`}
                      className="shrink-0 p-1 text-[#b8aa96]/70 opacity-70 transition-colors hover:text-[#ffadb8] hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#f2e8da]">
                    {item.message}
                  </p>
                </article>
              ))
            ) : (
              <p className="py-8 text-center text-[13px] text-[#b8aa96]">
                Send a sparkle to leave a timestamped whisper across the sky.
              </p>
            )}
          </div>
        </div>
      )}
      </div>

      <p className="mt-3 shrink-0 border-t border-[#fff0d4]/10 pt-2.5 text-center text-[11px] text-[#b9ab98]">
        {isCloudSynced
          ? 'Syncing live between Durga & Advait.'
          : 'Saved on this device — sign in under Personalize to sync live.'}
      </p>
    </aside>
  );
}
