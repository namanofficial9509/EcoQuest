import SharedAuthPromoPanel from './SharedAuthPromoPanel';
import LoginFormCard from './LoginFormCard';

/**
 * EcoQuest Login Page (/login):
 * Reuses the EXACT SharedAuthPromoPanel from the Create Account page, locked
 * seamlessly in place while the right-side LoginFormCard switches cleanly.
 */
export default function LoginPage() {
  return (
    <main className="hero-sky-bg relative min-h-screen overflow-x-clip">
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
          {/* LEFT PROMOTIONAL PANEL — exact component reused from RegisterPage */}
          <div className="lg:sticky lg:top-8 lg:col-span-7 lg:pt-3">
            <SharedAuthPromoPanel />
          </div>

          {/* RIGHT LOGIN CARD */}
          <div className="lg:col-span-5 lg:pt-10">
            <LoginFormCard />
          </div>
        </div>
      </div>
    </main>
  );
}
