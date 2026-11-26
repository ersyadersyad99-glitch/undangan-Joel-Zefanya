import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Copy, Check, ChevronDown, CreditCard } from 'lucide-react';
import { AnchorDivider } from './NauticalDecor';
import { WEDDING_DATA } from '../data/weddingData';

export default function DigitalGift({ onNotify }) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { gift } = WEDDING_DATA;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(gift.accountNumber);
      } else {
        const temp = document.createElement('textarea');
        temp.value = gift.accountNumber;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopied(true);
      onNotify?.(`Nomor rekening BCA ${gift.accountNumber} berhasil disalin!`);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      onNotify?.('Gagal menyalin otomatis. Silakan salin nomor rekening secara manual.');
    }
  };

  return (
    <section
      id="gift"
      className="relative overflow-hidden bg-ivory-200 py-16 sm:py-24 text-navy-900 border-t border-gold-500/20"
    >
      <div className="mx-auto max-w-2xl px-5 text-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
        >
          <p className="font-display text-[11px] uppercase tracking-[0.3em] text-gold-700">
            Wedding Gift
          </p>
          <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-semibold text-navy-900">
            Amplop Digital
          </h2>
          <AnchorDivider />
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-navy-800/80">
            {gift.note}
          </p>

          {/* Toggle Amplop Digital Button */}
          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            aria-expanded={isOpen}
            className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-navy-900/20 bg-navy-900 px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-gold-300 shadow-luxury transition hover:bg-navy-800"
          >
            <Gift className="h-4 w-4 text-gold-400" />
            {isOpen ? 'Tutup Amplop Digital' : 'Buka Amplop Digital'}
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-300 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </motion.div>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              key="gift-card"
              initial={{ opacity: 0, height: 0, y: -12 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mx-auto mt-8 max-w-md">
                {/* Luxury Navy & Gold Virtual ATM Card */}
                <div className="relative overflow-hidden rounded-3xl border border-gold-400/50 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-6 sm:p-7 text-left text-ivory-100 shadow-luxury">
                  {/* Subtle Gold Watermark Arc */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full border border-gold-400/20"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full border border-gold-400/15"
                  />

                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5 text-gold-400" />
                      <span className="font-display text-sm tracking-[0.2em] uppercase text-gold-300 font-semibold">
                        {gift.bankName}
                      </span>
                    </div>
                    <span className="rounded-full border border-gold-500/35 bg-gold-500/15 px-3 py-0.5 text-[10px] uppercase tracking-[0.2em] text-gold-200">
                      Transfer Bank
                    </span>
                  </div>

                  {/* Gold EMV Chip Ornament */}
                  <div className="relative z-10 mt-6 h-8 w-11 rounded-md border border-gold-300/60 bg-gradient-to-br from-gold-300/80 via-gold-500/60 to-gold-700/70" />

                  <div className="relative z-10 mt-5">
                    <p className="text-[10px] uppercase tracking-[0.24em] text-ivory-200/60">
                      Nomor Rekening
                    </p>
                    <p className="mt-1 font-mono text-2xl sm:text-[28px] font-semibold tracking-[0.14em] text-gold-200">
                      {gift.accountNumber}
                    </p>
                  </div>

                  <div className="relative z-10 mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-gold-500/20 pt-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.22em] text-ivory-200/60">
                        Atas Nama
                      </p>
                      <p className="mt-0.5 text-sm font-semibold tracking-wider text-ivory-50">
                        {gift.accountHolder}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-500 px-4 py-2 text-xs font-semibold text-navy-950 shadow transition hover:brightness-110 active:scale-95"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Salin Rekening
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
