import { useEffect, useState } from 'react';
import {
  Send,
  Copy,
  Check,
  Plus,
  Trash2,
  ExternalLink,
  Link2,
  Users,
  ArrowLeft,
  Anchor,
  MessageSquareText,
} from 'lucide-react';
import { WEDDING_DATA } from '../data/weddingData';

const GUEST_STORAGE_KEY = 'joel_zefanya_wa_guests_v2';
const BASE_URL_STORAGE_KEY = 'joel_zefanya_wa_baseurl_v2';

const DEFAULT_GUESTS = [
  { id: 'g-1', name: 'Eryad & Intan', phone: '' },
  { id: 'g-2', name: 'Keluarga Besar Portal Adventure Crew 99', phone: '' },
  { id: 'g-3', name: 'Didi & Istri', phone: '' },
];

const DEFAULT_TEMPLATE = `Shalom / Salam Sejahtera,

Kepada Yth.
*{nama}*
Di tempat

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri dan memberikan doa restu pada Ibadah Pemberkatan Nikah kami:

*Joel Fernando Haumahu & Albiana Zefanya*

🗓️ Rabu, 02 Desember 2026
🕙 Pukul 10.00 WIB – Selesai
⛪ GBI Teluk Buyung House of Prayer (HOP)
Jl. Perjuangan Raya No. 48, Marga Mulya, Bekasi Utara

Info lengkap & konfirmasi kehadiran (RSVP) dapat dibuka melalui tautan berikut:
{link}

_"For everything there is a season, and a time for every matter under heaven."_ — Ecclesiastes 3:1

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir. Terima kasih, Tuhan Yesus memberkati. 🙏✨

Salam hangat,
*Joel & Zefanya*`;

function normalizeIndonesianPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

export function buildGuestInvitationUrl(baseUrl, guestName) {
  const cleanBase = (baseUrl || '').trim().replace(/\/+$/, '');
  const encodedName = encodeURIComponent(guestName.trim());
  return `${cleanBase}/?to=${encodedName}`;
}

export function buildWhatsappMessage(template, guestName, invitationUrl) {
  return template
    .replaceAll('{nama}', guestName.trim())
    .replaceAll('{link}', invitationUrl);
}

export function buildWhatsappApiUrl(message, rawPhone = '') {
  const phone = normalizeIndonesianPhone(rawPhone);
  const encodedText = encodeURIComponent(message);
  if (phone) {
    return `https://api.whatsapp.com/send?phone=${phone}&text=${encodedText}`;
  }
  return `https://api.whatsapp.com/send?text=${encodedText}`;
}

const PRODUCTION_BASE_URL = 'https://joel-zefanya.vardh.web.id';

export default function WhatsappShareManager() {
  const [baseUrl, setBaseUrl] = useState(() => {
    try {
      const saved = localStorage.getItem(BASE_URL_STORAGE_KEY);
      if (saved && !saved.includes('localhost')) return saved;
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined' && !window.location.hostname.includes('localhost')) {
      return window.location.origin;
    }
    return PRODUCTION_BASE_URL;
  });

  const [guests, setGuests] = useState(() => {
    try {
      const saved = localStorage.getItem(GUEST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_GUESTS;
  });

  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const [bulkInput, setBulkInput] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [showTemplate, setShowTemplate] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(guests));
    } catch {
      // ignore
    }
  }, [guests]);

  useEffect(() => {
    try {
      localStorage.setItem(BASE_URL_STORAGE_KEY, baseUrl);
    } catch {
      // ignore
    }
  }, [baseUrl]);

  const copyText = async (text, key) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2200);
    } catch {
      // ignore
    }
  };

  const handleBulkAdd = (e) => {
    e.preventDefault();
    const lines = bulkInput
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const newEntries = lines.map((line, i) => {
      // Optional format: "Nama Tamu | 08123456789"
      const [namePart, phonePart] = line.split('|').map((s) => s.trim());
      return {
        id: `g-${Date.now()}-${i}`,
        name: namePart,
        phone: phonePart || '',
      };
    });

    setGuests((prev) => [...prev, ...newEntries]);
    setBulkInput('');
  };

  const handleUpdatePhone = (id, phone) => {
    setGuests((prev) => prev.map((g) => (g.id === id ? { ...g, phone } : g)));
  };

  const handleRemoveGuest = (id) => {
    setGuests((prev) => prev.filter((g) => g.id !== id));
  };

  const handleResetDefault = () => {
    setGuests(DEFAULT_GUESTS);
    setTemplate(DEFAULT_TEMPLATE);
  };

  return (
    <div className="min-h-screen bg-navy-950 text-ivory-100 py-8 px-4 sm:px-6">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold-500/25 pb-6">
          <div>
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gold-300 hover:text-gold-200 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Undangan
            </a>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold gold-shimmer-text">
              WhatsApp Share Generator
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-ivory-200/75">
              Buat &amp; kirim link undangan pribadi Joel &amp; Zefanya langsung via WhatsApp API.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-gold-500/35 bg-navy-900 px-4 py-2">
            <Anchor className="h-4 w-4 text-gold-400" />
            <span className="font-display text-[11px] uppercase tracking-[0.2em] text-gold-300">
              {WEDDING_DATA.couple.shortTitle}
            </span>
          </div>
        </div>

        {/* Base Domain Config */}
        <div className="mt-6 rounded-2xl border border-gold-500/30 bg-navy-900/90 p-5 shadow-luxury">
          <label
            htmlFor="base-url-input"
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-300"
          >
            <Link2 className="h-4 w-4" /> Domain Website Undangan (URL Utama)
          </label>
          <p className="mt-1 text-xs text-ivory-200/65">
            Ganti dengan URL domain live setelah deploy (contoh: <code className="text-gold-200">https://joel-zefanya.vardh.web.id</code>). Semua tombol WhatsApp otomatis mengikuti URL ini.
          </p>
          <input
            id="base-url-input"
            type="url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="https://joel-zefanya.vardh.web.id"
            className="mt-3 w-full rounded-xl border border-gold-500/35 bg-navy-950 px-4 py-2.5 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
          />

          {/* Toggle Template Editor */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowTemplate((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gold-300 hover:text-gold-200"
            >
              <MessageSquareText className="h-3.5 w-3.5" />
              {showTemplate ? 'Sembunyikan Template Pesan WA' : 'Edit Template Pesan WhatsApp'}
            </button>

            <button
              type="button"
              onClick={handleResetDefault}
              className="text-xs text-ivory-200/55 hover:text-gold-300 transition"
            >
              Reset ke Daftar Awal
            </button>
          </div>

          {showTemplate && (
            <div className="mt-3">
              <textarea
                rows={10}
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="w-full rounded-xl border border-gold-500/30 bg-navy-950 p-3.5 text-xs leading-relaxed text-ivory-100 focus:border-gold-400 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-ivory-200/55">
                Gunakan placeholder <code className="text-gold-300">{'{nama}'}</code> dan{' '}
                <code className="text-gold-300">{'{link}'}</code>.
              </p>
            </div>
          )}
        </div>

        {/* Add More Guests Box */}
        <form
          onSubmit={handleBulkAdd}
          className="mt-5 rounded-2xl border border-gold-500/25 bg-navy-900/75 p-5"
        >
          <label
            htmlFor="bulk-guests"
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-300"
          >
            <Users className="h-4 w-4" /> Tambah Tamu Undangan (Opsional)
          </label>
          <p className="mt-1 text-xs text-ivory-200/65">
            Tulis 1 nama tamu per baris. Bisa sertakan nomor WA dipisah tanda <code className="text-gold-200">|</code> (contoh: <code className="text-gold-200">Budi &amp; Keluarga | 08123456789</code>).
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <textarea
              id="bulk-guests"
              rows={2}
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              placeholder={'Contoh:\nRina & Suami\nKeluarga Besar Bekasi | 0812xxxx'}
              className="flex-1 rounded-xl border border-gold-500/30 bg-navy-950 px-4 py-2.5 text-sm text-ivory-50 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-600 via-gold-400 to-gold-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-navy-950 hover:brightness-110 transition sm:self-end"
            >
              <Plus className="h-4 w-4" /> Tambah
            </button>
          </div>
        </form>

        {/* Guest Cards with WhatsApp API Send Buttons */}
        <div className="mt-7 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-serif text-2xl font-semibold text-ivory-50">
              Daftar Tamu ({guests.length})
            </h2>
            <span className="text-xs text-gold-300/80">
              Siap kirim via WhatsApp API
            </span>
          </div>

          {guests.map((guest, idx) => {
            const inviteUrl = buildGuestInvitationUrl(baseUrl, guest.name);
            const waMessage = buildWhatsappMessage(template, guest.name, inviteUrl);
            const waApiUrl = buildWhatsappApiUrl(waMessage, guest.phone);

            return (
              <article
                key={guest.id}
                className="rounded-2xl border border-gold-500/30 bg-navy-900 p-5 shadow-luxury"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="font-display text-[10px] uppercase tracking-[0.24em] text-gold-400">
                      Tamu #{idx + 1}
                    </span>
                    <h3 className="mt-0.5 font-serif text-2xl font-semibold text-ivory-50">
                      {guest.name}
                    </h3>
                    <p className="mt-1 break-all font-mono text-[11px] text-gold-200/85">
                      {inviteUrl}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveGuest(guest.id)}
                    aria-label={`Hapus ${guest.name}`}
                    className="rounded-lg border border-ivory-200/15 p-2 text-ivory-200/50 hover:border-red-400/50 hover:text-red-300 transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Optional Direct WhatsApp Phone Input */}
                <div className="mt-3">
                  <input
                    type="tel"
                    value={guest.phone}
                    onChange={(e) => handleUpdatePhone(guest.id, e.target.value)}
                    placeholder="Nomor WA opsional (contoh: 0812xxxx) — kosongkan jika pilih kontak/grup manual"
                    className="w-full rounded-xl border border-gold-500/20 bg-navy-950/80 px-3.5 py-2 text-xs text-ivory-100 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none"
                  />
                </div>

                {/* Action Row */}
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href={waApiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 min-w-[170px] items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow transition hover:bg-emerald-500"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Kirim via WhatsApp
                  </a>

                  <button
                    type="button"
                    onClick={() => copyText(inviteUrl, `link-${guest.id}`)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-gold-400/50 bg-navy-950/80 px-4 py-2.5 text-xs font-medium text-gold-200 hover:bg-gold-500 hover:text-navy-950 transition"
                  >
                    {copiedKey === `link-${guest.id}` ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Link Disalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Salin Link
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => copyText(waMessage, `msg-${guest.id}`)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-gold-500/30 bg-navy-950/60 px-4 py-2.5 text-xs font-medium text-ivory-100/85 hover:border-gold-400 hover:text-gold-200 transition"
                  >
                    {copiedKey === `msg-${guest.id}` ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Pesan Disalin
                      </>
                    ) : (
                      <>
                        <MessageSquareText className="h-3.5 w-3.5" /> Salin Teks WA
                      </>
                    )}
                  </button>

                  <a
                    href={`/?to=${encodeURIComponent(guest.name)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-ivory-200/20 px-4 py-2.5 text-xs font-medium text-ivory-200/80 hover:border-gold-400 hover:text-gold-300 transition"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Preview
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
