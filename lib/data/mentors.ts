import mentorsData from './mentors.json';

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
}

// Import mentors from JSON
export const mentorsDatabase: Mentor[] = mentorsData as Mentor[];

// Helper function to match mentors based on search query
function matchMentorsByQuery(query: string): Mentor[] {
  const lowerQuery = query.toLowerCase();

  // Keyword matching for different specializations
  const keywords = {
    dataScience: ["data science", "data scientist", "machine learning", "ml", "ai", "artificial intelligence"],
    design: ["design", "ux", "ui", "product design", "interaction design", "mdes", "user experience"],
    computerScience: ["computer science", "software engineering", "cs", "programming", "software"],
    business: ["mba", "business", "management", "product management", "marketing", "strategy"],
    engineering: ["mechanical", "robotics", "aerospace", "mechatronics", "engineering"],
  };

  let matchedMentors: Mentor[] = [];

  // Data Science matches
  if (keywords.dataScience.some(kw => lowerQuery.includes(kw))) {
    matchedMentors = mentorsDatabase.filter(m =>
      m.postgradCourse.specialization.toLowerCase().includes("data science") ||
      m.postgradCourse.specialization.toLowerCase().includes("artificial intelligence")
    );
  }
  // Design matches
  else if (keywords.design.some(kw => lowerQuery.includes(kw))) {
    matchedMentors = mentorsDatabase.filter(m =>
      m.postgradCourse.specialization.toLowerCase().includes("design")
    );
  }
  // Computer Science matches
  else if (keywords.computerScience.some(kw => lowerQuery.includes(kw))) {
    matchedMentors = mentorsDatabase.filter(m =>
      m.postgradCourse.specialization.toLowerCase().includes("computer science") ||
      m.postgradCourse.specialization.toLowerCase().includes("software engineering")
    );
  }
  // Business/MBA matches
  else if (keywords.business.some(kw => lowerQuery.includes(kw))) {
    matchedMentors = mentorsDatabase.filter(m =>
      m.postgradCourse.degree === "MBA"
    );
  }
  // Engineering matches
  else if (keywords.engineering.some(kw => lowerQuery.includes(kw))) {
    matchedMentors = mentorsDatabase.filter(m =>
      m.postgradCourse.specialization.toLowerCase().includes("robotics") ||
      m.postgradCourse.specialization.toLowerCase().includes("mechanical") ||
      m.postgradCourse.specialization.toLowerCase().includes("aerospace") ||
      m.postgradCourse.specialization.toLowerCase().includes("mechatronics")
    );
  }

  // Return top 3 matches, or default to first 3 if no matches
  return matchedMentors.length > 0
    ? matchedMentors.slice(0, 3)
    : mentorsDatabase.slice(0, 3);
}

// Fetch real profile data from Random User API and merge with matched mentors
export async function fetchMentorsWithRealProfiles(searchQuery: string = ""): Promise<Mentor[]> {
  try {
    // Get matched mentors based on search query
    const matchedMentors = matchMentorsByQuery(searchQuery);

    // Fetch real profiles from Random User API
    const response = await fetch('https://randomuser.me/api/?results=3&nat=us,in,gb');
    const data = await response.json();

    // Merge real profiles with matched mentor data
    return data.results.map((user: any, index: number) => ({
      ...matchedMentors[index],
      id: user.login.uuid,
      name: `${user.name.first} ${user.name.last}`,
      profilePicUrl: user.picture.large,
    }));
  } catch (error) {
    console.error('Failed to fetch mentor profiles:', error);
    // Fallback to static matched mentors if API fails
    return matchMentorsByQuery(searchQuery);
  }
}

// Legacy export for backward compatibility
export const mentors = mentorsDatabase.slice(0, 3);
