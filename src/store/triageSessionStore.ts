import { create } from 'zustand';

// Define the exact shape of our offline triage session
interface TriageState {
  // 1. Multimodal Inputs
  photoUri: string | null;         // Local path to the captured image
  voiceTranscript: string | null;  // Text from the offline Whisper/Voice module
  extractedSymptoms: string[];     // Keywords identified by Wink-NLP (e.g., ['fever', 'rash'])
  
  // 2. Calculated Outputs
  severityRisk: 'Low' | 'Moderate' | 'High' | null;
  recommendedAction: string | null; // e.g., "Visit nearest PHC immediately"

  // 3. Actions (Functions to update the state)
  setPhotoUri: (uri: string) => void;
  setVoiceTranscript: (text: string) => void;
  addSymptom: (symptom: string) => void;
  setResult: (risk: 'Low' | 'Moderate' | 'High', action: string) => void;
  resetSession: () => void;
}

// Create the actual store
export const useTriageStore = create<TriageState>((set) => ({
  // Initial State
  photoUri: null,
  voiceTranscript: null,
  extractedSymptoms: [],
  severityRisk: null,
  recommendedAction: null,

  // Action Implementations
  setPhotoUri: (uri) => set({ photoUri: uri }),
  
  setVoiceTranscript: (text) => set({ voiceTranscript: text }),
  
  addSymptom: (symptom) => set((state) => ({ 
    // Prevent duplicate symptoms from being added
    extractedSymptoms: state.extractedSymptoms.includes(symptom) 
      ? state.extractedSymptoms 
      : [...state.extractedSymptoms, symptom.toLowerCase()] 
  })),
  
  setResult: (risk, action) => set({ 
    severityRisk: risk, 
    recommendedAction: action 
  }),
  
  resetSession: () => set({ 
    // Wipes the slate clean for the next patient
    photoUri: null, 
    voiceTranscript: null, 
    extractedSymptoms: [], 
    severityRisk: null, 
    recommendedAction: null 
  }),
}));