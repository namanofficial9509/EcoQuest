import { type ComponentProps } from 'react';
import { Building2 } from 'lucide-react';
import CommunityPost from './CommunityPost';

/** Semantic wrapper for Organization posts showing an explicit organization strip. */
export default function OrganizationPost(props: ComponentProps<typeof CommunityPost>) {
  return (
    <div className="relative">
      <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-[#e0f2fe] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#0369a1]">
        <Building2 className="h-3 w-3" />
        Organization Spotlight
      </span>
      <CommunityPost {...props} />
    </div>
  );
}
