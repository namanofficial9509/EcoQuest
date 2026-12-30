import { Building2, Check, User } from 'lucide-react';
import type { AccountType } from '../data/authData';

interface AccountTypeSelectorProps {
  value: AccountType;
  onChange: (next: AccountType) => void;
  individualSubtitle?: string;
  organizationSubtitle?: string;
}

/** Two interactive account type cards (Individual default, Organization) shared by Register & Login. */
export default function AccountTypeSelector({
  value,
  onChange,
  individualSubtitle = 'Join, contribute and earn EcoPoints',
  organizationSubtitle = 'Create and manage large-scale green initiatives',
}: AccountTypeSelectorProps) {
  const options: Array<{
    type: AccountType;
    title: string;
    subtitle: string;
    icon: 'individual' | 'organization';
  }> = [
    {
      type: 'individual',
      title: 'Individual',
      subtitle: individualSubtitle,
      icon: 'individual',
    },
    {
      type: 'organization',
      title: 'Organization',
      subtitle: organizationSubtitle,
      icon: 'organization',
    },
  ];

  return (
    <div
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      role="radiogroup"
      aria-label="Account type"
    >
      {options.map((opt) => {
        const active = value === opt.type;
        return (
          <button
            key={opt.type}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.type)}
            className={`group relative flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60 ${
              active
                ? 'border-[#5dd64e] bg-gradient-to-br from-[#ecfce9] to-[#e1f9e4] shadow-[0_8px_20px_-10px_rgba(34,164,46,0.32)]'
                : 'border-[#dce8e1] bg-white hover:border-[#9fdab0] hover:bg-[#f7fcf9]'
            }`}
          >
            {/* Left icon */}
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${
                active
                  ? 'bg-white/80 text-[#1d9a28] shadow-sm'
                  : 'bg-[#f1f6f3] text-[#3c4f54] group-hover:text-[#187038]'
              }`}
            >
              {opt.icon === 'individual' ? (
                <User className="h-5 w-5" strokeWidth={2.2} />
              ) : (
                <Building2 className="h-5 w-5" strokeWidth={2.1} />
              )}
            </div>

            {/* Text */}
            <div className="min-w-0 flex-1 pr-5">
              <div className="text-[14px] font-bold leading-tight text-[#0d2329]">
                {opt.title}
              </div>
              <div className="mt-1 text-[11.5px] leading-snug text-[#4d666b]">
                {opt.subtitle}
              </div>
            </div>

            {/* Top-right selection radio / checkmark indicator */}
            <span
              className={`absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-200 ${
                active
                  ? 'border-[#16803c] bg-[#16803c] text-white'
                  : 'border-[#b9ccc1] bg-white'
              }`}
              aria-hidden="true"
            >
              {active && <Check className="h-3 w-3" strokeWidth={3} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
