// Editable services and freelance website development offerings.
// No fake pricing or guarantees — each "Get a Quote" button prefills the contact form service.

export const FREELANCE_SERVICES = [
  {
    id: 'fl-business',
    title: 'Business Website Development',
    description: 'Professional websites tailored to establish trust and showcase your business online.',
    iconKey: 'building',
    accent: '#7c3aed',
  },
  {
    id: 'fl-portfolio',
    title: 'Portfolio Website Development',
    description: 'Personal and creative portfolio websites designed to highlight your work clearly.',
    iconKey: 'userSquare',
    accent: '#6366f1',
  },
  {
    id: 'fl-ecommerce',
    title: 'E-Commerce Website Development',
    description: 'Modern storefront interfaces structured for smooth browsing and mobile shopping.',
    iconKey: 'shoppingBag',
    accent: '#9333ea',
  },
  {
    id: 'fl-responsive',
    title: 'Responsive Website Design',
    description: 'Adaptive layouts crafted to look balanced across desktops, tablets, and smartphones.',
    iconKey: 'smartphone',
    accent: '#6d28d9',
  },
  {
    id: 'fl-frontend',
    title: 'Custom Frontend Development',
    description: 'Clean, reusable HTML5, CSS3, JavaScript, and React interfaces built to spec.',
    iconKey: 'code',
    accent: '#8b5cf6',
  },
  {
    id: 'fl-redesign',
    title: 'Website Redesign',
    description: 'Refreshing outdated websites with modern visual hierarchy, speed, and usability.',
    iconKey: 'refresh',
    accent: '#4f46e5',
  },
];

export const CORE_SERVICES = [
  {
    id: 'svc-website',
    title: 'Website Development',
    contactService: 'Website Development',
    description:
      'Complete, fast, and maintainable websites built for businesses, startups, and personal brands.',
    deliverables: ['Responsive multi-section layout', 'Contact & enquiry integration', 'SEO-ready HTML structure'],
    tech: ['HTML5', 'CSS3', 'JavaScript', 'React.js'],
    iconKey: 'globe',
    accent: '#7c3aed',
  },
  {
    id: 'svc-business',
    title: 'Business Website Development',
    contactService: 'Business Website',
    description:
      'Credibility-focused company websites showcasing services, trust signals, and direct lead capture.',
    deliverables: ['Service & company pages', 'Call / WhatsApp enquiry actions', 'Mobile-optimized navigation'],
    tech: ['React.js', 'Tailwind CSS', 'WordPress'],
    iconKey: 'building',
    accent: '#6366f1',
  },
  {
    id: 'svc-frontend',
    title: 'Frontend Development',
    contactService: 'Frontend Development',
    description:
      'Clean, accessible, and interactive user interfaces crafted with semantic HTML5, modern CSS, and ES6+ JS.',
    deliverables: ['Pixel-accurate UI implementation', 'Reusable component structure', 'Cross-browser responsiveness'],
    tech: ['HTML5', 'CSS3', 'JavaScript ES6+'],
    iconKey: 'layout',
    accent: '#8b5cf6',
  },
  {
    id: 'svc-react',
    title: 'React.js Development',
    contactService: 'React.js Development',
    description:
      'Scalable single-page and multi-route applications using modular React components, hooks, and clean state.',
    deliverables: ['Modular React architecture', 'Client-side routing & forms', 'Optimized production build'],
    tech: ['React.js', 'React Router', 'Vite'],
    iconKey: 'atom',
    accent: '#6d28d9',
  },
  {
    id: 'svc-responsive',
    title: 'Responsive Website Design',
    contactService: 'Website Development',
    description:
      'Mobile-first layouts that keep typography readable, interactions effortless, and overflow at zero.',
    deliverables: ['Mobile, tablet & desktop grids', 'Accessible touch targets', 'Layout & overflow fixes'],
    tech: ['CSS3', 'Flexbox / Grid', 'Tailwind CSS'],
    iconKey: 'smartphone',
    accent: '#9333ea',
  },
  {
    id: 'svc-wordpress',
    title: 'WordPress Website Development',
    contactService: 'Business Website',
    description:
      'Customizable business websites and content-managed pages built for easy editing and reliable updates.',
    deliverables: ['Custom theme & page setup', 'Elementor / block layouts', 'Basic maintenance & edits'],
    tech: ['WordPress', 'PHP', 'CSS3'],
    iconKey: 'layers',
    accent: '#4f46e5',
  },
  {
    id: 'svc-ecommerce',
    title: 'E-commerce Website Development',
    contactService: 'E-commerce Website',
    description:
      'Modern storefront interfaces designed for clear product discovery, category browsing, and mobile checkout UX.',
    deliverables: ['Product & category showcase', 'Responsive shopping layout', 'Enquiry / cart-ready structure'],
    tech: ['React.js', 'Tailwind CSS', 'JavaScript'],
    iconKey: 'shoppingBag',
    accent: '#a855f7',
  },
  {
    id: 'svc-redesign',
    title: 'Website Redesign',
    contactService: 'Website Redesign',
    description:
      'Modernizing outdated websites with cleaner visual hierarchy, faster load times, and better usability.',
    deliverables: ['Refreshed UI & spacing system', 'Improved mobile responsiveness', 'Asset & speed cleanup'],
    tech: ['React.js', 'Tailwind CSS', 'CSS3'],
    iconKey: 'refresh',
    accent: '#7c3aed',
  },
  {
    id: 'svc-landing',
    title: 'Landing Page Development',
    contactService: 'Website Development',
    description:
      'Focused single-page layouts structured to clearly explain an offer and guide visitors to enquire.',
    deliverables: ['Conversion-focused page flow', 'Fast loading & lightweight CSS', 'Direct CTA & lead form'],
    tech: ['HTML5', 'Tailwind CSS', 'React.js'],
    iconKey: 'rocket',
    accent: '#9333ea',
  },
  {
    id: 'svc-erp',
    title: 'ERP / CRM / IMS Interface Development',
    contactService: 'ERP / CRM / IMS Development',
    badge: 'For businesses',
    description:
      'Structured operational interfaces for manufacturing ERP, Sales CRM, and Flow/Inventory Management workflows.',
    deliverables: ['Order, stock & lead views', 'Filterable data layouts', 'Role-friendly navigation'],
    tech: ['React.js', 'JavaScript ES6+', 'Google Apps Script'],
    iconKey: 'factory',
    accent: '#6366f1',
  },
  {
    id: 'svc-admin',
    title: 'Admin Dashboard Development',
    contactService: 'ERP / CRM / IMS Development',
    description:
      'Clean management panels and internal dashboards built to simplify day-to-day business operations.',
    deliverables: ['Sidebar & workspace layouts', 'Structured tables & forms', 'Responsive tablet/desktop UI'],
    tech: ['React.js', 'Tailwind CSS', 'CSS3'],
    iconKey: 'dashboard',
    accent: '#6d28d9',
  },
  {
    id: 'svc-uiux',
    title: 'UI/UX Design',
    contactService: 'UI/UX Design',
    description:
      'Thoughtful interface hierarchy, dark/light design tokens, and intuitive user flows before coding starts.',
    deliverables: ['Wireframe & section flow', 'Consistent color/type tokens', 'Accessible interaction states'],
    tech: ['CSS3', 'Tailwind CSS', 'Component Systems'],
    iconKey: 'palette',
    accent: '#8b5cf6',
  },
];

export const WHY_WORK_WITH_ME = [
  {
    id: 'why-responsive',
    title: 'Responsive Design',
    description: 'Every layout is built mobile-first so it stays sharp and usable across phones, tablets, and desktops.',
    iconKey: 'smartphone',
    accent: '#7c3aed',
  },
  {
    id: 'why-modern',
    title: 'Modern Frontend Technologies',
    description: 'Built with React.js, Tailwind CSS, semantic HTML5, modern CSS3, and clean ES6+ JavaScript.',
    iconKey: 'code',
    accent: '#6366f1',
  },
  {
    id: 'why-ux',
    title: 'User-Friendly Interfaces',
    description: 'Clear visual hierarchy, readable typography, and straightforward navigation designed for real visitors.',
    iconKey: 'layout',
    accent: '#9333ea',
  },
  {
    id: 'why-clean',
    title: 'Clean & Maintainable Code',
    description: 'Modular components and organized data files make future updates quick and dependable.',
    iconKey: 'layers',
    accent: '#6d28d9',
  },
  {
    id: 'why-focused',
    title: 'Project-Focused Development',
    description: 'Each build focuses on your actual business goals instead of bloated template filler.',
    iconKey: 'target',
    accent: '#8b5cf6',
  },
  {
    id: 'why-comm',
    title: 'Clear Communication',
    description: 'Direct updates, honest expectations, and quick feedback loops throughout the build.',
    iconKey: 'message',
    accent: '#4f46e5',
  },
  {
    id: 'why-support',
    title: 'Post-Delivery Support',
    description: 'Ongoing tweaks, fixes, and updates available whenever agreed upon for your project.',
    iconKey: 'shield',
    accent: '#7c3aed',
  },
];

export const WORK_PROCESS_STEPS = [
  {
    step: '01',
    title: 'Discuss Your Project',
    description: 'Share your business idea, website goals, reference style, or workflow challenge.',
    iconKey: 'message',
    accent: '#7c3aed',
  },
  {
    step: '02',
    title: 'Understand Requirements',
    description: 'Clarify pages, features, content, target devices, and enquiry channels.',
    iconKey: 'clipboard',
    accent: '#6366f1',
  },
  {
    step: '03',
    title: 'Plan Design & Development',
    description: 'Outline structure, visual hierarchy, reusable components, and delivery milestones.',
    iconKey: 'pen',
    accent: '#9333ea',
  },
  {
    step: '04',
    title: 'Build the Website',
    description: 'Develop clean, responsive frontend interfaces and connect approved integrations.',
    iconKey: 'code',
    accent: '#6d28d9',
  },
  {
    step: '05',
    title: 'Test & Review',
    description: 'Check responsiveness, links, forms, theme consistency, speed, and browser behavior.',
    iconKey: 'shield',
    accent: '#8b5cf6',
  },
  {
    step: '06',
    title: 'Final Delivery',
    description: 'Deploy cleanly to production and hand over the organized, ready-to-use website.',
    iconKey: 'rocket',
    accent: '#4f46e5',
  },
];
