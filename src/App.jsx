import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import CoverGate from './components/CoverGate';
import HeroCountdown from './components/HeroCountdown';
import CoupleProfile from './components/CoupleProfile';
import ScriptureStory from './components/ScriptureStory';
import EventLocation from './components/EventLocation';
import GalleryReel from './components/GalleryReel';
import RsvpWishes from './components/RsvpWishes';
import DigitalGift from './components/DigitalGift';
import ClosingFooter from './components/ClosingFooter';
import WhatsappShareManager from './components/WhatsappShareManager';
import {
  VoyageProgressBar,
  ShipWheelAudioButton,
  WaveDivider,
  BottomNavDock,
} from './components/NauticalDecor';
import { getGuestNameFromUrl } from './data/weddingData';
import { audioEngine } from './utils/audioEngine';

function isShareRoute() {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '');
  const params = new URLSearchParams(window.location.search);
  return path === '/share' || params.get('share') === '1';
}

export default function App() {
  const [showShareTool] = useState(() => isShareRoute());
  const [guestName] = useState(() => getGuestNameFromUrl());
  const [isOpened, setIsOpened] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (showShareTool) {
      document.body.style.overflow = '';
      return undefined;
    }
    document.body.style.overflow = isOpened ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpened, showShareTool]);

  useEffect(() => {
    if (showShareTool || isOpened) return undefined;

    // Preload MP3 & attempt intro playback from 00:00 on Cover Gate
    let cancelled = false;
    audioEngine.ensureAudio();

    const tryAutoplayIntro = async () => {
      const ok = await audioEngine.playIntro();
      if (!cancelled) setIsMusicPlaying(ok);
    };

    tryAutoplayIntro();

    // If browser blocks unmuted autoplay on initial load, unlock intro on first interaction on cover
    const handleFirstCoverTouch = async (event) => {
      if (isOpened || audioEngine.isPlaying) return;
      // If user clicked the Open Invitation button or audio button directly, let their own handler run
      const target = event.target;
      if (target && typeof target.closest === 'function' && target.closest('button')) return;
      const ok = await audioEngine.playIntro();
      if (!cancelled) setIsMusicPlaying(ok);
    };

    window.addEventListener('pointerdown', handleFirstCoverTouch, { passive: true });
    window.addEventListener('keydown', handleFirstCoverTouch, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener('pointerdown', handleFirstCoverTouch);
      window.removeEventListener('keydown', handleFirstCoverTouch);
    };
  }, [showShareTool, isOpened]);

  useEffect(() => {
    return () => {
      audioEngine.destroy();
    };
  }, []);

  const showToast = (msg) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  if (showShareTool) {
    return <WhatsappShareManager />;
  }

  const handleOpenInvitation = async () => {
    setIsOpened(true);
    // Play from beginning (00:00) or continue smoothly if already playing on cover
    const started = await audioEngine.playContinuous();
    setIsMusicPlaying(started);
  };

  const handleToggleAudio = async () => {
    const playing = await audioEngine.toggle();
    setIsMusicPlaying(playing);
  };

  return (
    <div className="relative min-h-screen bg-navy-900 text-ivory-100">
      {/* Page 1: Opening Cover Gate */}
      <AnimatePresence>
        {!isOpened && (
          <CoverGate
            guestName={guestName}
            onOpen={handleOpenInvitation}
            isMusicPlaying={isMusicPlaying}
            onToggleAudio={handleToggleAudio}
          />
        )}
      </AnimatePresence>

      {/* Persistent Voyage Navigation & Audio Chrome (Visible once opened) */}
      {isOpened && (
        <>
          <VoyageProgressBar />
          <ShipWheelAudioButton
            isPlaying={isMusicPlaying}
            onToggle={handleToggleAudio}
          />
          <BottomNavDock />
        </>
      )}

      {/* Main Wedding Invitation Voyage */}
      <main aria-hidden={!isOpened}>
        {/* Page 2: Hero & Countdown (Nautical Horizon Motion) */}
        <HeroCountdown guestName={guestName} />

        <WaveDivider fromColor="#0A192F" toColor="#FAF7F2" />

        {/* Page 3: Profil Mempelai (Compass & Arch Motion) */}
        <CoupleProfile />

        <WaveDivider fromColor="#FAF7F2" toColor="#0A192F" />

        {/* Page 4: Ayat Alkitab & Love Story (Voyage Timeline Motion) */}
        <ScriptureStory />

        <WaveDivider fromColor="#0A192F" toColor="#FAF7F2" />

        {/* Page 5: Detail Pemberkatan & Lokasi (Sacred Lighthouse Motion) */}
        <EventLocation />

        <WaveDivider fromColor="#FAF7F2" toColor="#0A192F" />

        {/* Page 6: Galeri Prewedding (Interactive Ken Burns Reel) */}
        <GalleryReel />

        <WaveDivider fromColor="#0A192F" toColor="#FAF7F2" />

        {/* Page 7A: RSVP & Ucapan Doa */}
        <RsvpWishes guestName={guestName} onNotify={showToast} />

        {/* Page 7B: Amplop Digital BCA */}
        <DigitalGift onNotify={showToast} />

        <WaveDivider fromColor="#F2ECE1" toColor="#040B16" />

        {/* Page 7C: Closing & Footer (Starlight Sea Closing Motion) */}
        <ClosingFooter />
      </main>

      {/* Luxury Gold Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            role="status"
            aria-live="polite"
            className="fixed top-11 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-gold-400/70 bg-navy-950/95 px-5 py-3 text-xs sm:text-sm font-medium text-gold-200 shadow-[0_12px_40px_rgba(4,11,22,0.9)] backdrop-blur-xl max-w-[92vw]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-400" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
