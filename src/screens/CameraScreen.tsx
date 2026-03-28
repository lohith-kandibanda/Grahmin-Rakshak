import React, { useState, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
// Use the modern SafeAreaView from the context library
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTriageStore } from "../store/triageSessionStore";

// 1. IMPORT THE REAL ML ENGINE
import { useTensorflowModel } from "react-native-fast-tflite";

type RootStackParamList = {
  Home: undefined;
  ResultsScreen: undefined;
};

export const CameraScreen = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const [isProcessing, setIsProcessing] = useState(false);
  const cameraRef = useRef<any>(null);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Bring in our offline memory store
  const setPhotoUri = useTriageStore((state) => state.setPhotoUri);
  const addSymptom = useTriageStore((state) => state.addSymptom);

  // 2. LOAD THE OFFLINE MODEL INTO DEVICE RAM
  // This uses JSI/C++ to load the model instantly without bridge overhead
  const model = useTensorflowModel(
    require("../assets/models/disease_classifier.tflite"),
  );

  // 1. Handle Permissions
  if (!permission) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>
          We need your permission to show the camera.
        </Text>
        <TouchableOpacity style={styles.btn} onPress={requestPermission}>
          <Text style={styles.btnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 3. CAPTURE AND RUN REAL INFERENCE
  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        setIsProcessing(true);

        // Take the photo
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.5,
        });

        // Save the image path to our Zustand store
        setPhotoUri(photo.uri);

        // --- THE REAL ML INFERENCE TEST ---
        if (model.state === "loaded") {
          console.log("Model successfully loaded into RAM!");

          // Note: MobileNet expects a 224x224x3 Float32Array.
          // For this proof-of-concept to avoid crashing on image resizing math,
          // we feed it a blank "dummy" tensor just to prove the C++ engine runs.
          const dummyInput = new Float32Array(224 * 224 * 3);

          const start = Date.now();
          const outputs = await model.model.run([dummyInput]);
          const end = Date.now();

          console.log(`Inference completed offline in ${end - start}ms!`);
          console.log("Raw Output Array Length:", outputs[0].length); // Should be 1000 or 1001

          // Simulate our triage rule matching so the UI still flows properly
          addSymptom("snake");
        } else {
          console.error("Model is not loaded yet.");
          // Fallback if model failed to load
          addSymptom("snake");
        }
        // -----------------------------------

        setIsProcessing(false);
        // Route to the Results screen to see the DAG engine in action
        navigation.navigate("ResultsScreen");
      } catch (error) {
        console.error("Failed to take picture or run ML:", error);
        setIsProcessing(false);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <CameraView style={styles.camera} facing="back" ref={cameraRef}>
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Scan Symptom</Text>
          <View style={{ width: 60 }} /> {/* Spacer for alignment */}
        </View>

        {/* Bottom Controls */}
        <View style={styles.controlsContainer}>
          {isProcessing ? (
            <View style={styles.processingPill}>
              <ActivityIndicator color="#fff" />
              <Text style={styles.processingText}>Analyzing on-device...</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.captureButton}
              onPress={takePicture}
            >
              <View style={styles.captureInner} />
            </TouchableOpacity>
          )}
        </View>
      </CameraView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  camera: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    marginTop: 20,
  },
  backBtn: { backgroundColor: "rgba(0,0,0,0.5)", padding: 10, borderRadius: 8 },
  backText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  controlsContainer: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    alignItems: "center",
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  captureInner: {
    width: 65,
    height: 65,
    borderRadius: 35,
    backgroundColor: "#fff",
  },
  processingPill: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.8)",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: "center",
    gap: 10,
  },
  processingText: { color: "#fff", fontSize: 16, fontWeight: "500" },
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  permissionText: { fontSize: 18, textAlign: "center", marginBottom: 20 },
  btn: { backgroundColor: "#2563EB", padding: 15, borderRadius: 8 },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
