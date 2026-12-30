import { Link } from 'react-router-dom';

interface SocialLoginButtonsProps {
  onSocialClick: (provider: 'Google' | 'GitHub') => void;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-[#0d2329]" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.13-3.2.69-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.34.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.09 0 4.41-2.69 5.39-5.25 5.67.41.35.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.55C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

/** Social login buttons + "New to EcoQuest? Create an Account" link to /register. */
export default function SocialLoginButtons({ onSocialClick }: SocialLoginButtonsProps) {
  return (
    <div className="mt-4">
      <div className="relative flex items-center justify-center py-2">
        <div className="w-full border-t border-[#e1ece5]" />
        <span className="shrink-0 bg-white px-3 text-[12px] font-medium text-[#5c7378]">
          or continue with
        </span>
        <div className="w-full border-t border-[#e1ece5]" />
      </div>

      <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onSocialClick('Google')}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#d6e4dc] bg-white px-4 text-[13px] font-semibold text-[#0d2329] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#b8d3c3] hover:bg-[#f7fcf9] hover:shadow-sm active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
        >
          <GoogleIcon />
          <span>Login with Google</span>
        </button>

        <button
          type="button"
          onClick={() => onSocialClick('GitHub')}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#d6e4dc] bg-white px-4 text-[13px] font-semibold text-[#0d2329] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#b8d3c3] hover:bg-[#f7fcf9] hover:shadow-sm active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
        >
          <GitHubIcon />
          <span>Login with GitHub</span>
        </button>
      </div>

      <p className="mt-5 text-center text-[13px] font-medium text-[#3b555a]">
        New to EcoQuest?{' '}
        <Link
          to="/register"
          className="rounded font-bold text-[#147a32] transition-colors hover:text-[#0a5220] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
        >
          Create an Account
        </Link>
      </p>
    </div>
  );
}
