import type { ContactMessage, PortfolioProfileData } from '../types/portfolio';

export const SOCIAL_LINKS = {
  github: {
    label: 'GitHub',
    url: 'https://github.com/suryapaladugu25-creator',
    handle: '@suryapaladugu25-creator',
  },
  gmail: {
    label: 'Gmail',
    email: 'suryapaladugu25@gmail.com',
    url: 'mailto:suryapaladugu25@gmail.com',
  },
  linkedin: {
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/surya-paladugu-a295a9429/',
    handle: 'surya-paladugu',
  },
} as const;

export const DEFAULT_PROFILE: PortfolioProfileData = {
  about: {
    heroBio:
      'B.Tech Computer Science student at Newton School of Technology. Open-source contributor with Team VYPR (10+ PRs merged). Channeling the relentless precision of a state-level cricketer, competitive tennis player, and late-night guitar riffs into high-octane web engineering.',
    tagline: 'ENGINEERING THE FUTURE, ONE COMMIT AT A TIME.',
    statusText: 'STATUS: READY TO DEPLOY',
    headline: 'ORIGIN STORY',
    location: 'Newton School of Technology',
    coordinates: 'Update in Demo Admin',
    summary:
      'Deep in the digital trenches of computer science, mastering high-concurrency systems, low-level architecture, and forward-looking AI workflows. Not satisfied with textbook theory—every algorithm is tested against real-world performance benchmarks.',
    coreFocus: [
      'Distributed Systems',
      'Full-Stack Web Architectures',
      'Interactive 3D Visual Computing',
      'Data Structures & Optimization',
    ],
    quote: 'Code is poetry executed at the speed of electricity.',
  },
  education: [
    {
      id: 'edu-nst',
      institution: 'Newton School of Technology',
      degree: 'B.Tech',
      field: 'Computer Science & Artificial Intelligence',
      period: 'Add Graduation Period (Editable in Admin)',
      location: 'Add Campus Location',
      grade: '',
      description:
        'Deep in the digital trenches of computer science, focusing on data structures, full-stack web architectures, distributed systems, and practical AI workflows.',
      highlights: [
        'Distributed Systems',
        'Full-Stack Web Architectures',
        'Interactive 3D Visual Computing',
        'Data Structures & Optimization',
      ],
      isPlaceholder: false,
    },
  ],
  certifications: [
    {
      id: 'cert-placeholder-1',
      title: 'Add Your First Certification',
      issuer: 'Update via Demo Admin',
      issueDate: 'TBD',
      credentialId: '',
      credentialUrl: '',
      description:
        'Use the Demo Admin → Profile Manager → Certifications tab to preview and edit verified credentials locally in your browser.',
      skills: ['Editable', 'Local Preview'],
      isPlaceholder: true,
    },
  ],
  experience: [
    {
      id: 'exp-vypr',
      role: 'Open Source Contributor',
      organization: 'Team VYPR',
      type: 'Open Source',
      period: 'Hacktoberfest & Ongoing',
      location: 'Remote',
      description:
        'Collaborating with distributed maintainers in Team VYPR, contributing 10+ merged pull requests across UI kits, APIs, bug fixes, and documentation automation.',
      highlights: [
        '10+ pull requests merged across Team VYPR repositories',
        'Debugging complex frontend edge cases and backend endpoints',
        'Working with code reviews, CI checks, and collaborative Git workflows',
      ],
      tech: ['TypeScript', 'React', 'Node.js', 'Git & GitHub'],
      isPlaceholder: false,
    },
    {
      id: 'exp-placeholder-1',
      role: 'Add Internship or Work Experience',
      organization: 'Update via Demo Admin',
      type: 'Placeholder',
      period: 'TBD',
      location: 'TBD',
      description:
        'Add verified internships, freelance projects, or research roles from Demo Admin → Profile Manager → Experience (or directly in src/lib/constants.ts for permanent updates).',
      highlights: [
        'No unverified experience is pre-filled here — add your real milestones anytime.',
      ],
      tech: [],
      isPlaceholder: true,
    },
  ],
  resume: {
    url: '/resume/Surya-Paladugu-Resume.pdf',
    fileName: 'Surya-Paladugu-Resume.pdf',
    note: 'Place your real PDF at public/resume/Surya-Paladugu-Resume.pdf or set a hosted HTTPS PDF URL in Demo Admin → Profile Manager.',
  },
};

export const SAMPLE_DEMO_MESSAGES: ContactMessage[] = [
  {
    id: 'demo-msg-1',
    name: 'Sample Recruiter (Demo)',
    email: 'recruiter@example.invalid',
    subject: 'Frontend Engineering Internship — Demo Message',
    message:
      'This is a local sample message created so you can test searching, filtering, reading, and deleting inside the Demo Admin Inbox. Real visitor emails are sent via mailto.',
    is_read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
  {
    id: 'demo-msg-2',
    name: 'Sample Maintainer (Demo)',
    email: 'maintainer@example.invalid',
    subject: 'Open Source Collaboration — Demo Message',
    message:
      'Loved the Team VYPR PR work! This sample message is stored only in your browser localStorage and can be deleted anytime.',
    is_read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
  },
];
