"use client";

import { useState, useRef } from "react";
import { ChevronLeft, ChevronRight, Maximize2, FileText } from "lucide-react";

export interface PreviewMediaItem {
  type: "image" | "video" | "document";
  src: string;   // data-URL, object-URL, or remote URL
  name?: string; // filename shown for documents
}

// ─────────────────────────────────────────────────────────────────────────────
// Exact replica of the ImageCarousel used in GeneralPost.tsx
// ─────────────────────────────────────────────────────────────────────────────
interface CarouselImage {
  src: string;
  alt: string;
}

const ImageCarousel = ({ images }: { images: CarouselImage[] }) => {
  const [idx, setIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const prev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIdx((i) => (i - 1 + images.length) % images.length);
  };
  const next = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIdx((i) => (i + 1) % images.length);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40)
      delta > 0
        ? setIdx((i) => (i + 1) % images.length)
        : setIdx((i) => (i - 1 + images.length) % images.length);
    touchStartX.current = null;
  };

  const progress = ((idx + 1) / images.length) * 100;

  return (
    <>
      {/* ── Carousel ── */}
      <div
        className="relative w-full overflow-hidden select-none"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Slide strip — 3:2 aspect-ratio so all images share identical height */}
        <div
          className="flex transition-transform duration-300 ease-in-out"
          style={{ transform: `translateX(-${idx * 100}%)` }}
        >
          {images.map((img, i) => (
            <div key={i} className="w-full flex-shrink-0 relative" style={{ aspectRatio: "3/2" }}>
              <img
                src={img.src}
                alt={img.alt}
                className="absolute inset-0 w-full h-full object-cover block"
                draggable={false}
              />
            </div>
          ))}
        </div>

        {/* Prev / Next arrows */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous image"
          className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors z-10"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next image"
          className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors z-10"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Top-right: page count */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-3 py-2 bg-gradient-to-b from-black/40 to-transparent pointer-events-none">
          <span className="text-white text-xs font-semibold drop-shadow" />
          <span className="text-white text-xs font-semibold drop-shadow">
            {idx + 1} / {images.length}
          </span>
        </div>

        {/* Bottom bar: progress + fullscreen */}
        <div className="absolute bottom-0 left-0 right-0 flex items-center gap-2 px-3 py-2 bg-gradient-to-t from-black/50 to-transparent">
          <span className="text-white text-xs font-semibold shrink-0">
            {idx + 1} / {images.length}
          </span>
          {/* Progress track */}
          <div className="flex-1 h-1 rounded-full bg-card/30 overflow-hidden">
            <div
              className="h-full rounded-full bg-card transition-all duration-300 ease-in-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          {/* Fullscreen button */}
          <button
            type="button"
            aria-label="View fullscreen"
            onClick={(e) => { e.stopPropagation(); setLightbox(true); }}
            className="text-white/80 hover:text-white transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── Lightbox ── */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center"
          onClick={() => setLightbox(false)}
        >
          <button
            type="button"
            onClick={() => setLightbox(false)}
            className="absolute top-4 right-4 text-white/70 hover:text-white text-3xl leading-none z-10"
            aria-label="Close"
          >
            ×
          </button>
          <img
            src={images[idx].src}
            alt={images[idx].alt}
            className="max-w-full max-h-[85vh] object-contain rounded"
            onClick={(e) => e.stopPropagation()}
            draggable={false}
          />
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setIdx((i) => (i - 1 + images.length) % images.length); }}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-card/15 hover:bg-card/30 text-white flex items-center justify-center transition-colors"
            aria-label="Previous"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setIdx((i) => (i + 1) % images.length); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-card/15 hover:bg-card/30 text-white flex items-center justify-center transition-colors"
            aria-label="Next"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          <p className="mt-3 text-white/60 text-sm">{idx + 1} / {images.length}</p>
        </div>
      )}
    </>
  );
};

// ─────────────────────────────────────────────────────────────────────────────

interface PreviewMediaGridProps {
  items: PreviewMediaItem[];
}

/**
 * Renders attached media inside the compose-modal preview panel,
 * exactly matching how GeneralPost.tsx renders media in the live feed:
 *  • video(s)      → native <video> player, full-width, max-h-[600px]
 *  • single image  → full-width <img>
 *  • 2+ images     → ImageCarousel (arrows, progress bar, lightbox)
 *  • document(s)   → icon + filename pill
 */
export default function PreviewMediaGrid({ items }: PreviewMediaGridProps) {
  if (items.length === 0) return null;

  const images = items.filter((i) => i.type === "image");
  const videos = items.filter((i) => i.type === "video");
  const docs   = items.filter((i) => i.type === "document");

  return (
    <div className="mt-3 space-y-1">
      {/* Videos — same as GeneralPost */}
      {videos.map((v, i) => (
        <div key={`v-${i}`} className="bg-black">
          <video
            src={v.src}
            controls
            className="w-full max-h-[600px] object-contain"
          >
            Your browser does not support the video tag.
          </video>
        </div>
      ))}

      {/* Images — same as GeneralPost */}
      {images.length === 1 && (
        <img src={images[0].src} alt="" className="w-full block" />
      )}
      {images.length >= 2 && (
        <ImageCarousel images={images.map((img) => ({ src: img.src, alt: img.name ?? "" }))} />
      )}

      {/* Documents — pill (local object-URLs don't support DocumentViewer embed) */}
      {docs.length > 0 && (
        <div className="px-4 pb-2 space-y-1.5">
          {docs.map((doc, i) => (
            <div
              key={`d-${i}`}
              className="flex items-center gap-2 p-2 bg-background border border-border rounded-lg text-sm text-foreground"
            >
              <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span className="truncate">{doc.name ?? "document"}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
