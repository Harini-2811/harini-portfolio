import {
  Award, BrainCircuit, Code2, Database, GitBranch, LayoutTemplate, Mail, Medal, Rocket, Server, Trophy, Users,
} from 'lucide-react';

const brand = {
  github:
    'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  linkedin:
    'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  leetcode:
    'M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z',
};

// Each brand in its own colour (LinkedIn's lighter blue reads better on dark)
export const BRAND_COLOR = { github: '#E6EDF3', linkedin: '#3D9BF0', leetcode: '#FFA116', email: '#EA4335' };

/*
  One colour per symbol, used everywhere that symbol appears.
  Change a value here and it changes across the whole site.
*/
export const ICON_COLOR = {
  // achievements
  trophy: '#FACC15', // gold
  medal: '#F59E0B', // bronze-amber
  award: '#C084FC', // purple ribbon
  rocket: '#FB923C', // flame orange
  // skills
  code: '#E9B872', // warm gold
  layout: '#E34F26', // HTML orange
  server: '#5FA04E', // Node green
  database: '#5B9BD5', // database blue
  git: '#F05032', // Git red
  users: '#F472B6', // people pink
  brain: '#E879F9', // AI magenta
  binary: '#D4A373',
  cpu: '#F97316',
  network: '#22D3EE',
  message: '#60A5FA',
  puzzle: '#A78BFA',
  presentation: '#FBBF24',
  // general
  calendar: '#A78BFA', // violet
  file: '#F87171', // resume / case study, PDF red
  folder: '#C084FC', // purple: clearly different from the red resume icon
  send: '#60A5FA', // message blue
  graduation: '#38BDF8', // sky blue
  languages: '#22D3EE', // cyan
  certificate: '#E0C097', // verified sand
  image: '#EADBC3', // proof photos, teal
  link: '#2563EB', // outbound links, blue: shows on navy boxes and silver buttons
  layers: '#818CF8', // full stack, indigo
  globe: '#38BDF8', // web, sky blue
  sparkles: '#FDE047', // other, yellow
  music: '#FB7185', // music, rose
  check: '#EADBC3', // success cream
  arrowUp: '#CCD0CF',
  expand: '#CCD0CF',
};

export function BrandIcon({ id, className = 'h-5 w-5' }) {
  if (id === 'email') return <Mail className={className} color={BRAND_COLOR.email} aria-hidden="true" />;
  return (
    <svg viewBox="0 0 24 24" className={className} style={{ color: BRAND_COLOR[id] }} fill="currentColor" aria-hidden="true">
      <path d={brand[id]} />
    </svg>
  );
}

const lucide = {
  rocket: Rocket,
  medal: Medal,
  award: Award,
  trophy: Trophy,
  code: Code2,
  layout: LayoutTemplate,
  server: Server,
  database: Database,
  git: GitBranch,
  users: Users,
  brain: BrainCircuit,
};

export function Icon({ name, className = 'h-5 w-5' }) {
  const C = lucide[name] ?? Code2;
  return <C className={className} color={ICON_COLOR[name] ?? 'currentColor'} aria-hidden="true" />;
}

export const accentClasses = {
  primary: { text: 'text-accent-primary', bg: 'bg-accent-primary/10', ring: 'ring-accent-primary/30', glow: 'rgba(204,208,207,0.16)' },
  secondary: { text: 'text-accent-secondary', bg: 'bg-accent-secondary/10', ring: 'ring-accent-secondary/30', glow: 'rgba(204,208,207,0.14)' },
  tertiary: { text: 'text-accent-tertiary', bg: 'bg-accent-tertiary/10', ring: 'ring-accent-tertiary/30', glow: 'rgba(204,208,207,0.12)' },
};
