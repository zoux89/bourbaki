import Image from "next/image";

const snapshot = {
  src: "https://images.unsplash.com/photo-1522748906645-95d8adfd52c7?w=800&h=600&fit=crop",
  alt: "Cherry blossoms",
  caption: "Flowers, trees and bushes reach their peak of full bloom",
};

/** A photo, tilted slightly until hovered. */
export default function Snapshots() {
  return (
    <figure className="w-full max-w-[19rem] bg-card border-3 border-border shadow-nb p-2.5 pb-3 rotate-[-2deg] transition-transform duration-300 group-hover:rotate-0 group-hover:scale-[1.02]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
        <Image
          src={snapshot.src}
          alt={snapshot.alt}
          fill
          sizes="(min-width: 768px) 19rem, 90vw"
          className="object-cover"
        />
      </div>
      <figcaption className="mt-2.5 px-1 text-sm text-muted leading-snug">
        {snapshot.caption}
      </figcaption>
    </figure>
  );
}
