
export interface Diagnosis {
  condition: string;
  likelihood: 'High' | 'Medium' | 'Low' | 'Very Low' | string;
  explanation: string;
  nextSteps: string;
}
