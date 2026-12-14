/**
 * example.js — a fictional resume and job post used for first-run content,
 * the home page demo and tests. Nothing here describes a real person.
 */
import { blankResume, normalizeResume } from './resume.js';

export const EXAMPLE_JOB_TEXT = `Senior Frontend Engineer

We are looking for a senior frontend engineer to lead the web app behind our logistics platform.

You will:
- Build and maintain our TypeScript and React codebase, and help us move parts of it to Next.js
- Design reusable components and a design system that other teams can build on
- Partner with product and design, and mentor engineers on the team
- Improve performance and accessibility (WCAG) across the product
- Write unit and end-to-end tests with Jest and Playwright
- Work with our GraphQL API and help shape it with the backend team

You have:
- 5+ years of experience building web applications
- Strong JavaScript, TypeScript and CSS
- Experience with CI/CD pipelines and Git
- Comfortable with AWS and infrastructure as code such as Terraform
- A habit of writing things down
`;

export function exampleResume(now = Date.now()) {
  const base = blankResume(now, 'Example: Frontend engineer');
  return normalizeResume(
    {
      ...base,
      example: true,
      basics: {
        fullName: 'Jordan Ellis',
        headline: 'Senior Frontend Engineer',
        email: 'jordan.ellis@example.com',
        phone: '+1 555 010 0199',
        location: 'Austin, TX',
        linkedin: 'linkedin.com/in/jordanellis',
        github: 'github.com/jordanellis',
        portfolio: 'jordanellis.example.com',
      },
      summary:
        'Frontend engineer with 8 years of experience building design systems and data-heavy web apps. I care about accessibility, fast interfaces and teams that ship steadily. Most recently led a platform team of five.',
      experience: [
        {
          id: 'exp-example-1',
          jobTitle: 'Senior Frontend Engineer',
          employer: 'Northwind Freight',
          location: 'Austin, TX',
          startDate: '2021-03',
          current: true,
          description: [
            'Led a team of 5 engineers that rebuilt the shipment dashboard in React and TypeScript, cutting time to interactive from 6.1s to 2.4s',
            'Created a component library used by 4 product teams, which removed about 30% of duplicated UI code',
            'Introduced Playwright end-to-end tests that now run on every pull request and catch regressions before release',
            'Raised the Lighthouse accessibility score of the booking flow from 71 to 98 by fixing focus order, labels and contrast',
            'Mentored 3 engineers through promotion to mid-level',
          ].join('\n'),
        },
        {
          id: 'exp-example-2',
          jobTitle: 'Frontend Developer',
          employer: 'Brightside Analytics',
          location: 'Remote',
          startDate: '2017-06',
          endDate: '2021-02',
          current: false,
          description: [
            'Built interactive charts and filters for a reporting product used by 1,200 customer accounts',
            'Migrated the app from jQuery to Vue 3 over 9 months with no downtime',
            'Responsible for maintaining the legacy build pipeline',
            'Worked on onboarding flows with the design team',
          ].join('\n'),
        },
      ],
      education: [
        {
          id: 'edu-example-1',
          school: 'University of Texas at Austin',
          degree: 'B.S.',
          field: 'Computer Science',
          location: 'Austin, TX',
          startDate: '2013-08',
          endDate: '2017-05',
          details: 'Dean’s list, 4 semesters',
        },
      ],
      skills: [
        { id: 'ski-example-1', label: 'Languages', items: 'JavaScript, TypeScript, HTML, CSS, SQL' },
        { id: 'ski-example-2', label: 'Frameworks', items: 'React, Vue, Next.js, Nuxt, Node.js' },
        { id: 'ski-example-3', label: 'Tooling', items: 'Jest, Playwright, Storybook, Vite, GitHub Actions, Git' },
      ],
      projects: [
        {
          id: 'pro-example-1',
          title: 'Open-source accessible date picker',
          link: 'github.com/jordanellis/datepicker',
          description: 'A keyboard-first, screen-reader-tested date picker for React with 600 GitHub stars.',
        },
      ],
      design: { template: 'classic', accent: 'ink', paper: 'a4', density: 'comfortable' },
      jobText: '',
    },
    now,
  );
}
