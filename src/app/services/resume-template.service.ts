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
    .map((line) => line.trim().replace(/^(?:[-*•]|\d+[.])\s+/, '').trim())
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
  return String.raw`\\[2pt] {\small ${contact.map((item) => escapeLatex(item)).join(String.raw` \quad\textbar\quad `)}}`;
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
    } else {
      // Jake's resume standard format: Organization | Location / Title | Dates
      lines.push(String.raw`\resumeentry{${org}}{${loc}}{${title}}{${dates}}`);
    }

    const bullets = listItems(entry.details);
    if (bullets.length) {
      lines.push(String.raw`\begin{itemize}`);
      lines.push(...bullets.map((item) => String.raw`\item ${escapeLatex(item)}`));
      lines.push(String.raw`\end{itemize}`);
    }
    lines.push(String.raw`\vspace{1pt}`);
  }
}

const TEMPLATE_CONFIGS: Record<string, TemplateConfig> = {
  'jakes-resume': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.45in]{geometry}`,
    accentColor: '0f172a',
    headerStyle: 'centered',
    entryFormat: 'standard',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'large-bold',
  },
  'modern-professional': {
    documentClass: String.raw`\documentclass[10pt]{article}`,
    geometryOptions: String.raw`\usepackage[margin=0.45in]{geometry}`,
    accentColor: '3156d3',
    headerStyle: 'split',
    entryFormat: 'modern',
    sectionRule: true,
    fontSize: '10pt',
    nameStyle: 'huge-bold',
  },
};

function buildTemplate(templateId: string, details: ResumeDetails): string {
  const config = TEMPLATE_CONFIGS[templateId] || TEMPLATE_CONFIGS['jakes-resume'];
  const lines: string[] = [];

  lines.push(config.documentClass);
  lines.push(config.geometryOptions);
  lines.push(String.raw`\usepackage[hidelinks]{hyperref}`);
  lines.push(String.raw`\usepackage{enumitem}`);
  lines.push(String.raw`\setlist[itemize]{leftmargin=*,nosep,topsep=1.5pt}`);
  lines.push(String.raw`\setlength{\parindent}{0pt}`);
  lines.push(String.raw`\setlength{\parskip}{1.5pt}`);
  lines.push(String.raw`\pagestyle{empty}`);

  if (config.sectionRule) {
    lines.push(String.raw`\newcommand{\resumesection}[1]{\par\addvspace{6pt}\noindent\textbf{\large #1}\par\vspace{1.5pt}\hrule\vspace{3pt}}`);
  } else {
    lines.push(String.raw`\newcommand{\resumesection}[1]{\par\addvspace{6pt}\noindent\textbf{\large #1}\par\vspace{3pt}}`);
  }

  if (config.entryFormat === 'modern') {
    lines.push(String.raw`\newcommand{\resumeentry}[4]{\noindent\textbf{#1}\hfill #2\\\textit{#3}\hfill\textit{#4}\par\vspace{1pt}}`);
  } else {
    lines.push(String.raw`\newcommand{\resumeentry}[4]{\noindent\textbf{#1}\hfill #2\\\textit{#3}\hfill\textit{#4}\par\vspace{1pt}}`);
  }

  lines.push(String.raw`\begin{document}`);

  if (config.headerStyle === 'centered') {
    lines.push(String.raw`\begin{center}`);
    lines.push(String.raw`{\LARGE\textbf{${escapeLatex(details.name.trim() || 'Your Name')}}}`);
    lines.push(formatContactLine(details));
    lines.push(String.raw`\end{center}`);
    lines.push(String.raw`\vspace{-4pt}`);
  } else if (config.headerStyle === 'left') {
    lines.push(String.raw`\noindent{\LARGE\textbf{${escapeLatex(details.name.trim() || 'Your Name')}}}`);
    const contact = formatContactLine(details).replace(String.raw`\[2pt] {\small `, '').replace('}', '');
    if (contact) {
      lines.push(String.raw`\noindent{\small ${contact}}`);
    }
    lines.push(String.raw`\vspace{3pt}`);
    if (config.sectionRule) {
      lines.push(String.raw`\hrule\vspace{4pt}`);
    }
  } else if (config.headerStyle === 'split') {
    const contactStr = [details.email, details.phone, details.location, details.website, details.linkedin]
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => escapeLatex(item))
      .join(String.raw` \quad\textbar\quad `);
    lines.push(String.raw`\noindent{\LARGE\textbf{${escapeLatex(details.name.trim() || 'Your Name')}}} \hfill {\small ${contactStr}}`);
    lines.push(String.raw`\vspace{3pt}`);
    if (config.sectionRule) {
      lines.push(String.raw`\hrule\vspace{4pt}`);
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
      id: 'jakes-resume',
      name: "Jake's Resume",
      category: 'software-engineering',
      description: 'Classic software engineer resume template — clean, centered header with ATS-friendly structure',
      isATSFriendly: true,
      generate: (details) => buildTemplate('jakes-resume', details),
    },
    {
      id: 'modern-professional',
      name: 'Modern Professional',
      category: 'software-engineering',
      description: 'Modern split header design with high information density and professional layout',
      isATSFriendly: true,
      generate: (details) => buildTemplate('modern-professional', details),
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