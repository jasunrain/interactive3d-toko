'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { site } from '@/config/site';
import { useExperience } from '@/lib/store';
import { CloseIcon } from './icons';

type Status = 'idle' | 'sending' | 'sent' | 'draft' | 'error';

/**
 * Request-a-demo / contact form.
 * With `site.contact.endpoint` set it POSTs JSON there. Without one it does not
 * pretend to send anything: it prepares an email draft the visitor can copy or open.
 */
export function ContactDialog() {
  const intent = useExperience((s) => s.contact);
  const openContact = useExperience((s) => s.openContact);
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const hasEndpoint = Boolean(site.contact.endpoint);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (intent && !el.open) {
      setStatus('idle');
      setCopied(false);
      el.showModal();
    } else if (!intent && el.open) el.close();
  }, [intent]);

  const title = intent === 'demo' ? site.contact.demo : site.contact.question;
  const subject = intent === 'demo' ? `Permintaan demo: ${site.brand}` : `Pertanyaan: ${site.brand}`;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (hasEndpoint) {
      setStatus('sending');
      try {
        const res = await fetch(site.contact.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ intent, ...data }) });
        if (!res.ok) throw new Error(String(res.status));
        setStatus('sent');
      } catch {
        setStatus('error');
      }
      return;
    }
    setDraft(`${data.message || (intent === 'demo' ? 'Saya ingin melihat demo aplikasinya.' : '')}\n\nNama: ${data.name}\nEmail: ${data.email}\nUsaha: ${data.business || '-'}`.trim());
    setStatus('draft');
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(`Kepada: ${site.contact.email}\nSubjek: ${subject}\n\n${draft}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      onClose={() => openContact(null)}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      aria-labelledby="contact-title"
      className="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-md border border-line bg-char-850 p-0 text-cream backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="p-6 min-[600px]:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id="contact-title" className="text-[1.9rem] leading-tight">{title}</h2>
          <button type="button" className="-mr-2 -mt-1 grid h-10 w-10 place-items-center text-cream-dim hover:text-cream" aria-label="Tutup" onClick={() => dialog.current?.close()}>
            <CloseIcon />
          </button>
        </div>

        {status === 'sent' && <p className="mt-5 text-cream-dim">Permintaan terkirim. Kami akan membalas ke alamat email yang Anda berikan.</p>}

        {status === 'draft' && (
          <div className="mt-5">
            <p className="text-cream-dim">
              Pesan Anda sudah siap, tetapi situs ini belum terhubung ke kotak masuk, jadi belum ada yang terkirim. Salin pesannya atau buka di aplikasi email, lalu kirim ke <strong className="text-cream">{site.contact.email}</strong>.
            </p>
            <pre className="mt-4 max-h-48 overflow-auto whitespace-pre-wrap rounded-sm border border-line bg-char-950 p-4 font-sans text-[0.875rem] text-cream-dim">{draft}</pre>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" className="btn btn-primary" onClick={copy}>{copied ? 'Tersalin' : 'Salin pesan'}</button>
              <a className="btn btn-ghost" href={`mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draft)}`}>Buka di aplikasi email</a>
            </div>
          </div>
        )}

        {(status === 'idle' || status === 'sending' || status === 'error') && (
          <form className="mt-5 grid gap-4" onSubmit={onSubmit}>
            <label className="grid gap-1.5 text-[0.875rem] font-medium">
              Nama
              <input name="name" required autoComplete="name" className="field !min-h-11" />
            </label>
            <label className="grid gap-1.5 text-[0.875rem] font-medium">
              Email
              <input name="email" type="email" required autoComplete="email" className="field !min-h-11" />
            </label>
            <label className="grid gap-1.5 text-[0.875rem] font-medium">
              Nama usaha <span className="sr-only">(opsional)</span>
              <input name="business" autoComplete="organization" className="field !min-h-11" placeholder="Opsional" />
            </label>
            <label className="grid gap-1.5 text-[0.875rem] font-medium">
              Pesan
              <textarea name="message" rows={3} className="field py-2" placeholder={intent === 'demo' ? 'Ceritakan sedikit tentang toko Anda' : 'Apa yang bisa kami bantu?'} />
            </label>
            {status === 'error' && <p role="alert" className="text-[0.875rem] text-[#f0a0a0]">Pesan gagal dikirim. Periksa koneksi lalu coba lagi, atau kirim email ke {site.contact.email}.</p>}
            <div className="mt-1 flex flex-wrap items-center gap-4">
              <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
                {status === 'sending' ? 'Mengirim' : hasEndpoint ? 'Kirim' : 'Siapkan email'}
              </button>
              {!hasEndpoint && <p className="note max-w-[16rem]">Halaman ini tidak mengirim apa pun. Anda mendapat draf yang siap dikirim.</p>}
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
