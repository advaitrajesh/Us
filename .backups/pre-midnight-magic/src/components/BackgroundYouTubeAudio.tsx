import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export interface BackgroundAudioHandle {
  play: () => void;
  pause: () => void;
}

interface BackgroundYouTubeAudioProps {
  videoId: string;
  shouldPlay: boolean;
  onPlaybackChange: (isPlaying: boolean) => void;
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  unMute: () => void;
  setVolume: (vol: number) => void;
  seekTo?: (seconds: number, allowSeekAhead?: boolean) => void;
  getPlayerState?: () => number;
  getIframe?: () => HTMLIFrameElement;
  loadVideoById: (videoId: string) => void;
  cueVideoById: (videoId: string) => void;
  destroy: () => void;
}

interface YTPlayerEvent {
  data: number;
  target: YTPlayer;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      height?: string | number;
      width?: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayer }) => void;
        onStateChange?: (event: YTPlayerEvent) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayer;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window'));
  }
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YTNamespace>((resolve) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      if (window.YT) resolve(window.YT);
    };

    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return apiPromise;
}

function tryStartPlayback(player: YTPlayer) {
  try {
    player.unMute();
    player.setVolume(72);
    player.playVideo();
  } catch {
    // Browser may block unmuted autoplay until first interaction
  }
}

/**
 * Plays a YouTube track strictly as invisible background audio via YouTube's official
 * IFrame Player API — zero visible video box or frame over the twilight canvas.
 */
export const BackgroundYouTubeAudio = forwardRef<BackgroundAudioHandle, BackgroundYouTubeAudioProps>(
  function BackgroundYouTubeAudio({ videoId, shouldPlay, onPlaybackChange }, ref) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const playerRef = useRef<YTPlayer | null>(null);
    const readyRef = useRef(false);
    const desiredPlayRef = useRef(shouldPlay);
    const pendingPlayRef = useRef(false);
    const loadedIdRef = useRef(videoId);
    const onPlaybackChangeRef = useRef(onPlaybackChange);

    desiredPlayRef.current = shouldPlay;
    onPlaybackChangeRef.current = onPlaybackChange;

    useImperativeHandle(ref, () => ({
      play: () => {
        desiredPlayRef.current = true;
        if (readyRef.current && playerRef.current) {
          pendingPlayRef.current = false;
          tryStartPlayback(playerRef.current);
        } else {
          pendingPlayRef.current = true;
        }
      },
      pause: () => {
        desiredPlayRef.current = false;
        pendingPlayRef.current = false;
        if (readyRef.current && playerRef.current) {
          try {
            playerRef.current.pauseVideo();
          } catch {
            // Ignore pause race
          }
        }
      },
    }));

    // Initialize hidden YouTube background player once per mount
    useEffect(() => {
      if (!videoId || !mountRef.current) return;
      let cancelled = false;
      const hostEl = mountRef.current;

      void loadYouTubeIframeApi().then((YT) => {
        if (cancelled || !hostEl) return;
        const inner = document.createElement('div');
        hostEl.innerHTML = '';
        hostEl.appendChild(inner);

        const player = new YT.Player(inner, {
          height: '200',
          width: '200',
          videoId,
          playerVars: {
            autoplay: desiredPlayRef.current ? 1 : 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            loop: 1,
            playlist: videoId,
            origin: typeof window !== 'undefined' ? window.location.origin : '',
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              readyRef.current = true;
              loadedIdRef.current = videoId;
              try {
                event.target.getIframe?.()?.setAttribute('allow', 'autoplay; encrypted-media');
              } catch {
                // Ignore attribute race
              }
              if (desiredPlayRef.current || pendingPlayRef.current) {
                pendingPlayRef.current = false;
                tryStartPlayback(event.target);
                window.setTimeout(() => {
                  if (cancelled) return;
                  const state = event.target.getPlayerState?.();
                  if (state !== YT.PlayerState.PLAYING && state !== YT.PlayerState.BUFFERING) {
                    onPlaybackChangeRef.current(false);
                  }
                }, 1400);
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === YT.PlayerState.ENDED) {
                try {
                  event.target.seekTo?.(0, true);
                } catch {
                  // Ignore seek race
                }
                tryStartPlayback(event.target);
              } else if (event.data === YT.PlayerState.PLAYING) {
                onPlaybackChangeRef.current(true);
              } else if (event.data === YT.PlayerState.PAUSED) {
                onPlaybackChangeRef.current(false);
              }
            },
            onError: () => {
              if (!cancelled) onPlaybackChangeRef.current(false);
            },
          },
        });

        playerRef.current = player;
      });

      return () => {
        cancelled = true;
        readyRef.current = false;
        try {
          playerRef.current?.destroy();
        } catch {
          // Ignore teardown error
        }
        playerRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Switch track cleanly if user saves a different YouTube song in Personalize
    useEffect(() => {
      if (!readyRef.current || !playerRef.current || !videoId) return;
      if (loadedIdRef.current === videoId) return;
      loadedIdRef.current = videoId;
      try {
        if (desiredPlayRef.current) {
          playerRef.current.loadVideoById(videoId);
          window.setTimeout(() => {
            if (playerRef.current && desiredPlayRef.current) {
              tryStartPlayback(playerRef.current);
            }
          }, 250);
        } else {
          playerRef.current.cueVideoById(videoId);
        }
      } catch {
        // Ignore load race
      }
    }, [videoId]);

    // Keep playback synced when shouldPlay prop changes
    useEffect(() => {
      if (!readyRef.current || !playerRef.current) return;
      try {
        if (shouldPlay) {
          tryStartPlayback(playerRef.current);
        } else {
          playerRef.current.pauseVideo();
        }
      } catch {
        // Ignore browser autoplay guard
      }
    }, [shouldPlay]);

    return (
      <div
        ref={mountRef}
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-0 h-px w-px overflow-hidden opacity-[0.001]"
      />
    );
  }
);
