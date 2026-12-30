import Image from "next/image";

type Shot = { src: string; width: number; height: number };

/** A real screen of the software. Tall windows get the capture made for them. */
export function Screen({ wide, narrow, alt, sizes = "60vw", className = "" }: {
  wide: Shot;
  narrow?: Shot;
  alt: string;
  sizes?: string;
  className?: string;
}) {
  return (
    <span className={`screen ${className}`}>
      <Image {...wide} alt={alt} sizes={sizes} className={narrow ? "hidden wide:block" : undefined} />
      {narrow && <Image {...narrow} alt={alt} sizes="92vw" className="wide:hidden" />}
    </span>
  );
}
