import React, { useRef, useState, useEffect } from 'react';
import { Upload, X, Play, Pause, RefreshCw, FileAudio, FileVideo, ImageIcon, CheckCircle2, AlertCircle } from 'lucide-react';
import { birthdayApi } from '../../services/birthdayApi';

interface MediaUploaderProps {
  label: string;
  sublabel?: string;
  accept: 'audio' | 'video' | 'image';
  birthdayId: string;
  valueUrl?: string;
  onUploadSuccess: (url: string, filename: string, duration?: number) => void;
  onRemove?: () => void;
  required?: boolean;
  maxSizeMB?: number;
  showWaveform?: boolean;
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({
  label,
  sublabel,
  accept,
  birthdayId,
  valueUrl,
  onUploadSuccess,
  onRemove,
  required = false,
  maxSizeMB = 50,
  showWaveform = false,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [fileDetails, setFileDetails] = useState<{ name: string; size: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const mimeMap = {
    audio: 'audio/mp3,audio/wav,audio/ogg,audio/m4a,audio/webm,audio/mpeg',
    video: 'video/mp4,video/webm,video/quicktime,video/ogg',
    image: 'image/jpeg,image/png,image/webp,image/gif',
  };

  const handleFile = async (file: File) => {
    setError(null);

    // Validate size
    const maxBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      setError(`File size exceeds limit (${maxSizeMB}MB max). Selected: ${(file.size / (1024 * 1024)).toFixed(1)}MB`);
      return;
    }

    // Validate type
    const generalType = file.type.split('/')[0];
    if (accept === 'audio' && generalType !== 'audio' && file.type !== 'video/ogg') {
      setError('Please select a valid audio file (.mp3, .wav, .m4a, .ogg)');
      return;
    }
    if (accept === 'video' && generalType !== 'video') {
      setError('Please select a valid video file (.mp4, .webm, .mov)');
      return;
    }
    if (accept === 'image' && generalType !== 'image') {
      setError('Please select a valid image file (.jpg, .png, .webp, .gif)');
      return;
    }

    setFileDetails({
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
    });

    setIsUploading(true);
    try {
      const result = await birthdayApi.uploadMedia(birthdayId, file);
      onUploadSuccess(result.url, result.filename);
      setIsUploading(false);
    } catch (err: unknown) {
      setIsUploading(false);
      setError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const togglePlayAudio = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  // Draw simulated waveform for voice recordings
  useEffect(() => {
    if (!showWaveform || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = (canvas.width = canvas.offsetWidth || 300);
    const height = (canvas.height = 48);

    ctx.clearRect(0, 0, width, height);
    const barCount = 36;
    const barWidth = 4;
    const gap = (width - barCount * barWidth) / (barCount - 1);

    for (let i = 0; i < barCount; i++) {
      // Deterministic waveform pattern
      const angle = (i / barCount) * Math.PI * 4;
      const progress = duration ? currentTime / duration : 0;
      const isPast = i / barCount <= progress;
      const h = Math.max(8, Math.sin(angle) * 18 + Math.cos(angle * 1.5) * 12 + 20);

      ctx.fillStyle = isPast ? '#f59e0b' : '#52525b';
      const x = i * (barWidth + gap);
      const y = (height - h) / 2;
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, h, 2);
      ctx.fill();
    }
  }, [showWaveform, currentTime, duration]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-medium text-zinc-200 flex items-center gap-1.5">
          {label}
          {required && <span className="text-amber-400 font-bold">*</span>}
        </label>
        {sublabel && <span className="text-[11px] text-zinc-400">{sublabel}</span>}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={mimeMap[accept]}
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
          }
        }}
      />

      {/* Uploaded state */}
      {valueUrl ? (
        <div className="relative rounded-xl border border-purple-500/30 bg-purple-950/20 p-3.5 backdrop-blur-md transition-all">
          {/* Header row */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Media Uploaded</span>
              {fileDetails && (
                <span className="text-[11px] text-zinc-400">
                  ({fileDetails.name} • {fileDetails.size})
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1 text-[11px] rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 flex items-center gap-1 transition"
                title="Replace with another file"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Replace</span>
              </button>

              {onRemove && (
                <button
                  type="button"
                  onClick={onRemove}
                  className="p-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition"
                  title="Remove media"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Media Previews */}
          {accept === 'audio' && (
            <div className="flex flex-col gap-2 pt-1">
              <audio
                ref={audioRef}
                src={valueUrl}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onEnded={() => setIsPlaying(false)}
              />

              <div className="flex items-center gap-3 bg-zinc-900/60 rounded-lg p-2.5 border border-zinc-800">
                <button
                  type="button"
                  onClick={togglePlayAudio}
                  className="w-8 h-8 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 flex items-center justify-center text-zinc-950 shadow-md cursor-pointer transition shrink-0"
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                </button>

                {showWaveform ? (
                  <div className="flex-1 overflow-hidden">
                    <canvas ref={canvasRef} className="w-full h-8 block" />
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col gap-1">
                    <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-amber-400 h-full transition-all"
                        style={{
                          width: `${duration ? (currentTime / duration) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                <span className="text-[11px] font-mono text-zinc-400 shrink-0">
                  {formatTime(currentTime)} / {duration ? formatTime(duration) : '--:--'}
                </span>
              </div>
            </div>
          )}

          {accept === 'video' && (
            <div className="mt-2 rounded-lg overflow-hidden bg-black border border-zinc-800 relative">
              <video
                ref={videoRef}
                src={valueUrl}
                controls
                className="w-full max-h-56 object-contain"
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
              />
              {duration !== null && (
                <div className="px-3 py-1.5 bg-zinc-900/90 text-[11px] text-zinc-300 font-mono flex justify-between border-t border-zinc-800">
                  <span>Duration: {formatTime(duration)}</span>
                  <span>Supported MP4/WebM</span>
                </div>
              )}
            </div>
          )}

          {accept === 'image' && (
            <div className="mt-2 rounded-lg overflow-hidden border border-zinc-800 relative group max-h-48 flex items-center justify-center bg-zinc-950">
              <img
                src={valueUrl}
                alt="Uploaded preview"
                className="max-h-48 w-full object-cover transition-transform group-hover:scale-105"
              />
            </div>
          )}
        </div>
      ) : (
        /* Empty upload zone */
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
            isUploading
              ? 'border-amber-500/60 bg-amber-500/5'
              : 'border-zinc-800 hover:border-purple-500/60 bg-zinc-950/40 hover:bg-purple-950/10'
          }`}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-2">
              <RefreshCw className="w-6 h-6 text-amber-400 animate-spin" />
              <span className="text-xs text-amber-300 font-medium">Uploading to storage...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center text-center gap-1.5">
              <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-amber-400 transition">
                {accept === 'audio' && <FileAudio className="w-5 h-5 text-purple-400" />}
                {accept === 'video' && <FileVideo className="w-5 h-5 text-pink-400" />}
                {accept === 'image' && <ImageIcon className="w-5 h-5 text-amber-400" />}
              </div>
              <p className="text-xs font-medium text-zinc-300">
                Click to browse or drag & drop {accept}
              </p>
              <p className="text-[11px] text-zinc-400">
                Max {maxSizeMB}MB • {accept === 'audio' ? 'MP3, WAV, OGG, M4A' : accept === 'video' ? 'MP4, WebM, MOV' : 'JPG, PNG, WebP'}
              </p>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="mt-2 flex items-center gap-1.5 text-xs text-rose-400">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

