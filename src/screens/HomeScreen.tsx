import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
// Use the modern SafeAreaView from the context library
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTriageStore } from "../store/triageSessionStore";

// Define our screen routes (Added HistoryScreen here)
type RootStackParamList = {
  Home: undefined;
  CameraScreen: undefined;
  VoiceScreen: undefined;
  TextScreen: undefined;
  HistoryScreen: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Home">;

export const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const resetSession = useTriageStore((state) => state.resetSession);

  const handleStartTriage = (route: keyof RootStackParamList) => {
    resetSession(); // Clear any previous patient data from RAM
    navigation.navigate(route);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Gramin Rakshak</Text>
        <Text style={styles.subtitle}>Offline Rural Health Triage</Text>
      </View>

      <View style={styles.buttonContainer}>
        {/* Photo Input Button */}
        <TouchableOpacity
          style={[styles.card, { backgroundColor: "#E3F2FD" }]}
          onPress={() => handleStartTriage("CameraScreen")}
        >
          <Text style={styles.cardTitle}>📷 Take a Photo</Text>
          <Text style={styles.cardDesc}>
            Analyze snake bites or skin rashes
          </Text>
        </TouchableOpacity>

        {/* Voice Input Button */}
        <TouchableOpacity
          style={[styles.card, { backgroundColor: "#E8F5E9" }]}
          onPress={() => handleStartTriage("VoiceScreen")}
        >
          <Text style={styles.cardTitle}>🎤 Record Voice</Text>
          <Text style={styles.cardDesc}>Speak your symptoms aloud</Text>
        </TouchableOpacity>

        {/* Text Input Button */}
        <TouchableOpacity
          style={[styles.card, { backgroundColor: "#FFF3E0" }]}
          onPress={() => handleStartTriage("TextScreen")}
        >
          <Text style={styles.cardTitle}>⌨️ Type Symptoms</Text>
          <Text style={styles.cardDesc}>Manually enter patient details</Text>
        </TouchableOpacity>

        {/* View Patient History Button */}
        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => navigation.navigate("HistoryScreen")}
        >
          <Text style={styles.historyButtonText}>📁 View Patient History</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  header: { padding: 24, marginTop: 20 },
  title: { fontSize: 32, fontWeight: "bold", color: "#111827" },
  subtitle: { fontSize: 16, color: "#6B7280", marginTop: 4 },
  buttonContainer: { padding: 20, gap: 16 },
  card: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 8,
  },
  cardDesc: { fontSize: 14, color: "#4B5563" },

  // Styles for the new History button
  historyButton: {
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  historyButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
  },
});
