import { GoogleGenerativeAI } from "@google/generative-ai";
import { EMAIL_GENERATOR_PROMPT } from "./prompts/emailGeneratorPrompt";
import { Mentor } from "../data/mentors";
import { Student } from "../data/students";

// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || "");

export async function generatePersonalizedEmail(
  student: Student,
  mentor: Mentor,
  matchScore?: number,
  matchBreakdown?: {
    courseMatch: number;
    countryMatch: number;
    cityMatch: number;
    industryMatch: number;
    skillsMatch: number;
  }
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    // Build match reasons
    const courseMatchReason = matchBreakdown?.courseMatch === 40
      ? `Both pursuing ${student.targetCourse.specialization}`
      : matchBreakdown?.courseMatch ?? 0 > 20
      ? `Similar fields in ${student.targetCourse.degree} programs`
      : `Same degree level`;

    const cityMatchReason = matchBreakdown?.cityMatch === 15
      ? `Both from ${student.currentCity}`
      : `Different cities but shared Indian background`;

    const skillsMatchReason = (matchBreakdown?.skillsMatch ?? 0) > 10
      ? `Overlapping skills in ${student.background.skills.slice(0, 3).join(", ")}`
      : `Complementary skill sets`;

    const industryMatchReason = matchBreakdown?.industryMatch === 10
      ? `Both from ${student.background.industry} industry`
      : `Different but relevant industry backgrounds`;

    // Replace all placeholders in the prompt
    const prompt = EMAIL_GENERATOR_PROMPT
      .replace("{{STUDENT_NAME}}", student.name)
      .replace("{{STUDENT_ROLE}}", student.background.currentRole || "Student")
      .replace("{{STUDENT_CITY}}", student.currentCity)
      .replace("{{STUDENT_TARGET_DEGREE}}", student.targetCourse.degree)
      .replace("{{STUDENT_TARGET_SPECIALIZATION}}", student.targetCourse.specialization)
      .replace("{{STUDENT_TARGET_COUNTRIES}}", student.targetCourse.targetCountries.join(", "))
      .replace("{{STUDENT_INDUSTRY}}", student.background.industry || "Technology")
      .replace("{{STUDENT_YEARS_EXP}}", (student.background.yearsOfExperience || 0).toString())
      .replace("{{STUDENT_SKILLS}}", student.background.skills.join(", ") || "N/A")
      .replace("{{MENTOR_NAME}}", mentor.name)
      .replace("{{MENTOR_DEGREE}}", mentor.postgradCourse.degree)
      .replace("{{MENTOR_SPECIALIZATION}}", mentor.postgradCourse.specialization)
      .replace("{{MENTOR_UNIVERSITY}}", mentor.postgradCourse.university)
      .replace("{{MENTOR_COUNTRY}}", mentor.postgradCourse.country)
      .replace("{{MENTOR_PRE_ROLE}}", mentor.preStudyBackground.role)
      .replace("{{MENTOR_PRE_INDUSTRY}}", mentor.preStudyBackground.industry)
      .replace("{{MENTOR_PRE_CITY}}", mentor.preStudyBackground.city)
      .replace("{{MENTOR_PRE_SKILLS}}", mentor.preStudyBackground.skills.join(", "))
      .replace("{{MENTOR_CURRENT_ROLE}}", mentor.currentRole)
      .replace("{{MENTOR_CURRENT_COMPANY}}", mentor.currentCompany)
      .replace("{{MENTOR_CURRENT_CITY}}", mentor.currentCity)
      .replace("{{MENTOR_LANGUAGES}}", mentor.languages.join(", "))
      .replace("{{MATCH_SCORE}}", (matchScore || 0).toString())
      .replace("{{COURSE_MATCH_REASON}}", courseMatchReason)
      .replace("{{CITY_MATCH_REASON}}", cityMatchReason)
      .replace("{{SKILLS_MATCH_REASON}}", skillsMatchReason)
      .replace("{{INDUSTRY_MATCH_REASON}}", industryMatchReason);

    console.log("📧 Generating personalized email...");
    console.log("  Student:", student.name);
    console.log("  Mentor:", mentor.name);
    console.log("  Match Score:", matchScore);

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const emailText = response.text().trim();

    console.log("✅ Email generated successfully");
    console.log("  Length:", emailText.length, "characters");

    return emailText;
  } catch (error) {
    console.error("❌ Email generation failed:", error);

    // Fallback: Generate basic template
    return `Hi ${mentor.name},

I came across your profile and noticed you studied ${mentor.postgradCourse.specialization} at ${mentor.postgradCourse.university} in ${mentor.postgradCourse.country}. I'm currently a ${student.background.currentRole || 'student'} in ${student.currentCity}, and I'm planning to pursue ${student.targetCourse.degree} in ${student.targetCourse.specialization}.

I'd love to learn about your experience studying abroad and your transition to ${mentor.currentRole} at ${mentor.currentCompany}. Would you be open to a brief 20-minute call?

Looking forward to connecting!

Best regards,
${student.name}`;
  }
}
