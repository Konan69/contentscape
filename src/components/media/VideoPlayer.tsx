import { useEffect, useRef } from 'react';
import { convertFileSrc } from '@tauri-apps/api/core';
import type { MediaFile } from '../../lib/types';

interface VideoPlayerProps {
  file: MediaFile;
  onClose: () => void;
}

export function VideoPlayer({ file, onClose }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isVideo = file.mediaType === 'video';

  // Convert local file path to asset URL
  const assetUrl = convertFileSrc(file.path);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
      >
        <CloseIcon />
      </button>

      {/* Media */}
      <div
        className="relative max-w-[90vw] max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {isVideo ? (
          <video
            ref={videoRef}
            src={assetUrl}
            controls
            autoPlay
            className="max-w-full max-h-[90vh] rounded-xl"
          >
            Your browser does not support the video tag.
          </video>
        ) : (
          <img
            src={assetUrl}
            alt={file.filename}
            className="max-w-full max-h-[90vh] rounded-xl object-contain"
          />
        )}

        {/* File info */}
        <div className="absolute bottom-4 left-4 right-4 px-4 py-3 rounded-xl bg-black/60 backdrop-blur-sm">
          <p className="text-white font-medium truncate">{file.filename}</p>
        </div>
      </div>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
