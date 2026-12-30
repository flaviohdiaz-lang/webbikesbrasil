"use client";

import {
  CameraOff,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

type Props = { photos: string[]; title: string };
const button =
  "absolute grid size-11 place-items-center rounded-full bg-black/65 text-white hover:bg-black";

export default function AnuncioGallery({ photos, title }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  if (!photos.length)
    return (
      <div className="grid aspect-[4/3] min-w-0 place-content-center justify-items-center gap-3 rounded-2xl bg-slate-100 text-sm font-semibold text-slate-500">
        <CameraOff size={40} strokeWidth={1.3} />
        Sem fotos
      </div>
    );
  function move(step: number) {
    setIndex((i) => (i + step + photos.length) % photos.length);
  }
  const alt = title + " — foto " + (index + 1);
  const controls = photos.length > 1 && (
    <>
      <button
        type="button"
        className={button + " top-1/2 left-3 -translate-y-1/2"}
        onClick={() => move(-1)}
        aria-label="Foto anterior"
      >
        <ChevronLeft />
      </button>
      <button
        type="button"
        className={button + " top-1/2 right-3 -translate-y-1/2"}
        onClick={() => move(1)}
        aria-label="Próxima foto"
      >
        <ChevronRight />
      </button>
      <span
        className="absolute right-4 bottom-4 rounded-full bg-black/70 px-3 py-1 text-sm font-semibold text-white"
        aria-live="polite"
      >
        {index + 1} / {photos.length}
      </span>
    </>
  );
  return (
    <section
      className="min-w-0 space-y-3"
      aria-label="Fotos do anúncio"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
      onTouchStart={(e) => {
        touch.current =
          e.touches.length === 1
            ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
            : null;
      }}
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const dx = touch.current.x - e.changedTouches[0].clientX;
        const dy = touch.current.y - e.changedTouches[0].clientY;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy))
          move(dx > 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-950">
        <button
          type="button"
          className="absolute inset-0 cursor-zoom-in"
          onClick={() => dialog.current?.showModal()}
          aria-label="Ampliar foto"
        >
          <Image
            src={photos[index]}
            fill
            alt={alt}
            className="object-contain"
            sizes="(max-width:1024px) 92vw, 680px"
            preload
          />
          <span className={button + " top-3 right-3"}>
            <Maximize2 size={18} />
          </span>
        </button>
        {controls}
      </div>
      {photos.length > 1 && (
        <div className="flex gap-2">
          {photos.map((photo, i) => (
            <button
              key={i}
              type="button"
              aria-label={"Ver foto " + (i + 1)}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className="relative aspect-[4/3] w-1/4 max-w-28 overflow-hidden rounded-xl border-[3px] border-transparent opacity-70 aria-pressed:border-emerald-700 aria-pressed:opacity-100"
            >
              <Image
                src={photo}
                alt=""
                fill
                sizes="112px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
      <dialog
        ref={dialog}
        aria-label="Foto ampliada"
        className="fixed inset-0 m-auto h-dvh max-h-none w-screen max-w-none bg-black backdrop:bg-black"
      >
        <Image
          src={photos[index]}
          fill
          alt={alt}
          className="object-contain"
          sizes="100vw"
        />
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          className={button + " top-4 right-4"}
          aria-label="Fechar foto"
        >
          <X />
        </button>
        {controls}
      </dialog>
    </section>
  );
}
