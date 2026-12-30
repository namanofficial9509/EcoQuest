import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

interface PasswordInputProps {
  id: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
}

/** Reusable password field with show/hide eye toggle, icon, focus ring, and inline error state. */
export default function PasswordInput({
  id,
  label = 'Password',
  value,
  onChange,
  placeholder = 'Enter your password',
  autoComplete = 'current-password',
  error,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-[#0d2329]">
        {label} <span className="text-[#dc2626]">*</span>
      </label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647d82]" />
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`h-11 w-full rounded-xl border bg-white pl-10 pr-11 text-[13.5px] text-[#0d2329] placeholder:text-[#84999e] transition-colors focus:outline-none focus:ring-2 ${
            error
              ? 'border-[#ef4444] focus:border-[#ef4444] focus:ring-[#ef4444]/20'
              : 'border-[#d3e2da] focus:border-[#1c8a3d] focus:ring-[#2da426]/20'
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#5e777c] transition-colors hover:text-[#147a32] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
        >
          {visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        </button>
      </div>
      {error && <p className="mt-1 text-[11.5px] font-medium text-[#dc2626]">{error}</p>}
    </div>
  );
}
