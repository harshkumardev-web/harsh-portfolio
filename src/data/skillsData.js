// Compact grouped skills data matching the 3-box icon layout:
// Frontend · Backend · Tools & Platforms.

export const SKILL_GROUPS = [
  {
    id: 'frontend',
    title: 'Frontend',
    accent: '#6d28d9',
    accentTo: '#8b5cf6',
    items: [
      { id: 'react', name: 'React.js', iconKey: 'react', color: '#06b6d4' },
      { id: 'javascript', name: 'JavaScript', iconKey: 'javascript', color: '#eab308' },
      { id: 'tailwind', name: 'Tailwind', iconKey: 'tailwind', color: '#0ea5e9' },
      { id: 'html5', name: 'HTML5', iconKey: 'html5', color: '#ea580c' },
      { id: 'css3', name: 'CSS3', iconKey: 'css3', color: '#2563eb' },
      { id: 'responsive', name: 'Responsive', iconKey: 'responsive', color: '#9333ea' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend',
    accent: '#4f46e5',
    accentTo: '#7c3aed',
    items: [
      { id: 'express', name: 'Express', iconKey: 'express', color: '#64748b', themeAware: true },
      { id: 'supabase', name: 'Supabase', iconKey: 'supabase', color: '#10b981' },
      { id: 'php', name: 'PHP', iconKey: 'php', color: '#6366f1' },
      { id: 'mongodb', name: 'MongoDB', iconKey: 'mongodb', color: '#16a34a' },
      { id: 'wordpress', name: 'WordPress', iconKey: 'wordpress', color: '#0284c7' },
      { id: 'appsscript', name: 'Apps Script', iconKey: 'appsscript', color: '#f59e0b' },
    ],
  },
  {
    id: 'tools',
    title: 'Tools & Platforms',
    accent: '#9333ea',
    accentTo: '#a855f7',
    items: [
      { id: 'git', name: 'Git', iconKey: 'git', color: '#f97316' },
      { id: 'github', name: 'GitHub', iconKey: 'github', color: '#6366f1', themeAware: true },
      { id: 'vercel', name: 'Vercel', iconKey: 'vercel', color: '#7c3aed', themeAware: true },
      { id: 'netlify', name: 'Netlify', iconKey: 'netlify', color: '#0d9488' },
      { id: 'antigravity', name: 'Antigravity', iconKey: 'antigravity', color: '#7c3aed' },
      { id: 'ai-tools', name: 'AI Tools', iconKey: 'ai', color: '#d946ef' },
    ],
  },
];
