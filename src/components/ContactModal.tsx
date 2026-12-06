import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { tr, useLang, useT, type Lang } from "../i18n";

/**
 * WhatsApp number that receives the messages: country code + number, digits only,
 * no "+", spaces or leading 0 (e.g. Morocco 06 12 34 56 78 -> "212612345678").
 */
export const WHATSAPP_NUMBER = "212707030614";

const SERVICES = ["Video Production", "Short-form Content", "Post & Colour", "Motion & Titles"];
const BUDGETS = ["Under $1,000", "$1,000 – $3,000", "$3,000 – $7,000", "$7,000+", "Not sure yet"];

export type ContactForm = Form;

/** Opens WhatsApp to the studio's number with the ready-made message. */
export function sendToWhatsApp(f: Form, lang: Lang) {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage(f, lang))}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

type Form = {
  name: string;
  brand: string;
  email: string;
  services: string[];
  budget: string;
  deadline: string;
  details: string;
};

const EMPTY: Form = { name: "", brand: "", email: "", services: [], budget: "", deadline: "", details: "" };

/** The ready-made WhatsApp message built from the form, in the visitor's language. */
export function buildMessage(f: Form, lang: Lang) {
  const t = (en: string) => tr(lang, en);
  // Optional fields left empty become null and are dropped; "" lines are intentional blank lines.
  const lines: (string | null)[] = [
    t("Hello SpaceProduction 👋"),
    t("I'd like to talk about a project."),
    "",
    `${t("👤 Name:")} ${f.name.trim()}`,
    f.brand.trim() ? `${t("🏷️ Brand / company:")} ${f.brand.trim()}` : null,
    f.email.trim() ? `${t("✉️ Email:")} ${f.email.trim()}` : null,
    f.services.length > 0 ? `${t("🎬 Services:")} ${f.services.map(t).join(", ")}` : null,
    f.budget ? `${t("💰 Budget:")} ${t(f.budget)}` : null,
    f.deadline.trim() ? `${t("📅 Deadline:")} ${f.deadline.trim()}` : null,
    "",
    t("📝 Project details:"),
    f.details.trim(),
    "",
    t("— Sent from the SpaceProduction website"),
  ];
  return lines.filter((l) => l !== null).join("\n");
}

const field =
  "w-full rounded-[12px] border border-cream/10 bg-cream/4 px-4 py-3 text-[15px] tracking-[-0.03em] text-cream placeholder:text-cream/30 outline-none transition focus:border-cream/40";
const label = "mb-2 block text-[11px] uppercase tracking-[0.02em] text-cream/50";

export function ContactModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState<Form>(EMPTY);
  const [tried, setTried] = useState(false);
  const firstInput = useRef<HTMLInputElement>(null);
  const t = useT();
  const { lang } = useLang();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => firstInput.current?.focus(), 150);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      clearTimeout(t);
    };
  }, [open, onClose]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const toggleService = (s: string) =>
    set("services", form.services.includes(s) ? form.services.filter((x) => x !== s) : [...form.services, s]);

  const valid = form.name.trim() !== "" && form.details.trim() !== "";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!valid) return;
    sendToWhatsApp(form, lang);
    setForm(EMPTY);
    setTried(false);
    onClose();
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/70 backdrop-blur-[10px] min-[810px]:items-center min-[810px]:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.form
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-title"
            onSubmit={submit}
            noValidate
            className="relative max-h-[92svh] w-full max-w-[560px] overflow-y-auto rounded-t-[24px] border border-cream/10 bg-[#111111] p-6 text-left text-cream min-[810px]:rounded-[24px] min-[810px]:p-8"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t("Close")}
              className="absolute right-5 top-5 flex size-9 items-center justify-center rounded-full bg-cream/8 text-cream/70 transition hover:bg-cream/15 hover:text-cream"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.5"><path d="M1 1l10 10M11 1L1 11" /></svg>
            </button>

            <span className="text-[12px] uppercase text-cream/50">{t("(01) — CONTACT")}</span>
            <h2 id="contact-title" className="mt-3 text-[34px] leading-[1.05] tracking-[-0.06em] min-[810px]:text-[42px]">
              {t("Tell us about")}<br /><span className="text-cream/60">{t("your project")}</span>
            </h2>
            <p className="mt-3 text-[14px] leading-[1.45] tracking-[-0.03em] text-cream/50">
              {t("Fill this in and we'll open WhatsApp with your message ready to send.")}
            </p>

            <div className="mt-7 grid gap-4 min-[600px]:grid-cols-2">
              <div>
                <label className={label} htmlFor="c-name">{t("Name *")}</label>
                <input id="c-name" ref={firstInput} className={field} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder={t("Your name")} autoComplete="name" />
                {tried && !form.name.trim() && <p className="mt-1.5 text-[12px] text-accent">{t("Please add your name.")}</p>}
              </div>
              <div>
                <label className={label} htmlFor="c-brand">{t("Brand / company")}</label>
                <input id="c-brand" className={field} value={form.brand} onChange={(e) => set("brand", e.target.value)} placeholder={t("Optional")} autoComplete="organization" />
              </div>
              <div>
                <label className={label} htmlFor="c-email">{t("Email")}</label>
                <input id="c-email" type="email" className={field} value={form.email} onChange={(e) => set("email", e.target.value)} placeholder={t("Optional")} autoComplete="email" />
              </div>
              <div>
                <label className={label} htmlFor="c-deadline">{t("Deadline")}</label>
                <input id="c-deadline" className={field} value={form.deadline} onChange={(e) => set("deadline", e.target.value)} placeholder={t("e.g. end of March")} />
              </div>
            </div>

            <fieldset className="mt-5">
              <legend className={label}>{t("What do you need?")}</legend>
              <div className="flex flex-wrap gap-2">
                {SERVICES.map((s) => {
                  const on = form.services.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleService(s)}
                      className={`rounded-full border px-4 py-2 text-[14px] tracking-[-0.03em] transition ${on ? "border-cream bg-cream text-ink" : "border-cream/15 text-cream/70 hover:border-cream/40 hover:text-cream"}`}
                    >
                      {t(s)}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="mt-5">
              <legend className={label}>{t("Budget")}</legend>
              <div className="flex flex-wrap gap-2">
                {BUDGETS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={form.budget === b}
                    onClick={() => set("budget", form.budget === b ? "" : b)}
                    className={`rounded-full border px-4 py-2 text-[14px] tracking-[-0.03em] transition ${form.budget === b ? "border-cream bg-cream text-ink" : "border-cream/15 text-cream/70 hover:border-cream/40 hover:text-cream"}`}
                  >
                    {t(b)}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-5">
              <label className={label} htmlFor="c-details">{t("Project details *")}</label>
              <textarea
                id="c-details"
                rows={4}
                className={`${field} resize-none`}
                value={form.details}
                onChange={(e) => set("details", e.target.value)}
                placeholder={t("What are we making? Length, platform, footage you have, references…")}
              />
              {tried && !form.details.trim() && <p className="mt-1.5 text-[12px] text-accent">{t("Please tell us a little about the project.")}</p>}
            </div>

            <button
              type="submit"
              className="mt-7 flex w-full items-center justify-center gap-2.5 rounded-full bg-accent px-6 py-4 text-[16px] tracking-[-0.03em] text-cream transition hover:brightness-110"
            >
              <WhatsAppIcon className="size-5" />
              {t("Send on WhatsApp")}
            </button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z" />
      <path d="M9 8.6c0 3.3 3 6.4 6.4 6.4l1.1-1.5-2-1-.9.8c-1-.4-2-1.4-2.4-2.4l.8-.9-1-2-1.5 1.1z" fill="currentColor" stroke="none" />
    </svg>
  );
}
