import { type ChangeEvent, type DragEvent, type FormEvent, useRef, useState } from 'react';
import {
  ArrowRight,
  Building,
  ChevronDown,
  CloudUpload,
  Layers,
  Mail,
  Phone,
  User,
  X,
} from 'lucide-react';
import { COUNTRY_CODES, ORGANIZATION_TYPES } from '../data/authData';
import SocialAuthButtons from './SocialAuthButtons';

interface OrganizationFormProps {
  onSuccess: (message: string) => void;
  onSocialNotice: (provider: 'Google' | 'GitHub') => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = ['image/jpeg', 'image/png'];

export default function OrganizationForm({ onSuccess, onSocialNotice }: OrganizationFormProps) {
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState('');
  const [officialEmail, setOfficialEmail] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');

  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoFileName, setLogoFileName] = useState('');
  const [logoError, setLogoError] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [errors, setErrors] = useState<{
    orgName?: string;
    orgType?: string;
    officialEmail?: string;
    contactPerson?: string;
    phone?: string;
  }>({});

  const processLogoFile = (file: File | undefined) => {
    if (!file) return;
    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      setLogoError('Only JPG and PNG files are allowed.');
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError('Logo must be 5 MB or smaller.');
      return;
    }
    setLogoError('');
    setLogoFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setLogoPreview(typeof reader.result === 'string' ? reader.result : null);
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    processLogoFile(e.target.files?.[0]);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    processLogoFile(e.dataTransfer.files?.[0]);
  };

  const clearLogo = () => {
    setLogoPreview(null);
    setLogoFileName('');
    setLogoError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};

    if (orgName.trim().length < 2) {
      next.orgName = 'Please enter your organization name.';
    }
    if (!orgType) {
      next.orgType = 'Please select an organization type.';
    }
    if (!EMAIL_RE.test(officialEmail.trim())) {
      next.officialEmail = 'Please enter a valid official email.';
    }
    if (contactPerson.trim().length < 2) {
      next.contactPerson = 'Enter contact person name.';
    }
    if (phone.replace(/\D/g, '').length < 7) {
      next.phone = 'Enter a valid phone number.';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSuccess(
      `Demo organization account created for ${orgName.trim()} (${orgType}) — ${countryCode} ${phone.trim()}.`
    );
  };

  const inputBase = (hasErr?: string) =>
    `h-[39px] w-full rounded-xl border bg-white text-[13px] text-[#0d2329] placeholder:text-[#84999e] transition-colors focus:outline-none focus:ring-2 ${
      hasErr
        ? 'border-[#ef4444] focus:border-[#ef4444] focus:ring-[#ef4444]/20'
        : 'border-[#d3e2da] focus:border-[#1c8a3d] focus:ring-[#2da426]/20'
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-3 space-y-2.5">
      {/* Organization Name */}
      <div>
        <label htmlFor="org-name" className="mb-1 block text-[12.5px] font-semibold text-[#0d2329]">
          Organization Name <span className="text-[#dc2626]">*</span>
        </label>
        <div className="relative">
          <Building className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647d82]" />
          <input
            id="org-name"
            type="text"
            value={orgName}
            onChange={(e) => {
              setOrgName(e.target.value);
              if (errors.orgName) setErrors((p) => ({ ...p, orgName: undefined }));
            }}
            placeholder="Enter your organization name"
            className={`${inputBase(errors.orgName)} pl-10 pr-4`}
          />
        </div>
        {errors.orgName && (
          <p className="mt-0.5 text-[11px] font-medium text-[#dc2626]">{errors.orgName}</p>
        )}
      </div>

      {/* Organization Type Dropdown */}
      <div>
        <label htmlFor="org-type" className="mb-1 block text-[12.5px] font-semibold text-[#0d2329]">
          Organization Type <span className="text-[#dc2626]">*</span>
        </label>
        <div className="relative">
          <Layers className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#229a33]" />
          <select
            id="org-type"
            value={orgType}
            onChange={(e) => {
              setOrgType(e.target.value);
              if (errors.orgType) setErrors((p) => ({ ...p, orgType: undefined }));
            }}
            className={`${inputBase(errors.orgType)} appearance-none pl-10 pr-9 ${
              orgType ? 'text-[#0d2329]' : 'text-[#6c8287]'
            }`}
          >
            <option value="">Select organization type</option>
            {ORGANIZATION_TYPES.map((t) => (
              <option key={t} value={t} className="text-[#0d2329]">
                {t}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#476065]" />
        </div>
        {errors.orgType && (
          <p className="mt-0.5 text-[11px] font-medium text-[#dc2626]">{errors.orgType}</p>
        )}
      </div>

      {/* Official Email Address */}
      <div>
        <label htmlFor="org-email" className="mb-1 block text-[12.5px] font-semibold text-[#0d2329]">
          Official Email Address <span className="text-[#dc2626]">*</span>
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647d82]" />
          <input
            id="org-email"
            type="email"
            value={officialEmail}
            onChange={(e) => {
              setOfficialEmail(e.target.value);
              if (errors.officialEmail) setErrors((p) => ({ ...p, officialEmail: undefined }));
            }}
            placeholder="Enter official organization email"
            className={`${inputBase(errors.officialEmail)} pl-10 pr-4`}
          />
        </div>
        {errors.officialEmail && (
          <p className="mt-0.5 text-[11px] font-medium text-[#dc2626]">{errors.officialEmail}</p>
        )}
      </div>

      {/* Contact Person & Phone Number with Country Code */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="sm:col-span-5">
          <label
            htmlFor="org-contact"
            className="mb-1 block text-[12.5px] font-semibold text-[#0d2329]"
          >
            Contact Person <span className="text-[#dc2626]">*</span>
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647d82]" />
            <input
              id="org-contact"
              type="text"
              value={contactPerson}
              onChange={(e) => {
                setContactPerson(e.target.value);
                if (errors.contactPerson) setErrors((p) => ({ ...p, contactPerson: undefined }));
              }}
              placeholder="Enter full name"
              className={`${inputBase(errors.contactPerson)} pl-9 pr-3`}
            />
          </div>
          {errors.contactPerson && (
            <p className="mt-0.5 text-[11px] font-medium text-[#dc2626]">{errors.contactPerson}</p>
          )}
        </div>

        <div className="sm:col-span-7">
          <label
            htmlFor="org-phone"
            className="mb-1 block text-[12.5px] font-semibold text-[#0d2329]"
          >
            Phone Number <span className="text-[#dc2626]">*</span>
          </label>
          <div className="flex gap-1.5">
            <div className="relative flex items-center">
              <Phone className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#647d82]" />
              <select
                aria-label="Country code"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="h-[39px] appearance-none rounded-xl border border-[#d3e2da] bg-white pl-7 pr-6 text-[12.5px] font-semibold text-[#0d2329] focus:border-[#1c8a3d] focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.iso} {c.code}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5c7378]" />
            </div>
            <input
              id="org-phone"
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
              }}
              placeholder="Enter phone number"
              className={`${inputBase(errors.phone)} min-w-0 flex-1 px-3`}
            />
          </div>
          {errors.phone && (
            <p className="mt-0.5 text-[11px] font-medium text-[#dc2626]">{errors.phone}</p>
          )}
        </div>
      </div>

      {/* Optional Organization Logo Upload with Live Preview */}
      <div>
        <span className="mb-1 block text-[12.5px] font-semibold text-[#0d2329]">
          Organization Logo <span className="font-normal text-[#5e777c]">(Optional)</span>
        </span>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Upload organization logo"
        />

        {logoPreview ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#9fdab0] bg-[#f2fcf5] px-3.5 py-2">
            <div className="flex min-w-0 items-center gap-3">
              <img
                src={logoPreview}
                alt="Organization logo preview"
                className="h-10 w-10 shrink-0 rounded-lg border border-[#d6ebdd] bg-white object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-semibold text-[#0d2329]">
                  {logoFileName}
                </p>
                <p className="text-[11px] font-medium text-[#15803d]">Ready to upload</p>
              </div>
            </div>
            <button
              type="button"
              onClick={clearLogo}
              aria-label="Remove uploaded logo"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#526d72] shadow-sm transition-colors hover:bg-[#fee2e2] hover:text-[#dc2626] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-2 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60 ${
              isDragOver
                ? 'border-[#16803c] bg-[#e5f8ea]'
                : 'border-[#9ad4ab] bg-[#f4fbf6] hover:border-[#2ea428] hover:bg-[#ebfaef]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#1e9e35] shadow-sm">
                <CloudUpload className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[12.5px] font-bold text-[#147a32]">
                  Upload Organization Logo
                </p>
                <p className="text-[11px] text-[#557075]">Drag &amp; drop or click to browse</p>
              </div>
            </div>
            <span className="hidden shrink-0 text-[11px] font-medium text-[#557075] sm:inline">
              JPG, PNG (Max 5 MB)
            </span>
          </div>
        )}
        {logoError && (
          <p className="mt-1 text-[11px] font-medium text-[#dc2626]">{logoError}</p>
        )}
      </div>

      {/* Primary Submit CTA */}
      <button
        type="submit"
        className="group mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0b6136] to-[#063f25] px-6 text-[15px] font-semibold text-white shadow-eco-btn transition-all duration-200 hover:-translate-y-0.5 hover:from-[#0f703f] hover:to-[#084c2e] hover:shadow-[0_14px_26px_-8px_rgba(8,76,46,0.52)] active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#52c41a]"
      >
        <span>Create Organization Account</span>
        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
      </button>

      <SocialAuthButtons onSocialClick={onSocialNotice} />
    </form>
  );
}
