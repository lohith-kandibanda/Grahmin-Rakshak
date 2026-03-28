import React, { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Import our actual screens
import { TextScreen } from "./src/screens/TextScreen";
import { MapScreen } from "./src/screens/MapScreen";
import { HistoryScreen } from "./src/screens/HistoryScreen";
import { VoiceScreen } from "./src/screens/VoiceScreen";
import { ResultsScreen } from "./src/screens/ResultsScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { CameraScreen } from "./src/screens/CameraScreen";
import { View, Text, StyleSheet } from "react-native";

// Import the database initializer
import { initDB } from "./src/database/db";

// Define the navigation stack
const Stack = createNativeStackNavigator();

export default function App() {
  // Run this once when the app starts to set up the offline database
  useEffect(() => {
    initDB();
  }, []);

  return (
    <NavigationContainer>
      {/* headerShown: false removes the default ugly top header bar */}
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={HomeScreen} />

        {/* Real Routes */}
        <Stack.Screen name="CameraScreen" component={CameraScreen} />
        <Stack.Screen name="ResultsScreen" component={ResultsScreen} />
        <Stack.Screen name="TextScreen" component={TextScreen} />
        <Stack.Screen name="VoiceScreen" component={VoiceScreen} />
        <Stack.Screen name="MapScreen" component={MapScreen} />
        <Stack.Screen name="HistoryScreen" component={HistoryScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// Keeping your placeholder styles just in case you need them later!
const styles = StyleSheet.create({
  placeholderContainer: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
  },
});
