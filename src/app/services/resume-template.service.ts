import { Injectable } from '@angular/core';

export interface ResumeTemplate {
  id: string;
  name: string;
  category: 'software-engineering' | 'general';
  description: string;
  isATSFriendly: boolean;
  generate: (details: ResumeDetails) => string;
}

export interface ResumeDetails {
  name: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  summary: string;
  experience: ResumeEntry[];
  education: ResumeEntry[];
  projects: ResumeEntry[];
  skills: string;
  certifications: string;
  achievements: string;
  languages: string;
  internships: ResumeEntry[];
  customSections: CustomSection[];
}

export interface ResumeEntry {
  organization: string;
  title: string;
  location: string;
  dates: string;
  details: string;
}

export interface CustomSection {
  title: string;
  entries: ResumeEntry[];
  isVisible: boolean;
}

const LATEX_ESCAPES: Record<string, string> = {
  '&': String.raw`\&`,
  '%': String.raw`\%`,
  '$': String.raw`\$`,
  '#': String.raw`\#`,
  _: String.raw`\_`,
  '{': String.raw`\{`,
  '}': String.raw`\}`,
  '~': String.raw`\textasciitilde{}`,
  '^': String.raw`\textasciicircum{}`,
  '\\': String.raw`\textbackslash{}`,
};

function escapeLatex(value: string): string {
  return value.replace(/[&%$#_{}~^\\]/g, (character) => LATEX_ESCAPES[character]);
}

function listItems(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^(?:[-*•]|\d+[.)])\s+/, '').trim())
    .filter(Boolean);
}

function entryHasContent(entry: ResumeEntry): boolean {
  return [entry.organization, entry.title, entry.location, entry.dates, entry.details].some((value) => value.trim());
}

function formatContactLine(details: ResumeDetails): string {
  const contact = [details.email, details.phone, details.location, details.website, details.linkedin]
    .map((item) => item.trim())
    .filter(Boolean);
  if (!contact.length) return '';
  return String.raw`\\[3pt] {\small ${contact.map((item) => escapeLatex(item)).join(String.raw` \quad\textbar\quad `)}}`;
}

function generateSection(lines: string[], title: string, items: string[]): void {
  if (!items.length) return;
  lines.push(String.raw`\resumesection{${title.toUpperCase()}}`, String.raw`\begin{itemize}`);
  lines.push(...items.map((item) => String.raw`\item ${escapeLatex(item)}`));
  lines.push(String.raw`\end{itemize}`);
}

function generateEntrySection(lines: string[], title: string, entries: ResumeEntry[], templateConfig: TemplateConfig): void {
  const filteredEntries = entries.filter(entryHasContent);
  if (!filteredEntries.length) return;

  lines.push(String.raw`\resumesection{${title.toUpperCase()}}`);

  for (const entry of filteredEntries) {
    const org = escapeLatex(entry.organization);
    const loc = escapeLatex(entry.location);
    const title = escapeLatex(entry.title);
    const dates = escapeLatex(entry.dates);

    if (templateConfig.entryFormat === 'modern') {
      lines.push(String.raw`\noindent\textbf{${org}}\hfill ${loc}`);
      lines.push(String.raw`\noindent\textit{${title}}\hfill\textit{${dates}}`);
    } else if (templateConfig.entryFormat === 'minimal') {
      lines.push(String.raw`\noindent\textbf{${org}} — ${title}\hfill ${loc}, ${dates}`);
    } else {
      lines.push(String.raw`\resumeentry{${org}}{${loc}}{${title}}{${dates}}`);
    }

    const bullets = listItems(entry.details);
    if (bullets.length) {
      lines.push(String.raw`\begin{itemize}`);
      lines.push(...bullets.map((item) => String.raw`\item ${escapeLatex(item)}`));
      lines.push(String.raw`\end{itemize}`);
    }
    lines.push(String.raw`\vspace{2pt}`);
  }
}

interface TemplateConfig {
  documentClass: string;
  geometryOptions: string;
  accentColor: string;
  headerStyle: 'centered' | 'left' | 'split';
  entryFormat: 'standard' | 'modern' | 'minimal';
  sectionRule: boolean;
  fontSize: string;
  nameStyle: 'large-bold' | 'large-smallcaps' | 'huge-bold';
}

const TEMPLATE_CONFIGS: Record<string, TemplateConfig> = {
  'software-engineer-professional': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.75in]{geometry}`,
    accentColor: '3156d3',
    headerStyle: 'centered',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'fullstack-developer-modern': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.7in]{geometry}`,
    accentColor: '0d9488',
    headerStyle: 'split',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'huge-bold',
  },
  'frontend-developer-minimal': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.8in]{geometry}`,
    accentColor: '2563eb',
    headerStyle: 'left',
    entryFormat: 'minimal',
    sectionRule: false,
    fontSize: '10pt',
    nameStyle: 'large-smallcaps',
  },
  'backend-developer-technical': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.75in]{geometry}`,
    accentColor: '7c2d12',
    headerStyle: 'centered',
    entryFormat: 'standard',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'java-developer-professional': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.75in]{geometry}`,
    accentColor: 'b45309',
    headerStyle: 'centered',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'python-developer-modern': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.7in]{geometry}`,
    accentColor: '1e3a8a',
    headerStyle: 'split',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'huge-bold',
  },
  'react-developer-clean': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.8in]{geometry}`,
    accentColor: '0f172a',
    headerStyle: 'left',
    entryFormat: 'minimal',
    sectionRule: false,
    fontSize: '10pt',
    nameStyle: 'large-smallcaps',
  },
  'devops-engineer-professional': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.75in]{geometry}`,
    accentColor: '166534',
    headerStyle: 'centered',
    entryFormat: 'standard',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'cloud-engineer-modern': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.7in]{geometry}`,
    accentColor: '1e40af',
    headerStyle: 'split',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'huge-bold',
  },
  'data-engineer-technical': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.75in]{geometry}`,
    accentColor: '581c87',
    headerStyle: 'centered',
    entryFormat: 'standard',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'data-scientist-professional': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.75in]{geometry}`,
    accentColor: '9d174d',
    headerStyle: 'centered',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'qa-automation-sdet': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.75in]{geometry}`,
    accentColor: 'c2410c',
    headerStyle: 'centered',
    entryFormat: 'standard',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'technical-lead-executive': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.8in]{geometry}`,
    accentColor: '374151',
    headerStyle: 'centered',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'engineering-manager-leadership': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.8in]{geometry}`,
    accentColor: '1f2937',
    headerStyle: 'centered',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'entry-level-software-developer': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.8in]{geometry}`,
    accentColor: '2563eb',
    headerStyle: 'centered',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'modern-professional': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.75in]{geometry}`,
    accentColor: '3156d3',
    headerStyle: 'centered',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'minimal-ats-friendly': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.85in]{geometry}`,
    accentColor: '1f2937',
    headerStyle: 'left',
    entryFormat: 'minimal',
    sectionRule: false,
    fontSize: '10pt',
    nameStyle: 'large-smallcaps',
  },
  'corporate-executive': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.8in]{geometry}`,
    accentColor: '1f2937',
    headerStyle: 'centered',
    entryFormat: 'standard',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'huge-bold',
  },
  'experienced-professional': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.75in]{geometry}`,
    accentColor: '374151',
    headerStyle: 'centered',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'graduate-fresher': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.8in]{geometry}`,
    accentColor: '2563eb',
    headerStyle: 'centered',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'career-change': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.8in]{geometry}`,
    accentColor: '0d9488',
    headerStyle: 'centered',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'creative-professional': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.75in]{geometry}`,
    accentColor: '7c2d12',
    headerStyle: 'split',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-smallcaps',
  },
  'jakes-resume': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.75in]{geometry}`,
    accentColor: '0f172a',
    headerStyle: 'centered',
    entryFormat: 'standard',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'security-engineer-specialized': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.8in]{geometry}`,
    accentColor: 'b91c1c',
    headerStyle: 'centered',
    entryFormat: 'standard',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
};

function buildTemplate(templateId: string, details: ResumeDetails): string {
  const config = TEMPLATE_CONFIGS[templateId] || TEMPLATE_CONFIGS['modern-professional'];
  const lines: string[] = [];

  lines.push(config.documentClass);
  lines.push(config.geometryOptions);
  lines.push(String.raw`\usepackage[hidelinks]{hyperref}`);
  lines.push(String.raw`\usepackage{enumitem}`);
  lines.push(String.raw`\setlist[itemize]{leftmargin=*,nosep,topsep=2pt}`);
  lines.push(String.raw`\setlength{\parindent}{0pt}`);
  lines.push(String.raw`\setlength{\parskip}{2pt}`);
  lines.push(String.raw`\pagestyle{empty}`);

  if (config.sectionRule) {
    lines.push(String.raw`\newcommand{\resumesection}[1]{\par\addvspace{8pt}\noindent\textbf{\large #1}\par\vspace{2pt}\hrule\vspace{4pt}}`);
  } else {
    lines.push(String.raw`\newcommand{\resumesection}[1]{\par\addvspace{8pt}\noindent\textbf{\large #1}\par\vspace{4pt}}`);
  }

  if (config.entryFormat === 'modern') {
    lines.push(String.raw`\newcommand{\resumeentry}[4]{\noindent\textbf{#1}\hfill #2\\\textit{#3}\hfill\textit{#4}\par\vspace{2pt}}`);
  } else {
    lines.push(String.raw`\newcommand{\resumeentry}[4]{\noindent\textbf{#1}\hfill #2\\\textit{#3}\hfill\textit{#4}\par\vspace{2pt}}`);
  }

  lines.push(String.raw`\begin{document}`);

  if (config.headerStyle === 'centered') {
    lines.push(String.raw`\begin{center}`);
    if (config.nameStyle === 'huge-bold') {
      lines.push(String.raw`{\Huge\textbf{${escapeLatex(details.name.trim() || 'Your Name')}}}`);
    } else if (config.nameStyle === 'large-smallcaps') {
      lines.push(String.raw`{\LARGE\textsc{${escapeLatex(details.name.trim() || 'Your Name')}}}`);
    } else {
      lines.push(String.raw`{\LARGE\textbf{${escapeLatex(details.name.trim() || 'Your Name')}}}`);
    }
    lines.push(formatContactLine(details));
    lines.push(String.raw`\end{center}`);
    lines.push(String.raw`\vspace{-6pt}`);
  } else if (config.headerStyle === 'left') {
    if (config.nameStyle === 'huge-bold') {
      lines.push(String.raw`\noindent{\Huge\textbf{${escapeLatex(details.name.trim() || 'Your Name')}}}`);
    } else if (config.nameStyle === 'large-smallcaps') {
      lines.push(String.raw`\noindent{\LARGE\textsc{${escapeLatex(details.name.trim() || 'Your Name')}}}`);
    } else {
      lines.push(String.raw`\noindent{\LARGE\textbf{${escapeLatex(details.name.trim() || 'Your Name')}}}`);
    }
    const contact = formatContactLine(details).replace(String.raw`\[3pt] {\small `, '').replace('}', '');
    if (contact) {
      lines.push(String.raw`\noindent{\small ${contact}}`);
    }
    lines.push(String.raw`\vspace{4pt}`);
    if (config.sectionRule) {
      lines.push(String.raw`\hrule\vspace{6pt}`);
    }
  } else if (config.headerStyle === 'split') {
    lines.push(String.raw`\noindent{\LARGE\textbf{${escapeLatex(details.name.trim() || 'Your Name')}}} \hfill {\small ${formatContactLine(details).replace(String.raw`\[3pt] {\small `, '').replace('}', '')}}`);
    lines.push(String.raw`\vspace{4pt}`);
    if (config.sectionRule) {
      lines.push(String.raw`\hrule\vspace{6pt}`);
    }
  }

  if (details.summary.trim()) {
    lines.push(String.raw`\resumesection{SUMMARY}`);
    lines.push(escapeLatex(details.summary.trim()).replace(/\r?\n/g, String.raw`\par `));
  }

  generateEntrySection(lines, 'experience', details.experience, config);
  generateEntrySection(lines, 'education', details.education, config);
  generateEntrySection(lines, 'projects', details.projects, config);

  if (details.internships && details.internships.length) {
    generateEntrySection(lines, 'internships', details.internships, config);
  }

  generateSection(lines, 'skills', listItems(details.skills));
  generateSection(lines, 'certifications', listItems(details.certifications));
  generateSection(lines, 'achievements', listItems(details.achievements));
  generateSection(lines, 'languages', listItems(details.languages));

  if (details.customSections && details.customSections.length) {
    for (const section of details.customSections) {
      if (!section.isVisible) continue;
      const items: string[] = [];
      for (const entry of section.entries) {
        if (entryHasContent(entry)) {
          items.push(`${escapeLatex(entry.organization)} — ${escapeLatex(entry.title)}`);
          const bullets = listItems(entry.details);
          items.push(...bullets.map(b => `  • ${escapeLatex(b)}`));
        }
      }
      generateSection(lines, section.title, items);
    }
  }

  lines.push(String.raw`\end{document}`);
  return lines.join('\n');
}

@Injectable({ providedIn: 'root' })
export class ResumeTemplateService {
  private templates: ResumeTemplate[] = [
    {
      id: 'software-engineer-professional',
      name: 'Software Engineer – Professional',
      category: 'software-engineering',
      description: 'Clean, professional template optimized for software engineering roles',
      isATSFriendly: true,
      generate: (details) => buildTemplate('software-engineer-professional', details),
    },
    {
      id: 'fullstack-developer-modern',
      name: 'Full Stack Developer – Modern',
      category: 'software-engineering',
      description: 'Modern split-header design showcasing full-stack expertise',
      isATSFriendly: true,
      generate: (details) => buildTemplate('fullstack-developer-modern', details),
    },
    {
      id: 'frontend-developer-minimal',
      name: 'Frontend Developer – Minimal',
      category: 'software-engineering',
      description: 'Minimal ATS-friendly design with clean typography',
      isATSFriendly: true,
      generate: (details) => buildTemplate('frontend-developer-minimal', details),
    },
    {
      id: 'backend-developer-technical',
      name: 'Backend Developer – Technical',
      category: 'software-engineering',
      description: 'Technical-focused template for backend and systems roles',
      isATSFriendly: true,
      generate: (details) => buildTemplate('backend-developer-technical', details),
    },
    {
      id: 'java-developer-professional',
      name: 'Java Developer – Professional',
      category: 'software-engineering',
      description: 'Professional template tailored for Java enterprise roles',
      isATSFriendly: true,
      generate: (details) => buildTemplate('java-developer-professional', details),
    },
    {
      id: 'python-developer-modern',
      name: 'Python Developer – Modern',
      category: 'software-engineering',
      description: 'Modern design optimized for Python and data roles',
      isATSFriendly: true,
      generate: (details) => buildTemplate('python-developer-modern', details),
    },
    {
      id: 'react-developer-clean',
      name: 'React Developer – Clean',
      category: 'software-engineering',
      description: 'Clean, minimal template for React and frontend specialists',
      isATSFriendly: true,
      generate: (details) => buildTemplate('react-developer-clean', details),
    },
    {
      id: 'devops-engineer-professional',
      name: 'DevOps Engineer – Professional',
      category: 'software-engineering',
      description: 'Professional template for DevOps and platform engineering',
      isATSFriendly: true,
      generate: (details) => buildTemplate('devops-engineer-professional', details),
    },
    {
      id: 'cloud-engineer-modern',
      name: 'Cloud Engineer – Modern',
      category: 'software-engineering',
      description: 'Modern template highlighting cloud architecture skills',
      isATSFriendly: true,
      generate: (details) => buildTemplate('cloud-engineer-modern', details),
    },
    {
      id: 'data-engineer-technical',
      name: 'Data Engineer – Technical',
      category: 'software-engineering',
      description: 'Technical template for data engineering and pipeline roles',
      isATSFriendly: true,
      generate: (details) => buildTemplate('data-engineer-technical', details),
    },
    {
      id: 'data-scientist-professional',
      name: 'Data Scientist – Professional',
      category: 'software-engineering',
      description: 'Professional template for data science and ML roles',
      isATSFriendly: true,
      generate: (details) => buildTemplate('data-scientist-professional', details),
    },
    {
      id: 'qa-automation-sdet',
      name: 'QA Automation Engineer / SDET',
      category: 'software-engineering',
      description: 'Template optimized for QA automation and SDET positions',
      isATSFriendly: true,
      generate: (details) => buildTemplate('qa-automation-sdet', details),
    },
    {
      id: 'technical-lead-executive',
      name: 'Technical Lead – Executive',
      category: 'software-engineering',
      description: 'Executive-style template for technical leadership roles',
      isATSFriendly: true,
      generate: (details) => buildTemplate('technical-lead-executive', details),
    },
    {
      id: 'engineering-manager-leadership',
      name: 'Engineering Manager – Leadership',
      category: 'software-engineering',
      description: 'Leadership-focused template for engineering management',
      isATSFriendly: true,
      generate: (details) => buildTemplate('engineering-manager-leadership', details),
    },
    {
      id: 'entry-level-software-developer',
      name: 'Entry-Level Software Developer – Fresher',
      category: 'software-engineering',
      description: 'Optimized for new graduates and entry-level developers',
      isATSFriendly: true,
      generate: (details) => buildTemplate('entry-level-software-developer', details),
    },
    {
      id: 'modern-professional',
      name: 'Modern Professional',
      category: 'general',
      description: 'Clean modern design suitable for any professional role',
      isATSFriendly: true,
      generate: (details) => buildTemplate('modern-professional', details),
    },
    {
      id: 'minimal-ats-friendly',
      name: 'Minimal ATS-Friendly',
      category: 'general',
      description: 'Ultra-minimal design maximum ATS compatibility',
      isATSFriendly: true,
      generate: (details) => buildTemplate('minimal-ats-friendly', details),
    },
    {
      id: 'corporate-executive',
      name: 'Corporate Executive',
      category: 'general',
      description: 'Executive-level template for senior leadership positions',
      isATSFriendly: true,
      generate: (details) => buildTemplate('corporate-executive', details),
    },
    {
      id: 'experienced-professional',
      name: 'Experienced Professional',
      category: 'general',
      description: 'Balanced template for experienced professionals across industries',
      isATSFriendly: true,
      generate: (details) => buildTemplate('experienced-professional', details),
    },
    {
      id: 'graduate-fresher',
      name: 'Graduate / Fresher',
      category: 'general',
      description: 'Template optimized for recent graduates and early career',
      isATSFriendly: true,
      generate: (details) => buildTemplate('graduate-fresher', details),
    },
    {
      id: 'career-change',
      name: 'Career Change',
      category: 'general',
      description: 'Transferable skills focused template for career transitions',
      isATSFriendly: true,
      generate: (details) => buildTemplate('career-change', details),
    },
    {
      id: 'creative-professional',
      name: 'Creative Professional',
      category: 'general',
      description: 'Slightly more distinctive design for creative and hybrid roles',
      isATSFriendly: false,
      generate: (details) => buildTemplate('creative-professional', details),
    },
    {
      id: 'jakes-resume',
      name: "Jake's Resume",
      category: 'software-engineering',
      description: 'Jake\'s classic software engineer resume template — clean, centered header with ATS-friendly structure',
      isATSFriendly: true,
      generate: (details) => buildTemplate('jakes-resume', details),
    },
    {
      id: 'security-engineer-specialized',
      name: 'Security Engineer – Specialized',
      category: 'software-engineering',
      description: 'Security-focused template with certifications, clearances, and toolchain highlights',
      isATSFriendly: true,
      generate: (details) => buildTemplate('security-engineer-specialized', details),
    },
  ];

  getTemplates(): ResumeTemplate[] {
    return this.templates;
  }

  getTemplatesByCategory(category: 'software-engineering' | 'general'): ResumeTemplate[] {
    return this.templates.filter((t) => t.category === category);
  }

  getTemplate(id: string): ResumeTemplate | undefined {
    return this.templates.find((t) => t.id === id);
  }

  generateLatex(templateId: string, details: ResumeDetails): string {
    const template = this.getTemplate(templateId);
    if (!template) {
      throw new Error(`Template not found: ${templateId}`);
    }
    return template.generate(details);
  }
}