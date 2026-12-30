import { type FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import SocialAuthButtons from './SocialAuthButtons';

interface IndividualFormProps {
  onSuccess: (message: string) => void;
  onSocialNotice: (provider: 'Google' | 'GitHub') => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function IndividualForm({ onSuccess, onSocialNotice }: IndividualFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; password?: string }>({});

  const hasLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const allPasswordValid = hasLength && hasNumber && hasSpecial;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};

    if (fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }
    if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!allPasswordValid) {
      next.password = 'Password must meet all three requirements below.';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSuccess(`Demo individual account created for ${fullName.trim()} (${email.trim()}).`);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
      {/* Full Name */}
      <div>
        <label htmlFor="ind-name" className="mb-1.5 block text-[13px] font-semibold text-[#0d2329]">
          Full Name <span className="text-[#dc2626]">*</span>
        </label>
        <div className="relative">
          <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647d82]" />
          <input
            id="ind-name"
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
            }}
            placeholder="Enter your full name"
            autoComplete="name"
            className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-[13.5px] text-[#0d2329] placeholder:text-[#84999e] transition-colors focus:outline-none focus:ring-2 ${
              errors.fullName
                ? 'border-[#ef4444] focus:border-[#ef4444] focus:ring-[#ef4444]/20'
                : 'border-[#d3e2da] focus:border-[#1c8a3d] focus:ring-[#2da426]/20'
            }`}
          />
        </div>
        {errors.fullName && (
          <p className="mt-1 text-[11.5px] font-medium text-[#dc2626]">{errors.fullName}</p>
        )}
      </div>

      {/* Email Address */}
      <div>
        <label htmlFor="ind-email" className="mb-1.5 block text-[13px] font-semibold text-[#0d2329]">
          Email Address <span className="text-[#dc2626]">*</span>
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647d82]" />
          <input
            id="ind-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            placeholder="Enter your email"
            autoComplete="email"
            className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-[13.5px] text-[#0d2329] placeholder:text-[#84999e] transition-colors focus:outline-none focus:ring-2 ${
              errors.email
                ? 'border-[#ef4444] focus:border-[#ef4444] focus:ring-[#ef4444]/20'
                : 'border-[#d3e2da] focus:border-[#1c8a3d] focus:ring-[#2da426]/20'
            }`}
          />
        </div>
        {errors.email && (
          <p className="mt-1 text-[11.5px] font-medium text-[#dc2626]">{errors.email}</p>
        )}
      </div>

      {/* Password with Show/Hide toggle */}
      <div>
        <label htmlFor="ind-pass" className="mb-1.5 block text-[13px] font-semibold text-[#0d2329]">
          Password <span className="text-[#dc2626]">*</span>
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647d82]" />
          <input
            id="ind-pass"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            placeholder="Create a password"
            autoComplete="new-password"
            className={`h-11 w-full rounded-xl border bg-white pl-10 pr-11 text-[13.5px] text-[#0d2329] placeholder:text-[#84999e] transition-colors focus:outline-none focus:ring-2 ${
              errors.password
                ? 'border-[#ef4444] focus:border-[#ef4444] focus:ring-[#ef4444]/20'
                : 'border-[#d3e2da] focus:border-[#1c8a3d] focus:ring-[#2da426]/20'
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#5e777c] transition-colors hover:text-[#147a32] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
          >
            {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
        </div>

        {/* Live Password Requirements */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {[
            { ok: hasLength, label: 'At least 8 characters' },
            { ok: hasNumber, label: 'One number' },
            { ok: hasSpecial, label: 'One special character' },
          ].map((rule) => (
            <span
              key={rule.label}
              className={`inline-flex items-center gap-1 text-[11.5px] font-medium transition-colors ${
                rule.ok ? 'text-[#15803d]' : 'text-[#5b7277]'
              }`}
            >
              <CheckCircle2
                className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                  rule.ok ? 'fill-[#22c55e] text-white' : 'text-[#8ea59b]'
                }`}
              />
              <span>{rule.label}</span>
            </span>
          ))}
        </div>
        {errors.password && (
          <p className="mt-1 text-[11.5px] font-medium text-[#dc2626]">{errors.password}</p>
        )}
      </div>

      {/* Primary Submit CTA */}
      <button
        type="submit"
        className="group mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0b6136] to-[#063f25] px-6 text-[15px] font-semibold text-white shadow-eco-btn transition-all duration-200 hover:-translate-y-0.5 hover:from-[#0f703f] hover:to-[#084c2e] hover:shadow-[0_14px_26px_-8px_rgba(8,76,46,0.52)] active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#52c41a]"
      >
        <span>Create Account</span>
        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
      </button>

      <SocialAuthButtons onSocialClick={onSocialNotice} />
    </form>
  );
}
