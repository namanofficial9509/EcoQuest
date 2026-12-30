export default function Footer() {
  return (
    <footer className="border-t border-[#ddece2] bg-white/80 py-8">
      <div className="mx-auto flex max-w-[1380px] flex-col items-center justify-between gap-4 px-5 sm:flex-row sm:px-8 lg:px-12">
        <a href="#" className="group flex items-center gap-2.5" aria-label="EcoQuest Home">
          <img
            src="/images/ecoquest-logo.png"
            alt="EcoQuest logo"
            className="h-10 w-10 shrink-0 object-contain drop-shadow-[0_3px_8px_rgba(22,128,60,0.2)] transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11"
          />
          <span className="text-[22px] font-extrabold leading-none tracking-[-0.025em] text-[#0c2620] sm:text-[24px]">
            EcoQuest
          </span>
        </a>

        <div className="flex flex-wrap items-center justify-center gap-6 text-[13px] font-medium text-[#4a656a]">
          <a href="#how-it-works" className="transition-colors hover:text-[#16803c]">
            How It Works
          </a>
          <a href="#explore-opportunities" className="transition-colors hover:text-[#16803c]">
            Opportunities
          </a>
          <a href="#why-ecoquest" className="transition-colors hover:text-[#16803c]">
            Platform Highlights
          </a>
          <a href="#community-stories" className="transition-colors hover:text-[#16803c]">
            Stories
          </a>
        </div>

        <p className="text-[12px] text-[#677f83]">
          &copy; {new Date().getFullYear()} EcoQuest. Demo landing preview.
        </p>
      </div>
    </footer>
  );
}
