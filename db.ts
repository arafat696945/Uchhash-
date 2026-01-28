
import { AppState, Student, Teacher, ExamResult, Vote, Notice, VoteValue, SiteSettings } from './types';

const STORAGE_KEY = 'uchchash_db';

const INITIAL_DATA: AppState = {
  students: [],
  teachers: [],
  results: [],
  votes: [],
  notices: [
    { id: 'n1', title: 'Welcome to UCHCHASH', content: 'Our management portal is now live.', date: new Date().toISOString().split('T')[0] }
  ],
  settings: {
    heroTitle: 'UCHCHASH',
    heroSubtitle: 'Excellence, Discipline, and Success. The leading coaching center for students who dare to dream big and work hard.',
    aboutTitle: 'WHO WE ARE',
    aboutContent: 'UCHCHASH is more than just a coaching center; it\'s a launchpad for your academic dreams. Founded in 2016, we have consistently delivered top-tier results in school and college board exams.\n\nOur philosophy centers around personalized attention, rigorous testing, and an environment that fosters healthy competition and mutual growth.',
    mainCampusAddress: 'Dhaka North Branch, Sector 4, Uttara, Dhaka',
    callSupportPhone: '+880 1700-UCHCHASH',
    establishedYear: '2016'
  }
};

export const db = {
  get: (): AppState => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : INITIAL_DATA;
  },
  save: (state: AppState) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },
  reset: () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
    window.location.reload();
  }
};
