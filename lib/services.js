/** The services Expert Resumes offers, grouped for the services page and the contact form. */
export const SERVICE_GROUPS = [
  {
    id: 'documents',
    title: 'Documents',
    blurb: 'The paperwork that gets you the first conversation.',
    items: [
      { slug: 'resume-creation', icon: 'file', title: 'Custom resume creation', text: 'Tailored resumes that highlight your unique skills and experiences, designed to catch the attention of recruiters and employers.' },
      { slug: 'cover-letters', icon: 'mail', title: 'Cover letter writing', text: 'Compelling cover letters that show your qualifications and enthusiasm and make a strong first impression.' },
      { slug: 'document-review', icon: 'checks', title: 'Professional document review', text: 'Have your resume, cover letter and portfolio reviewed so they are polished and ready to impress.' },
      { slug: 'portfolio', icon: 'folder', title: 'Portfolio development', text: 'A professional portfolio that showcases your work and skills for potential employers.' },
    ],
  },
  {
    id: 'profile',
    title: 'Profile and brand',
    blurb: 'What people find when they look you up.',
    items: [
      { slug: 'linkedin', icon: 'user', title: 'LinkedIn profile optimisation', text: 'Improve your profile so recruiters can find you, with your skills, experience and professional brand shown clearly.' },
      { slug: 'branding', icon: 'layers', title: 'Personal branding', text: 'A consistent, professional brand across the platforms that matter in your field.' },
    ],
  },
  {
    id: 'coaching',
    title: 'Coaching',
    blurb: 'Someone in your corner for the search itself.',
    items: [
      { slug: 'coaching', icon: 'target', title: 'Career coaching and consultation', text: 'Personalised advice from experienced coaches to help you navigate your path and reach your goals.' },
      { slug: 'interview-prep', icon: 'clock', title: 'Interview preparation', text: 'Mock interviews, feedback and strategies so you walk into the room prepared.' },
      { slug: 'job-applications', icon: 'briefcase', title: 'Job application assistance', text: 'Help finding suitable roles and guidance through the application process.' },
      { slug: 'workshops', icon: 'cap', title: 'Workshops and webinars', text: 'Sessions on job searching and personal branding to build new skills and keep your knowledge current.' },
    ],
  },
];

export const ALL_SERVICES = SERVICE_GROUPS.flatMap((g) => g.items);
export const serviceBySlug = (slug) => ALL_SERVICES.find((s) => s.slug === slug) || null;
