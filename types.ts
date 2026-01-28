
export enum VoteValue {
  GOOD = 'Good',
  AVERAGE = 'Average',
  BAD = 'Bad'
}

export interface Student {
  id: string;
  name: string;
  roll: string;
  password: string;
  referenceCode?: string;
}

export interface Teacher {
  id: string;
  name: string;
  subject: string;
}

export interface ExamResult {
  id: string;
  studentRoll: string;
  subject: string;
  marks: number;
  examDate: string;
}

export interface Vote {
  id: string;
  teacherId: string;
  referenceCode: string; // Used to prevent double voting
  value: VoteValue;
  timestamp: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  date: string;
}

export interface SiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  aboutTitle: string;
  aboutContent: string;
  mainCampusAddress: string;
  callSupportPhone: string;
  establishedYear: string;
}

export interface AppState {
  students: Student[];
  teachers: Teacher[];
  results: ExamResult[];
  votes: Vote[];
  notices: Notice[];
  settings: SiteSettings;
}
