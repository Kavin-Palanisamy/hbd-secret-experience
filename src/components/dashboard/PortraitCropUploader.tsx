import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ImageIcon,
  ZoomIn,
  ZoomOut,
  Move,
  Check,
  X,
  RefreshCw,
  Crop,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { birthdayApi } from '../../services/birthdayApi';

interface PortraitCropUploaderProps {
  birthdayId: string;
  valueUrl: string;
  onChange: (url: string) => void;
}

const CROP_VIEW_W = 280;
const CROP_VIEW_H = 350; // 4:5 portrait framing
const OUTPUT_W = 720;
const OUTPUT_H = 900;
const MAX_FILE_MB = 15;

export const PortraitCropUploader: React.FC<PortraitCropUploaderProps> = ({
  birthdayId,
  valueUrl,
  onChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const cropImgRef = useRef<HTMLImageElement | null>(null);

  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const revokeTempUrl = useCallback(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      revokeTempUrl();
    };
  }, [revokeTempUrl]);

  // Compute cover base scale so image fills CROP_VIEW_W x CROP_VIEW_H at zoom=1
  const getBaseScale = useCallback((natW: number, natH: number) => {
    if (!natW || !natH) return 1;
    return Math.max(CROP_VIEW_W / natW, CROP_VIEW_H / natH);
  }, []);

  const clampOffset = useCallback(
    (nextX: number, nextY: number, currentZoom: number, natW: number, natH: number) => {
      const baseScale = getBaseScale(natW, natH);
      const renderedW = natW * baseScale * currentZoom;
      const renderedH = natH * baseScale * currentZoom;
      const maxOffsetX = Math.max(0, (renderedW - CROP_VIEW_W) / 2);
      const maxOffsetY = Math.max(0, (renderedH - CROP_VIEW_H) / 2);
      return {
        x: Math.max(-maxOffsetX, Math.min(maxOffsetX, nextX)),
        y: Math.max(-maxOffsetY, Math.min(maxOffsetY, nextY)),
      };
    },
    [getBaseScale]
  );

  const openCropperWithUrl = (url: string, isBlob: boolean) => {
    setError(null);
    setWarning(null);
    const probe = new Image();
    if (!isBlob && !url.startsWith('/')) {
      probe.crossOrigin = 'anonymous';
    }
    probe.onload = () => {
      const nw = probe.naturalWidth;
      const nh = probe.naturalHeight;
      if (nw < 150 || nh < 150) {
        if (isBlob) revokeTempUrl();
        setError(
          `Image resolution (${nw}x${nh}px) is too small for star-particle reconstruction. Please upload a clearer portrait at least 300x300px.`
        );
        return;
      }
      if (nw < 320 || nh < 320) {
        setWarning(
          `Heads up: this image is ${nw}x${nh}px. Higher-resolution portraits give sharper star detail.`
        );
      }
      cropImgRef.current = probe;
      setNaturalSize({ w: nw, h: nh });
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setSourceUrl(url);
    };
    probe.onerror = () => {
      if (isBlob) revokeTempUrl();
      setError('Could not read the selected image file. Please try another JPG, PNG, or WebP.');
    };
    probe.src = url;
  };

  const handleFileSelect = (file: File) => {
    setError(null);
    setWarning(null);

    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type.toLowerCase())) {
      setError('Unsupported format. Please upload a JPG, JPEG, PNG, or WebP photograph.');
      return;
    }

    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setError(
        `Photograph is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Maximum allowed size is ${MAX_FILE_MB}MB.`
      );
      return;
    }

    revokeTempUrl();
    const blobUrl = URL.createObjectURL(file);
    objectUrlRef.current = blobUrl;
    openCropperWithUrl(blobUrl, true);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const clamped = clampOffset(
      e.clientX - dragStart.x,
      e.clientY - dragStart.y,
      zoom,
      naturalSize.w,
      naturalSize.h
    );
    setOffset(clamped);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleZoomChange = (nextZoom: number) => {
    const z = Math.max(1, Math.min(3, nextZoom));
    setZoom(z);
    setOffset((prev) => clampOffset(prev.x, prev.y, z, naturalSize.w, naturalSize.h));
  };

  const handleApplyCropAndUpload = async () => {
    const img = cropImgRef.current;
    if (!img) return;

    setIsUploading(true);
    setError(null);

    try {
      const offscreen = document.createElement('canvas');
      offscreen.width = OUTPUT_W;
      offscreen.height = OUTPUT_H;
      const ctx = offscreen.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable for image crop');

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, OUTPUT_W, OUTPUT_H);

      const scaleFactor = OUTPUT_W / CROP_VIEW_W;
      const baseScale = getBaseScale(naturalSize.w, naturalSize.h);
      const drawW = naturalSize.w * baseScale * zoom * scaleFactor;
      const drawH = naturalSize.h * baseScale * zoom * scaleFactor;
      const drawX = OUTPUT_W / 2 + offset.x * scaleFactor - drawW / 2;
      const drawY = OUTPUT_H / 2 + offset.y * scaleFactor - drawH / 2;

      ctx.drawImage(img, drawX, drawY, drawW, drawH);

      const blob = await new Promise<Blob | null>((resolve) =>
        offscreen.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
      );

      if (!blob) throw new Error('Failed to generate cropped portrait file');

      const croppedFile = new File([blob], `star-portrait-${Date.now()}.jpg`, {
        type: 'image/jpeg',
      });

      const uploaded = await birthdayApi.uploadMedia(birthdayId, croppedFile);
      onChange(uploaded.url);
      setSourceUrl(null);
      revokeTempUrl();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to upload cropped portrait.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancelCrop = () => {
    setSourceUrl(null);
    revokeTempUrl();
  };

  const baseScale = getBaseScale(naturalSize.w, naturalSize.h);

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-zinc-200 flex items-center gap-1.5">
          <span>Birthday Person's Portrait Photograph</span>
          <span className="text-amber-400 font-bold">*</span>
        </label>
        <span className="text-[11px] text-zinc-400">JPG, PNG, WebP • Max {MAX_FILE_MB}MB</span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) {
            handleFileSelect(e.target.files[0]);
            e.target.value = '';
          }
        }}
      />

      {/* Interactive Crop & Zoom Studio */}
      {sourceUrl ? (
        <div className="rounded-2xl border border-amber-500/40 bg-zinc-950/90 p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-cinzel font-bold text-amber-300 uppercase tracking-wider">
              <Crop className="w-4 h-4" />
              <span>Frame & Crop Star Portrait</span>
            </div>
            <span className="text-[11px] text-zinc-400 flex items-center gap-1">
              <Move className="w-3.5 h-3.5 text-purple-400" />
              Drag to center face
            </span>
          </div>

          <div className="flex flex-col items-center">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="relative overflow-hidden rounded-2xl border-2 border-amber-400/60 bg-black cursor-grab active:cursor-grabbing touch-none shadow-[0_0_30px_rgba(251,191,36,0.18)]"
              style={{ width: CROP_VIEW_W, height: CROP_VIEW_H }}
            >
              <img
                src={sourceUrl}
                alt="Portrait crop preview"
                draggable={false}
                className="absolute top-1/2 left-1/2 max-w-none pointer-events-none select-none"
                style={{
                  width: naturalSize.w * baseScale * zoom,
                  height: naturalSize.h * baseScale * zoom,
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                }}
              />

              {/* Subtle Face-Centering Guide Overlay */}
              <div className="absolute inset-0 pointer-events-none border border-white/10">
                <div className="absolute inset-x-0 top-1/3 border-t border-dashed border-amber-300/25" />
                <div className="absolute inset-x-0 top-2/3 border-t border-dashed border-amber-300/25" />
                <div className="absolute inset-y-0 left-1/3 border-l border-dashed border-amber-300/25" />
                <div className="absolute inset-y-0 left-2/3 border-l border-dashed border-amber-300/25" />
                <div className="absolute top-[16%] left-1/2 -translate-x-1/2 w-36 h-44 rounded-full border border-dashed border-amber-300/35" />
              </div>
            </div>

            {/* Zoom Controls */}
            <div className="w-full max-w-xs mt-4 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleZoomChange(zoom - 0.15)}
                className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              <input
                type="range"
                min={1}
                max={3}
                step={0.02}
                value={zoom}
                onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
                className="flex-1 accent-amber-400 cursor-pointer"
              />

              <button
                type="button"
                onClick={() => handleZoomChange(zoom + 0.15)}
                className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setOffset({ x: 0, y: 0 });
                }}
                className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white cursor-pointer"
                title="Reset Framing"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {warning && (
            <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2">
              {warning}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={handleCancelCrop}
              disabled={isUploading}
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
            <button
              type="button"
              onClick={handleApplyCropAndUpload}
              disabled={isUploading}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-cinzel font-bold text-xs tracking-wider uppercase flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Apply Crop & Save Portrait</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : valueUrl ? (
        /* Uploaded Preview State */
        <div className="rounded-2xl border border-amber-500/35 bg-zinc-950/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Portrait Uploaded & Ready for Star Reconstruction</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openCropperWithUrl(valueUrl, false)}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-300 text-[11px] font-medium flex items-center gap-1 transition cursor-pointer"
              >
                <Crop className="w-3 h-3" />
                <span>Adjust Crop</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-medium flex items-center gap-1 transition cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Replace</span>
              </button>

              <button
                type="button"
                onClick={() => onChange('')}
                className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition cursor-pointer"
                title="Remove photograph"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-24 h-30 rounded-xl overflow-hidden border border-amber-400/30 bg-black shrink-0">
              <img
                src={valueUrl}
                alt="Star portrait preview"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              This portrait will materialize in Scene 2 from thousands of glowing gold and silver star particles before blasting into the cosmic title reveal.
            </p>
          </div>
        </div>
      ) : (
        /* Empty Upload Dropzone */
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.[0]) {
              handleFileSelect(e.dataTransfer.files[0]);
            }
          }}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-zinc-800 hover:border-amber-500/60 bg-zinc-950/40 hover:bg-amber-500/5 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all"
        >
          <div className="w-12 h-12 rounded-full bg-zinc-900 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-3">
            <ImageIcon className="w-5 h-5" />
          </div>
          <p className="text-xs sm:text-sm font-medium text-zinc-200">
            Click to upload or drag & drop portrait photograph
          </p>
          <p className="text-[11px] text-zinc-400 mt-1 max-w-md">
            Prefer a clear portrait photograph with a visible face. You can crop, pan, and zoom right after choosing your image.
          </p>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-950/30 border border-rose-500/30 rounded-xl px-3 py-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
