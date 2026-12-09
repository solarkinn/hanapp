import Image from "next/image";

/**
 * Pilo the pilandok, Hanapp's mascot. `full` is the whole waving figure; `head` is a
 * crop for chat avatars. Decorative by default; pass `alt` where Pilo carries meaning.
 */
export function Pilo({
  variant = "full",
  size,
  alt = "",
  idle = false,
  className = "",
}: {
  variant?: "full" | "head";
  /** Rendered width in px; height follows the artwork's ratio. */
  size: number;
  alt?: string;
  idle?: boolean;
  className?: string;
}) {
  const [src, w, h] = variant === "full" ? ["/pilo.svg", 400, 480] : ["/pilo-head.svg", 192, 238];
  return (
    <Image
      src={src}
      width={size}
      height={Math.round((size * h) / w)}
      alt={alt}
      unoptimized
      className={`${idle ? "origin-bottom animate-idle" : ""} ${className}`}
    />
  );
}

/** Round Pilo avatar for chat messages and tips. */
export function PiloAvatar({ size = 34, idle = false }: { size?: number; idle?: boolean }) {
  return (
    <span className="block shrink-0 overflow-hidden rounded-full bg-brand-50" style={{ width: size, height: size }}>
      <Pilo variant="head" size={size} idle={idle} />
    </span>
  );
}
