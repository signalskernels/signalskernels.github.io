import { getPermalink } from './utils/permalinks';

const products = [
  { text: 'JADEER AI', href: 'https://jadeerai.com' },
  { text: 'one11', href: 'https://one11ai.com' },
  { text: 'KEEPEM for B2B', href: getPermalink('/keepem') },
  { text: 'KEEPEM for Consumers', href: getPermalink('/keepem-app') },
];

const customBuilds = [
  { text: 'Overview', href: getPermalink('/custom-builds') },
  { text: 'Government', href: getPermalink('/ai-for-government') },
  { text: 'Security', href: getPermalink('/ai-for-security') },
  { text: 'Education', href: getPermalink('/ai-for-education') },
];

export const headerData = {
  links: [
    { text: 'Products', links: products },
    { text: 'Custom Builds', links: customBuilds },
    { text: 'About', href: getPermalink('/about') },
    { text: 'Contact', href: getPermalink('/contact') },
  ],
  actions: [{ text: 'Get in Touch', href: getPermalink('/contact') }],
};

export const footerData = {
  links: [
    { title: 'Products', links: products },
    { title: 'Custom Builds', links: customBuilds },
    {
      title: 'Company',
      links: [
        { text: 'About', href: getPermalink('/about') },
        { text: 'Contact', href: getPermalink('/contact') },
      ],
    },
  ],
  secondaryLinks: [
    { text: 'Terms', href: getPermalink('/terms') },
    { text: 'Privacy Policy', href: getPermalink('/privacy') },
    { text: 'Data Deletion', href: getPermalink('/data-deletion') },
  ],
  socialLinks: [
    { ariaLabel: 'LinkedIn', icon: 'tabler:brand-linkedin', href: 'https://www.linkedin.com/company/signals-kernels' },
  ],
  footNote: `
    © 2026 Signals Kernels AI LLC. All rights reserved.<br />
    <a class="text-muted underline dark:text-gray-400" href="https://jadeerai.com">JADEER AI</a> is a product of Signals Kernels AI LLC.
  `,
};
