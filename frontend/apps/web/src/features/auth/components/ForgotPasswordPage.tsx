import { type FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Mail, Sprout } from 'lucide-react';
import SharedAuthPromoPanel from './SharedAuthPromoPanel';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Frontend-only Forgot Password page (/forgot-password) reusing SharedAuthPromoPanel. */
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <main className="hero-sky-bg relative min-h-screen overflow-x-clip">
      <div className="relative z-10 mx-auto flex min-h-screen max-w-[1380px] items-start px-5 py-7 sm:px-8 lg:px-12 lg:py-10">
        <div className="grid w-full grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-8">
          <div className="lg:sticky lg:top-8 lg:col-span-7 lg:pt-3">
            <SharedAuthPromoPanel />
          </div>

          <div className="lg:col-span-5 lg:pt-16">
            <div className="relative mx-auto w-full max-w-[460px] rounded-[30px] border border-white/95 bg-white/95 px-7 pb-8 pt-10 shadow-[0_28px_64px_-22px_rgba(8,76,46,0.18),0_6px_18px_rgba(13,35,41,0.05)] backdrop-blur-xl sm:px-8">
              <div className="absolute -top-6 left-1/2 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border-4 border-[#eefaf5] bg-[#e2f8e8] text-[#1fa02e] shadow-sm">
                <Sprout className="h-6 w-6" strokeWidth={2.2} />
              </div>

              <div className="text-center">
                <h2 className="text-[26px] font-extrabold tracking-[-0.025em] text-[#0c1f24]">
                  Reset Password
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4a6469]">
                  Enter your email address and we&apos;ll simulate sending a password reset link.
                </p>
              </div>

              {sent ? (
                <div className="mt-6 rounded-2xl border border-[#86efac] bg-[#ecfdf3] p-4 text-center text-[13.5px] font-medium text-[#14532d]">
                  <CheckCircle2 className="mx-auto mb-2 h-7 w-7 text-[#16a34a]" />
                  Demo reset link queued for <span className="font-bold">{email.trim()}</span>.
                  <p className="mt-1 text-[12px] text-[#166534]">
                    (No email sent — frontend-only preview.)
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="mb-1.5 block text-[13px] font-semibold text-[#0d2329]"
                    >
                      Email Address <span className="text-[#dc2626]">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647d82]" />
                      <input
                        id="reset-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="Enter your email"
                        className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-[13.5px] text-[#0d2329] placeholder:text-[#84999e] focus:outline-none focus:ring-2 ${
                          error
                            ? 'border-[#ef4444] focus:border-[#ef4444] focus:ring-[#ef4444]/20'
                            : 'border-[#d3e2da] focus:border-[#1c8a3d] focus:ring-[#2da426]/20'
                        }`}
                      />
                    </div>
                    {error && (
                      <p className="mt-1 text-[11.5px] font-medium text-[#dc2626]">{error}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0b6136] to-[#063f25] px-6 text-[15px] font-semibold text-white shadow-eco-btn transition-all duration-200 hover:-translate-y-0.5 hover:from-[#0f703f] hover:to-[#084c2e]"
                  >
                    <span>Send Reset Link</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </form>
              )}

              <div className="mt-5 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#147a32] hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Login</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
