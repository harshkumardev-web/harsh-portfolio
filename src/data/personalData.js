// Editable personal profile, navigation, hero, about, and contact data.
// Leave links or image paths empty until you add your real assets/URLs.

export const PERSONAL_INFO = {
  brandInitials: 'HK',
  logoImage: '/images/company/portfolio-logo.webp',
  name: 'Harsh Kumar',
  brandTagline: 'Software Engineer & Web Developer',
  role: 'Frontend / React Developer',
  location: 'Ghaziabad, India',
  email: 'harshkumaar24@gmail.com', // Add your real email address here (e.g., 'you@example.com')
  phone: '9410687559',
  emailPlaceholder: '[ADD EMAIL LATER]',
  availabilityText: 'Open to Frontend & Freelance Projects',
  profileImage: '/images/profile/photo.webp', // Example: '/images/profile/harsh-kumar.jpg'
  profileImageAlt: 'Harsh Kumar — Frontend / React Developer',
  resumePath: '/resume/Harsh_Kumar_CV.pdf', // Example: '/resume/Harsh-Kumar-CV.pdf'
  footerIntro:
    'Frontend / React Developer crafting modern responsive websites, WordPress platforms, Sales CRMs, and custom ERP dashboards tailored to grow businesses.',
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      url: 'https://github.com/harshkumardev-web',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/harsh-verma-5501aa314',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      url: 'https://www.instagram.com/harsh.webstduio.in?dmpr=emJha3lxbHlseXkz',
    },
  ],
};

export const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'services', label: 'Services', href: '#services', hasDropdown: true },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'certificates', label: 'Certificates', href: '#certificates' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'freelance', label: 'Freelance', href: '#freelance' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const HERO_DATA = {
  greeting: "Hi, I'm",
  name: 'Harsh Kumar',
  role: 'Frontend / React Developer',
  roleTags: [
    'Frontend Developer',
    'React.js Developer',
    'Website Developer',
    'ERP / CRM / IMS UI',
  ],
  description:
    'I build modern, responsive and scalable web experiences, business websites, and operational ERP/CRM/IMS interfaces using clean frontend architecture.',
  primaryCta: 'View My Work',
  secondaryCta: 'Download CV',
  tertiaryCta: "Let's Talk",
  placeholderTitle: 'Profile Photo',
  placeholderHint: 'public/images/profile/',
  floatingTech: [
    {
      id: 'html5',
      name: 'HTML5',
      subtitle: 'Semantic Markup',
      iconKey: 'html5',
      accent: '#ff6b3d',
      accentGlow: 'rgba(255, 107, 61, 0.38)',
      positionClass: 'tech-card--top-left',
      floatDelay: '0s',
      floatDuration: '6.2s',
    },
    {
      id: 'javascript',
      name: 'JavaScript',
      subtitle: 'ES6+ & Logic',
      iconKey: 'javascript',
      accent: '#facc15',
      accentGlow: 'rgba(250, 204, 21, 0.36)',
      positionClass: 'tech-card--top-right',
      floatDelay: '-1.8s',
      floatDuration: '7s',
    },
    {
      id: 'css3',
      name: 'CSS3',
      subtitle: 'Responsive UI',
      iconKey: 'css3',
      accent: '#38bdf8',
      accentGlow: 'rgba(56, 189, 248, 0.38)',
      positionClass: 'tech-card--bottom-left',
      floatDelay: '-3.1s',
      floatDuration: '6.6s',
    },
    {
      id: 'react',
      name: 'React.js',
      subtitle: 'UI Components',
      iconKey: 'react',
      accent: '#61dafb',
      accentGlow: 'rgba(97, 218, 251, 0.42)',
      positionClass: 'tech-card--bottom-right',
      floatDelay: '-0.9s',
      floatDuration: '5.8s',
    },
  ],
};

export const ABOUT_DATA = {
  eyebrow: 'Get To Know Me',
  heading: 'About Me',
  paragraphs: [
    "I'm Harsh Kumar, a passionate Frontend / React Developer who loves building modern, responsive and user-friendly websites.",
    'I enjoy transforming creative ideas into functional digital experiences with clean, readable interfaces focused on real users and business workflows.',
    'I also work independently as a freelance website developer, helping businesses establish their online presence — with a long-term goal of delivering dependable, scalable web products and ERP/CRM/IMS user interfaces.',
  ],
  highlights: [
    'Clean, modular React component architecture',
    'Mobile-first responsive layouts across every device',
    'Performance-focused HTML5, CSS3, and modern JavaScript',
    'Independent freelance website solutions tailored to goals',
  ],
  ctaLabel: 'Know More About Me',
  ctaTarget: 'experience',
  profileCardFields: [
    { label: 'Name', value: PERSONAL_INFO.name },
    { label: 'Location', value: PERSONAL_INFO.location },
    { label: 'Role', value: PERSONAL_INFO.role },
    { label: 'Email', value: 'harshkumaar24@gmail.com', isPlaceholder: false },
    { label: 'Phone', value: '9410687559', isPlaceholder: false },
  ],
};

export const CONTACT_CONFIG = {
  eyebrow: 'Contact',
  heading: "Let's Work Together",
  subtitle:
    'Have a project, role, or freelance website idea in mind? Send a message using the form below.',
  // Same-origin Vercel Serverless Function endpoint
  formEndpoint: '/api/contact',
};

export const CONTACT_SERVICES = [
  'Website Development',
  'Frontend Development',
  'React.js Development',
  'UI/UX Design',
  'Business Website',
  'E-commerce Website',
  'ERP / CRM / IMS Development',
  'Website Redesign',
  'Other Services',
];

export const CONTACT_BUDGETS = [
  'Under ₹10,000',
  '₹10,000 – ₹25,000',
  '₹25,000 – ₹50,000',
  '₹50,000 – ₹1,00,000',
  '₹1,00,000+',
  'To be discussed',
];

export const CONTACT_TIMELINES = [
  'Urgent (1–2 weeks)',
  '2–4 weeks',
  '1–2 months',
  'Flexible / Ongoing',
];
