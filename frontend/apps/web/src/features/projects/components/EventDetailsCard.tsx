import {
  ArrowRight,
  Calendar,
  Clock,
  Image as ImageIcon,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';

interface EventDetailsCardProps {
  roleLabel: string;
  eventDate: string;
  checkInTime: string;
  checkedIn: boolean;
}

/**
 * Left Column Cards B & C:
 * - Event & Role Details (role, date, check-in time, meeting point, organizer, photo & map)
 * - Before & After Reference visual comparison
 */
export default function EventDetailsCard({
  roleLabel,
  eventDate,
  checkInTime,
  checkedIn,
}: EventDetailsCardProps) {
  return (
    <div className="space-y-4">
      {/* Card B: Event & Role Details */}
      <section className="rounded-[22px] border-[1.5px] border-[#b4dcc2] bg-white p-5 shadow-[0_12px_26px_-14px_rgba(10,62,36,0.18)]">
        <div className="flex items-center gap-2.5 border-b border-[#e2efe6] pb-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
            <Users className="h-5 w-5" strokeWidth={2.5} />
          </span>
          <h2 className="text-[17px] font-extrabold text-[#0c2620]">Event &amp; Role Details</h2>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-[#dcebe2] bg-[#f5fbf7] p-3">
            <p className="flex items-center gap-1 text-[10.5px] font-bold text-[#4a656a]">
              <Users className="h-3.5 w-3.5 text-[#15803d]" />
              Your Role
            </p>
            <p className="mt-1 text-[13px] font-extrabold text-[#0d2329]">{roleLabel}</p>
          </div>
          <div className="rounded-xl border border-[#dcebe2] bg-[#f5fbf7] p-3">
            <p className="flex items-center gap-1 text-[10.5px] font-bold text-[#4a656a]">
              <Calendar className="h-3.5 w-3.5 text-[#15803d]" />
              Event Date
            </p>
            <p className="mt-1 text-[13px] font-extrabold text-[#0d2329]">{eventDate}</p>
          </div>
          <div className="rounded-xl border border-[#dcebe2] bg-[#f5fbf7] p-3">
            <p className="flex items-center gap-1 text-[10.5px] font-bold text-[#4a656a]">
              <Clock className="h-3.5 w-3.5 text-[#15803d]" />
              Check-In Time
            </p>
            <p className="mt-1 text-[13px] font-extrabold text-[#0d2329]">
              {checkedIn ? checkInTime : 'Not checked in'}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] font-semibold text-[#2a454a]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#15803d]" />
            Meeting Point: <strong className="text-[#0d2329]">Ghat Gate 2, Wazirabad</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#15803d]" />
            Organizer: <strong className="text-[#0f7a34]">@RohanVerma</strong>
          </span>
        </div>

        {/* Location Photo + Location Map */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="relative h-[164px] overflow-hidden rounded-2xl border border-[#cde4d5] shadow-sm">
            <img
              src="/images/opp-lake-cleanup.jpg"
              alt="Yamuna Lake Wazirabad location"
              className="h-full w-full object-cover object-bottom"
            />
            <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-[#0d2329] shadow-sm">
              <ImageIcon className="h-3.5 w-3.5 text-[#15803d]" />
              Wazirabad Shoreline
            </span>
          </div>

          <div className="relative h-[164px] overflow-hidden rounded-2xl border border-[#c6e2cf] bg-[#eaf5ee] shadow-sm">
            <svg
              viewBox="0 0 260 164"
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <pattern id="cmGrid" width="26" height="26" patternUnits="userSpaceOnUse">
                  <path
                    d="M 26 0 L 0 0 0 26"
                    fill="none"
                    stroke="#cbd5d1"
                    strokeWidth="0.6"
                    opacity="0.55"
                  />
                </pattern>
              </defs>
              <rect width="260" height="164" fill="#eef2ef" />
              <rect width="260" height="164" fill="url(#cmGrid)" />
              <path
                d="M 0 100 Q 130 62 260 112 L 260 164 L 0 164 Z"
                fill="#c7f0ce"
                opacity="0.7"
              />
              <path
                d="M 0 118 Q 135 78 260 128"
                fill="none"
                stroke="#93d5f8"
                strokeWidth="22"
                opacity="0.75"
              />
              <path d="M 48 0 L 122 164" fill="none" stroke="#ffffff" strokeWidth="7" />
              <path d="M 192 0 L 155 164" fill="none" stroke="#ffffff" strokeWidth="6" />
              <path d="M 0 54 L 260 40" fill="none" stroke="#ffffff" strokeWidth="6" />
            </svg>
            <div className="pointer-events-none absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2">
              <span className="absolute -inset-3 animate-ping rounded-full bg-[#22c55e]/35" />
              <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#1ea446] text-white shadow-md ring-4 ring-white/95">
                <MapPin className="h-5 w-5" strokeWidth={2.5} />
              </div>
            </div>
            <span className="absolute bottom-2.5 left-2.5 right-2.5 truncate rounded-lg bg-white/95 px-2.5 py-1 text-center text-[11px] font-extrabold text-[#0d2329] shadow-sm">
              Ghat Gate 2, Wazirabad (Sample Map)
            </span>
          </div>
        </div>
      </section>

      {/* Card C: Before & After Reference Comparison */}
      <section className="rounded-[22px] border-[1.5px] border-[#b4dcc2] bg-white p-5 shadow-[0_12px_26px_-14px_rgba(10,62,36,0.18)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-[16.5px] font-extrabold text-[#0c2620]">
            <ImageIcon className="h-5 w-5 text-[#15803d]" strokeWidth={2.4} />
            <span>Reference: Before &amp; After</span>
            <span className="text-[12px] font-semibold text-[#5e777c]">(Sample Guide)</span>
          </h2>
        </div>

        <div className="relative mt-3.5 grid grid-cols-1 items-center gap-3 sm:grid-cols-2">
          <div className="relative h-[168px] overflow-hidden rounded-2xl border-[1.5px] border-[#f3c2c2] shadow-sm">
            <img
              src="/images/opp-lake-cleanup.jpg"
              alt="Before cleanup polluted shoreline example"
              className="h-full w-full object-cover object-bottom saturate-[0.85] contrast-[1.06]"
            />
            <span className="absolute left-2.5 top-2.5 rounded-full bg-[#dc2626] px-2.5 py-0.5 text-[10.5px] font-extrabold text-white shadow">
              Polluted Shoreline
            </span>
            <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/95 px-3 py-1 text-[11.5px] font-extrabold text-[#0d2329] shadow">
              Before Cleanup
            </span>
          </div>

          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 z-10 hidden h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#b4dcc2] bg-white text-[#15803d] shadow-md sm:flex"
          >
            <ArrowRight className="h-4 w-4" strokeWidth={2.8} />
          </span>

          <div className="relative h-[168px] overflow-hidden rounded-2xl border-[1.5px] border-[#86d4a4] shadow-sm">
            <img
              src="/images/green-movement-bg.jpg"
              alt="After cleanup clean green riverfront example"
              className="h-full w-full object-cover object-right"
            />
            <span className="absolute left-2.5 top-2.5 rounded-full bg-[#15803d] px-2.5 py-0.5 text-[10.5px] font-extrabold text-white shadow">
              Cleaned Shoreline
            </span>
            <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/95 px-3 py-1 text-[11.5px] font-extrabold text-[#0d2329] shadow">
              After Cleanup
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
