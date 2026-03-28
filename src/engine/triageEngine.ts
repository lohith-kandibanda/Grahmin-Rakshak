import rulesData from '../assets/knowledge/rules.json';

// Type definitions based on our JSON structure
interface Condition {
  id: string;
  name: string;
  keywords: string[];
  redFlags: string[];
  rules: {
    [key in 'High' | 'Moderate' | 'Low']?: {
      action: string;
      firstAid: string;
    };
  };
}

interface TriageResult {
  severityRisk: 'High' | 'Moderate' | 'Low' | 'Unknown';
  recommendedAction: string;
  firstAid: string;
  suspectedCondition: string | null;
}

export const evaluateSymptoms = (extractedSymptoms: string[]): TriageResult => {
  const conditions = rulesData.conditions as Condition[];
  let finalResult: TriageResult = {
    severityRisk: 'Unknown',
    recommendedAction: "Unable to determine risk. Please consult a healthcare worker.",
    firstAid: "Stay calm and seek medical advice.",
    suspectedCondition: null
  };

  // Convert all input symptoms to lowercase for safe matching
  const safeSymptoms = extractedSymptoms.map(s => s.toLowerCase());

  for (const condition of conditions) {
    // Check for Red Flags first (Immediate High Risk)
    const hasRedFlag = condition.redFlags.some(flag => safeSymptoms.includes(flag));
    
    // Count how many standard symptoms match
    const matchingKeywords = condition.keywords.filter(keyword => safeSymptoms.includes(keyword));
    const matchCount = matchingKeywords.length;

    // Snake Bite Logic (Zero tolerance, any mention is a High risk)
    if (condition.id === "C002" && (hasRedFlag || matchCount > 0)) {
      return {
        severityRisk: 'High',
        recommendedAction: condition.rules['High']!.action,
        firstAid: condition.rules['High']!.firstAid,
        suspectedCondition: condition.name
      };
    }

    // Fever Logic
    if (condition.id === "C001") {
      if (hasRedFlag || matchCount > 3) {
        return {
          severityRisk: 'High',
          recommendedAction: condition.rules['High']!.action,
          firstAid: condition.rules['High']!.firstAid,
          suspectedCondition: condition.name
        };
      } else if (matchCount >= 2) {
        finalResult = {
          severityRisk: 'Moderate',
          recommendedAction: condition.rules['Moderate']!.action,
          firstAid: condition.rules['Moderate']!.firstAid,
          suspectedCondition: condition.name
        };
      } else if (matchCount === 1 && finalResult.severityRisk === 'Unknown') {
        finalResult = {
          severityRisk: 'Low',
          recommendedAction: condition.rules['Low']!.action,
          firstAid: condition.rules['Low']!.firstAid,
          suspectedCondition: condition.name
        };
      }
    }
  }

  return finalResult;
};