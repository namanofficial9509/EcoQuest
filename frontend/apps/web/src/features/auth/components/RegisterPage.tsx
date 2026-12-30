import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, Sprout } from 'lucide-react';
import type { AccountType } from '../data/authData';
import AuthPromoPanel from './AuthPromoPanel';
import AccountTypeSelector from './AccountTypeSelector';
import IndividualForm from './IndividualForm';
import OrganizationForm from './OrganizationForm';

/**
 * EcoQuest Registration Page (/register):
 * - Preserves the identical left promotional panel in both Individual and Organization states.
 * - Keeps the right registration card consistent in size, position, color, and styling.
 * - Starts form fields immediately after the account type selector (no extra description block).
 */
export default function RegisterPage() {
  const [accountType, setAccountType] = useState<AccountType>('individual');
  const [notice, setNotice] = useState<{ kind: 'success' | 'info'; text: string } | null>(null);

  const handleAccountChange = (next: AccountType) => {
    setAccountType(next);
    setNotice(null);
  };

  return (
    <main className="hero-sky-bg relative min-h-screen overflow-x-clip">
      {/* Soft ambient bokeh accents matching the EcoQuest design system */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#b0f2c7]/30 blur-[80px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-8 h-80 w-80 rounded-full bg-[#bae8f7]/35 blur-[85px]"
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-[1380px] items-start px-5 py-7 sm:px-8 lg:px-12 lg:py-10">
        <div className="grid w-full grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-8">
          {/* LEFT PROMOTIONAL PANEL — locked in exact pixel position across both account states */}
          <div className="lg:sticky lg:top-8 lg:col-span-7 lg:pt-3">
            <AuthPromoPanel />
          </div>

          {/* RIGHT REGISTRATION CARD — only this column updates when switching account types */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto w-full max-w-[520px] rounded-[30px] border border-white/95 bg-white/95 px-6 pb-5 pt-8 shadow-[0_28px_64px_-22px_rgba(8,76,46,0.18),0_6px_18px_rgba(13,35,41,0.05)] backdrop-blur-xl sm:px-8 sm:pb-6">
              {/* Top floating sprout emblem badge */}
              <div className="absolute -top-6 left-1/2 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border-4 border-[#eefaf5] bg-[#e2f8e8] text-[#1fa02e] shadow-sm">
                <Sprout className="h-6 w-6" strokeWidth={2.2} />
              </div>

              {/* Card Header */}
              <div className="text-center">
                <h2 className="text-[26px] font-extrabold tracking-[-0.025em] text-[#0c1f24] sm:text-[28px]">
                  Create Your Account
                </h2>
                <p className="mt-1 text-[13.5px] font-medium text-[#4a6469]">
                  Choose your account type and get started with EcoQuest.
                </p>
              </div>

              {/* Account Type Selector (Individual default / Organization) */}
              <div className="mt-5">
                <AccountTypeSelector value={accountType} onChange={handleAccountChange} />
              </div>

              {/* Inline Demo Feedback Banner (shown only after submit or social click) */}
              {notice && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mt-3.5 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-[12.5px] font-medium ${
                    notice.kind === 'success'
                      ? 'border-[#86efac] bg-[#ecfdf3] text-[#14532d]'
                      : 'border-[#bae6fd] bg-[#f0f9ff] text-[#0c4a6e]'
                  }`}
                  role="status"
                >
                  {notice.kind === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16a34a]" />
                  ) : (
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7]" />
                  )}
                  <span>{notice.text}</span>
                </motion.div>
              )}

              {/* Form fields start immediately after the account selector — smooth Framer Motion swap */}
              <AnimatePresence mode="wait" initial={false}>
                {accountType === 'individual' ? (
                  <motion.div
                    key="form-individual"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <IndividualForm
                      onSuccess={(text) => setNotice({ kind: 'success', text })}
                      onSocialNotice={(provider) =>
                        setNotice({
                          kind: 'info',
                          text: `${provider} signup is disabled in this frontend-only preview.`,
                        })
                      }
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="form-organization"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <OrganizationForm
                      onSuccess={(text) => setNotice({ kind: 'success', text })}
                      onSocialNotice={(provider) =>
                        setNotice({
                          kind: 'info',
                          text: `${provider} signup is disabled in this frontend-only preview.`,
                        })
                      }
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
