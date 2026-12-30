// Editable projects and freelance client project galleries.
// Add real screenshots under public/images/projects/ and public/images/freelance/
// and update `image`, `liveUrl`, and `githubUrl` below.

export const PROJECTS_DATA = [
  {
    id: 'amoura-crafts',
    title: 'Amoura Crafts – E-commerce Website',
    description:
      'Responsive e-commerce store for handcrafted candles & gifting with categories, best-sellers, and smooth shopping UI.',
    techStack: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'React.js', 'MongoDB'],
    image: '/images/projects/amoura_crafts_banner.webp',
    liveUrl: 'https://amouracrafts.com',
    githubUrl: '',
    iconKey: 'shopping',
    accent: '#7c3aed',
  },
  {
    id: 'spectranets',
    title: 'SpectranetS – Business Connectivity Website',
    description:
      'Responsive business site showcasing high-speed internet, dedicated leased lines, and enterprise networking solutions.',
    techStack: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'React.js', 'MongoDB'],
    image: '/images/projects/spectranets.in.webp',
    liveUrl: 'https://spectranets.in',
    githubUrl: '',
    iconKey: 'globe',
    accent: '#6366f1',
  },
  {
    id: 'moneyjoker',
    title: 'MoneyJoker – Business Payment Website',
    description:
      'Dark gold-themed WordPress site featuring international card payment services, industry solutions, and partnerships.',
    techStack: ['WordPress', 'Elementor', 'HTML5', 'CSS3', 'JavaScript'],
    image: '/images/projects/moneyjoker.webp',
    liveUrl: 'https://moneyjoker.club',
    githubUrl: '',
    iconKey: 'globe',
    accent: '#8b5cf6',
  },
  {
    id: 'moneyseva',
    title: 'MoneySeva – UPI Payment Solutions Website',
    description:
      'Responsive WordPress site for UPI Intent payment solutions with dedicated service info and customer enquiries.',
    techStack: ['WordPress', 'HTML5', 'CSS3', 'JavaScript', 'Elementor'],
    image: '/images/projects/moneyseva.webp',
    liveUrl: 'https://moneyseva.com/',
    githubUrl: '',
    iconKey: 'globe',
    accent: '#9333ea',
  },
  {
    id: 'sr-water-purifier',
    title: 'SR Water Purifier – RO Service Website',
    description:
      'Responsive RO service site with products, repair, installation, AMC plans, booking, and Call/WhatsApp integration.',
    techStack: ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Vercel'],
    image: '/images/projects/sr-water-purifier.webp',
    liveUrl: 'https://sr-water-purifier-website.vercel.app/',
    githubUrl: '',
    iconKey: 'globe',
    accent: '#6d28d9',
  },
  {
    id: 'personal-portfolio',
    title: 'My Personal Portfolio Website',
    description:
      'Responsive React portfolio with Dark/Light modes, 3D project & certificate galleries, services, and serverless enquiry alerts.',
    techStack: ['React.js', 'Tailwind CSS', 'React Router', 'Vite', 'Vercel'],
    image: '',
    liveUrl: 'https://harsh-portfolio-rho.vercel.app/',
    githubUrl: '',
    iconKey: 'sparkles',
    accent: '#a855f7',
  },
];

// Freelance client showcase using the 5 verified screenshots from "website demo image/"
// (copied to public/images/projects/ for clean Vite dev and Vercel/Netlify production builds).
export const FREELANCE_PROJECTS = [
  {
    ...PROJECTS_DATA[0],
    id: 'freelance-amoura-crafts',
    shortTitle: 'Amoura Crafts',
    subtitle: 'Handcrafted Candles & Gifting Storefront',
    category: 'E-Commerce Website',
    badge: 'E-Commerce',
    deviceTypeSupport: ['desktop', 'tablet', 'mobile'],
  },
  {
    ...PROJECTS_DATA[1],
    id: 'freelance-spectranets',
    shortTitle: 'SpectranetS',
    subtitle: 'Enterprise Internet & Connectivity Platform',
    category: 'Business Website',
    badge: 'Business Platform',
    deviceTypeSupport: ['desktop', 'tablet', 'mobile'],
  },
  {
    ...PROJECTS_DATA[2],
    id: 'freelance-moneyjoker',
    shortTitle: 'MoneyJoker',
    subtitle: 'International Card Payment Solutions',
    category: 'WordPress Website',
    badge: 'Fintech Platform',
    deviceTypeSupport: ['desktop', 'tablet', 'mobile'],
  },
  {
    ...PROJECTS_DATA[3],
    id: 'freelance-moneyseva',
    shortTitle: 'MoneySeva',
    subtitle: 'UPI Intent Payment Solutions for Businesses',
    category: 'UPI Payment Website',
    badge: 'UPI / Fintech',
    deviceTypeSupport: ['desktop', 'tablet', 'mobile'],
  },
  {
    ...PROJECTS_DATA[4],
    id: 'freelance-sr-water-purifier',
    shortTitle: 'SR Water Purifier',
    subtitle: 'RO Purifier Sales, Service & AMC Booking',
    category: 'RO Service Website',
    badge: 'Service Web App',
    deviceTypeSupport: ['desktop', 'tablet', 'mobile'],
  },
];
