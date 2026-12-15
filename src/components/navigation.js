import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
} from 'lucide-react';

export const navigationItems = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Explore Opportunities', to: '/opportunities', icon: BriefcaseBusiness },
  { label: 'My Applications', to: '/applications', icon: GraduationCap },
  { label: 'Activities', to: '/activities', icon: CalendarDays },
  { label: 'Offers', to: '/offers', icon: Building2 },
];

export function titleForPath(path) {
  return navigationItems.find(item => item.to === path)?.label
    || (path.startsWith('/opportunities/') ? 'Opportunity details'
      : path.startsWith('/offers/') ? 'Offer details'
        : path.startsWith('/applications/') ? 'Application details'
          : 'Candidate portal');
}
