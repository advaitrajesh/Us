import { useEffect } from 'react';
import { Moon, X } from 'lucide-react';

interface MoonNoteModalProps {
  note: string;
  partnerFirstName: string;
  onClose: () => void;
}

export function MoonNoteModal({ note, partnerFirstName, onClose }: MoonNoteModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#050712]/66 p-4"
      onClick={onClose}
    >
      <article
        role="dialog"
        aria-label="Secret moon note"
        onClick={(e) => e.stopPropagation()}
        className="glass-surface starlight-scrollbar animate-slide-up relative max-h-[86dvh] w-full max-w-[440px] overflow-y-auto overscroll-contain rounded-2xl p-7 pb-[max(1.75rem,env(safe-area-inset-bottom,0px))] text-center sm:p-9"
      >
        {/* Soft silver moonlight halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-48 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255, 246, 224, 0.22) 0%, rgba(0,0,0,0) 72%)',
          }}
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close secret moon note"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#fff0d4]/14 text-[#e5d9c9]/80 transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative flex flex-col items-center">
          <span
            aria-hidden="true"
            className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#fff4d8]/22 bg-[#fff4d8]/[0.06]"
          >
            <Moon className="h-5 w-5 text-[#fff4dc]" />
          </span>

          <p className="text-[11px] font-medium tracking-[0.08em] text-[#f2d091]">
            Secret Under the Moon · For {partnerFirstName}
          </p>

          <p className="font-display mt-4 text-[25px] leading-[1.35] text-[#fffaf2] sm:text-[27px]">
            “{note}”
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-7 rounded-full border border-[#f2d091]/40 bg-[#f2d091]/14 px-6 py-2 text-[12px] font-medium text-[#ffebc2] transition-colors hover:bg-[#f2d091]/24"
          >
            Back to the Stars
          </button>
        </div>
      </article>
    </div>
  );
}
