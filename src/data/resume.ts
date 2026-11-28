// Resume data. Single source of truth for Resume, About and structured data.
// Dates are "YYYY-MM". Leave `end` out for a current role. Highlights support **bold** and [links](url).

export interface ExperienceItem {
  role: string;
  org: string;
  url: string;
  location?: string;
  start: string;
  end?: string;
  /** One line for the About page: what it is and the result that matters. */
  summary?: string;
  highlights: string[];
}

export interface ResumeProject {
  name: string;
  url: string;
  more?: string;
  tech: string[];
  start: string;
  highlights: string[];
}

export interface EducationItem {
  degree: string;
  field: string;
  school: string;
  start?: string;
  end?: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export const resume: {
  pdf: string;
  summary: string;
  experience: ExperienceItem[];
  projects: ResumeProject[];
  education: EducationItem[];
  skills: SkillGroup[];
} = {
  pdf: '/resume.pdf',
  summary: 'Placeholder: a two-line summary of who you are and what you do best. Edit it in `src/data/resume.ts`.',
  experience: [
    {
      role: 'Your Role',
      org: 'Your Company',
      url: 'https://example.com',
      start: '2026-01',
      summary: 'Placeholder: what the job is and the result that matters.',
      highlights: ['Placeholder: something you built or achieved.', 'Placeholder: another highlight, with a number if you can.'],
    },
  ],
  projects: [
    {
      name: 'Generic Wupstream Program for Linux',
      url: 'https://github.com/Urlifeisstupid1/t',
      more: '/projects/wii-u-gamepad-streamer/',
      tech: ['C', 'x264', 'X11', 'PulseAudio'],
      start: '2026-11',
      highlights: ['Streams a Linux desktop and sound to a Wii U GamePad, which works as a virtual Xbox 360 controller.'],
    },
  ],
  education: [
    {
      degree: 'Your Degree',
      field: 'Your Field',
      school: 'Your School',
    },
  ],
  skills: [
    { label: 'Languages', items: ['C', 'Python'] },
    { label: 'Tools', items: ['Linux', 'Git'] },
  ],
};

export type Experience = ExperienceItem;
