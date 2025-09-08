export interface BusinessData {
  businessName: string;
  industry: string;
  businessType: string;
  employeeCount: string;
  businessVision: string;
  workflows: string;
  challenges: string;
  targetAudience: string;
  techStack: string;
  logoUrl?: string;
}

export interface AIOpportunity {
  area: string;
  problem: string;
  solution: string;
  impact: string;
}

export interface RecommendedTool {
  toolName: string;
  category: string;
  justification: string;
}

export interface RoadmapPhase {
  phase: string;
  actions: string[];
  goals: string[];
}

export interface PotentialRisk {
    risk: string;
    mitigation: string;
}

export interface StrategyReport {
  executiveSummary: string;
  currentSituationAnalysis: {
    strengths: string;
    weaknesses: string;
    opportunities: string;
  };
  aiOpportunities: AIOpportunity[];
  recommendedTools: RecommendedTool[];
  implementationRoadmap: RoadmapPhase[];
  potentialRisks: PotentialRisk[];
  conclusion: string;
}