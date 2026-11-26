import { useEffect, useState, FormEvent } from 'react';
import { CheckCircle2, ExternalLink, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SMART_EASE } from './MotionPrimitives';
import { EXTERNAL_LINKS, PLANS, PlanItem } from '../data/glinkData';

interface ConnectModalProps {
  isOpen: boolean;
  selectedPlan: PlanItem | null;
  onClose: () => void;
}

export default function ConnectModal({
  isOpen,
  selectedPlan,
  onClose,
}: ConnectModalProps) {
  const [planId, setPlanId] = useState(selectedPlan?.id ?? PLANS[0].id);
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (selectedPlan) {
      setPlanId(selectedPlan.id);
    }
    setConfirmed(false);
    setErrorMsg('');
  }, [selectedPlan, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const activePlan = PLANS.find((p) => p.id === planId) ?? PLANS[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanedPhone = phone.replace(/[\s-]/g, '');
    if (!/^(\+?\d{9,15}|0\d{8,10})$/.test(cleanedPhone)) {
      setErrorMsg('Please enter a valid mobile number (e.g. 0712 345 678).');
      return;
    }

    if (activePlan.category === 'home' && location.trim().length < 3) {
      setErrorMsg('Please provide your estate or landmark in Maraba for PPPoE setup.');
      return;
    }

    setConfirmed(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="connect-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: SMART_EASE }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.25, ease: SMART_EASE }}
            className="relative w-full max-w-lg rounded-2xl border border-white/15 bg-[#0D1422] p-6 shadow-2xl sm:p-8"
          >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#368FE7]">
              G-LINK Quick Connect
            </p>
            <h2
              id="connect-modal-title"
              className="mt-1 font-display text-2xl font-bold text-white"
            >
              {activePlan.name} — {activePlan.price} / {activePlan.duration}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmed ? (
          <div className="mt-6 rounded-xl border border-emerald-500/30 bg-[#0A1916] p-6 text-center">
            <CheckCircle2
              className="mx-auto h-10 w-10 text-emerald-400"
              aria-hidden="true"
            />
            <h3 className="mt-3 font-display text-lg font-bold text-white">
              {activePlan.category === 'home'
                ? 'Home PPPoE Request Sent'
                : 'Ready to Connect'}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {activePlan.category === 'home'
                ? `Our Maraba installation team will contact ${phone} to schedule your ${activePlan.name} setup.`
                : `Use your phone number (${phone}) on the G-LINK Hotspot Portal to complete your ${activePlan.price} pass.`}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a
                href={EXTERNAL_LINKS.portal}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#368FE7] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1BA7F3]"
              >
                Open Hotspot Portal
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-10 items-center rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="modal-plan"
                className="block text-sm font-medium text-slate-200"
              >
                Selected Package
              </label>
              <select
                id="modal-plan"
                value={planId}
                onChange={(e) => setPlanId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070B12] px-3.5 py-2.5 text-sm text-white focus:border-[#368FE7] focus:outline-none"
              >
                {PLANS.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name} ({plan.tierLabel}) — {plan.price} / {plan.duration}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="modal-phone"
                className="block text-sm font-medium text-slate-200"
              >
                Mobile Money / Contact Number
              </label>
              <input
                id="modal-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 0712 345 678"
                required
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070B12] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#368FE7] focus:outline-none"
              />
            </div>

            {activePlan.category === 'home' && (
              <div>
                <label
                  htmlFor="modal-location"
                  className="block text-sm font-medium text-slate-200"
                >
                  Maraba Location / Landmark
                </label>
                <input
                  id="modal-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Near Maraba Soko Stage"
                  required
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070B12] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#368FE7] focus:outline-none"
                />
              </div>
            )}

            {errorMsg && (
              <p role="alert" className="text-sm font-medium text-rose-400">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                className="flex min-h-11 flex-1 items-center justify-center rounded-lg bg-[#368FE7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1BA7F3] cursor-pointer"
              >
                {activePlan.category === 'home' ? 'Submit Setup Request' : 'Continue'}
              </button>
              <a
                href={EXTERNAL_LINKS.portal}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/20 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
              >
                Direct Portal
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </form>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
