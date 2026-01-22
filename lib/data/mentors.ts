import mentorsData from './mentors.json';
import { getStudentByLinkedIn, Student } from './students';
import { findTopMatches } from '../matching/matchingAlgorithm';
import { parseSearchQuery } from '../llm/queryParser';

export interface BookingSlot {
  day: string;
  time: string;
  available: boolean;
}

export interface Mentor {
  id: string;
  name: string;
  email: string;
  linkedinUrl: string;
  badge: string;
  profilePicUrl: string;

  undergradCourse: {
    degree: string;
    specialization: string;
    university: string;
    graduationYear: number;
  };
  postgradCourse: {
    degree: string;
    specialization: string;
    university: string;
    country: string;
    graduationYear: number;
  };

  currentRole: string;
  currentCompany: string;
  currentCity: string;

  languages: string[];
  bio: string;

  preStudyBackground: {
    city: string;
    industry: string;
    role: string;
    yearsOfExperience: number;
    skills: string[];
  };

  bookingSlots: BookingSlot[];
  matchScore?: number;
  matchBreakdown?: {
    courseMatch: number;
    countryMatch: number;
    cityMatch: number;
    industryMatch: number;
    skillsMatch: number;
  };
}

// Import mentors from JSON
export const mentorsDatabase: Mentor[] = mentorsData as Mentor[];

// Helper: Create temporary student profile from form inputs using LLM parsing
async function createTemporaryStudentProfile(
  searchQuery: string,
  linkedinUrl: string,
  currentCity: string
): Promise<Student> {
  const parsed = await parseSearchQuery(searchQuery);

  return {
    id: 'temp',
    linkedinUrl,
    name: 'Student',
    currentCity,
    targetCourse: {
      degree: parsed.degree,
      specialization: parsed.specialization,
      targetCountries: [parsed.country],
    },
    background: {
      undergradDegree: '',
      undergradSpecialization: '',
      currentRole: '',
      industry: '',
      yearsOfExperience: 0,
      skills: [],
      targetCareer: '',
    },
  };
}

// Fetch real profile data from Random User API and use intelligent matching
export async function fetchMentorsWithRealProfiles(
  searchQuery: string = "",
  linkedinUrl: string = "",
  currentCity: string = ""
): Promise<Mentor[]> {
  try {
    // 1. Try to find student profile by LinkedIn URL
    let student = getStudentByLinkedIn(linkedinUrl);

    if (student) {
      console.log("✅ Student profile found:", student.name);
      console.log("  Target:", `${student.targetCourse.degree} in ${student.targetCourse.specialization}`);
      console.log("  Countries:", student.targetCourse.targetCountries.join(", "));
    }

    // 2. If no profile found, create a temporary profile from form data using LLM
    if (!student) {
      console.log("⚠️ No student profile found, creating temporary profile with LLM...");
      student = await createTemporaryStudentProfile(searchQuery, linkedinUrl, currentCity);
      console.log("  Created temp profile:", student.targetCourse);
    }

    // 3. Calculate match scores for all mentors
    const topMatches = findTopMatches(student, mentorsDatabase, 3);

    console.log("🎯 Top 3 Matches:");
    topMatches.forEach((match, idx) => {
      console.log(`  ${idx + 1}. ${match.mentor.name} - ${match.totalScore} points`);
      console.log(`     Breakdown: Course(${match.breakdown.courseMatch}) + Country(${match.breakdown.countryMatch}) + City(${match.breakdown.cityMatch}) + Skills(${match.breakdown.skillsMatch}) + Industry(${match.breakdown.industryMatch})`);
    });

    // 4. Fetch real profile pictures from Random User API
    const response = await fetch('https://randomuser.me/api/?results=3&nat=us,in,gb');
    const data = await response.json();

    // 5. Merge scores with real profile pictures
    return topMatches.map((match, index) => ({
      ...match.mentor,
      id: data.results[index].login.uuid,
      name: `${data.results[index].name.first} ${data.results[index].name.last}`,
      profilePicUrl: data.results[index].picture.large,
      matchScore: match.totalScore,
      matchBreakdown: match.breakdown,
    }));
  } catch (error) {
    console.error('Failed to fetch mentor profiles:', error);
    // Fallback: return first 3 mentors from database
    return mentorsDatabase.slice(0, 3);
  }
}

// Legacy export for backward compatibility
export const mentors = mentorsDatabase.slice(0, 3);
