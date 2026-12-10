import React, { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, Upload, X, ZoomIn, ZoomOut } from 'lucide-react';

interface PhotoCropperModalProps {
  isOpen: boolean;
  initialFile?: File | null;
  onClose: () => void;
  onSave: (dataUrl: string) => void;
}

const FRAME_W = 240;
const FRAME_H = 320; // Exact 3:4 Japanese Rirekisho portrait ratio
const EXPORT_W = 360;
const EXPORT_H = 480;

export const PhotoCropperModal: React.FC<PhotoCropperModalProps> = ({
  isOpen,
  initialFile,
  onClose,
  onSave,
}) => {
  const [imgSrc, setImgSrc] = useState<string>('');
  const [imgNatural, setImgNatural] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState<boolean>(false);
  const dragStart = useRef<{ x: number; y: number; ox: number; oy: number }>({
    x: 0,
    y: 0,
    ox: 0,
    oy: 0,
  });
  const imgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (initialFile) {
      loadFile(initialFile);
    }
  }, [isOpen, initialFile]);

  const loadFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImgSrc(reader.result);
        setZoom(1);
        setOffset({ x: 0, y: 0 });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setImgNatural({ w: img.naturalWidth, h: img.naturalHeight });
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  // Compute cover base dimensions inside 240x320 frame
  const baseScale =
    imgNatural.w > 0 && imgNatural.h > 0
      ? Math.max(FRAME_W / imgNatural.w, FRAME_H / imgNatural.h)
      : 1;
  const renderedW = imgNatural.w * baseScale * zoom;
  const renderedH = imgNatural.h * baseScale * zoom;

  const clampOffset = (nx: number, ny: number, z = zoom) => {
    const rw = imgNatural.w * baseScale * z;
    const rh = imgNatural.h * baseScale * z;
    const maxX = Math.max(0, (rw - FRAME_W) / 2);
    const maxY = Math.max(0, (rh - FRAME_H) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!imgSrc) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setOffset(clampOffset(dragStart.current.ox + dx, dragStart.current.oy + dy));
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleZoomChange = (newZoom: number) => {
    const clampedZ = Math.max(1, Math.min(3, newZoom));
    setZoom(clampedZ);
    setOffset((prev) => clampOffset(prev.x, prev.y, clampedZ));
  };

  const handleSave = () => {
    if (!imgRef.current || !imgNatural.w) return;
    const canvas = document.createElement('canvas');
    canvas.width = EXPORT_W;
    canvas.height = EXPORT_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, EXPORT_W, EXPORT_H);

    const ratio = EXPORT_W / FRAME_W;
    const drawW = renderedW * ratio;
    const drawH = renderedH * ratio;
    const drawX = (EXPORT_W - drawW) / 2 + offset.x * ratio;
    const drawY = (EXPORT_H - drawH) / 2 + offset.y * ratio;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(imgRef.current, drawX, drawY, drawW, drawH);

    // Auto-compressed JPEG (~40-80 KB) so Excel .xlsx never hits size limits!
    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
    onSave(dataUrl);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Crop Pas Foto Standar Rirekisho (3:4)</h3>
            <p className="text-xs text-slate-500">
              Otomatis dikompresi ke 360×480px agar file PDF &amp; Excel ringan dan tajam.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 flex flex-col items-center gap-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) loadFile(f);
            }}
          />

          {!imgSrc ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-emerald-500 hover:bg-emerald-50/40 transition cursor-pointer"
              style={{ width: FRAME_W, height: FRAME_H }}
            >
              <Upload className="h-8 w-8 text-emerald-600" />
              <span className="text-sm font-semibold text-slate-700">Pilih Pas Foto</span>
              <span className="text-xs text-slate-500 px-4 text-center">
                JPG / PNG latar polos (merah/biru/putih), pakaian formal
              </span>
            </button>
          ) : (
            <>
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="relative overflow-hidden rounded-xl border-2 border-emerald-600 bg-slate-100 select-none touch-none cursor-grab active:cursor-grabbing shadow-inner"
                style={{ width: FRAME_W, height: FRAME_H }}
              >
                <img
                  ref={imgRef}
                  src={imgSrc}
                  alt="Crop preview"
                  onLoad={handleImageLoad}
                  draggable={false}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: renderedW || FRAME_W,
                    height: renderedH || FRAME_H,
                    maxWidth: 'none',
                    transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                  }}
                />
                {/* Subtle portrait alignment guides */}
                <div className="pointer-events-none absolute inset-0 border border-white/40">
                  <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/30" />
                  <div className="absolute top-[36%] left-0 right-0 h-px bg-white/30" />
                  <div className="absolute top-[12%] left-[22%] right-[22%] bottom-[38%] rounded-full border border-dashed border-white/50" />
                </div>
              </div>

              <div className="w-full space-y-2">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleZoomChange(zoom - 0.15)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                    title="Zoom Out"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.02}
                    value={zoom}
                    onChange={(e) => handleZoomChange(Number(e.target.value))}
                    className="flex-1 accent-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() => handleZoomChange(zoom + 0.15)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                    title="Zoom In"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setOffset({ x: 0, y: 0 });
                    }}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                    title="Reset"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-center text-xs text-slate-500">
                  Geser foto untuk memposisikan wajah di tengah bingkai, lalu atur zoom.
                </p>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-xs font-semibold text-slate-600 hover:text-emerald-700 transition"
          >
            Ganti Gambar
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/70 transition"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={!imgSrc}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-40 transition"
            >
              <Check className="h-4 w-4" />
              Terapkan Foto
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
