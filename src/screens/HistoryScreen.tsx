import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as SQLite from "expo-sqlite";

type RootStackParamList = {
  Home: undefined;
};

// Define the shape of our database rows
interface TriageRecord {
  id: number;
  timestamp: string;
  symptoms: string;
  severity: string;
  condition: string;
  action: string;
}

export const HistoryScreen = () => {
  const [history, setHistory] = useState<TriageRecord[]>([]);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // This hook lets us know if the user just navigated to this screen
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      loadHistory();
    }
  }, [isFocused]);

  const loadHistory = () => {
    try {
      // Open the offline database
      const db = SQLite.openDatabaseSync("gramin_rakshak.db");

      // Fetch all records, newest first
      const result = db.getAllSync<TriageRecord>(
        "SELECT * FROM triage_history ORDER BY id DESC"
      );

      setHistory(result);
    } catch (error) {
      console.error("Failed to load history:", error);
    }
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return (
      date.toLocaleDateString() +
      " at " +
      date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "High":
        return "#FEE2E2"; // Light Red
      case "Moderate":
        return "#FEF3C7"; // Light Orange
      case "Low":
        return "#DCFCE7"; // Light Green
      default:
        return "#F3F4F6"; // Light Gray
    }
  };

  const getSeverityTextColor = (severity: string) => {
    switch (severity) {
      case "High":
        return "#DC2626";
      case "Moderate":
        return "#D97706";
      case "Low":
        return "#16A34A";
      default:
        return "#4B5563";
    }
  };

  // How each individual patient record looks
  const renderItem = ({ item }: { item: TriageRecord }) => (
    <View
      style={[
        styles.card,
        { borderLeftColor: getSeverityTextColor(item.severity) },
      ]}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.dateText}>{formatDate(item.timestamp)}</Text>
        <View
          style={[
            styles.badge,
            { backgroundColor: getSeverityColor(item.severity) },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              { color: getSeverityTextColor(item.severity) },
            ]}
          >
            {item.severity} Risk
          </Text>
        </View>
      </View>

      <Text style={styles.conditionText}>
        {item.condition !== "Unknown"
          ? `Suspected: ${item.condition}`
          : "Symptoms Monitored"}
      </Text>

      <Text style={styles.symptomsText} numberOfLines={2}>
        <Text style={{ fontWeight: "600" }}>Symptoms:</Text> {item.symptoms}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Patient History</Text>
        <View style={{ width: 60 }} />
      </View>

      {history.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No patients logged yet.</Text>
          <Text style={styles.emptySubText}>
            Triage records will appear here securely.
          </Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  backBtn: { padding: 8 },
  backText: { color: "#4F46E5", fontSize: 16, fontWeight: "600" },
  headerTitle: { color: "#111827", fontSize: 18, fontWeight: "bold" },

  listContainer: { padding: 16, gap: 12 },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  dateText: { fontSize: 14, color: "#6B7280", fontWeight: "500" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 12, fontWeight: "bold", textTransform: "uppercase" },
  conditionText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  symptomsText: { fontSize: 14, color: "#4B5563", lineHeight: 20 },

  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  emptySubText: { fontSize: 14, color: "#9CA3AF", textAlign: "center" },
});
