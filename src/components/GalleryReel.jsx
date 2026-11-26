import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Play,
  Pause,
  X,
  ChevronLeft,
  ChevronRight,
  Film,
  Maximize2,
} from 'lucide-react';
import NauticalMotionCanvas from './NauticalMotionCanvas';
import { AnchorDivider } from './NauticalDecor';
import { WEDDING_DATA } from '../data/weddingData';

const SLIDE_DURATION_MS = 4800;

export default function GalleryReel() {
  const [reelOpen, setReelOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const slides = WEDDING_DATA.slideshowReel;
  const currentSlide = slides[activeIndex] || slides[0];

  const openReelAt = (index = 0, autoPlay = true) => {
    setActiveIndex(index);
    setIsAutoPlaying(autoPlay);
    setReelOpen(true);
  };

  const openLightboxForGalleryId = (galleryItem) => {
    const idx = slides.findIndex((s) => s.src === galleryItem.src);
    openReelAt(idx >= 0 ? idx : 0, false);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    if (!reelOpen || !isAutoPlaying) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [reelOpen, isAutoPlaying, slides.length]);

  useEffect(() => {
    if (!reelOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setReelOpen(false);
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === ' ') {
        e.preventDefault();
        setIsAutoPlaying((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reelOpen]);

  return (
    <section
      id="gallery"
      className="relative overflow-hidden bg-navy-900 py-20 sm:py-28 text-ivory-100"
    >
      <NauticalMotionCanvas mode="starlight" density={0.75} />

      <div className="relative z-10 mx-auto max-w-5xl px-5">
        {/* Heading & Play Slideshow Reel CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <p className="font-display text-[11px] uppercase tracking-[0.3em] text-gold-300">
            Cinematic Moments
          </p>
          <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-semibold text-ivory-50">
            Galeri Prewedding
          </h2>
          <AnchorDivider light />
          <p className="mx-auto max-w-lg text-sm text-ivory-200/80">
            Setiap bingkai bergerak perlahan merekam kisah kasih Joel &amp; Zefanya. Tekan tombol
            di bawah untuk menonton montase sinematik otomatis.
          </p>

          <motion.button
            type="button"
            onClick={() => openReelAt(0, true)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-500 px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-navy-950 shadow-goldGlow transition hover:brightness-110"
          >
            <Film className="h-4 w-4" />
            Play Slideshow Reel
          </motion.button>
        </motion.div>

        {/* Curated Ken Burns Gallery Grid (Zero Duplicate Photos) */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WEDDING_DATA.gallery.map((photo, idx) => {
            const isLandscapeFeature = photo.aspect === 'landscape';
            return (
              <motion.button
                key={photo.id}
                type="button"
                onClick={() => openLightboxForGalleryId(photo)}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.75, delay: idx * 0.08 }}
                className={`group relative overflow-hidden rounded-2xl border border-gold-500/30 bg-navy-950 text-left shadow-luxury focus:outline-none focus:ring-2 focus:ring-gold-400 ${
                  isLandscapeFeature
                    ? 'sm:col-span-2 lg:col-span-3 aspect-[16/10] sm:aspect-[16/9]'
                    : 'aspect-[3/4]'
                }`}
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  style={{ objectPosition: photo.objectPosition }}
                  className={`h-full w-full object-cover ${photo.motionClass} ${photo.scaleClass} transition-opacity duration-500`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/15 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95" />

                <span className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-gold-400/45 bg-navy-950/65 text-gold-300 backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                  <Maximize2 className="h-4 w-4" />
                </span>

                <div className="absolute inset-x-4 bottom-4">
                  <p className="font-display text-[10px] uppercase tracking-[0.24em] text-gold-300">
                    Moment 0{idx + 1}
                  </p>
                  <h3 className="mt-0.5 font-serif text-2xl font-semibold text-ivory-50">
                    {photo.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-ivory-200/75 line-clamp-2">
                    {photo.caption}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Cinematic Auto-Play Video Slideshow Reel / Lightbox Modal */}
      <AnimatePresence>
        {reelOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex flex-col bg-navy-950/95 backdrop-blur-2xl text-ivory-100"
            role="dialog"
            aria-modal="true"
            aria-label="Cinematic Prewedding Slideshow Reel"
          >
            {/* Top Progress Segments & Controls */}
            <div className="relative z-20 mx-auto w-full max-w-3xl px-4 pt-4">
              <div className="flex gap-1.5">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Lompat ke foto ${idx + 1}`}
                    onClick={() => setActiveIndex(idx)}
                    className="h-1 flex-1 overflow-hidden rounded-full bg-ivory-100/20"
                  >
                    {idx < activeIndex && <div className="h-full w-full bg-gold-400" />}
                    {idx === activeIndex && (
                      <motion.div
                        key={`${activeIndex}-${isAutoPlaying}`}
                        initial={{ width: '0%' }}
                        animate={{ width: isAutoPlaying ? '100%' : '50%' }}
                        transition={{
                          duration: isAutoPlaying ? SLIDE_DURATION_MS / 1000 : 0.3,
                          ease: 'linear',
                        }}
                        className="h-full bg-gold-300"
                      />
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-gold-400 animate-pulse" />
                  <span className="font-display text-[11px] uppercase tracking-[0.24em] text-gold-300">
                    Slideshow Reel • {activeIndex + 1} / {slides.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAutoPlaying((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/50 bg-navy-900/80 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-gold-200 hover:bg-gold-500 hover:text-navy-950 transition"
                  >
                    {isAutoPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" /> Auto-Play
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReelOpen(false)}
                    aria-label="Tutup Slideshow Reel"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory-200/25 bg-navy-900/80 text-ivory-100 hover:border-gold-400 hover:text-gold-300 transition"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Main Cross-Dissolve Cinematic Stage */}
            <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-5">
              <div className="relative h-full max-h-[72dvh] w-full max-w-3xl overflow-hidden rounded-2xl border border-gold-500/35 bg-navy-950 shadow-luxury">
                <AnimatePresence mode="sync">
                  <motion.div
                    key={currentSlide.id}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    <img
                      src={currentSlide.src}
                      alt={currentSlide.title}
                      style={{ objectPosition: currentSlide.objectPosition }}
                      className={`h-full w-full object-cover ${currentSlide.motionClass}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-transparent to-navy-950/25" />
                  </motion.div>
                </AnimatePresence>

                {/* Prev / Next Navigation Overlay */}
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Foto sebelumnya"
                  className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gold-400/40 bg-navy-950/70 text-gold-200 backdrop-blur-md transition hover:bg-gold-500 hover:text-navy-950"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Foto berikutnya"
                  className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gold-400/40 bg-navy-950/70 text-gold-200 backdrop-blur-md transition hover:bg-gold-500 hover:text-navy-950"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>

                {/* Caption Overlay */}
                <div className="absolute inset-x-0 bottom-0 z-20 p-6 text-center">
                  <motion.h3
                    key={`title-${currentSlide.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="font-serif text-3xl sm:text-4xl font-semibold text-ivory-50"
                  >
                    {currentSlide.title}
                  </motion.h3>
                  <motion.p
                    key={`cap-${currentSlide.id}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mt-1 text-xs sm:text-sm text-gold-200/90"
                  >
                    {currentSlide.caption}
                  </motion.p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
