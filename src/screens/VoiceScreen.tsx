import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
} from "react-native";
// Use the modern SafeAreaView from the context library
import { SafeAreaView } from "react-native-safe-area-context";
import Voice, {
  SpeechResultsEvent,
  SpeechErrorEvent,
} from "@react-native-voice/voice";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTriageStore } from "../store/triageSessionStore";
import rulesData from "../assets/knowledge/rules.json";

type RootStackParamList = {
  ResultsScreen: undefined;
};

export const VoiceScreen = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const addSymptom = useTriageStore((state) => state.addSymptom);
  const setVoiceTranscript = useTriageStore(
    (state) => state.setVoiceTranscript,
  );

  // Initialize Voice Listeners
  useEffect(() => {
    Voice.onSpeechStart = () => {
      setIsListening(true);
      setError("");
    };

    Voice.onSpeechEnd = () => {
      setIsListening(false);
    };

    Voice.onSpeechError = (e: SpeechErrorEvent) => {
      setError(e.error?.message || "An error occurred");
      setIsListening(false);
    };

    Voice.onSpeechResults = (e: SpeechResultsEvent) => {
      // The OS returns an array of possible transcriptions; we take the most confident one
      if (e.value && e.value.length > 0) {
        setTranscript(e.value[0]);
      }
    };

    // Cleanup listeners when the component unmounts
    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  const startRecording = async () => {
    try {
      setTranscript(""); // Clear previous text
      await Voice.start("en-IN"); // Use Indian English model (works best locally)
    } catch (e) {
      console.error(e);
    }
  };

  const stopRecording = async () => {
    try {
      await Voice.stop();
    } catch (e) {
      console.error(e);
    }
  };

  // Reusing our NLP extractor logic from the Text Screen
  const extractSymptomsFromText = (text: string) => {
    const lowerText = text.toLowerCase();
    const extracted: string[] = [];

    rulesData.conditions.forEach((condition) => {
      condition.keywords.forEach((keyword) => {
        if (lowerText.includes(keyword.toLowerCase()))
          extracted.push(keyword.toLowerCase());
      });
      condition.redFlags.forEach((flag) => {
        if (lowerText.includes(flag.toLowerCase()))
          extracted.push(flag.toLowerCase());
      });
    });

    return extracted;
  };

  const handleAnalyze = () => {
    if (!transcript.trim()) return;

    // Save the raw transcript to RAM
    setVoiceTranscript(transcript);

    // Extract and save symptoms
    const foundSymptoms = extractSymptomsFromText(transcript);
    foundSymptoms.forEach((symptom) => addSymptom(symptom));

    // Route to Results
    navigation.navigate("ResultsScreen");
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Voice Triage</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.instructionText}>
          Tap the microphone and describe the patient's symptoms aloud.
        </Text>

        {/* Dynamic Mic Button */}
        <TouchableOpacity
          style={[styles.micButton, isListening && styles.micButtonActive]}
          onPress={isListening ? stopRecording : startRecording}
        >
          <Text style={styles.micIcon}>{isListening ? "🛑" : "🎙️"}</Text>
        </TouchableOpacity>

        <Text style={styles.statusText}>
          {isListening ? "Listening... Tap to stop." : "Tap to start recording"}
        </Text>

        {/* Live Transcript Box */}
        <View style={styles.transcriptBox}>
          <ScrollView>
            <Text style={styles.transcriptText}>
              {transcript || "Your transcribed words will appear here..."}
            </Text>
          </ScrollView>
        </View>

        {error ? <Text style={styles.errorText}>Error: {error}</Text> : null}
      </View>

      {/* Submit Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.analyzeBtn, !transcript && styles.analyzeBtnDisabled]}
          onPress={handleAnalyze}
          disabled={!transcript || isListening}
        >
          <Text style={styles.analyzeBtnText}>Analyze Voice Data</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    marginTop: 10,
  },
  backBtn: { padding: 8 },
  backText: { color: "#059669", fontSize: 16, fontWeight: "600" },
  headerTitle: { color: "#111827", fontSize: 18, fontWeight: "bold" },

  content: { flex: 1, alignItems: "center", padding: 24 },
  instructionText: {
    fontSize: 16,
    color: "#4B5563",
    textAlign: "center",
    marginBottom: 40,
  },

  micButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#ECFDF5",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "#34D399",
    marginBottom: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  micButtonActive: {
    backgroundColor: "#FEE2E2",
    borderColor: "#EF4444",
  },
  micIcon: { fontSize: 48 },
  statusText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 32,
  },

  transcriptBox: {
    width: "100%",
    height: 150,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  transcriptText: { fontSize: 18, color: "#1F2937", lineHeight: 28 },
  errorText: { color: "#DC2626", marginTop: 10, fontWeight: "500" },

  footer: { padding: 20, paddingBottom: 40 },
  analyzeBtn: {
    backgroundColor: "#059669",
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: "center",
  },
  analyzeBtnDisabled: { backgroundColor: "#A7F3D0" },
  analyzeBtnText: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
});
