// Editable projects and freelance client project galleries.
// Add real screenshots under public/images/projects/ and public/images/freelance/
// and update `image`, `liveUrl`, and `githubUrl` below.

export const PROJECTS_DATA = [
  {
    id: 'amoura-crafts',
    title: 'Amoura Crafts – E-commerce Website',
    description:
      'Designed and developed a modern, responsive e-commerce website for Amoura Crafts, featuring handcrafted candles and premium gifting products. Includes product categories, best-selling collections, interactive product sections, and a smooth shopping experience with a clean and elegant UI.',
    techStack: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'React.js', 'MongoDB'],
    image: '/images/projects/amoura_crafts_banner.webp',
    liveUrl: 'https://amouracrafts.com',
    githubUrl: '',
    iconKey: 'shopping',
    accent: '#a855f7',
  },
  {
    id: 'spectranets',
    title: 'SpectranetS – Business Connectivity Website',
    description:
      'Designed and developed a modern, responsive business website for SpectranetS, showcasing high-performance internet connectivity, dedicated leased lines, network infrastructure and enterprise networking solutions. Features a professional UI, interactive sections and a clean user experience.',
    techStack: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'React.js', 'MongoDB'],
    image: '/images/projects/spectranets.in.webp',
    liveUrl: 'https://spectranets.in',
    githubUrl: '',
    iconKey: 'globe',
    accent: '#8b5cf6',
  },
  {
    id: 'moneyjoker',
    title: 'MoneyJoker – Business Payment Website',
    description:
      'Designed and developed a premium, modern business website for MoneyJoker using WordPress. Created an elegant dark-themed UI with gold accents, showcasing international card payment solutions, card services, industry solutions and business partnerships. Focused on responsive design, professional branding and smooth user experience.',
    techStack: ['WordPress', 'Elementor', 'HTML5', 'CSS3', 'JavaScript'],
    image: '/images/projects/moneyjoker.webp',
    liveUrl: 'https://moneyjoker.club',
    githubUrl: '',
    iconKey: 'globe',
    accent: '#f59e0b',
  },
  {
    id: 'moneyseva',
    title: 'MoneySeva – UPI Payment Solutions Website',
    description:
      'Designed and developed a professional, responsive website for MoneySeva, showcasing UPI Intent Payment Solutions for Indian businesses. Created a clean and modern user interface with dedicated sections for payment services, business information and customer enquiries, focusing on seamless navigation and user experience.',
    techStack: ['WordPress', 'HTML5', 'CSS3', 'JavaScript', 'Elementor'],
    image: '/images/projects/moneyseva.webp',
    liveUrl: 'https://moneyseva.com/',
    githubUrl: '',
    iconKey: 'globe',
    accent: '#6366f1',
  },
  {
    id: 'sr-water-purifier',
    title: 'SR Water Purifier – RO Service Website',
    description:
      'Designed and developed a modern, responsive website for SR Water Purifier, showcasing RO water purifier products, repair services, maintenance, installation and AMC plans. Built a clean, user-friendly interface with quick service booking, callback requests, and direct Call & WhatsApp integration to improve customer enquiries and accessibility.',
    techStack: ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Vercel'],
    image: '/images/projects/sr-water-purifier.webp',
    liveUrl: 'https://sr-water-purifier-website.vercel.app/',
    githubUrl: '',
    iconKey: 'globe',
    accent: '#38bdf8',
  },
  {
    id: 'personal-portfolio',
    title: 'My Personal Portfolio Website',
    description:
      'Designed and developed my own responsive developer portfolio and freelance services website with Dark & Light themes, gliding scroll-spy navigation, interactive project showcase, uncropped certificate gallery, and serverless enquiry delivery.',
    techStack: ['React.js', 'Tailwind CSS', 'React Router', 'Vite', 'Vercel'],
    image: '',
    liveUrl: 'https://harsh-portfolio-rho.vercel.app/',
    githubUrl: '',
    iconKey: 'sparkles',
    accent: '#7c3aed',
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
