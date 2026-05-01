import { GoogleGenAI, Type } from "@google/genai";
import { Job, UserProfile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function matchJobsWithUser(jobs: Job[], userProfile: UserProfile): Promise<string[]> {
  const prompt = `
    You are a career advisor for "SkillUp", a platform focusing on skills rather than degrees.
    User Skills: ${userProfile.skills?.join(', ') || 'No skills listed'}
    User Bio: ${userProfile.bio || 'No bio'}
    
    Jobs available:
    ${jobs.map(j => `- ID: ${j.id}, Title: ${j.title}, Company: ${j.companyName}, Required Skills: ${j.skillsRequired.join(', ')}`).join('\n')}
    
    Analyze the user's skills and identifying the best matching job IDs from the list provided.
    Return ONLY a JSON array of the job IDs, ranked from best match to worst. Only include jobs that are a decent match.
    If no jobs match well, return an empty array.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const result = JSON.parse(response.text || "[]");
    return result;
  } catch (error) {
    console.error("Gemini AI Match Error:", error);
    return [];
  }
}
