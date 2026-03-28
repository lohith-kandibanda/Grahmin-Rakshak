import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
// Use the modern SafeAreaView from the context library
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTriageStore } from "../store/triageSessionStore";
import rulesData from "../assets/knowledge/rules.json";

type RootStackParamList = {
  ResultsScreen: undefined;
};

export const TextScreen = () => {
  const [inputText, setInputText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const addSymptom = useTriageStore((state) => state.addSymptom);

  // A lightweight Natural Language extractor
  const extractSymptomsFromText = (text: string) => {
    const lowerText = text.toLowerCase();
    const extracted: string[] = [];

    // Loop through our Knowledge Graph to find matching keywords in the text
    rulesData.conditions.forEach((condition) => {
      // Check normal keywords
      condition.keywords.forEach((keyword) => {
        if (lowerText.includes(keyword.toLowerCase())) {
          extracted.push(keyword.toLowerCase());
        }
      });
      // Check red-flag keywords
      condition.redFlags.forEach((flag) => {
        if (lowerText.includes(flag.toLowerCase())) {
          extracted.push(flag.toLowerCase());
        }
      });
    });

    return extracted;
  };

  const handleAnalyze = () => {
    if (!inputText.trim()) return;

    setIsAnalyzing(true);

    // 1. Extract the symptoms from the paragraph
    const foundSymptoms = extractSymptomsFromText(inputText);

    // 2. Save them to our offline Zustand RAM
    foundSymptoms.forEach((symptom) => addSymptom(symptom));

    // 3. Navigate to the Results screen to trigger the DAG Rule Engine
    setIsAnalyzing(false);
    navigation.navigate("ResultsScreen");
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.inner}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backBtn}
            >
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Manual Entry</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* Input Area */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Describe the patient's symptoms:</Text>
            <Text style={styles.subLabel}>
              Be as descriptive as possible (e.g., "The patient has had a high
              fever and chills since yesterday, and is now vomiting.")
            </Text>

            <TextInput
              style={styles.textInput}
              multiline
              numberOfLines={8}
              placeholder="Type symptoms here..."
              placeholderTextColor="#9CA3AF"
              value={inputText}
              onChangeText={setInputText}
              autoFocus
            />
          </View>

          {/* Submit Button */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={[
                styles.analyzeBtn,
                !inputText.trim() && styles.analyzeBtnDisabled,
              ]}
              onPress={handleAnalyze}
              disabled={!inputText.trim() || isAnalyzing}
            >
              <Text style={styles.analyzeBtnText}>
                {isAnalyzing ? "Analyzing..." : "Analyze Symptoms"}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  inner: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    marginTop: 10,
  },
  backBtn: { padding: 8 },
  backText: { color: "#4F46E5", fontSize: 16, fontWeight: "600" },
  headerTitle: { color: "#111827", fontSize: 18, fontWeight: "bold" },

  inputContainer: { flex: 1, padding: 20 },
  label: { fontSize: 18, fontWeight: "700", color: "#374151", marginBottom: 8 },
  subLabel: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 16,
    lineHeight: 20,
  },
  textInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#1F2937",
    textAlignVertical: "top",
    height: 200,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },

  footer: { padding: 20, paddingBottom: 40 },
  analyzeBtn: {
    backgroundColor: "#111827",
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: "center",
  },
  analyzeBtnDisabled: { backgroundColor: "#9CA3AF" },
  analyzeBtnText: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
});
