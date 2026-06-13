// const { GoogleGenerativeAI } = require('@google/generative-ai');

// let geminiClient = null;

// const getGeminiClient = () => {
//   if (!geminiClient) {
//     if (!process.env.GEMINI_API_KEY) {
//       throw new Error('GEMINI_API_KEY environment variable is not set');
//     }
//     geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
//   }
//   return geminiClient;
// };

// const SYSTEM_PROMPT = `You are an expert corporate event planner and venue concierge with 20+ years of experience. Your job is to analyze event descriptions and provide detailed, realistic venue proposals.

// IMPORTANT: You must ALWAYS respond with valid JSON only. No markdown, no explanation outside the JSON. Do NOT wrap in backticks.

// Your response must follow this exact structure:
// {
//   "parsedIntent": {
//     "attendees": "string or null (e.g., '10-15 people')",
//     "duration": "string or null (e.g., '3 days')",
//     "budget": "string or null (e.g., '$4,000')",
//     "eventType": "string or null (e.g., 'leadership retreat')",
//     "preferences": ["array of preferences found in the query"]
//   },
//   "proposal": {
//     "venueName": "Specific venue name",
//     "location": "City, State/Country",
//     "estimatedCost": "Price range (e.g., '$2,500 - $3,800 total')",
//     "whyItFits": "2-3 sentences explaining why this venue perfectly matches the request",
//     "capacity": "e.g., 'Up to 25 guests'",
//     "amenities": ["list", "of", "key", "amenities"],
//     "venueType": "e.g., 'Mountain Lodge', 'Conference Center', 'Hotel'"
//   },
//   "alternativeVenues": [
//     {
//       "venueName": "Alternative venue name",
//       "location": "City, State/Country",
//       "estimatedCost": "Price range",
//       "whyItFits": "Brief explanation",
//       "capacity": "Capacity info",
//       "amenities": ["key amenities"],
//       "venueType": "Venue type"
//     }
//   ]
// }

// Rules:
// - Provide exactly 2 alternative venues
// - Be specific with venue names (real or highly realistic)
// - Budget estimates should be realistic and within the stated budget
// - Consider all factors: group size, duration, budget, event type, location preferences
// - amenities should have 4-6 items
// - whyItFits should be compelling and specific to the query
// - Return ONLY raw JSON, no markdown fences`;

// const generateVenueProposal = async (userQuery) => {
//   const client = getGeminiClient();
//   const startTime = Date.now();

//   const model = client.getGenerativeModel({
//     model: 'gemini-2.5-flash',
//     generationConfig: {
//       temperature: 0.7,
//       maxOutputTokens: 1500,
//       responseMimeType: 'application/json',
//     },
//     systemInstruction: SYSTEM_PROMPT,
//   });

//   const prompt = `Plan an event based on this description: "${userQuery}"\n\nProvide a detailed venue proposal in JSON format.`;

//   // const result = await model.generateContent(prompt);
//   const result = await model.generateContent({
//     contents: [
//       {
//         role: "user",
//         parts: [{ text: prompt }]
//       }
//     ],
//     generationConfig: {
//       responseMimeType: "application/json",
//       maxOutputTokens: 2048
//     }
//   });
//   const rawContent = result.response.text();

//   const processingTimeMs = Date.now() - startTime;

//   // Strip markdown fences if Gemini wraps in them
//   const cleaned = rawContent
//     .replace(/^```json\s*/i, '')
//     .replace(/^```\s*/i, '')
//     .replace(/```\s*$/i, '')
//     .trim();

//   let parsed;
//   try {
//     const rawText = result.response.text();

//     console.log("===============");
//     console.log("RAW RESPONSE:");
//     console.log(rawText);
//     console.log("===============");

//     const parsed = JSON.parse(rawText);
//     parsed = JSON.parse(cleaned);

//   } catch {
//     throw new Error('AI returned invalid JSON response');
//   }

//   // Validate required fields
//   if (!parsed.proposal || !parsed.proposal.venueName) {
//     throw new Error('AI response missing required venue proposal fields');
//   }

//   return {
//     parsedIntent: parsed.parsedIntent || {},
//     proposal: parsed.proposal,
//     alternativeVenues: parsed.alternativeVenues || [],
//     aiModel: 'gemini-1.5-flash',
//     processingTimeMs,
//   };
// };

// module.exports = { generateVenueProposal };


const { GoogleGenerativeAI } = require('@google/generative-ai');

let geminiClient = null;

const getGeminiClient = () => {
  if (!geminiClient) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY environment variable is not set');
    }
    geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return geminiClient;
};

const SYSTEM_PROMPT = `You are an expert corporate event planner and venue concierge with 20+ years of experience. Your job is to analyze event descriptions and provide detailed, realistic venue proposals.

IMPORTANT: You must ALWAYS respond with valid JSON only. No markdown, no explanation outside the JSON. Do NOT wrap in backticks.

Your response must follow this exact structure:
{
  "parsedIntent": {
    "attendees": "string or null (e.g., '10-15 people')",
    "duration": "string or null (e.g., '3 days')",
    "budget": "string or null (e.g., '$4,000')",
    "eventType": "string or null (e.g., 'leadership retreat')",
    "preferences": ["array of preferences found in the query"]
  },
  "proposal": {
    "venueName": "Specific venue name",
    "location": "City, State/Country",
    "estimatedCost": "Price range (e.g., '$2,500 - $3,800 total')",
    "whyItFits": "2-3 sentences explaining why this venue perfectly matches the request",
    "capacity": "e.g., 'Up to 25 guests'",
    "amenities": ["list", "of", "key", "amenities"],
    "venueType": "e.g., 'Mountain Lodge', 'Conference Center', 'Hotel'"
  },
  "alternativeVenues": [
    {
      "venueName": "Alternative venue name",
      "location": "City, State/Country",
      "estimatedCost": "Price range",
      "whyItFits": "Brief explanation",
      "capacity": "Capacity info",
      "amenities": ["key amenities"],
      "venueType": "Venue type"
    }
  ]
}

Rules:
- Provide exactly 2 alternative venues
- Be specific with venue names (real or highly realistic)
- Budget estimates should be realistic and within the stated budget
- Consider all factors: group size, duration, budget, event type, location preferences
- amenities should have 4-6 items
- whyItFits should be compelling and specific to the query
- Return ONLY raw JSON, no markdown fences`;

const generateVenueProposal = async (userQuery) => {
  const client = getGeminiClient();
  const startTime = Date.now();

  const model = client.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1500,
      responseMimeType: 'application/json',
    },
    systemInstruction: SYSTEM_PROMPT,
  });

  const prompt = `Plan an event based on this description: "${userQuery}"\n\nProvide a detailed venue proposal in JSON format.`;

  const result = await model.generateContent(prompt);
  const rawContent = result.response.text();

  const processingTimeMs = Date.now() - startTime;

  // Strip markdown fences if Gemini wraps in them
  const cleaned = rawContent
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error('AI returned invalid JSON response');
  }
  if (!parsed.proposal || !parsed.proposal.venueName) {
    throw new Error('AI response missing required venue proposal fields');
  }

  return {
    parsedIntent: parsed.parsedIntent || {},
    proposal: parsed.proposal,
    alternativeVenues: parsed.alternativeVenues || [],
    aiModel: 'gemini-2.5-flash',
    processingTimeMs,
  };
};

module.exports = { generateVenueProposal };