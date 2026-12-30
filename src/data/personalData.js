// Editable personal profile, navigation, hero, about, and contact data.
// Leave links or image paths empty until you add your real assets/URLs.

export const PERSONAL_INFO = {
  brandInitials: 'HK',
  logoImage: '/images/company/portfolio-logo.webp',
  name: 'Harsh Kumar',
  brandTagline: 'Software Engineer & Web Developer',
  role: 'Frontend / React Developer',
  location: 'Ghaziabad Lal Kuan',
  email: 'harshkumaar24@gmail.com', // Add your real email address here (e.g., 'you@example.com')
  phone: '9410687559',
  emailPlaceholder: '[ADD EMAIL LATER]',
  availabilityText: 'Open to Frontend and React Developer',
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
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'certificates', label: 'Certificates', href: '#certificates' },
  { id: 'experience', label: 'Experience', href: '#experience' },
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
  roleHeading: 'Frontend / React Developer',
  summary:
    'Frontend Developer with 1 year of hands-on experience building responsive websites, React.js applications, PHP/WordPress platforms, and ERP/CRM/IMS business interfaces. Focused on clean architecture, smooth performance, and real-world usability.',
  currentEducation: {
    badge: '1st Year · Pursuing',
    degree: 'Master of Computer Applications (MCA)',
    institution: 'JMS-IT College, Ghaziabad, Uttar Pradesh',
    period: '2026 – Present',
    detail: 'Semester 1 — Currently pursuing',
  },
  journeyTitle: 'Education Journey',
  educationJourney: [
    {
      id: 'edu-mca',
      degree: 'Master of Computer Applications (MCA)',
      shortTitle: 'MCA (Pursuing)',
      institution: 'JMS-IT College, Ghaziabad',
      fullInstitution: 'JMS-IT College, Ghaziabad, Uttar Pradesh',
      period: '2026 – Present',
      status: '1st Year · Sem 1',
      iconKey: 'graduation',
      summary: 'Currently pursuing MCA (First Year), deepening software engineering and modern web development skills.',
      highlights: ['Postgraduate program in Computer Applications', 'Currently in 1st Year, Semester 1'],
    },
    {
      id: 'edu-bca',
      degree: 'Bachelor of Computer Applications (BCA)',
      shortTitle: 'BCA (Completed)',
      institution: 'JMS-IT College, Ghaziabad',
      fullInstitution: 'JMS-IT College, Ghaziabad, Uttar Pradesh',
      period: '2023 – 2026',
      status: 'Completed',
      iconKey: 'award',
      summary: 'Completed undergraduate degree focused on frontend development, React.js, PHP, databases, and web projects.',
      highlights: ['3-year undergraduate degree completed', 'Built portfolio, IMS, FMS & web applications'],
    },
    {
      id: 'edu-12th',
      degree: 'Senior Secondary (12th)',
      shortTitle: 'Senior Secondary (12th)',
      institution: 'Uma Dev International Inter College',
      fullInstitution: 'Uma Dev International Inter College, Uttar Pradesh',
      period: '2023',
      status: 'Class XII',
      iconKey: 'school',
      summary: 'Completed Senior Secondary (Class XII) education in Uttar Pradesh.',
      highlights: ['Completed Class XII in 2023', 'Strong academic foundation leading into BCA'],
    },
    {
      id: 'edu-10th',
      degree: 'High School (10th)',
      shortTitle: 'High School (10th)',
      institution: 'S.S.N.J High School',
      fullInstitution: 'S.S.N.J High School, Uttar Pradesh',
      period: '2021',
      status: 'Class X',
      iconKey: 'book',
      summary: 'Completed High School (Class X) foundational education in Uttar Pradesh.',
      highlights: ['Completed Class X in 2021', 'Core secondary schooling milestone'],
    },
  ],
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
  heading: "Let's Connect",
  subtitle:
    'Open to full-time roles, internships, collaborations, and developer opportunities.',
  // Same-origin Vercel Serverless Function endpoint
  formEndpoint: '/api/contact',
};

export const CONTACT_SERVICES = [
  'Full-Time Job Opportunity',
  'Internship / Trainee Role',
  'Frontend / React Project',
  'Website Development',
  'Collaboration',
  'General Enquiry',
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
