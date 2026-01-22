import studentsData from './students.json';

export interface Student {
  id: string;
  linkedinUrl: string;
  name: string;
  currentCity: string;
  targetCourse: {
    degree: string;
    specialization: string;
    targetCountries: string[];
  };
  background: {
    undergradDegree: string;
    undergradSpecialization: string;
    currentRole: string;
    industry: string;
    yearsOfExperience: number;
    skills: string[];
    targetCareer: string;
  };
}

export const studentsDatabase: Student[] = studentsData as Student[];

// Lookup student by LinkedIn URL
export function getStudentByLinkedIn(linkedinUrl: string): Student | null {
  const normalizedUrl = linkedinUrl.toLowerCase().trim();
  return studentsDatabase.find(
    student => student.linkedinUrl.toLowerCase() === normalizedUrl
  ) || null;
}
