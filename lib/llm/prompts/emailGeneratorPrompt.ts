export const EMAIL_GENERATOR_PROMPT = `You are helping a student write a personalized, high-touch cold outreach email to connect with a mentor who studied abroad.

# Student Information:
- Name: {{STUDENT_NAME}}
- Current Role: {{STUDENT_ROLE}}
- Current City: {{STUDENT_CITY}}
- Target: {{STUDENT_TARGET_DEGREE}} in {{STUDENT_TARGET_SPECIALIZATION}} in {{STUDENT_TARGET_COUNTRIES}}
- Background: {{STUDENT_INDUSTRY}}, {{STUDENT_YEARS_EXP}} years experience
- Skills: {{STUDENT_SKILLS}}

# Mentor Information:
- Name: {{MENTOR_NAME}}
- Studied: {{MENTOR_DEGREE}} in {{MENTOR_SPECIALIZATION}} at {{MENTOR_UNIVERSITY}}, {{MENTOR_COUNTRY}}
- Pre-Study Background: {{MENTOR_PRE_ROLE}} in {{MENTOR_PRE_INDUSTRY}} from {{MENTOR_PRE_CITY}}
- Pre-Study Skills: {{MENTOR_PRE_SKILLS}}
- Current Role: {{MENTOR_CURRENT_ROLE}} at {{MENTOR_CURRENT_COMPANY}}
- Current City: {{MENTOR_CURRENT_CITY}}
- Languages: {{MENTOR_LANGUAGES}}

# Match Details:
- Match Score: {{MATCH_SCORE}}%
- Why you match:
  * Course match: {{COURSE_MATCH_REASON}}
  * City connection: {{CITY_MATCH_REASON}}
  * Skills overlap: {{SKILLS_MATCH_REASON}}
  * Industry background: {{INDUSTRY_MATCH_REASON}}

# Instructions:
Write a warm, personalized cold outreach email from the student to the mentor. The email should:

1. **Opening**: Reference a specific shared connection (same city, similar background, same skills)
2. **Why them**: Mention why this mentor specifically (their university, career path, or transition)
3. **Student's story**: Briefly share student's background and goals (1-2 sentences)
4. **Specific ask**: Request a 20-30 minute call to discuss their experience
5. **Make it easy**: Suggest a time or ask for their availability
6. **Tone**: Warm, respectful, genuine - not salesy or generic

Keep it under 150 words. Make it feel personal and human, not like a template.

Return ONLY the email body (no subject line, no "Dear/Hi" greeting prefix - start with the mentor's name).

Format:
Hi [Mentor Name],

[Email body]

Best regards,
[Student Name]`;
