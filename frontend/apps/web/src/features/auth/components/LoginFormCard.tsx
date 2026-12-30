import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, Sprout } from 'lucide-react';
import type { AccountType } from '../data/authData';
import AccountTypeSelector from './AccountTypeSelector';
import IndividualLoginForm from './IndividualLoginForm';
import OrganizationLoginForm from './OrganizationLoginForm';

/**
 * Right-side Login Card matching both login references:
 * - "Login to EcoQuest" heading & subtitle
 * - Individual (default) / Organization account selector
 * - No extra description block below the selector cards
 * - Smooth Framer Motion form switch between IndividualLoginForm and OrganizationLoginForm
 */
export default function LoginFormCard() {
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState<AccountType>('individual');
  const [notice, setNotice] = useState<{ kind: 'success' | 'info'; text: string } | null>(null);

  const handleAccountChange = (next: AccountType) => {
    setAccountType(next);
    setNotice(null);
  };

  return (
    <div className="relative mx-auto w-full max-w-[500px] rounded-[30px] border border-white/95 bg-white/95 px-6 pb-6 pt-10 shadow-[0_28px_64px_-22px_rgba(8,76,46,0.18),0_6px_18px_rgba(13,35,41,0.05)] backdrop-blur-xl sm:px-8 sm:pb-7">
      {/* Top floating sprout emblem badge */}
      <div className="absolute -top-6 left-1/2 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border-4 border-[#eefaf5] bg-[#e2f8e8] text-[#1fa02e] shadow-sm">
        <Sprout className="h-6 w-6" strokeWidth={2.2} />
      </div>

      {/* Card Header */}
      <div className="text-center">
        <h2 className="text-[26px] font-extrabold tracking-[-0.025em] text-[#0c1f24] sm:text-[28px]">
          Login to{' '}
          <span className="bg-gradient-to-r from-[#0e7c38] to-[#2ea428] bg-clip-text text-transparent">
            EcoQuest
          </span>
        </h2>
        <p className="mt-1 text-[13.5px] font-medium text-[#4a6469]">
          Choose your account type to continue.
        </p>
      </div>

      {/* Account Type Selector — Individual default */}
      <div className="mt-5">
        <AccountTypeSelector
          value={accountType}
          onChange={handleAccountChange}
          individualSubtitle="Access your personal EcoQuest dashboard."
          organizationSubtitle="Access your organization's dashboard."
        />
      </div>

      {/* Inline Demo Feedback Banner */}
      {notice && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mt-4 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-[12.5px] font-medium ${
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

      {/* Email field starts immediately after the two account selector cards */}
      <AnimatePresence mode="wait" initial={false}>
        {accountType === 'individual' ? (
          <motion.div
            key="login-individual"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <IndividualLoginForm
              onSuccess={() => navigate('/app/home')}
              onSocialNotice={(provider) =>
                setNotice({
                  kind: 'info',
                  text: `${provider} login is disabled in this frontend-only preview.`,
                })
              }
            />
          </motion.div>
        ) : (
          <motion.div
            key="login-organization"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <OrganizationLoginForm
              onSuccess={(text) =>
                setNotice({
                  kind: 'info',
                  text: `${text} Organization dashboard is coming in a future phase — not redirected to Individual Home.`,
                })
              }
              onSocialNotice={(provider) =>
                setNotice({
                  kind: 'info',
                  text: `${provider} login is disabled in this frontend-only preview.`,
                })
              }
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
