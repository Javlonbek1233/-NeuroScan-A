import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateHealthTips(userMetrics: any) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze these health metrics and provide 3 short, futuristic, high-impact wellness tips: ${JSON.stringify(userMetrics)}`,
      config: {
        systemInstruction: "You are NeuroScan AI, a futuristic health analysis intelligence. Your tone is professional, medical, yet slightly sci-fi. Focus on biohacking, efficiency, and real-time optimization.",
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error optimizing biometric intelligence. Please retry uplink.";
  }
}

export async function generateWellnessPlan(mood: string, activity: number) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a personalized wellness plan for a user with mood "${mood}" and ${activity} steps today.`,
      config: {
        systemInstruction: "Format as markdown. Include categories: Neural Calibration (Mood), Kinetic Optimization (Movement), and Homeostatic Reset (Rest).",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "System failure in wellness planning module.";
  }
}
