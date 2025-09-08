import { GoogleGenAI, Type } from "@google/genai";
import type { BusinessData, StrategyReport } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const strategySchema = {
  type: Type.OBJECT,
  properties: {
    executiveSummary: { type: Type.STRING, description: "A high-level overview of the proposed AI strategy, summarizing the key initiatives and expected outcomes." },
    currentSituationAnalysis: {
        type: Type.OBJECT,
        description: "An analysis of the business's current state.",
        properties: {
            strengths: { type: Type.STRING, description: "Current strengths of the business that can be leveraged by AI." },
            weaknesses: { type: Type.STRING, description: "Current weaknesses or pain points that AI can help address."},
            opportunities: { type: Type.STRING, description: "Market or internal opportunities that can be seized with AI."}
        }
    },
    aiOpportunities: {
      type: Type.ARRAY,
      description: "A list of specific, actionable AI opportunities tailored to the business.",
      items: {
        type: Type.OBJECT,
        properties: {
          area: { type: Type.STRING, description: "The business area, e.g., Marketing, Customer Support, Operations." },
          problem: { type: Type.STRING, description: "The specific problem this AI solution addresses." },
          solution: { type: Type.STRING, description: "The proposed AI-powered solution." },
          impact: { type: Type.STRING, description: "The expected business impact of implementing this solution." },
        },
      },
    },
    recommendedTools: {
        type: Type.ARRAY,
        description: "A curated list of AI tools and platforms suitable for the business.",
        items: {
            type: Type.OBJECT,
            properties: {
                toolName: { type: Type.STRING, description: "Name of the recommended tool."},
                category: { type: Type.STRING, description: "Category of the tool, e.g., CRM, Chatbot, Analytics."},
                justification: { type: Type.STRING, description: "Why this tool is a good fit for the business's needs and budget."}
            }
        }
    },
    implementationRoadmap: {
        type: Type.ARRAY,
        description: "A phased roadmap for implementing the AI strategy.",
        items: {
            type: Type.OBJECT,
            properties: {
                phase: { type: Type.STRING, description: "The name of the phase, e.g., 'Phase 1: Foundational Setup (0-3 Months)'."},
                actions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific action items for this phase."},
                goals: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Measurable goals for this phase."}
            }
        }
    },
    potentialRisks: {
        type: Type.ARRAY,
        description: "An analysis of potential risks and mitigation strategies.",
        items: {
            type: Type.OBJECT,
            properties: {
                risk: { type: Type.STRING, description: "A potential risk, e.g., Data Privacy, Employee Adoption."},
                mitigation: { type: Type.STRING, description: "Strategies to mitigate this risk."}
            }
        }
    },
    conclusion: { type: Type.STRING, description: "A concluding paragraph to summarize the strategy and inspire action." },
  },
};


export const generateStrategy = async (data: BusinessData): Promise<StrategyReport> => {
  const prompt = `
    Act as an expert AI strategy consultant for small and medium-sized businesses (SMBs).
    Based on the following business details, generate a comprehensive and actionable AI strategy.
    The strategy should be practical, focusing on high-impact, cost-effective solutions.
    
    **Business Details:**
    - **Name:** ${data.businessName}
    - **Industry:** ${data.industry}
    - **Business Type:** ${data.businessType}
    - **Number of Employees:** ${data.employeeCount}
    - **Vision & Mission:** ${data.businessVision}
    - **Current Workflows:** ${data.workflows}
    - **Key Problems/Challenges:** ${data.challenges}
    - **Target Audience:** ${data.targetAudience}
    - **Existing Technology Stack:** ${data.techStack}

    Generate a strategy that includes an executive summary, analysis of the current situation, specific AI opportunities, recommended tools, a phased implementation roadmap, potential risks, and a conclusion.
    The tone should be professional, encouraging, and clear.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: strategySchema,
        temperature: 0.7,
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as StrategyReport;
  } catch (error) {
    console.error("Error generating strategy:", error);
    // Re-throw the original error to be handled by the UI component
    throw error;
  }
};