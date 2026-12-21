import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  Info,
  Lock,
  Minus,
  Moon,
  Plus,
  Shapes,
  Shuffle,
  Sun,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DEFAULT_PALETTE_SLOTS,
  EXTRA_TIER_SEQUENCE,
  PaletteSlot,
  SavedPalette,
  TIER_LABELS,
  TextureMode,
  getContrastRatio,
  getGemById,
  getGemsByTier,
  getRelativeLuminance,
  shuffleSlots,
} from './data/gemstones';
import { SpecimenCollage, SpecimenCollageHandle } from './components/SpecimenCollage';
import { Toast } from './components/Toast';
import { playCrystalPair, playCrystalTap } from './utils/crystalSound';

const GemPickerDrawer = lazy(() =>
  import('./components/GemPickerDrawer').then((m) => ({ default: m.GemPickerDrawer }))
);
const ExportModal = lazy(() =>
  import('./components/ExportModal').then((m) => ({ default: m.ExportModal }))
);
const FavoritesDrawer = lazy(() =>
  import('./components/FavoritesDrawer').then((m) => ({ default: m.FavoritesDrawer }))
);

const STORAGE_KEYS = {
  slots: 'droozy.slots.v1',
  saved: 'droozy.saved.v1',
  texture: 'droozy.texture.v1',
  dark: 'droozy.dark.v1',
  sound: 'droozy.sound.v1',
};

function loadInitialSlots(): PaletteSlot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.slots);
    if (!raw) return DEFAULT_PALETTE_SLOTS;
    const parsed = JSON.parse(raw) as PaletteSlot[];
    if (Array.isArray(parsed) && parsed.length >= 3 && parsed.length <= 9) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PALETTE_SLOTS;
}

function loadInitialSaved(): SavedPalette[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.saved);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedPalette[];
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore storage errors
  }
  return [];
}

function loadInitialTexture(): TextureMode {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.texture);
    if (raw === 'rough' || raw === 'polished') return raw;
  } catch {
    // ignore
  }
  return 'rough';
}

function loadInitialDark(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.dark);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
  } catch {
    // ignore
  }
  return false;
}

function loadInitialSound(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.sound);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
  } catch {
    // ignore
  }
  return true;
}

export default function App() {
  const [slots, setSlots] = useState<PaletteSlot[]>(loadInitialSlots);
  const [savedPalettes, setSavedPalettes] = useState<SavedPalette[]>(loadInitialSaved);
  const [texture, setTexture] = useState<TextureMode>(loadInitialTexture);
  const [darkMode, setDarkMode] = useState<boolean>(loadInitialDark);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(loadInitialSound);
  const [layoutSeed, setLayoutSeed] = useState(0);
  const [pourNonce, setPourNonce] = useState(0);

  const [hoveredSlotId, setHoveredSlotId] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [copiedSlotId, setCopiedSlotId] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const infoRef = useRef<HTMLDivElement | null>(null);
  const infoBtnRef = useRef<HTMLButtonElement | null>(null);
  const collageRef = useRef<SpecimenCollageHandle | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!infoOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (infoRef.current && !infoRef.current.contains(e.target as Node)) {
        setInfoOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInfoOpen(false);
        infoBtnRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [infoOpen]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 1900);
  }, []);

  // Sync Tailwind v4 class-based dark mode on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(STORAGE_KEYS.dark, String(darkMode));
    } catch {
      // ignore
    }
  }, [darkMode]);

  // Derive dynamic page background & foreground directly from the White and Black mineral slots
  const whiteTierSlot =
    slots.find((s) => s.tier === 'white') ??
    slots.reduce((best, s) =>
      getRelativeLuminance(getGemById(s.gemId).hex) >
      getRelativeLuminance(getGemById(best.gemId).hex)
        ? s
        : best
    );
  const blackTierSlot =
    slots.find((s) => s.tier === 'black') ??
    slots.reduce((best, s) =>
      getRelativeLuminance(getGemById(s.gemId).hex) <
      getRelativeLuminance(getGemById(best.gemId).hex)
        ? s
        : best
    );

  const whiteHex = getGemById(whiteTierSlot.gemId).hex;
  const blackHex = getGemById(blackTierSlot.gemId).hex;
  const pageBg = darkMode ? blackHex : whiteHex;
  const preferredFg = darkMode ? whiteHex : blackHex;

  // Cross-browser WCAG contrast guard (more widely supported & brand-faithful than CSS contrast-color()):
  // keep the user's paired mineral text whenever it passes AA (>= 4.5:1), else pick the stronger neutral ink.
  const preferredContrast = getContrastRatio(pageBg, preferredFg);
  const darkFallback = '#141518';
  const lightFallback = '#F6F5F2';
  const pageFg =
    preferredContrast >= 4.5
      ? preferredFg
      : getContrastRatio(pageBg, darkFallback) >=
        getContrastRatio(pageBg, lightFallback)
      ? darkFallback
      : lightFallback;
  const effectiveDark = getRelativeLuminance(pageBg) < 0.2;

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--theme-bg', pageBg);
    root.style.setProperty('--theme-fg', pageFg);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', pageBg);
  }, [pageBg, pageFg]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.slots, JSON.stringify(slots));
    } catch {
      // ignore
    }
  }, [slots]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedPalettes));
    } catch {
      // ignore
    }
  }, [savedPalettes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.texture, texture);
    } catch {
      // ignore
    }
  }, [texture]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.sound, String(soundEnabled));
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  const handleCopy = useCallback(
    async (value: string, label: string) => {
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied ${label}`);
      } catch {
        showToast(`Could not copy ${label}`);
      }
    },
    [showToast]
  );

  const handleShuffle = useCallback(() => {
    setSlots((prev) => {
      const unlocked = prev.filter((s) => !s.locked).length;
      if (unlocked === 0) {
        showToast('All gemstones are locked');
        return prev;
      }
      return shuffleSlots(prev);
    });
    setLayoutSeed((s) => s + 1);
    setPourNonce((n) => n + 1);
  }, [showToast]);

  const handleShuffleShapes = useCallback(() => {
    setLayoutSeed((s) => s + 1);
    setPourNonce((n) => n + 1);
  }, []);

  const handleAddTier = useCallback(() => {
    setSlots((prev) => {
      if (prev.length >= 9) {
        showToast('Maximum of 9 gemstones');
        return prev;
      }
      const extraIndex = Math.max(0, prev.length - 6);
      const nextTier = EXTRA_TIER_SEQUENCE[extraIndex % EXTRA_TIER_SEQUENCE.length];
      const used = new Set(prev.map((s) => s.gemId));
      const pool = getGemsByTier(nextTier).filter((g) => !used.has(g.id));
      const pick = pool[Math.floor(Math.random() * pool.length)] ?? getGemsByTier(nextTier)[0];
      const newSlot: PaletteSlot = {
        slotId: `slot-extra-${Date.now()}`,
        tier: nextTier,
        label: `Accent (${TIER_LABELS[nextTier]})`,
        gemId: pick.id,
        locked: false,
      };
      // Insert just before the dark/black tail so luminance cadence stays natural
      const insertAt = Math.max(1, prev.length - 2);
      const next = [...prev];
      next.splice(insertAt, 0, newSlot);
      showToast(`Added ${pick.name}`);
      if (soundEnabled) playCrystalPair(texture);
      return next;
    });
  }, [showToast, soundEnabled, texture]);

  const handleRemoveTier = useCallback(() => {
    setSlots((prev) => {
      if (prev.length <= 3) {
        showToast('Minimum of 3 gemstones');
        return prev;
      }
      // Prefer removing an extra/accent slot first, otherwise last unlocked slot
      let removeIdx = -1;
      for (let i = prev.length - 1; i >= 0; i--) {
        if (prev[i].slotId.startsWith('slot-extra-')) {
          removeIdx = i;
          break;
        }
      }
      if (removeIdx === -1) {
        for (let i = prev.length - 1; i >= 0; i--) {
          if (!prev[i].locked) {
            removeIdx = i;
            break;
          }
        }
      }
      if (removeIdx === -1) removeIdx = prev.length - 1;
      const removed = prev[removeIdx];
      const gem = getGemById(removed.gemId);
      if (selectedSlotId === removed.slotId) setSelectedSlotId(null);
      showToast(`Removed ${gem.name}`);
      return prev.filter((_, i) => i !== removeIdx);
    });
  }, [selectedSlotId, showToast]);

  const handleToggleLock = useCallback((slotId: string) => {
    setSlots((prev) =>
      prev.map((s) => (s.slotId === slotId ? { ...s, locked: !s.locked } : s))
    );
  }, []);

  const handleSelectGem = useCallback(
    (slotId: string, gemId: string) => {
      setSlots((prev) =>
        prev.map((s) => (s.slotId === slotId ? { ...s, gemId } : s))
      );
      if (soundEnabled) playCrystalTap(texture);
    },
    [soundEnabled, texture]
  );

  const handleSetTexture = useCallback(
    (next: TextureMode) => {
      if (next === texture) return;
      setTexture(next);
      if (soundEnabled) playCrystalPair(next);
    },
    [texture, soundEnabled]
  );

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) playCrystalTap(texture, { isChip: true });
      return next;
    });
  }, [texture]);

  const handleResetDefault = useCallback(() => {
    setSlots(DEFAULT_PALETTE_SLOTS);
    setLayoutSeed(0);
    setPourNonce((n) => n + 1);
    setSelectedSlotId(null);
    showToast('Reset to default palette');
  }, [showToast]);

  const handleSaveFavorite = useCallback(
    (name: string) => {
      const entry: SavedPalette = {
        id: `pal-${Date.now()}`,
        name,
        createdAt: Date.now(),
        texture,
        slots: slots.map((s) => ({ ...s })),
      };
      setSavedPalettes((prev) => [entry, ...prev]);
      showToast(`Saved “${name}”`);
    },
    [slots, texture, showToast]
  );

  const handleLoadFavorite = useCallback(
    (palette: SavedPalette) => {
      setSlots(palette.slots.map((s) => ({ ...s })));
      setTexture(palette.texture);
      setLayoutSeed((s) => s + 1);
      setPourNonce((n) => n + 1);
      setFavoritesOpen(false);
      showToast(`Loaded “${palette.name}”`);
    },
    [showToast]
  );

  const handleRenderCollageImage = useCallback(
    async (opts: { includeLegend: boolean; transparent: boolean }) => {
      if (!collageRef.current) return null;
      return collageRef.current.renderCollageCanvas({
        bgHex: pageBg,
        fgHex: pageFg,
        includeLegend: opts.includeLegend,
        transparent: opts.transparent,
      });
    },
    [pageBg, pageFg]
  );

  const handleDeleteFavorite = useCallback(
    (id: string) => {
      setSavedPalettes((prev) => prev.filter((p) => p.id !== id));
      showToast('Removed saved palette');
    },
    [showToast]
  );

  // Convenient keyboard shortcuts when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const isTyping =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        Boolean(target?.isContentEditable);

      if (e.key === 'Escape') {
        setInfoOpen(false);
        setSelectedSlotId(null);
        setExportOpen(false);
        setFavoritesOpen(false);
        return;
      }

      if (isTyping || exportOpen || favoritesOpen) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const isInteractive = Boolean(
        target?.closest('button, a[href], [role="button"], [role="checkbox"], [role="switch"]')
      );

      if (e.code === 'Space') {
        if (isInteractive) return;
        e.preventDefault();
        handleShuffle();
      } else if (e.key === 's' || e.key === 'S') {
        handleShuffleShapes();
      } else if (e.key === 't' || e.key === 'T') {
        handleSetTexture(texture === 'polished' ? 'rough' : 'polished');
      } else if (e.key === 'd' || e.key === 'D') {
        setDarkMode((prev) => !prev);
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleSound();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleShuffle,
    handleShuffleShapes,
    handleSetTexture,
    handleToggleSound,
    texture,
    exportOpen,
    favoritesOpen,
  ]);

  const selectedSlot = selectedSlotId
    ? slots.find((s) => s.slotId === selectedSlotId) ?? null
    : null;

  return (
    <div
      className="theme-canvas relative min-h-screen w-full overflow-x-clip transition-colors duration-300"
      style={{
        ['--theme-bg' as string]: pageBg,
        ['--theme-fg' as string]: pageFg,
      }}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-neutral-950 focus:px-3.5 focus:py-2 focus:text-xs focus:font-medium focus:text-white focus:shadow-lg dark:focus:bg-neutral-100 dark:focus:text-neutral-950"
      >
        Skip to palette collage
      </a>

      {/* Subtle top-right studio utility actions */}
      <div className="absolute right-6 top-6 z-30 flex items-center gap-2.5 sm:gap-4 lg:right-10 lg:top-8">
        <button
          type="button"
          onClick={() => setFavoritesOpen(true)}
          title="Saved palettes"
          className="theme-muted inline-flex h-9 items-center gap-1.5 whitespace-nowrap text-[13px] font-medium transition-opacity hover:opacity-100"
          aria-label="Open saved palettes"
        >
          <Bookmark className="h-4 w-4" strokeWidth={1.75} />
          <span className="hidden sm:inline">Saved</span>
          {savedPalettes.length > 0 && (
            <span className="theme-subtle font-mono text-xs tabular-nums">
              {savedPalettes.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setExportOpen(true)}
          title="Export design tokens"
          className="theme-muted inline-flex h-9 items-center gap-1.5 whitespace-nowrap text-[13px] font-medium transition-opacity hover:opacity-100"
          aria-label="Export design tokens"
        >
          <Download className="h-4 w-4" strokeWidth={1.75} />
          <span className="hidden sm:inline">Export</span>
        </button>

        <button
          type="button"
          onClick={handleToggleSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Mute crystal sounds' : 'Unmute crystal sounds'}
          title={soundEnabled ? 'Sound on (M)' : 'Sound off (M)'}
          className={`theme-border theme-hover-soft flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
            soundEnabled ? '' : 'opacity-60'
          }`}
        >
          {soundEnabled ? (
            <Volume2 className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <VolumeX className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>

        <button
          type="button"
          onClick={() => setDarkMode((prev) => !prev)}
          className="theme-border theme-hover-soft flex h-9 w-9 items-center justify-center rounded-full border transition-colors"
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Light mode (D)' : 'Dark mode (D)'}
        >
          {darkMode ? (
            <Sun className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <Moon className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
      </div>

      {/* Main wireframe-faithful asymmetric layout */}
      <div className="flex min-h-screen w-full flex-col lg:flex-row">
        {/* Left column: Wordmark · Gemstone Rail · Minimal Controls */}
        <aside className="z-20 flex w-full shrink-0 flex-col justify-between px-6 pb-4 pt-6 lg:w-[320px] lg:px-10 lg:py-9 xl:w-[360px]">
          {/* Top-left brand mark + info popover */}
          <div ref={infoRef} className="relative flex w-fit items-center gap-2">
            <h1 className="m-0 leading-none">
              <button
                type="button"
                onClick={handleResetDefault}
                title="Reset to default mineral palette"
                className="whitespace-nowrap font-['Amarna',sans-serif] text-left text-[26px] font-bold leading-[30px] tracking-[0.015em] transition-opacity hover:opacity-70 lg:text-[30px]"
              >
                DROOZY
              </button>
            </h1>
            <button
              ref={infoBtnRef}
              type="button"
              onClick={() => setInfoOpen((open) => !open)}
              aria-label="About Droozy"
              aria-expanded={infoOpen}
              aria-controls="droozy-info-popover"
              className={`theme-subtle flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-opacity hover:opacity-100 ${
                infoOpen ? 'opacity-100' : 'opacity-80'
              }`}
            >
              <Info className="h-[15px] w-[15px]" strokeWidth={1.75} />
            </button>

            {infoOpen && (
              <div
                id="droozy-info-popover"
                role="region"
                aria-label="About Droozy"
                className="theme-border absolute left-0 top-full z-40 mt-2.5 w-[264px] rounded-xl border bg-[var(--theme-bg)] px-4 py-3 text-[13px] leading-[1.5] shadow-lg shadow-black/10 dark:shadow-black/40"
              >
                An experimental colour palette generator, inspired by lucky dip crystal confetti.
              </div>
            )}
          </div>

          {/* Vertically centered 6-tier gemstone rail */}
          <nav
            aria-label="Gemstone colour palette"
            className="my-8 flex flex-col gap-1 lg:my-0 lg:gap-1.5"
          >
            {slots.map((slot) => {
              const gem = getGemById(slot.gemId);
              const lum = getRelativeLuminance(gem.hex);
              const needsLightOutline = lum > 0.85;
              const needsDarkOutline = lum < 0.06;
              const isHighlighted =
                hoveredSlotId === slot.slotId || selectedSlotId === slot.slotId;
              const isDimmed =
                hoveredSlotId !== null && hoveredSlotId !== slot.slotId;

              return (
                <div
                  key={slot.slotId}
                  onMouseEnter={() => setHoveredSlotId(slot.slotId)}
                  onMouseLeave={() => setHoveredSlotId(null)}
                  className={`group flex items-center justify-between gap-2 rounded-lg py-1.5 pr-1 transition-opacity duration-150 ${
                    isDimmed ? 'opacity-45' : 'opacity-100'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedSlotId(slot.slotId)}
                    className="flex min-w-0 flex-1 items-center gap-3.5 text-left focus-visible:outline-offset-4"
                    aria-label={`${gem.name}, ${slot.label} tier, ${gem.hex}. Click to inspect or swap.`}
                  >
                    <span
                      className={`-mt-[4px] h-[18px] w-[18px] shrink-0 rounded-full border transition-transform duration-150 ${
                        isHighlighted ? 'scale-110' : ''
                      } ${
                        needsLightOutline
                          ? 'theme-border-strong'
                          : needsDarkOutline
                          ? 'theme-border-strong'
                          : 'theme-border'
                      }`}
                      style={{ backgroundColor: gem.hex }}
                    />
                    <span className="truncate text-[16px] font-normal tracking-[-0.005em]">
                      {gem.name}
                    </span>
                  </button>

                  {/* Quiet row actions revealed on hover/lock */}
                  <div
                    className={`flex shrink-0 items-center gap-1 transition-opacity duration-150 ${
                      slot.locked || isHighlighted
                        ? 'opacity-100'
                        : 'opacity-0 group-focus-within:opacity-100 group-hover:opacity-100'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(gem.hex, `${gem.name} (${gem.hex})`);
                        setCopiedSlotId(slot.slotId);
                        if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
                        copiedTimerRef.current = window.setTimeout(() => setCopiedSlotId(null), 1000);
                      }}
                      title={`Copy ${gem.hex}`}
                      aria-label={`Copy ${gem.hex}`}
                      className="theme-subtle flex h-7 w-7 items-center justify-center rounded-md transition-opacity hover:opacity-100"
                    >
                      {copiedSlotId === slot.slotId ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleLock(slot.slotId);
                      }}
                      aria-pressed={slot.locked}
                      title={slot.locked ? 'Unlock from shuffle' : 'Lock during shuffle'}
                      aria-label={slot.locked ? `Unlock ${gem.name}` : `Lock ${gem.name}`}
                      className={`flex h-7 w-7 items-center justify-center rounded-md transition-opacity ${
                        slot.locked
                          ? 'opacity-100'
                          : 'theme-subtle hover:opacity-100'
                      }`}
                    >
                      {slot.locked ? (
                        <Lock className="h-3.5 w-3.5" />
                      ) : (
                        <Unlock className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </nav>

          {/* Bottom-left minimal controls matching wireframe: Shuffle · + · − / Finish · Shuffle shapes */}
          <div className="flex flex-col gap-3 pt-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleShuffle}
                title="Shuffle colours & shapes (Space)"
                aria-label="Shuffle colours and shapes"
                className="theme-hover-soft flex h-10 w-10 items-center justify-center rounded-full transition-transform active:scale-95"
              >
                <Shuffle className="h-[22px] w-[22px]" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={handleAddTier}
                disabled={slots.length >= 9}
                title="Add gemstone tier"
                aria-label="Add gemstone tier"
                className="theme-hover-soft flex h-10 w-10 items-center justify-center rounded-full transition-transform active:scale-95 disabled:opacity-30"
              >
                <Plus className="h-[22px] w-[22px]" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={handleRemoveTier}
                disabled={slots.length <= 3}
                title="Remove gemstone tier"
                aria-label="Remove gemstone tier"
                className="theme-hover-soft flex h-10 w-10 items-center justify-center rounded-full transition-transform active:scale-95 disabled:opacity-30"
              >
                <Minus className="h-[22px] w-[22px]" strokeWidth={1.75} />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Rough / Smooth finish segmented switch */}
              <div
                role="group"
                aria-label="Gemstone texture finish"
                className="theme-surface-soft flex items-center gap-0.5 rounded-lg p-0.5"
              >
                <button
                  type="button"
                  onClick={() => handleSetTexture('rough')}
                  aria-pressed={texture === 'rough'}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                    texture === 'rough'
                      ? 'theme-pill-active'
                      : 'theme-muted hover:opacity-100'
                  }`}
                >
                  Rough
                </button>
                <button
                  type="button"
                  onClick={() => handleSetTexture('polished')}
                  aria-pressed={texture === 'polished'}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                    texture === 'polished'
                      ? 'theme-pill-active'
                      : 'theme-muted hover:opacity-100'
                  }`}
                >
                  Smooth
                </button>
              </div>

              <button
                type="button"
                onClick={handleShuffleShapes}
                title="Shuffle shapes only — keep colours (S)"
                aria-label="Shuffle shapes only"
                className="theme-border theme-hover-soft theme-muted inline-flex h-[32px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-medium transition-all hover:opacity-100 active:scale-95"
              >
                <Shapes className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Shapes</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Right / center hero stage: circular gemstone specimen collage */}
        <main
          id="main-content"
          tabIndex={-1}
          aria-label="Crystal specimen collage"
          className="relative flex flex-1 items-center justify-center px-4 pb-12 pt-4 focus:outline-none sm:px-8 lg:px-10 lg:py-8"
        >
          <SpecimenCollage
            ref={collageRef}
            slots={slots}
            texture={texture}
            darkMode={effectiveDark}
            hoveredSlotId={hoveredSlotId}
            selectedSlotId={selectedSlotId}
            layoutSeed={layoutSeed}
            soundEnabled={soundEnabled}
            pourNonce={pourNonce}
            onHoverSlot={setHoveredSlotId}
            onSelectSlot={setSelectedSlotId}
          />
        </main>
      </div>

      {/* Subtle bottom-right creator credit */}
      <a
        href="https://jododd.com"
        target="_blank"
        rel="noopener noreferrer"
        className="theme-subtle absolute bottom-5 right-6 z-20 text-[12px] font-normal tracking-[0.01em] underline decoration-transparent underline-offset-4 transition-colors duration-150 hover:text-[var(--theme-fg)] hover:decoration-current lg:bottom-8 lg:right-10"
      >
        Jo Dodd
      </a>

      {/* Drawers & Modals (lazy-loaded on first open) */}
      <Suspense fallback={null}>
        {selectedSlot && (
          <GemPickerDrawer
            slot={selectedSlot}
            texture={texture}
            darkMode={darkMode}
            canvasHex={pageBg}
            onClose={() => setSelectedSlotId(null)}
            onSelectGem={handleSelectGem}
            onToggleLock={handleToggleLock}
            onCopy={handleCopy}
          />
        )}

        {exportOpen && (
          <ExportModal
            open={exportOpen}
            slots={slots}
            texture={texture}
            onClose={() => setExportOpen(false)}
            onCopy={handleCopy}
            onNotify={showToast}
            onRenderImage={handleRenderCollageImage}
          />
        )}

        {favoritesOpen && (
          <FavoritesDrawer
            open={favoritesOpen}
            saved={savedPalettes}
            currentSlots={slots}
            onClose={() => setFavoritesOpen(false)}
            onSaveCurrent={handleSaveFavorite}
            onLoad={handleLoadFavorite}
            onDelete={handleDeleteFavorite}
          />
        )}
      </Suspense>

      <Toast message={toast} />
    </div>
  );
}
