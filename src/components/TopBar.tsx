import type { ViewMode } from '../types';

interface TopBarProps {
  brandTitle: string;
  activeView: ViewMode;
  isReplaying: boolean;
  onSelectView: (view: ViewMode) => void;
  onOpenLetter: () => void;
  onToggleReplay: () => void;
}

export function TopBar({
  brandTitle,
  activeView,
  isReplaying,
  onSelectView,
  onOpenLetter,
  onToggleReplay,
}: TopBarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-4 bg-gradient-to-b from-[#070914]/72 via-[#070914]/28 to-transparent px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top,0px))] sm:gap-8 sm:px-8">
      {/* Zone 1: Single-element display wordmark */}
      <button
        type="button"
        onClick={() => onSelectView('tree')}
        className="font-display shrink-0 whitespace-nowrap text-[24px] font-medium tracking-[0.01em] text-[#fff8ee] transition-opacity hover:opacity-85 sm:text-[26px]"
      >
        {brandTitle}
      </button>

      {/* Zone 2: Clean single-line text navigation links */}
      <nav
        aria-label="Primary"
        className="hidden items-center gap-7 text-[13px] font-normal tracking-[0.02em] text-[#e5d9c9]/80 md:flex"
      >
        <button
          type="button"
          onClick={() => onSelectView('tree')}
          className={`shrink-0 whitespace-nowrap pb-0.5 transition-colors ${
            activeView === 'tree'
              ? 'border-b border-[#f2d091]/80 text-[#fff8ee]'
              : 'border-b border-transparent hover:text-[#fff8ee]'
          }`}
        >
          Tree
        </button>
        <button
          type="button"
          onClick={() => onSelectView('milestones')}
          className={`shrink-0 whitespace-nowrap pb-0.5 transition-colors ${
            activeView === 'milestones'
              ? 'border-b border-[#f2d091]/80 text-[#fff8ee]'
              : 'border-b border-transparent hover:text-[#fff8ee]'
          }`}
        >
          Milestones
        </button>
        <button
          type="button"
          onClick={() => onSelectView('memories')}
          className={`shrink-0 whitespace-nowrap pb-0.5 transition-colors ${
            activeView === 'memories'
              ? 'border-b border-[#f2d091]/80 text-[#fff8ee]'
              : 'border-b border-transparent hover:text-[#fff8ee]'
          }`}
        >
          Memories
        </button>
        <button
          type="button"
          onClick={() => onSelectView('wishes')}
          className={`shrink-0 whitespace-nowrap pb-0.5 transition-colors ${
            activeView === 'wishes'
              ? 'border-b border-[#f2d091]/80 text-[#fff8ee]'
              : 'border-b border-transparent hover:text-[#fff8ee]'
          }`}
        >
          Wishes
        </button>
        <button
          type="button"
          onClick={onOpenLetter}
          className="shrink-0 whitespace-nowrap border-b border-transparent pb-0.5 transition-colors hover:text-[#fff8ee]"
        >
          Letter
        </button>
      </nav>

      {/* Zone 3: Single primary action */}
      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={onToggleReplay}
          className="shrink-0 whitespace-nowrap rounded-full border border-[#f2d091]/40 bg-[#f2d091]/14 px-4 py-2 text-[12px] font-medium tracking-[0.02em] text-[#fff6e5] backdrop-blur-md transition-all duration-150 hover:border-[#f2d091]/70 hover:bg-[#f2d091]/24 sm:px-5 sm:text-[13px]"
        >
          {isReplaying ? 'Show Full Tree' : 'Watch Us Grow'}
        </button>
      </div>
    </header>
  );
}
