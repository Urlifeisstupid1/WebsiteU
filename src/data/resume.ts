// CV data. Single source of truth for the CV page, About and structured data.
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
  school: string;
  /** Its website: the school's name links there, as an employer's does. */
  url?: string;
  /** What it was, in brackets after the school: "Spear (Personal and Career Development Programme)". */
  degree?: string;
  field?: string;
  start?: string;
  end?: string;
  /** Grades and what came of it, one line each. */
  highlights?: string[];
}

export interface SkillGroup {
  /** Its section's heading on the CV. */
  label: string;
  items: string[];
  /** One per line ("Name: what it means" sets the name in bold), rather than a run of commas. */
  list?: boolean;
  /** Where its section goes: after the work experience (default), or after the education. */
  after?: 'experience' | 'education';
}

export const resume: {
  pdf: string;
  summary: string;
  /** A last line, e.g. "Available on request." under References. */
  references?: string;
  experience: ExperienceItem[];
  projects: ResumeProject[];
  education: EducationItem[];
  skills: SkillGroup[];
} = {
  pdf: '/cv.pdf',
  summary:
    'I am a friendly and motivated individual with strong interpersonal skills. I am teachable and dedicated, able to work well as part of a team, and able to show initiative and self-motivate where required. I am resilient, honest and committed to my own personal development and to supporting others to achieve their goals. I have a long-standing passion for technology, from hosting servers to repairing and restoring devices, and I enjoy learning how things work by building and fixing them. I believe these skills and attributes would make me a strong asset to your organisation.',
  experience: [
    {
      role: 'Front of House Team Member',
      org: "Nando's",
      url: 'https://www.nandos.co.uk',
      location: 'White Rose, Leeds',
      start: '2026-03',
      summary: 'Front of house on the restaurant floor: guests, orders, service and the till.',
      highlights: [
        'Work on the restaurant floor as part of a team in a fast-paced environment, keeping to food safety and hygiene standards.',
        'Welcome and seat guests, take food and drink orders, and serve food and drinks to tables.',
        'Handle card and cash payments accurately at the till.',
        'Resolve customer queries and complaints calmly, keeping a friendly, positive attitude.',
        'Keep the dining area, tables and service stations clean, tidy and stocked.',
        'Communicate with the kitchen and the wider team to keep orders accurate and on time.',
        'Regularly receive positive feedback and reviews from customers for my service.',
      ],
    },
  ],
  projects: [],
  education: [
    {
      degree: 'Personal and Career Development Programme',
      school: 'Spear',
      url: 'https://www.spear.org.uk',
      start: '2025-09',
      end: '2026-03',
      highlights: [
        'Developed confident communication and interpersonal skills: delivered presentations, networked with professionals, and demonstrated effective teamwork.',
        'Implemented change based on feedback.',
        'Demonstrated reliability and organisational skills over the course of the programme.',
      ],
    },
    {
      school: 'Leeds City College',
      start: '2023-09',
      end: '2025-07',
      highlights: ['P-Tech (Level 3) in Computing: Distinction and Merit', 'GCSE in English Language (5)'],
    },
    {
      school: 'Dixons Unity Academy',
      start: '2018-09',
      end: '2023-07',
      highlights: ['GCSEs in Maths (4), English Literature (4), Combined Sciences (5, 5)', 'Drama BTEC (Merit)'],
    },
  ],
  skills: [
    {
      label: 'Skills',
      list: true,
      items: [
        'Communication: able to present and share ideas with confidence',
        'Leadership: willing to show up authentically and lead',
        'Kind: prepared to look out for others and offer support',
        'Time Management: able to prioritise tasks and meet deadlines',
        'Mindful of Others: emotionally intelligent, able to show empathy and understanding',
        'Problem Solving: able to come up with solutions and collaborate with others',
        'Teamwork: comfortable working as part of a busy team',
      ],
    },
    {
      label: 'Technical skills',
      list: true,
      items: [
        'Self-hosting: run my own home server and services, including Docker, and am currently working towards moving my server to a Linux-based machine',
        'Server hosting: host and manage modded Minecraft servers',
        'Hardware repair and modding: repair and restore consoles and other tech products',
        'Video content: have made YouTube videos since I was young',
        'Office software: Excel, Word, PowerPoint (Basic)',
      ],
    },
    {
      label: 'Interests and hobbies',
      list: true,
      after: 'education',
      items: [
        'Hosting and managing Minecraft servers, and building modded Minecraft content',
        'Repairing, restoring and collecting consoles and other tech products',
        'Gaming, cooking and baking',
        'Making YouTube videos',
      ],
    },
  ],
  references: 'Available on request.',
};

export type Experience = ExperienceItem;
