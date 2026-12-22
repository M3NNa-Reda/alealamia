import { useState } from "react";

/** Preview pictures live at public/solutions/<slug>.jpg (extra ones: <slug>-2.jpg ... <slug>-4.jpg).
 *  A solution without a picture simply shows nothing. */
function Pic({ src, alt, className, onGone }) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      width={1200}
      height={750}
      onError={onGone}
      className={className}
    />
  );
}

export function SolutionCover({ slug, alt = "", className = "" }) {
  const [gone, setGone] = useState(false);
  if (!slug || gone) return null;
  return (
    <div className={`overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] ${className}`}>
      <Pic
        src={`/solutions/${slug}.jpg`}
        alt={alt}
        onGone={() => setGone(true)}
        className="aspect-[16/10] w-full object-cover"
      />
    </div>
  );
}

export function SolutionGallery({ slug, alt = "" }) {
  const [gone, setGone] = useState({});
  const extra = [2, 3, 4].filter((n) => !gone[n]);
  if (!slug || extra.length === 0) return null;
  return (
    <div className="mt-3 grid grid-cols-3 gap-3">
      {extra.map((n) => (
        <Pic
          key={n}
          src={`/solutions/${slug}-${n}.jpg`}
          alt={alt}
          onGone={() => setGone((g) => ({ ...g, [n]: true }))}
          className="aspect-[16/10] w-full rounded-xl border border-white/10 object-cover"
        />
      ))}
    </div>
  );
}
