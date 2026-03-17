import React, { useEffect } from 'react';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, ExternalLink, Share2, X } from 'lucide-react';

interface ImageModalProps {
  imageUrl: string | null;
  onClose: () => void;
  showShare?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
}

export const ImageModal: React.FC<ImageModalProps> = ({ imageUrl, onClose, showShare = true, onPrev, onNext }) => {
  const canNavigate = Boolean(onPrev && onNext);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && imageUrl) {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }

      if (imageUrl && canNavigate && event.key === 'ArrowLeft') {
        event.preventDefault();
        event.stopPropagation();
        onPrev?.();
      }

      if (imageUrl && canNavigate && event.key === 'ArrowRight') {
        event.preventDefault();
        event.stopPropagation();
        onNext?.();
      }
    };
    
    if (imageUrl) {
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown, true);
    }
    
    return () => {
      // Restore body scroll when modal closes
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [onClose, imageUrl, canNavigate, onPrev, onNext]);

  // Don't render anything if no image URL
  if (!imageUrl) {
    return null;
  }

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!imageUrl) return;
  
    try {
      const response = await fetch(imageUrl, { mode: 'cors' });
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
  
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = imageUrl.split('/').pop() || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleOpenNewTab = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!imageUrl) return;
    window.open(imageUrl, '_blank', 'noopener,noreferrer');
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!imageUrl) return;
    navigator.clipboard.writeText(imageUrl).then(() => {
      alert('Link copied to clipboard!');
    }).catch(err => {
      console.error('Failed to copy link:', err);
      alert('Failed to copy link.');
    });
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    // Only close if clicking directly on the backdrop
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const modalContent = (
    <AnimatePresence>
      <motion.div
        key="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        className="fixed inset-0 bg-black/90 flex items-center justify-center p-3"
        onClick={handleBackdropClick}
        style={{ 
          zIndex: 9999,
          pointerEvents: 'auto'
        }}
      >
        <motion.div
          key="modal-content-wrapper"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="relative flex flex-col items-center max-w-full max-h-full"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button in top right */}
          <button
            onClick={onClose}
            className="absolute -top-12 right-0 text-white/80 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10 z-10"
            title="Close (Esc)"
          >
            <X size={24} />
          </button>

          {/* Image */}
          <div className="relative block max-w-[90vw] max-h-[78vh]">
            <Image
              src={imageUrl}
              alt="Enlarged attachment"
              width={1920}
              height={1080}
              className="rounded-lg shadow-2xl"
              style={{ objectFit: 'contain', maxWidth: '90vw', maxHeight: '78vh' }}
            />

            {canNavigate && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onPrev?.();
                  }}
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full bg-black/45 text-white hover:bg-black/70 transition-colors flex items-center justify-center"
                  aria-label="Previous image"
                  title="Previous image"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onNext?.();
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full bg-black/45 text-white hover:bg-black/70 transition-colors flex items-center justify-center"
                  aria-label="Next image"
                  title="Next image"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}
          </div>

          {/* Control Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.2 }}
            className="mt-4 flex items-center gap-3 bg-black/70 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg"
          >
            {/* Download Button */}
            <button
              onClick={handleDownload}
              className="text-gray-300 hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/10"
              title="Download Image"
            >
              <Download size={18} />
            </button>

            {/* Open in New Tab Button */}
            <button
              onClick={handleOpenNewTab}
              className="text-gray-300 hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/10"
              title="Open in New Tab"
            >
              <ExternalLink size={18} />
            </button>

            {showShare && (
              <button
                onClick={handleShare}
                className="text-gray-300 hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/10"
                title="Share"
              >
                <Share2 size={18} />
              </button>
            )}

            {/* Separator */}
            <div className="w-px h-5 bg-white/20"></div>

            {/* Close Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="text-gray-200 hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/10"
              title="Close (Esc)"
            >
              <X size={22} />
            </button>
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return typeof document !== 'undefined' 
    ? createPortal(modalContent, document.body)
    : null;
};
