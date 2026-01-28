
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeFeedback = async (votes: any[], teachers: any[]) => {
  if (!process.env.API_KEY) return "AI analysis unavailable (Missing API Key)";

  const summary = teachers.map(t => {
    const tVotes = votes.filter(v => v.teacherId === t.id);
    const good = tVotes.filter(v => v.value === 'Good').length;
    const avg = tVotes.filter(v => v.value === 'Average').length;
    const bad = tVotes.filter(v => v.value === 'Bad').length;
    return `${t.name}: Good(${good}), Average(${avg}), Bad(${bad})`;
  }).join('\n');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `As a principal of "Uchchhash Coaching Center", analyze these teacher performance stats and provide a professional 2-sentence summary/advice:\n${summary}`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating analysis.";
  }
};
