import { useEffect, useRef, useState } from 'react';
import { Gemstone, SpecimenHabit, TextureMode } from '../data/gemstones';
import {
  ChipShapeKey,
  LuckyShapeKey,
  RoughAssetKey,
  renderSpecimenPhotoToElement,
  renderSpecimenSync,
} from '../utils/specimenRenderer';

interface SpecimenCanvasProps {
  gem: Gemstone;
  habit: SpecimenHabit;
  texture: TextureMode;
  seed: number;
  size: number;
  darkMode?: boolean;
  luckyShape?: LuckyShapeKey;
  roughAssetOverride?: RoughAssetKey;
  chipShape?: ChipShapeKey;
  className?: string;
  alt?: string;
  decorative?: boolean;
}

export function SpecimenCanvas({
  gem,
  habit,
  texture,
  seed,
  size,
  darkMode = false,
  luckyShape,
  roughAssetOverride,
  chipShape,
  className = '',
  alt,
  decorative = false,
}: SpecimenCanvasProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const canvas = ref.current;
    if (!canvas) return;
    setFailed((prev) => (prev ? false : prev));

    // Zero-delay synchronous paint whenever the keyed specimen is already in memory
    if (
      renderSpecimenSync(
        canvas,
        gem,
        texture,
        seed,
        size,
        darkMode,
        luckyShape,
        roughAssetOverride,
        chipShape
      )
    ) {
      return;
    }

    renderSpecimenPhotoToElement(
      canvas,
      gem,
      habit,
      texture,
      seed,
      size,
      darkMode,
      () => cancelled,
      luckyShape,
      roughAssetOverride,
      chipShape
    ).then((ok) => {
      if (!cancelled && !ok) setFailed(true);
    });

    return () => {
      cancelled = true;
    };
  }, [gem, habit, texture, seed, size, darkMode, luckyShape, roughAssetOverride, chipShape]);

  if (failed) {
    return (
      <div
        role={decorative ? undefined : 'img'}
        aria-hidden={decorative ? true : undefined}
        aria-label={decorative ? undefined : alt ?? `${gem.name} specimen`}
        className={`h-[72%] w-[72%] rounded-full border border-black/10 dark:border-white/15 ${className}`}
        style={{ backgroundColor: gem.hex }}
      />
    );
  }

  return (
    <canvas
      ref={ref}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : alt ?? `${gem.name} ${texture} ${habit} specimen`}
      className={`block select-none pointer-events-none ${className}`}
      style={{ width: '100%', height: '100%' }}
    />
  );
}
