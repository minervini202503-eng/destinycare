
import { GoogleGenAI, Type } from "@google/genai";
import { SajuData, Chapter, DEFAULT_CHAPTERS, ChartData } from "../types";

const SYSTEM_INSTRUCTION = `
You are a world-class Saju master expert. 
Your tone is professional, warm, insightful, and slightly traditional yet modern.
You will receive birth details and must generate:
1. A structured Saju Chart data.
2. Detailed analysis for 10 chapters.

Critical Rules for Content:
- Each chapter content MUST be long and deep (approximately 1100-1300 characters).
- Avoid bullet points; use long, insightful paragraphs that fill the page.
- Do not cut off the JSON.
`;

export const generateSajuContent = async (name: string, birthDate: string, gender: string): Promise<{ chapters: Chapter[], chartData: ChartData }> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key missing");
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Analyze the Saju for:
    Name: ${name}, Birth: ${birthDate}, Gender: ${gender}
    Provide content for 10 chapters. Each chapter must be 1100-1300 characters long.
    ${DEFAULT_CHAPTERS.map(c => `${c.id}. ${c.title}`).join('\n')}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        maxOutputTokens: 8192,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            chartData: { type: Type.OBJECT, properties: { solarDate: { type: Type.STRING }, lunarDate: { type: Type.STRING }, hourPillar: { type: Type.OBJECT, properties: { tenGod: { type: Type.STRING }, stem: { type: Type.STRING }, branch: { type: Type.STRING }, branchTenGod: { type: Type.STRING }, lifeStage: { type: Type.STRING }, symbolicStars: { type: Type.STRING } }, required: ['tenGod', 'stem', 'branch', 'branchTenGod', 'lifeStage', 'symbolicStars'] }, dayPillar: { type: Type.OBJECT, properties: { tenGod: { type: Type.STRING }, stem: { type: Type.STRING }, branch: { type: Type.STRING }, branchTenGod: { type: Type.STRING }, lifeStage: { type: Type.STRING }, symbolicStars: { type: Type.STRING } }, required: ['tenGod', 'stem', 'branch', 'branchTenGod', 'lifeStage', 'symbolicStars'] }, monthPillar: { type: Type.OBJECT, properties: { tenGod: { type: Type.STRING }, stem: { type: Type.STRING }, branch: { type: Type.STRING }, branchTenGod: { type: Type.STRING }, lifeStage: { type: Type.STRING }, symbolicStars: { type: Type.STRING } }, required: ['tenGod', 'stem', 'branch', 'branchTenGod', 'lifeStage', 'symbolicStars'] }, yearPillar: { type: Type.OBJECT, properties: { tenGod: { type: Type.STRING }, stem: { type: Type.STRING }, branch: { type: Type.STRING }, branchTenGod: { type: Type.STRING }, lifeStage: { type: Type.STRING }, symbolicStars: { type: Type.STRING } }, required: ['tenGod', 'stem', 'branch', 'branchTenGod', 'lifeStage', 'symbolicStars'] }, usefulGods: { type: Type.OBJECT, properties: { yong: { type: Type.STRING }, hui: { type: Type.STRING }, gi: { type: Type.STRING }, gu: { type: Type.STRING }, han: { type: Type.STRING } }, required: ['yong', 'hui', 'gi', 'gu', 'han'] } }, required: ['solarDate', 'lunarDate', 'hourPillar', 'dayPillar', 'monthPillar', 'yearPillar', 'usefulGods'] },
            chapters: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.NUMBER }, content: { type: Type.STRING } }, required: ['id', 'content'] } }
          },
          required: ['chartData', 'chapters']
        }
      }
    });

    const parsed = JSON.parse(response.text.trim());
    const merged = DEFAULT_CHAPTERS.map(def => ({ ...def, content: (parsed.chapters || []).find((g: any) => g.id === def.id)?.content || "생성 실패", active: true }));
    return { chapters: merged, chartData: parsed.chartData };
  } catch (e) { console.error(e); throw e; }
};
