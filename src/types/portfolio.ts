export type ProfileSectionKey =
  | 'about'
  | 'education'
  | 'certifications'
  | 'experience'
  | 'resume';

export interface AboutProfile {
  heroBio: string;
  tagline: string;
  statusText: string;
  headline: string;
  location: string;
  coordinates: string;
  summary: string;
  coreFocus: string[];
  quote: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  period: string;
  location: string;
  grade?: string;
  description: string;
  highlights: string[];
  isPlaceholder?: boolean;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialId?: string;
  credentialUrl?: string;
  description: string;
  skills: string[];
  isPlaceholder?: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  type: string;
  period: string;
  location: string;
  description: string;
  highlights: string[];
  tech: string[];
  isPlaceholder?: boolean;
}

export interface ResumeConfig {
  url: string;
  fileName: string;
  note: string;
}

export interface PortfolioProfileData {
  about: AboutProfile;
  education: EducationItem[];
  certifications: CertificationItem[];
  experience: ExperienceItem[];
  resume: ResumeConfig;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

