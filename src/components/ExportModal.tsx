import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import {
  ExportFormat,
  NamingScheme,
  PaletteSlot,
  TextureMode,
  generateColorRamp,
  generateExport,
  getGemById,
  getRelativeLuminance,
} from '../data/gemstones';
import { useDialogFocus } from '../hooks/useDialogFocus';

type ModalFormat = ExportFormat | 'image';

interface ExportModalProps {
  open: boolean;
  slots: PaletteSlot[];
  texture: TextureMode;
  onClose: () => void;
  onCopy: (text: string, label: string) => void;
  onNotify?: (message: string) => void;
  onRenderImage?: (opts: {
    includeLegend: boolean;
    transparent: boolean;
  }) => Promise<HTMLCanvasElement | null>;
}

const FORMAT_OPTIONS: { id: ModalFormat; label: string; ext: string; mime: string }[] = [
  { id: 'css', label: 'CSS', ext: 'css', mime: 'text/css' },
  { id: 'tailwind', label: 'Tailwind', ext: 'css', mime: 'text/css' },
  { id: 'json', label: 'JSON', ext: 'tokens.json', mime: 'application/json' },
  { id: 'scss', label: 'SCSS', ext: 'scss', mime: 'text/x-scss' },
  { id: 'svg', label: 'SVG', ext: 'svg', mime: 'image/svg+xml' },
  { id: 'image', label: 'Image', ext: 'png', mime: 'image/png' },
];

const SCHEME_OPTIONS: { id: NamingScheme; label: string }[] = [
  { id: 'semantic', label: 'Tier names' },
  { id: 'mineral', label: 'Gemstone names' },
  { id: 'numeric', label: 'Numeric scale' },
];

export function ExportModal({
  open,
  slots,
  texture,
  onClose,
  onCopy,
  onNotify,
  onRenderImage,
}: ExportModalProps) {
  const [format, setFormat] = useState<ModalFormat>('css');
  const [scheme, setScheme] = useState<NamingScheme>('semantic');
  const [includeRamp, setIncludeRamp] = useState(false);
  const [includeLegend, setIncludeLegend] = useState(true);
  const [transparentBg, setTransparentBg] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const imageCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useDialogFocus(open, dialogRef, closeBtnRef);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const isImage = format === 'image';

  const output = useMemo(
    () =>
      isImage
        ? ''
        : generateExport(slots, format, scheme, texture, includeRamp),
    [slots, format, scheme, texture, includeRamp, isImage]
  );

  const rampPreviews = useMemo(() => {
    if (!includeRamp || isImage) return null;
    return slots.map((slot) => {
      const gem = getGemById(slot.gemId);
      return { slot, gem, stops: generateColorRamp(gem.hex) };
    });
  }, [slots, includeRamp, isImage]);

  useEffect(() => {
    if (!open || !isImage || !onRenderImage) return;
    let cancelled = false;
    setImageLoading(true);

    onRenderImage({ includeLegend, transparent: transparentBg })
      .then((canvas) => {
        if (cancelled) return;
        imageCanvasRef.current = canvas;
        if (canvas) {
          setImageUrl(canvas.toDataURL('image/png'));
        } else {
          setImageUrl(null);
        }
      })
      .finally(() => {
        if (!cancelled) setImageLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, isImage, includeLegend, transparentBg, onRenderImage, slots, texture]);

  if (!open) return null;

  const activeMeta = FORMAT_OPTIONS.find((f) => f.id === format) ?? FORMAT_OPTIONS[0];

  const getPngBlob = (): Promise<Blob | null> =>
    new Promise((resolve) => {
      const canvas = imageCanvasRef.current;
      if (!canvas) {
        resolve(null);
        return;
      }
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    });

  const handleCopy = async () => {
    if (isImage) {
      try {
        const blob = await getPngBlob();
        if (!blob || typeof ClipboardItem === 'undefined') {
          onNotify?.('Image copy is unavailable — use Download .png');
          return;
        }
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        onNotify?.('Copied mineral image');
        setCopied(true);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopied(false), 1400);
      } catch {
        onNotify?.('Could not copy image — use Download .png');
      }
      return;
    }

    onCopy(
      output,
      includeRamp ? `${activeMeta.label} colour ramps` : `${activeMeta.label} tokens`
    );
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1400);
  };

  const handleDownload = async () => {
    if (isImage) {
      const blob = await getPngBlob();
      if (!blob) {
        onNotify?.('Still preparing mineral image');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = transparentBg
        ? 'droozy-minerals-transparent.png'
        : 'droozy-minerals.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onNotify?.('Downloaded mineral image');
      return;
    }

    const blob = new Blob([output], { type: activeMeta.mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = includeRamp
      ? `droozy-palette-ramps.${activeMeta.ext}`
      : `droozy-palette.${activeMeta.ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <button
        type="button"
        aria-label="Close export modal"
        onClick={onClose}
        className="absolute inset-0 bg-neutral-950/30 backdrop-blur-[2px] dark:bg-black/60"
      />

      <div className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-[#111316]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 dark:border-neutral-800">
          <div>
            <h2
              id="export-modal-title"
              className="font-display text-lg font-bold tracking-tight text-neutral-950 dark:text-neutral-50"
            >
              Export design tokens
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {slots.length} specimens · {texture === 'polished' ? 'Smooth' : 'Rough'} finish
              {isImage
                ? ` · ${transparentBg ? 'Transparent PNG' : 'High-res PNG'}`
                : includeRamp
                  ? ' · 11-step ramps'
                  : ''}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition-colors hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-neutral-500 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Swatch preview strip */}
        <div className="border-b border-neutral-200 px-6 py-4 dark:border-neutral-800">
          {rampPreviews ? (
            <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
              {rampPreviews.map(({ slot, gem, stops }) => (
                <div key={slot.slotId} className="flex items-center gap-3">
                  <div className="w-28 shrink-0 truncate text-[11px] font-medium text-neutral-800 dark:text-neutral-200">
                    {gem.name}
                  </div>
                  <div className="grid flex-1 grid-cols-11 gap-0.5">
                    {stops.map((stop) => {
                      const isVeryLight = getRelativeLuminance(stop.hex) > 0.9;
                      const dotClass =
                        getRelativeLuminance(stop.hex) > 0.45
                          ? 'bg-neutral-900'
                          : 'bg-white';
                      return (
                        <div
                          key={stop.step}
                          className={`relative flex h-5 items-center justify-center rounded-[3px] ${
                            isVeryLight
                              ? 'border border-neutral-200 dark:border-neutral-700'
                              : ''
                          }`}
                          style={{ backgroundColor: stop.hex }}
                          title={`${gem.name} ${stop.step} — ${stop.hex}${stop.isBase ? ' (base)' : ''}`}
                        >
                          {stop.isBase && (
                            <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex gap-1.5">
              {slots.map((slot) => {
                const gem = getGemById(slot.gemId);
                const isLight = getRelativeLuminance(gem.hex) > 0.85;
                return (
                  <div key={slot.slotId} className="min-w-0 flex-1">
                    <div
                      className={`h-10 rounded-lg ${
                        isLight
                          ? 'border border-neutral-300 dark:border-neutral-600'
                          : 'border border-black/5 dark:border-white/10'
                      }`}
                      style={{ backgroundColor: gem.hex }}
                      title={`${gem.name} — ${gem.hex}`}
                    />
                    <div className="mt-1.5 truncate text-[11px] font-medium text-neutral-800 dark:text-neutral-200">
                      {gem.name}
                    </div>
                    <div className="truncate font-mono text-[10px] tabular-nums text-neutral-500 dark:text-neutral-400">
                      {gem.hex}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Format, Naming & Ramp controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-6 py-3 dark:border-neutral-800">
          <div
            role="group"
            aria-label="Export format"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-800"
          >
            {FORMAT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={format === opt.id}
                onClick={() => setFormat(opt.id)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  format === opt.id
                    ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-950 dark:text-white'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isImage ? (
              <>
                <label
                  htmlFor="include-legend"
                  className="flex cursor-pointer select-none items-center gap-1.5 text-xs font-medium text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
                >
                  <input
                    id="include-legend"
                    type="checkbox"
                    checked={includeLegend}
                    onChange={(e) => setIncludeLegend(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-neutral-300 accent-neutral-900 dark:border-neutral-600 dark:accent-neutral-100"
                  />
                  Palette legend
                </label>
                <label
                  htmlFor="transparent-bg"
                  className="flex cursor-pointer select-none items-center gap-1.5 text-xs font-medium text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
                >
                  <input
                    id="transparent-bg"
                    type="checkbox"
                    checked={transparentBg}
                    onChange={(e) => setTransparentBg(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-neutral-300 accent-neutral-900 dark:border-neutral-600 dark:accent-neutral-100"
                  />
                  Transparent
                </label>
              </>
            ) : (
              <>
                <label
                  htmlFor="include-ramp"
                  className="flex cursor-pointer select-none items-center gap-1.5 text-xs font-medium text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
                >
                  <input
                    id="include-ramp"
                    type="checkbox"
                    checked={includeRamp}
                    onChange={(e) => setIncludeRamp(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-neutral-300 accent-neutral-900 dark:border-neutral-600 dark:accent-neutral-100"
                  />
                  Colour ramps
                </label>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="naming-scheme"
                    className="text-xs text-neutral-500 dark:text-neutral-400"
                  >
                    Naming
                  </label>
                  <select
                    id="naming-scheme"
                    value={scheme}
                    onChange={(e) => setScheme(e.target.value as NamingScheme)}
                    className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-900 focus:border-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:focus-visible:outline-neutral-100"
                  >
                    {SCHEME_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Output preview */}
        <div className="flex-1 overflow-auto bg-neutral-50 px-6 py-4 dark:bg-[#0A0B0D]">
          {isImage ? (
            <div className="flex items-center justify-center">
              <div
                className="overflow-hidden rounded-xl border border-neutral-200 shadow-sm dark:border-neutral-800"
                style={
                  transparentBg
                    ? {
                        backgroundImage:
                          'linear-gradient(45deg, rgba(128,128,128,0.16) 25%, transparent 25%), linear-gradient(-45deg, rgba(128,128,128,0.16) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(128,128,128,0.16) 75%), linear-gradient(-45deg, transparent 75%, rgba(128,128,128,0.16) 75%)',
                        backgroundSize: '18px 18px',
                        backgroundPosition: '0 0, 0 9px, 9px -9px, -9px 0',
                      }
                    : undefined
                }
              >
                {imageLoading && !imageUrl ? (
                  <div className="flex h-64 w-64 items-center justify-center text-xs text-neutral-500 dark:text-neutral-400">
                    Rendering minerals...
                  </div>
                ) : imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={`${texture === 'polished' ? 'Smooth' : 'Rough'} mineral palette collage preview`}
                    className={`block max-h-[420px] w-auto transition-opacity duration-150 ${
                      imageLoading ? 'opacity-60' : 'opacity-100'
                    }`}
                  />
                ) : (
                  <div className="flex h-64 w-64 items-center justify-center text-xs text-neutral-500 dark:text-neutral-400">
                    Could not render preview
                  </div>
                )}
              </div>
            </div>
          ) : format === 'svg' ? (
            <div className="space-y-4">
              <div
                role="img"
                aria-label="SVG palette export preview"
                className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800"
                dangerouslySetInnerHTML={{ __html: output }}
              />
              <pre
                tabIndex={0}
                aria-label="Exported SVG markup"
                className="overflow-x-auto font-mono text-[11px] leading-relaxed text-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:text-neutral-300 dark:focus-visible:outline-neutral-100"
              >
                {output}
              </pre>
            </div>
          ) : (
            <pre
              tabIndex={0}
              aria-label={`Exported ${activeMeta.label} tokens`}
              className="overflow-x-auto font-mono text-xs leading-relaxed text-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:text-neutral-200 dark:focus-visible:outline-neutral-100"
            >
              {output}
            </pre>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-2.5 border-t border-neutral-200 px-6 py-4 dark:border-neutral-800">
          <button
            type="button"
            onClick={handleDownload}
            disabled={isImage && imageLoading && !imageUrl}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-neutral-300 px-4 py-2 text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-500 hover:bg-neutral-50 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:border-neutral-500 dark:hover:bg-neutral-900"
          >
            <Download className="h-3.5 w-3.5" />
            Download .{activeMeta.ext}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={isImage && imageLoading && !imageUrl}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-neutral-950 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                {isImage ? 'Copy image' : 'Copy tokens'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
