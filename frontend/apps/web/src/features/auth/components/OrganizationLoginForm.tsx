import { type FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Mail } from 'lucide-react';
import PasswordInput from './PasswordInput';
import SocialLoginButtons from './SocialLoginButtons';

interface OrganizationLoginFormProps {
  onSuccess: (message: string) => void;
  onSocialNotice: (provider: 'Google' | 'GitHub') => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function OrganizationLoginForm({
  onSuccess,
  onSocialNotice,
}: OrganizationLoginFormProps) {
  const [officialEmail, setOfficialEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};

    if (!EMAIL_RE.test(officialEmail.trim())) {
      next.email = 'Please enter a valid official organization email.';
    }
    if (password.trim().length < 6) {
      next.password = 'Please enter your password.';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSuccess(
      `Demo organization login accepted for ${officialEmail.trim()}${
        rememberMe ? ' (Remember me enabled)' : ''
      }.`
    );
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
      {/* Official Email Address */}
      <div>
        <label
          htmlFor="login-org-email"
          className="mb-1.5 block text-[13px] font-semibold text-[#0d2329]"
        >
          Official Email Address <span className="text-[#dc2626]">*</span>
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647d82]" />
          <input
            id="login-org-email"
            type="email"
            value={officialEmail}
            onChange={(e) => {
              setOfficialEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
            }}
            placeholder="Enter your organization email"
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

      {/* Password */}
      <PasswordInput
        id="login-org-password"
        value={password}
        onChange={(val) => {
          setPassword(val);
          if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
        }}
        error={errors.password}
      />

      {/* Remember Me & Forgot Password */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <label className="group inline-flex cursor-pointer select-none items-center gap-2 text-[13px] font-medium text-[#355156]">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="peer sr-only"
          />
          <span className="flex h-4 w-4 items-center justify-center rounded border border-[#9db9a8] bg-white text-white transition-colors peer-checked:border-[#15803d] peer-checked:bg-[#15803d] peer-focus-visible:ring-2 peer-focus-visible:ring-[#16803c]/60">
            {rememberMe && <Check className="h-3 w-3" strokeWidth={3.2} />}
          </span>
          <span>Remember me</span>
        </label>

        <Link
          to="/forgot-password"
          className="rounded text-[13px] font-semibold text-[#147a32] transition-colors hover:text-[#0a5220] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
        >
          Forgot Password?
        </Link>
      </div>

      {/* Primary Login Button */}
      <button
        type="submit"
        className="group mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0b6136] to-[#063f25] px-6 text-[15px] font-semibold text-white shadow-eco-btn transition-all duration-200 hover:-translate-y-0.5 hover:from-[#0f703f] hover:to-[#084c2e] hover:shadow-[0_14px_26px_-8px_rgba(8,76,46,0.52)] active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#52c41a]"
      >
        <span>Login</span>
        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
      </button>

      <SocialLoginButtons onSocialClick={onSocialNotice} />
    </form>
  );
}
