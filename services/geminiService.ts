
import { GoogleGenAI, Type } from "@google/genai";
import type { Diagnosis } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const diagnosisSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            condition: {
                type: Type.STRING,
                description: "The name of the potential medical condition.",
            },
            likelihood: {
                type: Type.STRING,
                description: "An estimation of how likely the condition is, given the symptoms. e.g., 'High', 'Medium', 'Low'.",
            },
            explanation: {
                type: Type.STRING,
                description: "A brief, clear explanation of why the symptoms might suggest this condition.",
            },
            nextSteps: {
                type: Type.STRING,
                description: "Recommended general next steps. This should NOT be a prescription. It should suggest things like 'Rest and hydrate' or 'Consult a healthcare professional for an accurate diagnosis'.",
            },
        },
        required: ["condition", "likelihood", "explanation", "nextSteps"],
    },
};

export async function getPotentialDiagnoses(symptoms: string): Promise<Diagnosis[]> {
    const prompt = `Analyze the following symptoms and provide a list of potential medical conditions. For each condition, provide its name, the likelihood, a brief explanation, and suggested next steps.
    
    Symptoms: "${symptoms}"`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction: `You are an AI medical information assistant. Your role is to analyze user-described symptoms and provide a list of potential conditions for informational purposes only.
- You are NOT a doctor.
- Your analysis is NOT a medical diagnosis.
- You MUST explicitly state that the user should consult a healthcare professional for any medical advice or diagnosis.
- Do NOT provide any form of prescription, treatment plan, or dosage.
- Your response must strictly adhere to the provided JSON schema.
- Base your analysis on common medical knowledge.
- Prioritize conditions from most likely to least likely.`,
                responseMimeType: "application/json",
                responseSchema: diagnosisSchema,
                temperature: 0.5,
            },
        });

        const jsonText = response.text.trim();
        const diagnoses: Diagnosis[] = JSON.parse(jsonText);
        return diagnoses;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to get a valid response from the AI model.");
    }
}
