import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Navigation, CalendarPlus, Church, Radio, Youtube } from 'lucide-react';
import NauticalMotionCanvas from './NauticalMotionCanvas';
import { AnchorDivider } from './NauticalDecor';
import { WEDDING_DATA, getGoogleCalendarUrl } from '../data/weddingData';

export default function EventLocation() {
  const { event } = WEDDING_DATA;

  return (
    <section
      id="event"
      className="relative overflow-hidden bg-ivory-100 py-20 sm:py-28 text-navy-900"
    >
      <div className="relative z-10 mx-auto max-w-4xl px-5">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <p className="font-display text-[11px] uppercase tracking-[0.3em] text-gold-700">
            Save The Date
          </p>
          <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-semibold text-navy-900">
            Jadwal &amp; Lokasi Pemberkatan
          </h2>
          <AnchorDivider />
          <p className="mx-auto max-w-lg text-sm sm:text-[15px] text-navy-800/80">
            Dengan penuh sukacita, kami mengundang kehadiran serta doa restu Anda pada ibadah
            pemberkatan pernikahan kami.
          </p>
        </motion.div>

        {/* Main Luxury Nautical Event Card with Sacred Lighthouse Motion */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9 }}
          className="relative mt-12 overflow-hidden rounded-3xl border border-gold-500/40 bg-navy-900 text-ivory-100 shadow-luxury"
        >
          {/* Sacred Lighthouse Dawn Horizon Motion Canvas */}
          <NauticalMotionCanvas mode="lighthouse" density={0.9} />

          {/* Banner Photo: Pedang Pora Portrait (18.29.44.jpeg) with Slow Zoom-Out */}
          <div className="relative h-72 sm:h-96 w-full overflow-hidden">
            <img
              src={event.bannerPhoto}
              alt="Joel dan Zefanya — Ibadah Pemberkatan Nikah"
              style={{ objectPosition: event.bannerObjectPosition }}
              className="h-full w-full object-cover kb-zoom-out scale-[1.01]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/35 to-navy-950/35" />

            {/* Subtle Sacred Matrimony Emblem top-left (clear of Joel's officer cap) */}
            <div className="absolute top-3.5 left-3.5 flex items-center gap-2 rounded-full border border-gold-400/45 bg-navy-950/80 px-3.5 py-1.5 backdrop-blur-md">
              <Church className="h-3.5 w-3.5 text-gold-300" />
              <span className="font-display text-[10px] tracking-[0.22em] uppercase text-gold-200">
                {event.subtitle}
              </span>
            </div>

            {/* Title overlay at bottom of banner */}
            <div className="absolute bottom-5 inset-x-6 text-center">
              <p className="font-display text-[11px] uppercase tracking-[0.3em] text-gold-300">
                Ibadah Pemberkatan
              </p>
              <h3 className="mt-1 font-serif text-4xl sm:text-5xl font-semibold text-ivory-50">
                {event.title}
              </h3>
            </div>
          </div>

          {/* Structured Event Details */}
          <div className="relative z-10 px-6 pb-8 pt-6 sm:px-10 sm:pb-10">
            {/* Date & Time Highlight Strip */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3.5 rounded-2xl border border-gold-500/25 bg-navy-950/60 p-4 backdrop-blur-md">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-300 border border-gold-500/30">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-display uppercase tracking-[0.22em] text-gold-300">
                    Hari &amp; Tanggal
                  </p>
                  <p className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-ivory-50">
                    {event.dateDisplay}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-gold-500/25 bg-navy-950/60 p-4 backdrop-blur-md">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-300 border border-gold-500/30">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-display uppercase tracking-[0.22em] text-gold-300">
                    Waktu Ibadah
                  </p>
                  <p className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-ivory-50">
                    {event.timeDisplay}
                  </p>
                </div>
              </div>
            </div>

            {/* Venue & Address Card */}
            <div className="mt-4 rounded-2xl border border-gold-500/25 bg-navy-950/60 p-5 sm:p-6 backdrop-blur-md">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-300 border border-gold-500/30">
                  <MapPin className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-display uppercase tracking-[0.22em] text-gold-300">
                    Lokasi Gereja
                  </p>
                  <h4 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-ivory-50">
                    {event.venueName}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-ivory-200/80">
                    {event.address}
                  </p>
                  <div className="mt-3 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-gold-500/30 bg-navy-900/90 px-3.5 py-1.5 text-[11px] font-medium text-gold-300">
                    <span className="whitespace-nowrap">Google Plus Code:</span>
                    <span className="font-mono text-ivory-100">{event.plusCode}</span>
                  </div>
                </div>
              </div>

              {/* Interactive Nautical Chart Pin Preview (Zero-lag, never blank) */}
              <a
                href={event.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Buka lokasi GBI Teluk Buyung House of Prayer di Google Maps"
                className="group relative mt-5 flex h-44 sm:h-52 w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-gold-500/35 bg-navy-900 nautical-grid-bg text-center transition hover:border-gold-400/75"
              >
                {/* Stylised maritime radar rings */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-56 w-56 rounded-full border border-gold-500/15"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-36 w-36 rounded-full border border-gold-500/25 border-dashed"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gold-500/15"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-gold-500/15"
                />

                {/* Pulsing Gold Location Pin */}
                <div className="relative z-10 flex flex-col items-center px-4">
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-full border border-gold-400/70 bg-navy-950/90 text-gold-300 shadow-goldGlow transition-transform duration-300 group-hover:scale-110">
                    <span className="absolute inset-0 rounded-full border border-gold-400/60 animate-ping opacity-40" />
                    <MapPin className="h-5 w-5" />
                  </span>
                  <p className="mt-3 font-serif text-xl sm:text-2xl font-semibold text-ivory-50">
                    GBI Teluk Buyung HOP
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] tracking-wider text-gold-300">
                    Q293+M73 • Marga Mulya, Bekasi Utara
                  </p>
                  <span className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-gold-400/40 bg-navy-950/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-200 group-hover:bg-gold-500 group-hover:text-navy-950 transition">
                    <Navigation className="h-3 w-3" /> Ketuk untuk Navigasi Rute
                  </span>
                </div>
              </a>

              {/* Action Buttons: Google Maps & Google Calendar */}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <a
                  href={event.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-500 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-navy-950 shadow-goldGlow transition hover:brightness-110"
                >
                  <Navigation className="h-4 w-4" />
                  Buka Google Maps
                </a>

                <a
                  href={getGoogleCalendarUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-gold-400/60 bg-navy-900/80 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-gold-200 transition hover:bg-gold-500 hover:text-navy-950"
                >
                  <CalendarPlus className="h-4 w-4" />
                  Save to Google Calendar
                </a>
              </div>
            </div>

            {/* Live Streaming YouTube Card */}
            <div className="mt-4 rounded-2xl border border-gold-500/30 bg-gradient-to-br from-navy-950/90 via-navy-900/80 to-navy-950/90 p-5 sm:p-6 backdrop-blur-md">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-400/40 bg-red-500/15 text-red-300">
                    <Radio className="h-5 w-5" />
                    <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-red-500 animate-ping opacity-75" />
                    <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-red-500" />
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-display uppercase tracking-[0.22em] text-gold-300">
                      <span>Siaran Langsung Pemberkatan</span>
                    </div>
                    <h4 className="mt-1 font-serif text-2xl font-semibold text-ivory-50">
                      Live Streaming YouTube
                    </h4>
                    <p className="mt-1 text-xs sm:text-sm leading-relaxed text-ivory-200/75">
                      Bagi keluarga dan sahabat yang berhalangan hadir langsung, mari bergabung
                      menyaksikan ibadah pemberkatan secara daring melalui YouTube Live.
                    </p>
                  </div>
                </div>

                <a
                  href={event.liveStreamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-red-400/50 bg-red-600/90 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-luxury transition hover:bg-red-500"
                >
                  <Youtube className="h-4 w-4" />
                  Tonton Live Streaming
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
