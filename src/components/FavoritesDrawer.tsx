import { useRef, useState } from 'react';
import { ArrowUpRight, Bookmark, Trash2, X } from 'lucide-react';
import {
  EXAMPLE_PALETTES,
  PaletteSlot,
  SavedPalette,
  getGemById,
  getRelativeLuminance,
} from '../data/gemstones';
import { useDialogFocus } from '../hooks/useDialogFocus';

interface FavoritesDrawerProps {
  open: boolean;
  saved: SavedPalette[];
  currentSlots: PaletteSlot[];
  onClose: () => void;
  onSaveCurrent: (name: string) => void;
  onLoad: (palette: SavedPalette) => void;
  onDelete: (id: string) => void;
}

export function FavoritesDrawer({
  open,
  saved,
  currentSlots,
  onClose,
  onSaveCurrent,
  onLoad,
  onDelete,
}: FavoritesDrawerProps) {
  const [name, setName] = useState('');
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useDialogFocus(open, dialogRef, closeBtnRef);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    const fallback = `${getGemById(currentSlots[2]?.gemId ?? currentSlots[0].gemId).name} Study`;
    onSaveCurrent(trimmed || fallback);
    setName('');
  };

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="favorites-drawer-title"
    >
      <button
        type="button"
        aria-label="Close saved palettes"
        onClick={onClose}
        className="absolute inset-0 bg-neutral-950/20 backdrop-blur-[1px] dark:bg-black/45"
      />

      <aside className="relative z-10 flex h-full w-full max-w-[400px] flex-col border-l border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-[#111316]">
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 dark:border-neutral-800">
          <div>
            <h2
              id="favorites-drawer-title"
              className="font-display text-lg font-bold tracking-tight text-neutral-950 dark:text-neutral-50"
            >
              Saved palettes
            </h2>
            <p className="text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
              {saved.length} {saved.length === 1 ? 'favourite' : 'favourites'} stored locally
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close saved palettes"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition-colors hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-neutral-500 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Save current palette form */}
        <form
          onSubmit={handleSubmit}
          className="border-b border-neutral-200 px-6 py-4 dark:border-neutral-800"
        >
          <div className="mb-2.5 flex items-center gap-1.5">
            {currentSlots.map((slot) => {
              const gem = getGemById(slot.gemId);
              const isLight = getRelativeLuminance(gem.hex) > 0.85;
              return (
                <span
                  key={slot.slotId}
                  title={gem.name}
                  className={`h-4 w-4 rounded-full ${
                    isLight
                      ? 'border border-neutral-400/80'
                      : 'border border-black/10 dark:border-white/15'
                  }`}
                  style={{ backgroundColor: gem.hex }}
                />
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Palette name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name current palette..."
              className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-transparent px-3 py-2 text-xs text-neutral-900 placeholder:text-neutral-500 focus:border-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neutral-900 dark:border-neutral-700 dark:text-neutral-100 dark:placeholder:text-neutral-400 dark:focus-visible:outline-neutral-100"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-neutral-950 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
            >
              <Bookmark className="h-3.5 w-3.5" />
              Save
            </button>
          </div>
        </form>

        {/* Saved & example lists */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {saved.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                No favourites yet
              </p>
              <p className="mt-1 max-w-[240px] text-xs text-neutral-500 dark:text-neutral-400">
                Shuffle until you find a mineral combination you love, then save it here for quick export.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {saved.map((palette) => (
                <li key={palette.id} className="py-3.5 first:pt-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {palette.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                        {palette.slots.length} gems · {palette.texture === 'polished' ? 'smooth' : 'rough'} ·{' '}
                        {new Date(palette.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onLoad(palette)}
                        aria-label={`Load ${palette.name}`}
                        title={`Load ${palette.name}`}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-neutral-200 px-2 text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-400 dark:border-neutral-700 dark:text-neutral-200 dark:hover:border-neutral-500"
                      >
                        Load
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(palette.id)}
                        aria-label={`Delete ${palette.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-red-600 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    {palette.slots.map((slot) => {
                      const gem = getGemById(slot.gemId);
                      const isLight = getRelativeLuminance(gem.hex) > 0.85;
                      return (
                        <div
                          key={slot.slotId}
                          title={`${gem.name} (${gem.hex})`}
                          className={`h-5 flex-1 rounded-md ${
                            isLight
                              ? 'border border-neutral-300 dark:border-neutral-600'
                              : 'border border-black/5 dark:border-white/10'
                          }`}
                          style={{ backgroundColor: gem.hex }}
                        />
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Curated example palettes */}
          <div className="mt-6 border-t border-neutral-200 pt-5 dark:border-neutral-800">
            <h3 className="text-xs font-semibold tracking-wide text-neutral-500 dark:text-neutral-400">
              Example palettes
            </h3>
            <ul className="mt-3 divide-y divide-neutral-200 dark:divide-neutral-800">
              {EXAMPLE_PALETTES.map((palette) => (
                <li key={palette.id} className="py-3.5 first:pt-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {palette.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                        {palette.slots.length} gems · {palette.texture === 'polished' ? 'smooth' : 'rough'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onLoad(palette)}
                      aria-label={`Load ${palette.name}`}
                      title={`Load ${palette.name}`}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-neutral-200 px-2 text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-400 dark:border-neutral-700 dark:text-neutral-200 dark:hover:border-neutral-500"
                    >
                      Load
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    {palette.slots.map((slot) => {
                      const gem = getGemById(slot.gemId);
                      const isLight = getRelativeLuminance(gem.hex) > 0.85;
                      return (
                        <div
                          key={slot.slotId}
                          title={`${gem.name} (${gem.hex})`}
                          className={`h-5 flex-1 rounded-md ${
                            isLight
                              ? 'border border-neutral-300 dark:border-neutral-600'
                              : 'border border-black/5 dark:border-white/10'
                          }`}
                          style={{ backgroundColor: gem.hex }}
                        />
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}
