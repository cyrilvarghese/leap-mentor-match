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
  console.log("📧 Starting email generation...");
  console.log("  Student:", student);
  console.log("  Mentor:", mentor);
  console.log("  Match Score:", matchScore);
  console.log("  Match Breakdown:", matchBreakdown);

  // FOR NOW: Return dummy email (API call disabled for testing)
  console.log("⚠️ Using dummy email template (API disabled)");

  const dummyEmail = generateDummyEmail(student, mentor, matchScore);
  console.log("✅ Dummy email generated");
  console.log("  Email:", dummyEmail);

  return Promise.resolve(dummyEmail);

  /* UNCOMMENT THIS SECTION TO ENABLE GEMINI API CALLS
  try {
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    console.log("🔑 API Key check:");
    console.log("  Key present:", !!apiKey);
    console.log("  Key length:", apiKey?.length || 0);
    console.log("  Key first 10 chars:", apiKey?.substring(0, 10) || "none");

    if (!apiKey) {
      throw new Error("NEXT_PUBLIC_GEMINI_API_KEY is not set");
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    console.log("✅ Gemini model initialized (gemini-1.5-flash)");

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

    console.log("📝 Match reasons built:", {
      courseMatchReason,
      cityMatchReason,
      skillsMatchReason,
      industryMatchReason
    });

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

    console.log("📧 Calling Gemini API to generate email...");
    console.log("  Student:", student.name);
    console.log("  Mentor:", mentor.name);
    console.log("  Match Score:", matchScore);
    console.log("  Prompt length:", prompt.length, "characters");

    const apiResult = await model.generateContent(prompt);
    console.log("✅ API call successful");

    const response = await apiResult.response;
    console.log("✅ Response received");

    const emailText = response.text().trim();
    console.log("✅ Email generated successfully");
    console.log("  Email length:", emailText.length, "characters");
    console.log("  Email preview:", emailText.substring(0, 100) + "...");

    return emailText;
  } catch (error) {
    console.error("❌ Email generation failed:", error);
    return generateDummyEmail(student, mentor, matchScore);
  }
  END OF COMMENTED SECTION */
}

// Dummy email generator (used while API is disabled)
function generateDummyEmail(student: Student, mentor: Mentor, matchScore?: number): string {
  console.log("🎨 generateDummyEmail called:");
  console.log("  Student:", student);
  console.log("  Mentor:", mentor);
  console.log("  Match Score:", matchScore);

  const firstName = mentor.name.split(" ")[0];
  const studentFirstName = student.name.split(" ")[0];

  console.log("  First names:", { firstName, studentFirstName });

  // Build personalized sections based on match
  const cityConnection = mentor.preStudyBackground.city.toLowerCase() === student.currentCity.toLowerCase()
    ? `I noticed we both started our journeys from ${student.currentCity}! `
    : '';

  console.log("  City connection:", cityConnection || "(none)");

  const skillsOverlap = student.background.skills.length > 0
    ? student.background.skills.slice(0, 2).filter(skill =>
        mentor.preStudyBackground.skills.some(ms => ms.toLowerCase().includes(skill.toLowerCase()))
      )
    : [];

  console.log("  Skills overlap:", skillsOverlap);

  const skillsConnection = skillsOverlap.length > 0
    ? `I see we share experience with ${skillsOverlap.join(" and ")}, which really resonates with me. `
    : '';

  console.log("  Skills connection:", skillsConnection || "(none)");

  const emailTemplate = `Hi ${firstName},

${cityConnection}I came across your profile and was inspired by your journey from ${mentor.preStudyBackground.role} to studying ${mentor.postgradCourse.specialization} at ${mentor.postgradCourse.university} in ${mentor.postgradCourse.country}.

I'm currently a ${student.background.currentRole || 'student'} based in ${student.currentCity}, and I'm planning to pursue ${student.targetCourse.degree} in ${student.targetCourse.specialization}. ${skillsConnection}Your transition to ${mentor.currentRole} at ${mentor.currentCompany} is exactly the kind of career path I aspire to.

Would you be open to a brief 20-30 minute call? I'd love to hear about your application experience, life in ${mentor.postgradCourse.country}, and any advice you might have for someone with a similar background.

I'm flexible with timing and happy to work around your schedule. Looking forward to connecting!

Best regards,
${studentFirstName}`;

  console.log("📝 Generated email template:");
  console.log(emailTemplate);
  console.log("  Email length:", emailTemplate.length);

  return emailTemplate;
}

// OLD FALLBACK (keeping for reference)
function generateBasicTemplate(student: Student, mentor: Mentor): string {
  return `Hi ${mentor.name},

I came across your profile and noticed you studied ${mentor.postgradCourse.specialization} at ${mentor.postgradCourse.university} in ${mentor.postgradCourse.country}. I'm currently a ${student.background.currentRole || 'student'} in ${student.currentCity}, and I'm planning to pursue ${student.targetCourse.degree} in ${student.targetCourse.specialization}.

I'd love to learn about your experience studying abroad and your transition to ${mentor.currentRole} at ${mentor.currentCompany}. Would you be open to a brief 20-minute call?

Looking forward to connecting!

Best regards,
${student.name}`;
}
