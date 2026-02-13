import { GoogleGenAI } from "@google/genai";

// We use the model specified in the Python script or a safe fallback
const MODEL_NAME = "gemini-2.5-flash-latest"; 

export const generateSummary = async (
  text: string,
  ticker: string,
  companyName: string,
  type: 'SEC' | 'NEWS'
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  let prompt = "";

  if (type === 'SEC') {
    prompt = `You are an elite researcher and gatekeeper.

CRITICAL: If the provided SEC Form 8-K filing text is a generic market summary, a price forecast, routine administrative filing, or not specifically about a major company event (like executive changes, material agreements, financial restatements, or significant business developments), you MUST return exactly the string "SKIP" and nothing else. Do not summarize irrelevant noise.

If the filing IS relevant and contains material investor risks, summarize it in exactly three concise bullet points focused ONLY on investor risks.
- Each bullet should start with '- '.
- Do not include introductions or conclusions.

Filing text begins below:
${text.substring(0, 20000)}`; // Truncate to avoid token limits similar to Python script
  } else {
    prompt = `You are an elite researcher and gatekeeper.

CRITICAL: If the provided text is a generic market summary, a price forecast, stock price discussion, analyst target update, trading chart, or not specifically about a major company event (like CEO interviews, press releases about business developments, earnings calls, investor presentations, or significant corporate announcements), you MUST return exactly the string "SKIP" and nothing else. Do not summarize irrelevant noise.

If the content IS relevant and contains material investor risks or significant company developments for ${companyName} (${ticker}), summarize it in exactly three concise bullet points focused ONLY on investor risks.
- Each bullet should start with '- '.
- Do not include introductions or conclusions.

Sources:
${text.substring(0, 20000)}`;
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    
    return response.text || "SKIP";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};