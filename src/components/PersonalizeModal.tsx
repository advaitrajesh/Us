import { useEffect, useState } from 'react';
import { Cloud, Download, LogOut, RotateCcw, Sparkles, UserPlus, X } from 'lucide-react';
import type { CloudRole } from '../lib/cloudSync';
import type { CoupleProfile, MemoryEntry, SkyThemeId } from '../types';
import { DEFAULT_START_DATE, isValidDateKey } from '../utils/dateUtils';
import { extractYouTubeVideoId } from '../utils/songEmbed';
import { DEFAULT_PROFILE, exportKeepsakeJson, sanitizeExternalUrl } from '../utils/storage';

interface PersonalizeModalProps {
  profile: CoupleProfile;
  memories: Record<number, MemoryEntry>;
  cloudUserEmail: string | null;
  cloudRole: CloudRole | null;
  cloudBusy: boolean;
  invitedEmail: string;
  cloudMessage: string;
  cloudError: string;
  onCloudSignIn: () => void;
  onCloudSignOut: () => void;
  onEnableCloud: () => void;
  onJoinAsPartner: () => void;
  onSaveInvite: (email: string) => void;
  onSaveProfile: (profile: CoupleProfile) => void;
  liveSkyEnabled: boolean;
  liveSkyLabel: string;
  specialDateLabel: string | null;
  onToggleLiveSky: (enabled: boolean) => void;
  midnightSealEnabled: boolean;
  onToggleMidnightSeal: (enabled: boolean) => void;
  weatherSyncEnabled: boolean;
  weatherLabel: string;
  weatherBusy: boolean;
  weatherError: string;
  onToggleWeatherSync: (enabled: boolean) => void;
  moonNote: string;
  onSaveMoonNote: (note: string) => void;
  onTestFireworks: () => void;
  onPreviewReveal: () => void;
  onClose: () => void;
}

const SKY_OPTIONS: Array<{ id: SkyThemeId; label: string; swatch: string }> = [
  {
    id: 'midnight-rose',
    label: 'Midnight Rose',
    swatch: 'linear-gradient(135deg, #241936, #f4b6c9)',
  },
  {
    id: 'starlight-gold',
    label: 'Starlight Gold',
    swatch: 'linear-gradient(135deg, #211c19, #f7cf7d)',
  },
  {
    id: 'aurora-pearl',
    label: 'Aurora Pearl',
    swatch: 'linear-gradient(135deg, #132838, #c4e8f4)',
  },
];

export function PersonalizeModal({
  profile,
  memories,
  cloudUserEmail,
  cloudRole,
  cloudBusy,
  invitedEmail,
  cloudMessage,
  cloudError,
  onCloudSignIn,
  onCloudSignOut,
  onEnableCloud,
  onJoinAsPartner,
  onSaveInvite,
  onSaveProfile,
  liveSkyEnabled,
  liveSkyLabel,
  specialDateLabel,
  onToggleLiveSky,
  midnightSealEnabled,
  onToggleMidnightSeal,
  weatherSyncEnabled,
  weatherLabel,
  weatherBusy,
  weatherError,
  onToggleWeatherSync,
  moonNote,
  onSaveMoonNote,
  onTestFireworks,
  onPreviewReveal,
  onClose,
}: PersonalizeModalProps) {
  const [draft, setDraft] = useState<CoupleProfile>(profile);
  const [moonNoteDraft, setMoonNoteDraft] = useState(moonNote);
  const [dateError, setDateError] = useState('');
  const [songError, setSongError] = useState('');
  const [inviteDraft, setInviteDraft] = useState(invitedEmail);

  useEffect(() => {
    setMoonNoteDraft(moonNote);
  }, [moonNote]);

  useEffect(() => {
    setInviteDraft(invitedEmail);
  }, [invitedEmail]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidDateKey(draft.startDate)) {
      setDateError('Please enter a valid start date.');
      return;
    }
    const ytId = draft.songUrl.trim() ? extractYouTubeVideoId(draft.songUrl) : null;
    const cleanUrl = ytId
      ? `https://www.youtube.com/watch?v=${ytId}`
      : draft.songUrl.trim()
        ? sanitizeExternalUrl(draft.songUrl)
        : '';
    if (draft.songUrl.trim() && !cleanUrl) {
      setSongError('Please paste a valid YouTube link (or embed snippet).');
      return;
    }
    setDateError('');
    setSongError('');
    onSaveProfile({
      ...draft,
      title: draft.title.trim() || DEFAULT_PROFILE.title,
      names: draft.names.trim() || DEFAULT_PROFILE.names,
      partnerFullName: draft.partnerFullName.trim() || DEFAULT_PROFILE.partnerFullName,
      revealTitle: draft.revealTitle.trim() || DEFAULT_PROFILE.revealTitle,
      letterGreeting: draft.letterGreeting.trim() || DEFAULT_PROFILE.letterGreeting,
      letterSignOff: draft.letterSignOff.trim() || DEFAULT_PROFILE.letterSignOff,
      songUrl: cleanUrl,
    });
    onSaveMoonNote(moonNoteDraft);
    onClose();
  };

  const handleExport = () => {
    const json = exportKeepsakeJson(draft, memories);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'our-twinkling-tree-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#050712]/74 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-[max(0.75rem,env(safe-area-inset-top,0px))] sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Personalize tree settings"
        onClick={(e) => e.stopPropagation()}
        className="glass-surface animate-slide-up flex max-h-[90dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#fff0d4]/10 px-5 pb-4 pt-5 sm:px-8 sm:pt-7">
          <div className="min-w-0">
            <h2 className="font-display text-[32px] font-medium leading-none text-[#fff8ee]">
              Personalize
            </h2>
            <p className="mt-1.5 text-[12px] text-[#cbbda9]">
              Tailor names, reveal screen, song link, and sky light.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close personalize modal"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#fff0d4]/14 text-[#e5d9c9]/80 transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="starlight-scrollbar flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] pt-5 sm:px-8 sm:pb-8">
        {/* Shared Cloud Sync section (outside form submit so actions run cleanly) */}
        <section
          aria-label="Shared cloud sync"
          className="rounded-xl border border-[#f2d091]/20 bg-white/[0.03] p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[13px] font-medium text-[#fff4de]">
                <Cloud className="h-4 w-4 shrink-0 text-[#f2d091]" />
                <span>Shared Cloud Sync</span>
              </div>
              <p className="mt-1 text-[12px] leading-relaxed text-[#cbbda9]">
                {!cloudUserEmail &&
                  'Sign in with Google to save and edit this tree together on both phones.'}
                {cloudUserEmail && !cloudRole &&
                  `Signed in as ${cloudUserEmail}. Start your shared tree or join an invited one.`}
                {cloudUserEmail && cloudRole === 'owner' &&
                  `Synced live as owner (${cloudUserEmail}). Both of you can edit leaves and notes.`}
                {cloudUserEmail && cloudRole === 'partner' &&
                  `Connected live as partner (${cloudUserEmail}). Every note saves for both of you.`}
              </p>
            </div>
            {cloudUserEmail && (
              <button
                type="button"
                disabled={cloudBusy}
                onClick={onCloudSignOut}
                className="flex shrink-0 items-center gap-1 rounded-full border border-[#fff0d4]/16 px-3 py-1.5 text-[11px] text-[#e5d9c9] transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee] disabled:opacity-50"
              >
                <LogOut className="h-3 w-3" />
                <span>Sign out</span>
              </button>
            )}
          </div>

          {!cloudUserEmail && (
            <button
              type="button"
              disabled={cloudBusy}
              onClick={onCloudSignIn}
              className="mt-3 rounded-full bg-[#f2d091] px-4 py-2 text-[12px] font-medium text-[#18120c] transition-opacity hover:opacity-92 disabled:opacity-50"
            >
              {cloudBusy ? 'Connecting...' : 'Sign in with Google'}
            </button>
          )}

          {cloudUserEmail && !cloudRole && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={cloudBusy}
                onClick={onEnableCloud}
                className="rounded-full bg-[#f2d091] px-4 py-2 text-[12px] font-medium text-[#18120c] transition-opacity hover:opacity-92 disabled:opacity-50"
              >
                {cloudBusy ? 'Setting up...' : 'Enable Shared Cloud Sync'}
              </button>
              <button
                type="button"
                disabled={cloudBusy}
                onClick={onJoinAsPartner}
                className="rounded-full border border-[#f2d091]/35 px-4 py-2 text-[12px] text-[#ffebc2] transition-colors hover:bg-[#f2d091]/12 disabled:opacity-50"
              >
                Join Partner&apos;s Tree
              </button>
            </div>
          )}

          {cloudUserEmail && cloudRole === 'owner' && (
            <div className="mt-3.5 space-y-2 border-t border-[#fff0d4]/10 pt-3">
              <label htmlFor="pref-invite" className="block text-[11px] text-[#d8cbb9]">
                Invite partner by Gmail (lets her read &amp; edit too)
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="pref-invite"
                  type="email"
                  placeholder="partner@gmail.com"
                  value={inviteDraft}
                  onChange={(e) => setInviteDraft(e.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 px-3 py-2 text-[13px] text-[#fff8ee] placeholder:text-[#9c8e7c]"
                />
                <button
                  type="button"
                  disabled={cloudBusy || !inviteDraft.trim()}
                  onClick={() => onSaveInvite(inviteDraft)}
                  className="flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#f2d091]/40 bg-[#f2d091]/14 px-4 py-2 text-[12px] font-medium text-[#fff4de] transition-colors hover:bg-[#f2d091]/24 disabled:opacity-50"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>{invitedEmail ? 'Update Invite' : 'Save Invite'}</span>
                </button>
              </div>
            </div>
          )}

          {cloudMessage && (
            <p className="mt-2.5 text-[12px] text-[#f2d091]">{cloudMessage}</p>
          )}
          {cloudError && (
            <p className="mt-2.5 text-[12px] text-[#ffadb8]">{cloudError}</p>
          )}
        </section>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Sky palette */}
          <div>
            <span className="mb-2 block text-[12px] font-medium text-[#d8cbb9]">
              Sky atmosphere
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {SKY_OPTIONS.map((opt) => {
                const active = draft.theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, theme: opt.id }))}
                    className={`rounded-xl border p-2.5 text-left transition-colors ${
                      active
                        ? 'border-[#f2d091]/70 bg-[#f2d091]/12 text-[#fff8ee]'
                        : 'border-[#fff0d4]/12 bg-white/[0.02] text-[#cfc2b1] hover:border-[#fff0d4]/30'
                    }`}
                  >
                    <div
                      className="mb-2 h-8 w-full rounded-lg"
                      style={{ background: opt.swatch }}
                    />
                    <span className="block truncate text-[12px] font-medium">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 space-y-2.5">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#fff0d4]/12 bg-white/[0.02] px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-[#fff4de]">Live Sky Sync</p>
                  <p className="truncate text-[11px] text-[#b9ab98]">
                    {liveSkyEnabled
                      ? specialDateLabel
                        ? `${liveSkyLabel} · ${specialDateLabel}`
                        : `Auto shifts with time of day (${liveSkyLabel})`
                      : 'Paused — always showing your chosen night theme'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={liveSkyEnabled}
                  aria-label="Toggle live sky sync"
                  onClick={() => onToggleLiveSky(!liveSkyEnabled)}
                  className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
                    liveSkyEnabled
                      ? 'border-[#f2d091]/60 bg-[#f2d091]/35'
                      : 'border-[#fff0d4]/18 bg-white/10'
                  }`}
                >
                  <span
                    className={`block h-4 w-4 rounded-full bg-[#fff8ee] transition-transform ${
                      liveSkyEnabled ? 'translate-x-5.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#fff0d4]/12 bg-white/[0.02] px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-[#fff4de]">Rain &amp; Weather Sync</p>
                  <p className="truncate text-[11px] text-[#b9ab98]">
                    {weatherBusy
                      ? 'Checking local sky...'
                      : weatherError
                        ? weatherError
                        : weatherSyncEnabled && weatherLabel
                          ? `Live local weather: ${weatherLabel}`
                          : 'Matches rain, mist, snow, or clear skies where you are'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={weatherSyncEnabled}
                  aria-label="Toggle rain and weather sync"
                  onClick={() => onToggleWeatherSync(!weatherSyncEnabled)}
                  className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
                    weatherSyncEnabled
                      ? 'border-[#f2d091]/60 bg-[#f2d091]/35'
                      : 'border-[#fff0d4]/18 bg-white/10'
                  }`}
                >
                  <span
                    className={`block h-4 w-4 rounded-full bg-[#fff8ee] transition-transform ${
                      weatherSyncEnabled ? 'translate-x-5.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#fff0d4]/12 bg-white/[0.02] px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-[#fff4de]">Midnight New Year&apos;s Seal</p>
                  <p className="truncate text-[11px] text-[#b9ab98]">
                    {midnightSealEnabled
                      ? 'Holds a live countdown until Jan 1, 2027 midnight'
                      : 'Opens right into the gift without the countdown lock'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={midnightSealEnabled}
                  aria-label="Toggle midnight New Year seal"
                  onClick={() => onToggleMidnightSeal(!midnightSealEnabled)}
                  className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
                    midnightSealEnabled
                      ? 'border-[#f2d091]/60 bg-[#f2d091]/35'
                      : 'border-[#fff0d4]/18 bg-white/10'
                  }`}
                >
                  <span
                    className={`block h-4 w-4 rounded-full bg-[#fff8ee] transition-transform ${
                      midnightSealEnabled ? 'translate-x-5.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pref-names" className="mb-1.5 block text-[12px] font-medium text-[#d8cbb9]">
                Your names
              </label>
              <input
                id="pref-names"
                type="text"
                value={draft.names}
                onChange={(e) => setDraft((prev) => ({ ...prev, names: e.target.value }))}
                className="w-full rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 px-3.5 py-2.5 text-[14px] text-[#fff8ee]"
              />
            </div>

            <div>
              <label htmlFor="pref-start" className="mb-1.5 block text-[12px] font-medium text-[#d8cbb9]">
                Together since
              </label>
              <input
                id="pref-start"
                type="date"
                value={draft.startDate}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, startDate: e.target.value }));
                  if (dateError) setDateError('');
                }}
                className="w-full rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 px-3.5 py-2.5 text-[14px] text-[#fff8ee]"
              />
              {dateError && <p className="mt-1 text-[12px] text-[#ffadb8]">{dateError}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pref-reveal" className="mb-1.5 block text-[12px] font-medium text-[#d8cbb9]">
                Reveal headline
              </label>
              <input
                id="pref-reveal"
                type="text"
                value={draft.revealTitle}
                onChange={(e) => setDraft((prev) => ({ ...prev, revealTitle: e.target.value }))}
                className="w-full rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 px-3.5 py-2.5 text-[14px] text-[#fff8ee]"
              />
            </div>

            <div>
              <label htmlFor="pref-kiss" className="mb-1.5 block text-[12px] font-medium text-[#d8cbb9]">
                First kiss date
              </label>
              <input
                id="pref-kiss"
                type="date"
                value={draft.firstKissDate}
                onChange={(e) => setDraft((prev) => ({ ...prev, firstKissDate: e.target.value }))}
                className="w-full rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 px-3.5 py-2.5 text-[14px] text-[#fff8ee]"
              />
            </div>
          </div>

          {/* Background song selector (accepts YouTube link or embed iframe) */}
          <div className="space-y-3 rounded-xl border border-[#fff0d4]/10 bg-white/[0.02] p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="block text-[12px] font-medium text-[#f2d091]">
                  Background Song (no video box)
                </span>
                <p className="mt-0.5 text-[11px] text-[#b9ab98]">
                  Paste any YouTube link or embed code. It loops softly in the background whenever the site opens.
                </p>
              </div>
              {draft.songUrl !== DEFAULT_PROFILE.songUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setDraft((prev) => ({
                      ...prev,
                      songTitle: DEFAULT_PROFILE.songTitle,
                      songArtist: DEFAULT_PROFILE.songArtist,
                      songUrl: DEFAULT_PROFILE.songUrl,
                    }));
                    setSongError('');
                  }}
                  className="shrink-0 text-[11px] text-[#f2d091] underline-offset-2 hover:underline"
                >
                  Use Iris
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                aria-label="Song title"
                placeholder="Song title"
                value={draft.songTitle}
                onChange={(e) => setDraft((prev) => ({ ...prev, songTitle: e.target.value }))}
                className="w-full rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 px-3 py-2 text-[13px] text-[#fff8ee] placeholder:text-[#9c8e7c]"
              />
              <input
                type="text"
                aria-label="Artist name"
                placeholder="Artist"
                value={draft.songArtist}
                onChange={(e) => setDraft((prev) => ({ ...prev, songArtist: e.target.value }))}
                className="w-full rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 px-3 py-2 text-[13px] text-[#fff8ee] placeholder:text-[#9c8e7c]"
              />
            </div>
            <input
              type="text"
              aria-label="Song link URL"
              placeholder="https://www.youtube.com/watch?v=68GO810RAEk or <iframe> embed"
              value={draft.songUrl}
              onChange={(e) => {
                setDraft((prev) => ({ ...prev, songUrl: e.target.value }));
                if (songError) setSongError('');
              }}
              className="w-full rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 px-3 py-2 text-[13px] text-[#fff8ee] placeholder:text-[#9c8e7c]"
            />
            {songError && <p className="text-[12px] text-[#ffadb8]">{songError}</p>}
          </div>

          <div>
            <label htmlFor="pref-greeting" className="mb-1.5 block text-[12px] font-medium text-[#d8cbb9]">
              Letter greeting
            </label>
            <input
              id="pref-greeting"
              type="text"
              value={draft.letterGreeting}
              onChange={(e) => setDraft((prev) => ({ ...prev, letterGreeting: e.target.value }))}
              className="w-full rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 px-3.5 py-2.5 text-[14px] text-[#fff8ee]"
            />
          </div>

          <div>
            <label htmlFor="pref-body" className="mb-1.5 block text-[12px] font-medium text-[#d8cbb9]">
              Love letter message
            </label>
            <textarea
              id="pref-body"
              rows={4}
              value={draft.letterBody}
              onChange={(e) => setDraft((prev) => ({ ...prev, letterBody: e.target.value }))}
              className="w-full resize-none rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 px-3.5 py-2.5 text-[14px] leading-relaxed text-[#fff8ee]"
            />
          </div>

          <div>
            <label htmlFor="pref-signoff" className="mb-1.5 block text-[12px] font-medium text-[#d8cbb9]">
              Sign-off
            </label>
            <input
              id="pref-signoff"
              type="text"
              value={draft.letterSignOff}
              onChange={(e) => setDraft((prev) => ({ ...prev, letterSignOff: e.target.value }))}
              className="w-full rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 px-3.5 py-2.5 text-[14px] text-[#fff8ee]"
            />
          </div>

          <div>
            <label htmlFor="pref-moon-note" className="mb-1.5 block text-[12px] font-medium text-[#d8cbb9]">
              Secret Moon Note <span className="font-normal text-[#b9ab98]">(unlocked by tapping the moon 3 times)</span>
            </label>
            <textarea
              id="pref-moon-note"
              rows={2}
              value={moonNoteDraft}
              onChange={(e) => setMoonNoteDraft(e.target.value)}
              className="w-full resize-none rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 px-3.5 py-2.5 text-[13px] leading-relaxed text-[#fff8ee]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#fff0d4]/10 pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onPreviewReveal();
                }}
                className="flex items-center gap-1.5 rounded-full border border-[#f2d091]/30 px-3.5 py-2 text-[12px] text-[#ffebc2] transition-colors hover:bg-[#f2d091]/14"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Preview Seal
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onTestFireworks();
                }}
                className="flex items-center gap-1.5 rounded-full border border-[#fff0d4]/18 px-3.5 py-2 text-[12px] text-[#e5d9c9] transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee]"
              >
                Fireworks
              </button>
              <button
                type="button"
                onClick={handleExport}
                className="flex items-center gap-1.5 rounded-full border border-[#fff0d4]/18 px-3.5 py-2 text-[12px] text-[#e5d9c9] transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee]"
              >
                <Download className="h-3.5 w-3.5" />
                Backup
              </button>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...DEFAULT_PROFILE,
                    startDate: DEFAULT_START_DATE,
                    theme: draft.theme,
                  })
                }
                className="flex items-center gap-1.5 rounded-full border border-[#fff0d4]/14 px-3.5 py-2 text-[12px] text-[#c7b9a6] transition-colors hover:text-[#fff8ee]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <button
              type="submit"
              className="rounded-full bg-[#f2d091] px-6 py-2.5 text-[13px] font-medium text-[#18120c] transition-opacity hover:opacity-92"
            >
              Save Changes
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
}
