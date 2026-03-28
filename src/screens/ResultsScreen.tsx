import React, { useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from "react-native";
// Use the modern SafeAreaView from the context library
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTriageStore } from "../store/triageSessionStore";
import { evaluateSymptoms } from "../engine/triageEngine";
import { saveTriageRecord } from "../database/db";

type RootStackParamList = {
  Home: undefined;
};

export const ResultsScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // 1. Pull the symptoms from our offline memory
  const extractedSymptoms = useTriageStore((state) => state.extractedSymptoms);
  const resetSession = useTriageStore((state) => state.resetSession);

  // 2. Run the logic engine instantly
  // (useMemo ensures we only calculate this once when the screen loads)
  const result = useMemo(
    () => evaluateSymptoms(extractedSymptoms),
    [extractedSymptoms]
  );

  // 3. Dynamic UI based on risk level
  const getSeverityColor = (risk: string) => {
    switch (risk) {
      case "High":
        return "#DC2626"; // Red
      case "Moderate":
        return "#D97706"; // Orange
      case "Low":
        return "#16A34A"; // Green
      default:
        return "#4B5563"; // Gray
    }
  };

  const handleComplete = () => {
    // 1. Save the result to our offline SQLite database
    saveTriageRecord(
      extractedSymptoms,
      result.severityRisk,
      result.suspectedCondition,
      result.recommendedAction
    );

    // 2. Wipe the RAM clean for the next patient
    resetSession();

    // 3. Go back to the Dashboard
    navigation.navigate("Home");
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.headerTitle}>Triage Result</Text>

        {/* Dynamic Severity Card */}
        <View
          style={[
            styles.severityCard,
            { backgroundColor: getSeverityColor(result.severityRisk) },
          ]}
        >
          <Text style={styles.severityRiskText}>
            Risk Level: {result.severityRisk}
          </Text>
          {result.suspectedCondition && (
            <Text style={styles.conditionText}>
              Suspected: {result.suspectedCondition}
            </Text>
          )}
        </View>

        {/* Actionable Guidance */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>⚠️ Recommended Action</Text>
          <Text style={styles.sectionText}>{result.recommendedAction}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>🩹 Immediate First Aid</Text>
          <Text style={styles.sectionText}>{result.firstAid}</Text>
        </View>

        {/* Explainability: Show the user WHY this decision was made */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>🔍 Detected Symptoms</Text>
          <View style={styles.pillContainer}>
            {extractedSymptoms.length > 0 ? (
              extractedSymptoms.map((sym, index) => (
                <View key={index} style={styles.pill}>
                  <Text style={styles.pillText}>{sym}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.sectionText}>
                No specific symptoms detected.
              </Text>
            )}
          </View>
        </View>
        {/* NEW BUTTON: Find Nearest PHC */}
        {result.severityRisk === "High" && (
          <TouchableOpacity
            style={[
              styles.doneButton,
              { backgroundColor: "#2563EB", marginBottom: 10, marginTop: 10 },
            ]}
            onPress={() => navigation.navigate("MapScreen" as never)}
          >
            <Text style={styles.doneButtonText}>🗺️ Find Nearest PHC</Text>
          </TouchableOpacity>
        )}
        {/* Finish Button */}
        <TouchableOpacity style={styles.doneButton} onPress={handleComplete}>
          <Text style={styles.doneButtonText}>Finish & Start New Patient</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F4F6" },
  scrollContent: { padding: 20 },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 20,
    marginTop: 20,
  },

  severityCard: {
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  severityRiskText: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  conditionText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 8,
    opacity: 0.9,
  },

  section: {
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: "700",
    color: "#374151",
    marginBottom: 8,
  },
  sectionText: { fontSize: 16, color: "#4B5563", lineHeight: 24 },

  pillContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  pill: {
    backgroundColor: "#DBEAFE",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  pillText: {
    color: "#1D4ED8",
    fontWeight: "600",
    textTransform: "capitalize",
  },

  doneButton: {
    backgroundColor: "#111827",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },
  doneButtonText: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
});
