import { Mentor } from '@/lib/data/mentors';
import { Student } from '@/lib/data/students';

export interface MatchScore {
  mentor: Mentor;
  totalScore: number;
  breakdown: {
    courseMatch: number;      // 0-40 points
    countryMatch: number;     // 0-20 points
    cityMatch: number;        // 0-15 points
    industryMatch: number;    // 0-10 points
    skillsMatch: number;      // 0-15 points
  };
}

export function calculateMatchScore(
  mentor: Mentor,
  student: Student
): MatchScore {
  let courseMatch = 0;
  let countryMatch = 0;
  let cityMatch = 0;
  let industryMatch = 0;
  let skillsMatch = 0;

  // 1. Course Match (40 points max)
  // Exact specialization match = 40, Similar specialization = 30, Same degree = 20
  const mentorSpec = mentor.postgradCourse.specialization.toLowerCase();
  const studentSpec = student.targetCourse.specialization.toLowerCase();

  if (mentorSpec === studentSpec) {
    courseMatch = 40;
  } else if (mentorSpec.includes(studentSpec) || studentSpec.includes(mentorSpec)) {
    courseMatch = 30;
  } else if (mentor.postgradCourse.degree === student.targetCourse.degree) {
    courseMatch = 20;
  }

  // 2. Country Match (20 points max)
  // Mentor studied in one of student's target countries
  if (student.targetCourse.targetCountries.includes(mentor.postgradCourse.country)) {
    countryMatch = 20;
  }

  // 3. City Match (15 points max)
  // Same pre-study city creates strong connection
  if (mentor.preStudyBackground.city.toLowerCase() === student.currentCity.toLowerCase()) {
    cityMatch = 15;
  }

  // 4. Industry Match (10 points max)
  // Same industry background helps with transition advice
  if (mentor.preStudyBackground.industry.toLowerCase() === student.background.industry.toLowerCase()) {
    industryMatch = 10;
  }

  // 5. Skills Overlap (15 points max)
  // Calculate Jaccard similarity between skill sets
  const mentorSkills = new Set(
    mentor.preStudyBackground.skills.map(s => s.toLowerCase())
  );
  const studentSkills = new Set(
    student.background.skills.map(s => s.toLowerCase())
  );

  const intersection = new Set(
    [...studentSkills].filter(s => mentorSkills.has(s))
  );
  const union = new Set([...mentorSkills, ...studentSkills]);

  // Handle edge case where both skill sets are empty
  const skillSimilarity = union.size > 0 ? intersection.size / union.size : 0;
  skillsMatch = Math.round(skillSimilarity * 15);

  const totalScore = courseMatch + countryMatch + cityMatch + industryMatch + skillsMatch;

  return {
    mentor,
    totalScore,
    breakdown: {
      courseMatch,
      countryMatch,
      cityMatch,
      industryMatch,
      skillsMatch,
    },
  };
}

export function findTopMatches(
  student: Student,
  allMentors: Mentor[],
  topN: number = 3
): MatchScore[] {
  // Calculate scores for all mentors
  const scores = allMentors.map(mentor =>
    calculateMatchScore(mentor, student)
  );

  // Sort by total score (descending) and return top N
  return scores
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, topN);
}
