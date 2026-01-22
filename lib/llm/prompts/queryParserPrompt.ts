export const QUERY_PARSER_PROMPT = `Extract the degree, specialization, and country from this study abroad search query. Return ONLY a JSON object with no additional text.

Query: "{{QUERY}}"

Return format (JSON only, no markdown):
{
  "degree": "MS or MBA or MDes or MA etc.",
  "specialization": "Data Science or Computer Science or Product Design etc.",
  "country": "Germany or USA or UK or France etc."
}

If any field is unclear, make your best guess based on context. Always return valid JSON.`;
