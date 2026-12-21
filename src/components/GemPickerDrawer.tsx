import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Lock, Search, Unlock, X } from 'lucide-react';
import {
  GEMSTONES,
  PaletteSlot,
  TIER_LABELS,
  TextureMode,
  getContrastRatio,
  getGemById,
  getGemColourKeywords,
  getRelativeLuminance,
  hexToHsl,
  hexToOklch,
  hexToRgb,
} from '../data/gemstones';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { SpecimenCanvas } from './SpecimenCanvas';

interface GemPickerDrawerProps {
  slot: PaletteSlot | null;
  texture: TextureMode;
  darkMode: boolean;
  canvasHex?: string;
  onClose: () => void;
  onSelectGem: (slotId: string, gemId: string) => void;
  onToggleLock: (slotId: string) => void;
  onCopy: (value: string, label: string) => void;
}

export function GemPickerDrawer({
  slot,
  texture,
  darkMode,
  canvasHex: canvasHexProp,
  onClose,
  onSelectGem,
  onToggleLock,
  onCopy,
}: GemPickerDrawerProps) {
  const [scope, setScope] = useState<'tier' | 'all'>('tier');
  const [query, setQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const currentGem = slot ? getGemById(slot.gemId) : null;
  useDialogFocus(Boolean(slot && currentGem), dialogRef, closeBtnRef);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const filteredGems = useMemo(() => {
    if (!slot) return [];
    const base =
      scope === 'tier'
        ? GEMSTONES.filter((g) => g.tier === slot.tier)
        : GEMSTONES;
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return base;
    return base.filter((g) => {
      const name = g.name.toLowerCase();
      const formula = g.formula.toLowerCase();
      const luster = g.luster.toLowerCase();
      const tier = g.tier.toLowerCase();
      const colours = getGemColourKeywords(g);
      return tokens.every(
        (tok) =>
          name.includes(tok) ||
          formula.includes(tok) ||
          luster.includes(tok) ||
          tier.includes(tok) ||
          colours.some((c) => c.startsWith(tok))
      );
    });
  }, [slot, scope, query]);

  if (!slot || !currentGem) return null;

  const rgb = hexToRgb(currentGem.hex);
  const hsl = hexToHsl(currentGem.hex);
  const oklch = hexToOklch(currentGem.hex);
  const canvasHex = canvasHexProp ?? (darkMode ? '#0C0D0F' : '#FFFFFF');
  const contrast = getContrastRatio(currentGem.hex, canvasHex);

  const formats = [
    { key: 'hex', label: 'HEX', value: currentGem.hex },
    { key: 'rgb', label: 'RGB', value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { key: 'hsl', label: 'HSL', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
    {
      key: 'oklch',
      label: 'OKLCH',
      value: `oklch(${oklch.l} ${oklch.c} ${oklch.h})`,
    },
  ];

  const handleCopy = (key: string, label: string, value: string) => {
    onCopy(value, `${currentGem.name} ${label}`);
    setCopiedKey(key);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1200);
  };

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gem-picker-title"
    >
      {/* Subtle scrim */}
      <button
        type="button"
        aria-label="Close inspector"
        onClick={onClose}
        className="absolute inset-0 bg-neutral-950/20 backdrop-blur-[1px] transition-opacity dark:bg-black/45"
      />

      <aside className="relative z-10 flex h-full w-full max-w-[440px] flex-col border-l border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-[#111316]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 dark:border-neutral-800">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <span>{slot.label} tier</span>
              <span aria-hidden="true">·</span>
              <span>{texture === 'polished' ? 'Smooth' : 'Rough'}</span>
            </div>
            <h2
              id="gem-picker-title"
              className="truncate font-display text-xl font-bold tracking-tight text-neutral-950 dark:text-neutral-50"
            >
              {currentGem.name}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleLock(slot.slotId)}
              aria-pressed={slot.locked}
              aria-label={slot.locked ? 'Unlock gemstone' : 'Lock gemstone'}
              title={slot.locked ? 'Unlock from shuffle' : 'Lock during shuffle'}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                slot.locked
                  ? 'border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950'
                  : 'border-neutral-200 text-neutral-600 hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-neutral-500 dark:hover:text-white'
              }`}
            >
              {slot.locked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition-colors hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-neutral-500 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Large live specimen preview */}
          <div className="flex items-center gap-5 pb-5">
            <div
              className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-neutral-200/80 dark:border-neutral-800"
              style={{
                backgroundColor: darkMode
                  ? 'rgba(255,255,255,0.035)'
                  : 'rgba(0,0,0,0.025)',
              }}
            >
              <div className="h-24 w-24">
                <SpecimenCanvas
                  gem={currentGem}
                  habit={currentGem.visual.primaryHabit}
                  texture={texture}
                  seed={42}
                  size={240}
                  darkMode={darkMode}
                />
              </div>
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className={`h-4 w-4 rounded-full ${
                    getRelativeLuminance(currentGem.hex) > 0.85
                      ? 'border border-neutral-400/70'
                      : 'border border-black/10 dark:border-white/15'
                  }`}
                  style={{ backgroundColor: currentGem.hex }}
                />
                <span className="font-mono text-sm font-medium tabular-nums text-neutral-900 dark:text-neutral-100">
                  {currentGem.hex}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                {currentGem.note}
              </p>
              <div className="text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                Contrast vs canvas: {contrast.toFixed(2)}:1
              </div>
            </div>
          </div>

          {/* Mineralogical metadata */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-y border-neutral-200 py-4 text-xs dark:border-neutral-800">
            <div>
              <dt className="text-neutral-500 dark:text-neutral-400">Formula</dt>
              <dd className="mt-0.5 font-mono text-neutral-900 dark:text-neutral-100">
                {currentGem.formula}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500 dark:text-neutral-400">Mohs hardness</dt>
              <dd className="mt-0.5 tabular-nums text-neutral-900 dark:text-neutral-100">
                {currentGem.mohs}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500 dark:text-neutral-400">Luster</dt>
              <dd className="mt-0.5 text-neutral-900 dark:text-neutral-100">
                {currentGem.luster} · {currentGem.transparencyLabel}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500 dark:text-neutral-400">Crystal system</dt>
              <dd className="mt-0.5 text-neutral-900 dark:text-neutral-100">
                {currentGem.crystalSystem}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-neutral-500 dark:text-neutral-400">Notable origin</dt>
              <dd className="mt-0.5 text-neutral-900 dark:text-neutral-100">
                {currentGem.origin}
              </dd>
            </div>
          </dl>

          {/* Copyable color notations */}
          <div className="grid grid-cols-2 gap-2 py-4">
            {formats.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => handleCopy(f.key, f.label, f.value)}
                className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-left transition-colors hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
              >
                <div className="min-w-0">
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    {f.label}
                  </div>
                  <div className="truncate font-mono text-[11px] tabular-nums text-neutral-900 dark:text-neutral-100">
                    {f.value}
                  </div>
                </div>
                {copiedKey === f.key ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 shrink-0 text-neutral-500 dark:text-neutral-400" />
                )}
              </button>
            ))}
          </div>

          {/* Swap gemstone selector */}
          <div className="border-t border-neutral-200 pt-4 dark:border-neutral-800">
            <div className="flex items-center justify-between gap-3 pb-3">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Swap specimen
              </h3>
              <div
                role="group"
                aria-label="Specimen filter scope"
                className="flex items-center gap-1 rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-800"
              >
                <button
                  type="button"
                  onClick={() => setScope('tier')}
                  aria-pressed={scope === 'tier'}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    scope === 'tier'
                      ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-950 dark:text-white'
                      : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                  }`}
                >
                  {TIER_LABELS[slot.tier]}
                </button>
                <button
                  type="button"
                  onClick={() => setScope('all')}
                  aria-pressed={scope === 'all'}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    scope === 'all'
                      ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-950 dark:text-white'
                      : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                  }`}
                >
                  All minerals
                </button>
              </div>
            </div>

            <div className="relative mb-3">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500 dark:text-neutral-400"
              />
              <input
                type="search"
                aria-label="Search minerals by name, colour, formula, or luster"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, colour, formula, or luster..."
                className="w-full rounded-lg border border-neutral-200 bg-transparent py-2 pl-9 pr-3 text-xs text-neutral-900 placeholder:text-neutral-500 focus:border-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neutral-900 dark:border-neutral-800 dark:text-neutral-100 dark:placeholder:text-neutral-400 dark:focus-visible:outline-neutral-100"
              />
            </div>

            <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
              {filteredGems.length} {filteredGems.length === 1 ? 'mineral' : 'minerals'} shown
              {query.trim() ? ` for ${query.trim()}` : ''}
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {filteredGems.map((gem) => {
                const selected = gem.id === currentGem.id;
                const isLightDot = getRelativeLuminance(gem.hex) > 0.85;
                return (
                  <button
                    key={gem.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelectGem(slot.slotId, gem.id)}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                      selected
                        ? 'border-neutral-900 bg-neutral-50 dark:border-neutral-200 dark:bg-neutral-900'
                        : 'border-transparent hover:border-neutral-200 hover:bg-neutral-50/70 dark:hover:border-neutral-800 dark:hover:bg-neutral-900/60'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`h-5 w-5 shrink-0 rounded-full ${
                          isLightDot
                            ? 'border border-neutral-400/80'
                            : 'border border-black/10 dark:border-white/15'
                        }`}
                        style={{ backgroundColor: gem.hex }}
                      />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                          {gem.name}
                        </div>
                        <div className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                          {TIER_LABELS[gem.tier]} · {gem.luster} · {gem.formula}
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400">
                        {gem.hex}
                      </span>
                      {selected && (
                        <Check className="h-3.5 w-3.5 text-neutral-900 dark:text-white" />
                      )}
                    </div>
                  </button>
                );
              })}

              {filteredGems.length === 0 && (
                <div className="space-y-2 py-8 text-center text-xs text-neutral-500 dark:text-neutral-400">
                  <div>No minerals match “{query}”.</div>
                  {scope === 'tier' && (
                    <button
                      type="button"
                      onClick={() => setScope('all')}
                      className="underline underline-offset-4 transition-colors hover:text-neutral-900 dark:hover:text-neutral-100"
                    >
                      Search all minerals
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
