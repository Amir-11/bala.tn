import { useState } from "react";
import type { Category } from "@/lib/bala";

const SHAPES: Record<Category, { box: string; body: string; details: string[] }> = {
  jacket: {
    box: "0 0 120 138",
    body: "M36 8 48 3 60 16 72 3 84 8 108 24 117 112 99 114 93 52 91 134H29L27 52 21 114 3 112 12 24Z",
    details: ["M60 16V134", "M48 3 54 26 60 16 66 26 72 3", "M38 92H52", "M68 92H82"],
  },
  tee: {
    box: "0 0 120 138",
    body: "M32 9 46 3Q60 17 74 3L88 9 117 31 104 55 90 46V134H30V46L16 55 3 31Z",
    details: ["M46 3Q60 24 74 3"],
  },
  jeans: {
    box: "0 0 84 168",
    body: "M9 3H75L81 165H49L42 54 35 165H3Z",
    details: ["M8 17H76", "M42 17V54", "M16 17Q18 34 30 34", "M68 17Q66 34 54 34"],
  },
  dress: {
    box: "0 0 112 172",
    body: "M38 4 46 2Q56 15 66 2L74 4 88 19 77 32 71 27 69 62 103 168H9L43 62 41 27 35 32 24 19Z",
    details: ["M43 62H69", "M46 2Q56 22 66 2"],
  },
};

/** Drawn stand-in for a piece without a photo, in the piece's own colour. */
export function Silhouette({
  category,
  color,
  className,
  outline = false,
}: {
  category: Category;
  color: string;
  className?: string;
  outline?: boolean;
}) {
  const shape = SHAPES[category];
  return (
    <svg viewBox={shape.box} className={className} aria-hidden="true" focusable="false">
      <path
        d={shape.body}
        fill={outline ? "none" : color}
        stroke="var(--ink)"
        strokeWidth={outline ? 2.5 : 3.5}
        strokeLinejoin="round"
        strokeDasharray={outline ? "6 5" : undefined}
        className={outline ? "dark:stroke-foreground" : undefined}
      />
      {!outline &&
        shape.details.map((d) => (
          <path key={d} d={d} fill="none" stroke="var(--ink)" strokeOpacity={0.55} strokeWidth={2.5} strokeLinecap="round" />
        ))}
    </svg>
  );
}

export function GarmentImage({
  category,
  color,
  photo,
  alt = "",
  eager = false,
  className,
}: {
  category: Category;
  color: string;
  photo: string | undefined;
  alt?: string;
  eager?: boolean;
  className?: string;
}) {
  // Tracks the photo's arrival so the racks can show a placeholder shape, then fade the piece in.
  const [ready, setReady] = useState(false);
  if (!photo) return <Silhouette category={category} color={color} {...(className ? { className } : {})} />;
  return (
    <img
      ref={(el) => {
        if (el?.complete && el.naturalWidth > 0) setReady(true);
      }}
      onLoad={() => setReady(true)}
      onError={() => setReady(true)}
      data-ready={ready}
      src={photo}
      alt={alt}
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={className}
    />
  );
}
