import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Send, CheckCircle2, Clock3, HelpCircle, Users, HeartHandshake } from 'lucide-react';
import { AnchorDivider } from './NauticalDecor';
import { WEDDING_DATA } from '../data/weddingData';

const STORAGE_KEY = 'joel_zefanya_rsvp_wishes_v3';
const WISHES_API_URL = 'https://undangan-joel-zefanya.ersyad-ersyad99.workers.dev/api/wishes';
const SEED_IDS = new Set(['seed-1', 'seed-2', 'seed-3']);

function stripSeedWishes(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((item) => item && !SEED_IDS.has(item.id));
}

function formatRelativeDate(iso) {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return 'Baru saja';
  }
}

export default function RsvpWishes({ guestName, onNotify }) {
  const [wishes, setWishes] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return stripSeedWishes(parsed);
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [name, setName] = useState(guestName || '');
  const [attendance, setAttendance] = useState('Hadir');
  const [guests, setGuests] = useState(1);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (guestName && !name) {
      setName(guestName);
    }
  }, [guestName, name]);

  useEffect(() => {
    let cancelled = false;
    const loadCloudWishes = async () => {
      try {
        const res = await fetch(WISHES_API_URL);
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return;
        const data = await res.json();
        if (cancelled || !data?.synced || !Array.isArray(data.wishes)) return;
        setWishes(stripSeedWishes(data.wishes));
      } catch {
        // fallback cleanly to localStorage
      }
    };
    loadCloudWishes();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // ignore quota errors
    }
  }, [wishes]);

  const stats = useMemo(() => {
    const attending = wishes.filter((w) => w.attendance === 'Hadir').length;
    const totalGuests = wishes
      .filter((w) => w.attendance === 'Hadir')
      .reduce((acc, w) => acc + (Number(w.guests) || 1), 0);
    const maybe = wishes.filter((w) => w.attendance === 'Masih Ragu').length;
    return { attending, totalGuests, maybe, totalWishes: wishes.length };
  }, [wishes]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedMsg = message.trim();
    if (!trimmedName || !trimmedMsg) {
      onNotify?.('Mohon lengkapi nama dan ucapan doa Anda.');
      return;
    }

    const entry = {
      id: `wish-${Date.now()}`,
      name: trimmedName,
      attendance,
      guests: attendance === 'Hadir' ? Number(guests) || 1 : 0,
      message: trimmedMsg,
      createdAt: new Date().toISOString(),
    };

    setWishes((prev) => [entry, ...prev]);
    setMessage('');
    setSubmitted(true);
    onNotify?.('Terima kasih! Konfirmasi kehadiran & doa restu Anda telah tersimpan.');
    setTimeout(() => setSubmitted(false), 3500);

    try {
      const res = await fetch(WISHES_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const data = await res.json();
        if (data?.synced && Array.isArray(data.wishes)) {
          setWishes(stripSeedWishes(data.wishes));
        }
      }
    } catch {
      // already saved locally in localStorage
    }
  };

  return (
    <section
      id="rsvp"
      className="relative overflow-hidden bg-ivory-100 py-20 sm:py-28 text-navy-900"
    >
      <div className="relative z-10 mx-auto max-w-4xl px-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <p className="font-display text-[11px] uppercase tracking-[0.3em] text-gold-700">
            Guestbook &amp; Confirmation
          </p>
          <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-semibold text-navy-900">
            RSVP &amp; Ucapan Doa
          </h2>
          <AnchorDivider />
          <p className="mx-auto max-w-lg text-sm text-navy-800/80">
            Konfirmasi kehadiran Anda sangat membantu kami dalam mempersiapkan acara pemberkatan.
            Tinggalkan pula doa dan restu terbaik untuk Joel &amp; Zefanya.
          </p>
        </motion.div>

        {/* Attendance Summary Chips */}
        <div className="mt-8 grid grid-cols-3 gap-3 max-w-xl mx-auto">
          <div className="rounded-2xl border border-gold-500/30 bg-white/80 p-3.5 text-center shadow-cardIvory">
            <p className="font-serif text-3xl font-semibold text-navy-900">{stats.attending}</p>
            <p className="text-[11px] uppercase tracking-wider text-gold-700 font-medium">
              Konfirmasi Hadir
            </p>
          </div>
          <div className="rounded-2xl border border-gold-500/30 bg-white/80 p-3.5 text-center shadow-cardIvory">
            <p className="font-serif text-3xl font-semibold text-navy-900">{stats.totalGuests}</p>
            <p className="text-[11px] uppercase tracking-wider text-gold-700 font-medium">
              Estimasi Tamu
            </p>
          </div>
          <div className="rounded-2xl border border-gold-500/30 bg-white/80 p-3.5 text-center shadow-cardIvory">
            <p className="font-serif text-3xl font-semibold text-navy-900">{stats.totalWishes}</p>
            <p className="text-[11px] uppercase tracking-wider text-gold-700 font-medium">
              Ucapan &amp; Doa
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* RSVP Form Card */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-5 rounded-3xl border border-gold-500/35 bg-navy-900 p-6 sm:p-7 text-ivory-100 shadow-luxury"
          >
            <div className="flex items-center gap-2 text-gold-300">
              <HeartHandshake className="h-4 w-4" />
              <span className="font-display text-[11px] uppercase tracking-[0.24em]">
                Konfirmasi Kehadiran
              </span>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="rsvp-name"
                  className="block text-xs font-medium uppercase tracking-wider text-ivory-200/80"
                >
                  Nama Lengkap
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Bpk. Budi Santoso"
                  className="mt-1.5 w-full rounded-xl border border-gold-500/30 bg-navy-950/75 px-4 py-2.5 text-sm text-ivory-50 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none focus:ring-1 focus:ring-gold-400"
                />
              </div>

              <div>
                <span className="block text-xs font-medium uppercase tracking-wider text-ivory-200/80">
                  Status Kehadiran
                </span>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {['Hadir', 'Masih Ragu', 'Tidak Hadir'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAttendance(opt)}
                      className={`rounded-xl border px-2 py-2 text-xs font-medium transition ${
                        attendance === opt
                          ? 'border-gold-400 bg-gold-500 text-navy-950 font-semibold shadow-goldGlow'
                          : 'border-gold-500/25 bg-navy-950/60 text-ivory-200/80 hover:border-gold-400/60'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {attendance === 'Hadir' && (
                <div>
                  <label
                    htmlFor="rsvp-guests"
                    className="block text-xs font-medium uppercase tracking-wider text-ivory-200/80"
                  >
                    Jumlah Tamu
                  </label>
                  <div className="relative mt-1.5">
                    <Users className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-400" />
                    <select
                      id="rsvp-guests"
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full rounded-xl border border-gold-500/30 bg-navy-950/75 py-2.5 pl-10 pr-4 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none focus:ring-1 focus:ring-gold-400"
                    >
                      {[1, 2, 3, 4].map((num) => (
                        <option key={num} value={num} className="bg-navy-900">
                          {num} Orang
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="rsvp-message"
                  className="block text-xs font-medium uppercase tracking-wider text-ivory-200/80"
                >
                  Ucapan &amp; Doa Restu
                </label>
                <textarea
                  id="rsvp-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tuliskan doa dan harapan terbaik Anda untuk Joel & Zefanya..."
                  className="mt-1.5 w-full resize-none rounded-xl border border-gold-500/30 bg-navy-950/75 px-4 py-2.5 text-sm text-ivory-50 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none focus:ring-1 focus:ring-gold-400"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-500 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-navy-950 shadow-goldGlow transition hover:brightness-110 active:scale-[0.98]"
              >
                <Send className="h-4 w-4" />
                {submitted ? 'Doa Terkirim!' : 'Kirim Konfirmasi & Doa'}
              </button>
            </div>
          </motion.form>

          {/* Wishes Feed */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="flex items-center justify-between px-1 mb-3">
              <h3 className="font-serif text-2xl font-semibold text-navy-900">
                Untaian Doa Tamu
              </h3>
              <span className="text-xs font-medium text-gold-700">
                {wishes.length} Pesan Tersimpan
              </span>
            </div>

            <div className="max-h-[470px] space-y-3.5 overflow-y-auto pr-1">
              {wishes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gold-500/40 bg-white/75 px-6 py-12 text-center shadow-cardIvory">
                  <HeartHandshake className="mx-auto h-8 w-8 text-gold-600/80" />
                  <p className="mt-3 font-serif text-2xl font-semibold text-navy-900">
                    Belum Ada Ucapan Doa
                  </p>
                  <p className="mt-1.5 text-sm text-navy-800/70">
                    Jadilah yang pertama menuliskan doa dan restu terbaik untuk Joel &amp; Zefanya
                    melalui formulir di samping.
                  </p>
                </div>
              ) : (
                wishes.map((w) => (
                  <motion.article
                    key={w.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-gold-500/25 bg-white/90 p-4 sm:p-5 shadow-cardIvory"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 font-serif text-base font-semibold text-gold-300">
                          {w.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-serif text-xl font-semibold text-navy-900 leading-none">
                            {w.name}
                          </h4>
                          <p className="mt-1 text-[11px] text-navy-700/60">
                            {formatRelativeDate(w.createdAt)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          w.attendance === 'Hadir'
                            ? 'bg-emerald-950/10 text-emerald-800 border border-emerald-700/20'
                            : w.attendance === 'Masih Ragu'
                            ? 'bg-amber-950/10 text-amber-800 border border-amber-700/20'
                            : 'bg-navy-900/10 text-navy-700 border border-navy-900/15'
                        }`}
                      >
                        {w.attendance === 'Hadir' ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : w.attendance === 'Masih Ragu' ? (
                          <HelpCircle className="h-3 w-3" />
                        ) : (
                          <Clock3 className="h-3 w-3" />
                        )}
                        {w.attendance}
                        {w.attendance === 'Hadir' && w.guests ? ` (${w.guests})` : ''}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-navy-800/85">{w.message}</p>
                  </motion.article>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
