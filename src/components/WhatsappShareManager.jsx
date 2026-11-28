import { useEffect, useMemo, useRef, useState } from 'react';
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
  Cloud,
  CloudOff,
  RefreshCw,
  Download,
  Search,
  CheckCircle2,
  Circle,
  UploadCloud,
} from 'lucide-react';
import { WEDDING_DATA } from '../data/weddingData';

const GUEST_STORAGE_KEY = 'joel_zefanya_wa_guests_v2';
const LEGACY_GUEST_STORAGE_KEY = 'joel_anya_wa_guests_v1';
const BASE_URL_STORAGE_KEY = 'joel_zefanya_wa_baseurl_v2';
const PRODUCTION_BASE_URL = 'https://joel-zefanya.vardh.web.id';
const GUESTS_API_URL = 'https://undangan-joel-zefanya.ersyad-ersyad99.workers.dev/api/guests';

const DEFAULT_GUESTS = [
  { id: 'g-1', name: 'Eryad & Intan', phone: '', sent: false },
  { id: 'g-2', name: 'Keluarga Besar Portal Adventure Crew 99', phone: '', sent: false },
  { id: 'g-3', name: 'Didi & Istri', phone: '', sent: false },
];

const DEFAULT_IDS = new Set(DEFAULT_GUESTS.map((g) => g.id));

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

function normalizeNameKey(name) {
  return String(name || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function normalizeIndonesianPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

function loadLocalGuests() {
  try {
    const primary = localStorage.getItem(GUEST_STORAGE_KEY);
    if (primary) {
      const parsed = JSON.parse(primary);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { list: parsed, hasSavedLocal: true };
      }
    }
    const legacy = localStorage.getItem(LEGACY_GUEST_STORAGE_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { list: parsed, hasSavedLocal: true };
      }
    }
  } catch {
    // ignore storage errors
  }
  return { list: DEFAULT_GUESTS, hasSavedLocal: false };
}

function isOnlyDefaultGuests(list) {
  if (!Array.isArray(list) || list.length !== DEFAULT_GUESTS.length) return false;
  return list.every((g) => DEFAULT_IDS.has(g?.id) && !g?.phone && !g?.sent);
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

async function fetchJsonSafe(url, options = {}) {
  const res = await fetch(url, options);
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return { synced: false, reason: 'no_api_endpoint' };
  }
  return res.json();
}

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

  const initialLocal = useMemo(() => loadLocalGuests(), []);
  const [guests, setGuests] = useState(initialLocal.list);
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const [bulkInput, setBulkInput] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [showTemplate, setShowTemplate] = useState(false);

  // Search & sent filter for managing 200+ guests smoothly
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'unsent' | 'sent'

  // Cloud Sync state (Cloudflare Pages Functions + KV)
  const [syncState, setSyncState] = useState('checking'); // 'checking' | 'synced' | 'saving' | 'local_only' | 'error'
  const [syncNotice, setSyncNotice] = useState('');
  const phoneSaveTimerRef = useRef(null);
  const cloudEnabledRef = useRef(false);

  // Persist locally always (safe offline cache + never wipes Joel's local data)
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

  const pushToCloud = async (nextGuests, mode = 'replace') => {
    if (!cloudEnabledRef.current) return false;
    setSyncState('saving');
    try {
      const data = await fetchJsonSafe(GUESTS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guests: nextGuests, mode }),
      });
      if (data?.synced && Array.isArray(data.guests)) {
        setGuests(data.guests);
        setSyncState('synced');
        return true;
      }
      setSyncState('local_only');
      return false;
    } catch {
      setSyncState('error');
      return false;
    }
  };

  const syncWithCloud = async ({ manual = false } = {}) => {
    setSyncState('checking');
    if (manual) setSyncNotice('');
    try {
      const data = await fetchJsonSafe(GUESTS_API_URL, { method: 'GET' });
      if (!data?.synced) {
        cloudEnabledRef.current = false;
        setSyncState('local_only');
        return;
      }

      cloudEnabledRef.current = true;
      const cloudGuests = Array.isArray(data.guests) ? data.guests : [];
      const currentLocal = loadLocalGuests().list;
      const localHasCustomData = !isOnlyDefaultGuests(currentLocal);

      if (cloudGuests.length === 0) {
        // Cloud is empty -> safely auto-upload local list (rescues Joel's 200 guests automatically!)
        const saved = await fetchJsonSafe(GUESTS_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ guests: currentLocal, mode: 'merge' }),
        });
        if (saved?.synced && Array.isArray(saved.guests)) {
          setGuests(saved.guests);
          setSyncState('synced');
          if (localHasCustomData) {
            setSyncNotice(
              `${saved.guests.length} tamu dari perangkat ini berhasil disinkronkan ke Cloud!`
            );
          }
          return;
        }
      } else if (localHasCustomData) {
        // Check if this device (e.g. Joel's iPhone) has local guests not yet in Cloud
        const cloudKeys = new Set(cloudGuests.map((g) => normalizeNameKey(g.name)));
        const hasUnsyncedLocal = currentLocal.some(
          (g) => !DEFAULT_IDS.has(g.id) && !cloudKeys.has(normalizeNameKey(g.name))
        );

        if (hasUnsyncedLocal) {
          const merged = await fetchJsonSafe(GUESTS_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ guests: currentLocal, mode: 'merge' }),
          });
          if (merged?.synced && Array.isArray(merged.guests)) {
            setGuests(merged.guests);
            setSyncState('synced');
            setSyncNotice(
              `Data lokal digabungkan ke Cloud! Total sekarang ${merged.guests.length} tamu.`
            );
            return;
          }
        }
      }

      // Otherwise pull authoritative Cloud list cleanly to this device
      setGuests(cloudGuests);
      setSyncState('synced');
      if (manual) {
        setSyncNotice(`Berhasil memuat ${cloudGuests.length} tamu terbaru dari Cloud.`);
      }
    } catch {
      cloudEnabledRef.current = false;
      setSyncState('local_only');
    }
  };

  useEffect(() => {
    syncWithCloud();
    return () => {
      if (phoneSaveTimerRef.current) clearTimeout(phoneSaveTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      setTimeout(() => setCopiedKey(''), 2400);
    } catch {
      // ignore
    }
  };

  const exportGuestsAsText = () =>
    guests
      .map((g) => (g.phone ? `${g.name} | ${g.phone}` : g.name))
      .join('\n');

  const handleCopyBackup = () => {
    const text = exportGuestsAsText();
    copyText(text, 'backup-all');
    setSyncNotice(
      `${guests.length} nama tamu berhasil disalin! Bisa langsung ditempel ke Notes / WhatsApp atau di-import di perangkat lain.`
    );
  };

  const handleDownloadBackup = () => {
    const text = exportGuestsAsText();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daftar-tamu-joel-zefanya-${guests.length}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleBulkAdd = async (e) => {
    e.preventDefault();
    const lines = bulkInput
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const existingKeys = new Set(guests.map((g) => normalizeNameKey(g.name)));
    const newEntries = [];

    lines.forEach((line, i) => {
      const [namePart, phonePart] = line.split('|').map((s) => s.trim());
      if (!namePart) return;
      const key = normalizeNameKey(namePart);
      if (existingKeys.has(key)) return;
      existingKeys.add(key);
      newEntries.push({
        id: `g-${Date.now()}-${i}`,
        name: namePart,
        phone: phonePart || '',
        sent: false,
      });
    });

    setBulkInput('');
    if (newEntries.length === 0) {
      setSyncNotice('Semua nama yang dimasukkan sudah ada di daftar tamu.');
      return;
    }

    const nextGuests = [...guests, ...newEntries];
    setGuests(nextGuests);
    setSyncNotice(`${newEntries.length} tamu baru ditambahkan (total ${nextGuests.length} tamu).`);
    if (cloudEnabledRef.current) {
      await pushToCloud(nextGuests, 'merge');
    }
  };

  const handleUpdatePhone = (id, phone) => {
    const nextGuests = guests.map((g) => (g.id === id ? { ...g, phone } : g));
    setGuests(nextGuests);

    if (cloudEnabledRef.current) {
      if (phoneSaveTimerRef.current) clearTimeout(phoneSaveTimerRef.current);
      phoneSaveTimerRef.current = setTimeout(() => {
        pushToCloud(nextGuests, 'replace');
      }, 650);
    }
  };

  const handleToggleSent = async (id, forceSent = null) => {
    const nextGuests = guests.map((g) => {
      if (g.id !== id) return g;
      const nextSent = forceSent !== null ? forceSent : !g.sent;
      return {
        ...g,
        sent: nextSent,
        sentAt: nextSent ? new Date().toISOString() : '',
      };
    });
    setGuests(nextGuests);
    if (cloudEnabledRef.current) {
      await pushToCloud(nextGuests, 'replace');
    }
  };

  const handleRemoveGuest = async (id) => {
    const nextGuests = guests.filter((g) => g.id !== id);
    setGuests(nextGuests);
    if (cloudEnabledRef.current) {
      await pushToCloud(nextGuests, 'replace');
    }
  };

  const sentCount = useMemo(() => guests.filter((g) => g.sent).length, [guests]);
  const unsentCount = guests.length - sentCount;

  const filteredGuests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return guests.filter((g) => {
      if (statusFilter === 'sent' && !g.sent) return false;
      if (statusFilter === 'unsent' && g.sent) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        (g.phone && g.phone.toLowerCase().includes(q))
      );
    });
  }, [guests, searchQuery, statusFilter]);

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

        {/* Cloud Sync Status & Backup Bar */}
        <div
          className={`mt-5 rounded-2xl border p-4 sm:p-5 ${
            syncState === 'synced' || syncState === 'saving'
              ? 'border-emerald-500/40 bg-emerald-950/25'
              : 'border-amber-500/40 bg-amber-950/20'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              {syncState === 'synced' || syncState === 'saving' ? (
                <Cloud className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              ) : (
                <CloudOff className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              )}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ivory-50">
                  {syncState === 'checking' && 'Memeriksa Sinkronisasi Cloud...'}
                  {syncState === 'saving' && 'Menyimpan ke Cloud (Cloudflare KV)...'}
                  {syncState === 'synced' && 'Cloud Sync Aktif — Tersinkron Antar Perangkat'}
                  {syncState === 'local_only' && 'Mode Lokal (Hanya Tersimpan di HP/Browser Ini)'}
                  {syncState === 'error' && 'Gagal Sinkronisasi Cloud — Data Aman di Lokal'}
                </p>
                <p className="mt-1 text-xs text-ivory-200/75">
                  {syncState === 'synced' || syncState === 'saving'
                    ? 'Semua daftar tamu otomatis tersimpan di Cloudflare KV dan bisa dibuka dari iPhone, Android, maupun Laptop secara bersamaan.'
                    : 'Agar daftar tamu tersinkron antar perangkat (iPhone Joel & HP/Laptop lain), aktifkan KV Namespace binding bernama WEDDING_KV di Cloudflare Pages, atau gunakan tombol Backup & Import di bawah.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => syncWithCloud({ manual: true })}
                className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/50 bg-navy-900 px-3.5 py-1.5 text-[11px] font-semibold text-gold-200 hover:bg-gold-500 hover:text-navy-950 transition"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    syncState === 'checking' || syncState === 'saving' ? 'animate-spin' : ''
                  }`}
                />
                Sinkronkan
              </button>

              <button
                type="button"
                onClick={handleCopyBackup}
                className="inline-flex items-center gap-1.5 rounded-full border border-ivory-200/25 bg-navy-900 px-3.5 py-1.5 text-[11px] font-medium text-ivory-100 hover:border-gold-400 hover:text-gold-200 transition"
              >
                {copiedKey === 'backup-all' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" /> Tersalin ({guests.length})
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Backup / Salin Semua ({guests.length})
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadBackup}
                className="inline-flex items-center gap-1.5 rounded-full border border-ivory-200/25 bg-navy-900 px-3.5 py-1.5 text-[11px] font-medium text-ivory-100 hover:border-gold-400 hover:text-gold-200 transition"
              >
                <Download className="h-3.5 w-3.5" /> .txt
              </button>
            </div>
          </div>

          {syncNotice && (
            <p className="mt-3 rounded-xl border border-gold-500/30 bg-navy-950/70 px-3.5 py-2 text-xs text-gold-200">
              {syncNotice}
            </p>
          )}
        </div>

        {/* Base Domain Config */}
        <div className="mt-5 rounded-2xl border border-gold-500/30 bg-navy-900/90 p-5 shadow-luxury">
          <label
            htmlFor="base-url-input"
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-300"
          >
            <Link2 className="h-4 w-4" /> Domain Website Undangan (URL Utama)
          </label>
          <p className="mt-1 text-xs text-ivory-200/65">
            Ganti dengan URL domain live setelah deploy (contoh:{' '}
            <code className="text-gold-200">https://joel-zefanya.vardh.web.id</code>). Semua tombol
            WhatsApp otomatis mengikuti URL ini.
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

            {cloudEnabledRef.current && (
              <button
                type="button"
                onClick={() => pushToCloud(guests, 'merge')}
                className="inline-flex items-center gap-1.5 text-xs text-emerald-300 hover:text-emerald-200 transition"
              >
                <UploadCloud className="h-3.5 w-3.5" /> Paksa Upload Daftar Ini ke Cloud
              </button>
            )}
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

        {/* Add / Import Guests Box */}
        <form
          onSubmit={handleBulkAdd}
          className="mt-5 rounded-2xl border border-gold-500/25 bg-navy-900/75 p-5"
        >
          <label
            htmlFor="bulk-guests"
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-300"
          >
            <Users className="h-4 w-4" /> Tambah / Import Tamu Undangan (Bisa Ratusan Sekaligus)
          </label>
          <p className="mt-1 text-xs text-ivory-200/65">
            Tulis atau paste 1 nama tamu per baris (otomatis cegah duplikat). Bisa sertakan nomor WA
            dipisah tanda <code className="text-gold-200">|</code> (contoh:{' '}
            <code className="text-gold-200">Budi &amp; Keluarga | 08123456789</code>).
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <textarea
              id="bulk-guests"
              rows={3}
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              placeholder={'Tempel daftar nama tamu di sini (1 nama per baris)...'}
              className="flex-1 rounded-xl border border-gold-500/30 bg-navy-950 px-4 py-2.5 text-sm text-ivory-50 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-600 via-gold-400 to-gold-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-navy-950 hover:brightness-110 transition sm:self-end"
            >
              <Plus className="h-4 w-4" /> Tambah / Import
            </button>
          </div>
        </form>

        {/* Search & Filter Bar */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-ivory-50">
              Daftar Tamu ({guests.length})
            </h2>
            <p className="text-xs text-gold-300/80">
              Terkirim: {sentCount} • Belum dikirim: {unsentCount}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: `Semua (${guests.length})` },
              { id: 'unsent', label: `Belum (${unsentCount})` },
              { id: 'sent', label: `Terkirim (${sentCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                  statusFilter === tab.id
                    ? 'bg-gold-500 text-navy-950 font-semibold'
                    : 'border border-gold-500/25 bg-navy-900 text-ivory-200/80 hover:border-gold-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-400/80" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Cari nama tamu dari ${guests.length} tamu...`}
            className="w-full rounded-xl border border-gold-500/30 bg-navy-900 py-2.5 pl-10 pr-4 text-sm text-ivory-50 placeholder:text-ivory-200/40 focus:border-gold-400 focus:outline-none"
          />
        </div>

        {/* Guest Cards with WhatsApp API Send Buttons */}
        <div className="mt-4 space-y-3.5">
          {filteredGuests.length === 0 && (
            <div className="rounded-2xl border border-gold-500/20 bg-navy-900/60 p-8 text-center text-sm text-ivory-200/65">
              Tidak ada tamu yang cocok dengan pencarian / filter saat ini.
            </div>
          )}

          {filteredGuests.map((guest, idx) => {
            const inviteUrl = buildGuestInvitationUrl(baseUrl, guest.name);
            const waMessage = buildWhatsappMessage(template, guest.name, inviteUrl);
            const waApiUrl = buildWhatsappApiUrl(waMessage, guest.phone);

            return (
              <article
                key={guest.id}
                className={`rounded-2xl border p-5 shadow-luxury transition ${
                  guest.sent
                    ? 'border-emerald-500/35 bg-navy-900/75'
                    : 'border-gold-500/30 bg-navy-900'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-[10px] uppercase tracking-[0.24em] text-gold-400">
                        Tamu #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleSent(guest.id)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition ${
                          guest.sent
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                            : 'bg-navy-950/70 text-ivory-200/65 border border-ivory-200/15 hover:border-gold-400/50'
                        }`}
                      >
                        {guest.sent ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> Terkirim
                          </>
                        ) : (
                          <>
                            <Circle className="h-3 w-3" /> Belum Dikirim
                          </>
                        )}
                      </button>
                    </div>

                    <h3 className="mt-1 font-serif text-2xl font-semibold text-ivory-50 break-words">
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
                    value={guest.phone || ''}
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
                    onClick={() => handleToggleSent(guest.id, true)}
                    className="inline-flex flex-1 min-w-[170px] items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow transition hover:bg-emerald-500"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {guest.sent ? 'Kirim Ulang WA' : 'Kirim via WhatsApp'}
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
