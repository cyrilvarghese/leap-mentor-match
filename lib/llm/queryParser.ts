import { GoogleGenAI } from "@google/genai";
import { QUERY_PARSER_PROMPT } from "./prompts/queryParserPrompt";

export interface ParsedQuery {
  degree: string;
  specialization: string;
  country: string;
}

export async function parseSearchQuery(query: string): Promise<ParsedQuery> {
  console.log("🔍 Starting query parsing...");
  console.log("  Query:", query);

  try {
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    console.log("🔑 Query Parser - API Key check:");
    console.log("  Key present:", !!apiKey);
    console.log("  Key length:", apiKey?.length || 0);

    if (!apiKey) {
      console.warn("⚠️ No API key found, using fallback parser");
      return fallbackParse(query);
    }

    const ai = new GoogleGenAI({ apiKey });
    console.log("✅ Query Parser - GoogleGenAI initialized");

    // Use prompt from file and replace placeholder
    const promptText = QUERY_PARSER_PROMPT.replace("{{QUERY}}", query);
    console.log("📝 Prompt prepared, calling API...");

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      contents: promptText,
    });

    console.log("✅ API response received");
    console.log("Response:", response);

    const text = response.text || "";

    if (!text) {
      throw new Error("Empty response from API");
    }

    console.log("Raw text:", text);

    // Remove markdown code blocks if present
    const jsonText = text
      .replace(/```json\s*/g, '')
      .replace(/```\s*/g, '')
      .trim();

    const parsed = JSON.parse(jsonText);

    const parsedResult = {
      degree: parsed.degree || "MS",
      specialization: parsed.specialization || "Technology",
      country: parsed.country || "USA",
    };

    console.log("🤖 LLM Query Parser Output:");
    console.log("  Input Query:", query);
    console.log("  Parsed Result:", parsedResult);

    return parsedResult;
  } catch (error) {
    console.error("❌ LLM parsing failed, using fallback:", error);
    // Fallback to regex-based parsing
    const fallbackResult = fallbackParse(query);
    console.log("🔄 Fallback Parser Output:");
    console.log("  Input Query:", query);
    console.log("  Parsed Result:", fallbackResult);
    return fallbackResult;
  }
}

// Fallback parser (regex-based) if LLM fails
function fallbackParse(query: string): ParsedQuery {
  const lowerQuery = query.toLowerCase();

  // Extract degree
  const degreeMatch = query.match(/\b(ms|mba|mdes|ma|phd|msc|meng)\b/i);
  const degree = degreeMatch ? degreeMatch[0].toUpperCase() : 'MS';

  // Extract specialization using keywords
  const keywords = {
    'Data Science': ["data science", "data scientist"],
    'Artificial Intelligence': ["ai", "artificial intelligence", "machine learning", "ml"],
    'Product Design': ["product design", "mdes"],
    'Interaction Design': ["interaction design", "ux"],
    'User Experience Design': ["user experience", "ux design"],
    'Computer Science': ["computer science", "cs"],
    'Software Engineering': ["software engineering", "software"],
    'Business Administration': ["business", "mba", "management"],
    'Strategy': ["strategy"],
    'Marketing': ["marketing"],
    'Robotics': ["robotics"],
    'Mechanical Engineering': ["mechanical"],
    'Aerospace Engineering': ["aerospace"],
    'Mechatronics': ["mechatronics"],
  };

  let specialization = 'Technology';
  for (const [spec, kws] of Object.entries(keywords)) {
    if (kws.some(kw => lowerQuery.includes(kw))) {
      specialization = spec;
      break;
    }
  }

  // Extract country
  const countries = ['germany', 'usa', 'uk', 'united kingdom', 'france', 'netherlands', 'switzerland', 'canada', 'spain'];
  const country = countries.find(c => lowerQuery.includes(c)) || 'USA';
  const capitalizedCountry = country.charAt(0).toUpperCase() + country.slice(1);

  return {
    degree,
    specialization,
    country: capitalizedCountry === 'Uk' ? 'United Kingdom' : capitalizedCountry,
  };
}
