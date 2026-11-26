import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Volume2, VolumeX, Heart, Calendar, Image, MessageCircleHeart, Sparkles } from 'lucide-react';
import { WEDDING_DATA } from '../data/weddingData';

/**
 * Top Scroll-Driven Voyage Progress Bar with sailing ship icon (Lapisan B)
 */
export function VoyageProgressBar() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  const shipLeft = useTransform(smoothProgress, [0, 1], ['2%', '94%']);

  return (
    <div
      className="fixed inset-x-0 top-0 z-50 h-8 pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Subtle dark backdrop hairline */}
      <div className="h-[3px] w-full bg-navy-950/50 backdrop-blur-sm">
        <motion.div
          className="h-full origin-left bg-gradient-to-r from-gold-600 via-gold-300 to-gold-500 shadow-[0_0_12px_rgba(197,160,89,0.85)]"
          style={{ scaleX: smoothProgress }}
        />
      </div>

      {/* Miniature sailing ship gliding along the gold voyage line */}
      <motion.div
        style={{ left: shipLeft }}
        className="absolute top-[2px] -translate-x-1/2 flex flex-col items-center"
      >
        <div className="rounded-full bg-navy-900/90 border border-gold-400/50 p-1 shadow-[0_4px_14px_rgba(4,11,22,0.7)]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            {/* Main sail */}
            <path
              d="M12 3L18.5 14H12V3Z"
              fill="#F3E3BD"
              fillOpacity="0.95"
            />
            {/* Fore sail */}
            <path
              d="M11 6L6 14H11V6Z"
              fill="#C5A059"
              fillOpacity="0.9"
            />
            {/* Hull */}
            <path
              d="M3.5 16H20.5L18.2 19.5C17.8 20.1 17.1 20.5 16.4 20.5H7.6C6.9 20.5 6.2 20.1 5.8 19.5L3.5 16Z"
              fill="#C5A059"
            />
            <path
              d="M2 21.5C4 20.5 6 22.5 8 21.5C10 20.5 12 22.5 14 21.5C16 20.5 18 22.5 20 21.5"
              stroke="#E4C888"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Persistent Floating Ship Wheel Audio Toggle (Lapisan B)
 */
export function ShipWheelAudioButton({ isPlaying, onToggle }) {
  return (
    <div className="fixed bottom-20 right-4 z-40 sm:bottom-6 sm:right-6 flex items-center gap-2.5">
      {/* Compact Track Pill */}
      <motion.div
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        className="hidden sm:flex items-center gap-2 rounded-full border border-gold-500/35 bg-navy-900/85 px-3.5 py-1.5 backdrop-blur-md shadow-luxury"
      >
        <span
          className={`h-2 w-2 rounded-full ${
            isPlaying ? 'bg-gold-400 animate-pulse' : 'bg-ivory-200/30'
          }`}
        />
        <span className="text-[11px] tracking-wider text-ivory-100/85 font-medium">
          {WEDDING_DATA.music.title}
        </span>
      </motion.div>

      <button
        type="button"
        onClick={onToggle}
        aria-label={isPlaying ? 'Matikan musik latar' : 'Putar musik latar'}
        title={
          isPlaying
            ? `Sedang memutar: ${WEDDING_DATA.music.title} (Klik untuk jeda)`
            : `Putar: ${WEDDING_DATA.music.title}`
        }
        className="group relative flex h-12 w-12 items-center justify-center rounded-full border border-gold-400/60 bg-navy-900/90 text-gold-300 shadow-[0_8px_28px_rgba(4,11,22,0.75)] backdrop-blur-md transition-transform duration-300 hover:scale-105 active:scale-95"
      >
        {isPlaying && (
          <span className="pointer-events-none absolute inset-0 rounded-full border border-gold-400/50 animate-ping opacity-40" />
        )}

        {/* Rotating Nautical Ship Wheel SVG */}
        <svg
          width="28"
          height="28"
          viewBox="0 0 36 36"
          fill="none"
          className={`transition-opacity ${
            isPlaying ? 'animate-spin-helm opacity-100' : 'opacity-70'
          }`}
        >
          <circle cx="18" cy="18" r="9.5" stroke="#C5A059" strokeWidth="1.8" />
          <circle cx="18" cy="18" r="3.4" stroke="#F3E3BD" strokeWidth="1.6" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 18 18)`}>
              <line
                x1="18"
                y1="3.5"
                x2="18"
                y2="14.5"
                stroke="#C5A059"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <circle cx="18" cy="3.2" r="1.4" fill="#F3E3BD" />
            </g>
          ))}
        </svg>

        {/* Mini sound state badge */}
        <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gold-500 text-navy-950 shadow">
          {isPlaying ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
        </span>
      </button>
    </div>
  );
}

/**
 * Multi-layered Animated SVG Wave Section Divider
 */
export function WaveDivider({
  fromColor = '#0A192F',
  toColor = '#FAF7F2',
  flip = false,
}) {
  return (
    <div
      className={`relative -my-px w-full overflow-hidden leading-none ${flip ? 'rotate-180' : ''}`}
      style={{ backgroundColor: fromColor }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 110"
        preserveAspectRatio="none"
        className="relative block h-14 w-[108%] sm:h-20"
      >
        <path
          d="M0,44 C220,98 460,4 720,52 C980,100 1220,22 1440,60 L1440,110 L0,110 Z"
          fill="#C5A059"
          fillOpacity="0.22"
          className="animate-wave-reverse"
        />
        <path
          d="M0,62 C260,12 520,104 780,58 C1040,12 1260,84 1440,46 L1440,110 L0,110 Z"
          fill={toColor}
          fillOpacity="0.55"
          className="animate-wave-slow"
        />
        <path
          d="M0,74 C290,118 540,26 840,74 C1100,114 1280,44 1440,72 L1440,110 L0,110 Z"
          fill={toColor}
        />
      </svg>
    </div>
  );
}

/**
 * Nautical Compass Rose SVG (Scroll-rotatable in Couple Profile section)
 */
export function CompassRose({ className = '', rotationStyle }) {
  return (
    <motion.svg
      style={rotationStyle}
      viewBox="0 0 200 200"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="100" cy="100" r="94" stroke="#C5A059" strokeWidth="0.7" strokeDasharray="3 5" strokeOpacity="0.55" />
      <circle cx="100" cy="100" r="82" stroke="#C5A059" strokeWidth="1" strokeOpacity="0.45" />
      <circle cx="100" cy="100" r="64" stroke="#C5A059" strokeWidth="0.6" strokeOpacity="0.35" />

      {/* Degree ticks */}
      {Array.from({ length: 36 }).map((_, idx) => (
        <line
          key={idx}
          x1="100"
          y1="14"
          x2="100"
          y2={idx % 3 === 0 ? '24' : '19'}
          stroke="#C5A059"
          strokeWidth={idx % 9 === 0 ? '1.4' : '0.7'}
          strokeOpacity="0.5"
          transform={`rotate(${idx * 10} 100 100)`}
        />
      ))}

      {/* Cardinal 4-point star */}
      <polygon points="100,18 112,88 100,100 88,88" fill="#C5A059" fillOpacity="0.65" />
      <polygon points="100,182 112,112 100,100 88,112" fill="#C5A059" fillOpacity="0.32" />
      <polygon points="182,100 112,112 100,100 112,88" fill="#C5A059" fillOpacity="0.45" />
      <polygon points="18,100 88,112 100,100 88,88" fill="#C5A059" fillOpacity="0.45" />

      {/* Diagonal points */}
      <polygon points="154,46 108,92 100,100 92,92" fill="#C5A059" fillOpacity="0.28" transform="rotate(0 100 100)" />
      <polygon points="154,154 108,108 100,100 108,92" fill="#C5A059" fillOpacity="0.22" />
      <polygon points="46,154 92,108 100,100 92,92" fill="#C5A059" fillOpacity="0.22" />
      <polygon points="46,46 92,92 100,100 108,92" fill="#C5A059" fillOpacity="0.28" />

      <circle cx="100" cy="100" r="8" fill="#0A192F" stroke="#C5A059" strokeWidth="1.5" />
      <circle cx="100" cy="100" r="2.5" fill="#F3E3BD" />

      {/* Cardinal Letters */}
      <text x="100" y="12" textAnchor="middle" fill="#C5A059" fontSize="9" fontFamily="Cinzel, serif" letterSpacing="1">
        N
      </text>
      <text x="100" y="196" textAnchor="middle" fill="#C5A059" fontSize="8" fontFamily="Cinzel, serif" fillOpacity="0.7">
        S
      </text>
      <text x="193" y="103" textAnchor="middle" fill="#C5A059" fontSize="8" fontFamily="Cinzel, serif" fillOpacity="0.7">
        E
      </text>
      <text x="7" y="103" textAnchor="middle" fill="#C5A059" fontSize="8" fontFamily="Cinzel, serif" fillOpacity="0.7">
        W
      </text>
    </motion.svg>
  );
}

/**
 * Refined Nautical Anchor Ornament Divider
 */
export function AnchorDivider({ light = false }) {
  const stroke = light ? '#C5A059' : '#A6833E';
  return (
    <div className="my-4 flex items-center justify-center gap-3" aria-hidden="true">
      <span className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-gold-500/70" />
      <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="5.5" r="2.3" stroke={stroke} strokeWidth="1.4" />
        <line x1="14" y1="8" x2="14" y2="23" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        <line x1="9.5" y1="11.5" x2="18.5" y2="11.5" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        <path
          d="M6.5 17.5C6.5 21.3 9.8 23.5 14 23.5C18.2 23.5 21.5 21.3 21.5 17.5"
          stroke={stroke}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path d="M5 18.5L6.5 16.5L8.2 18.2" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M19.8 18.2L21.5 16.5L23 18.5" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-gold-500/70" />
    </div>
  );
}

/**
 * Mobile-First Floating Nautical Quick Navigation Dock
 */
export function BottomNavDock() {
  const items = [
    { href: '#hero', label: 'Beranda', icon: Sparkles },
    { href: '#couple', label: 'Mempelai', icon: Heart },
    { href: '#event', label: 'Acara', icon: Calendar },
    { href: '#gallery', label: 'Galeri', icon: Image },
    { href: '#rsvp', label: 'RSVP', icon: MessageCircleHeart },
  ];

  return (
    <nav
      aria-label="Navigasi Undangan"
      className="fixed bottom-3 left-1/2 z-40 -translate-x-1/2 rounded-full border border-gold-500/45 bg-navy-950/95 px-2.5 py-1.5 shadow-[0_12px_36px_rgba(4,11,22,0.85)] backdrop-blur-xl"
    >
      <ul className="flex items-center gap-1 sm:gap-2">
        {items.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <a
              href={href}
              className="flex flex-col items-center gap-0.5 rounded-full px-3 py-1 text-ivory-100/75 transition-colors hover:bg-gold-500/15 hover:text-gold-300"
            >
              <Icon className="h-4 w-4" />
              <span className="text-[10px] font-medium tracking-wide">{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
