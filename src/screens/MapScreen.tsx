import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Mapbox from "@rnmapbox/maps";
import { useNavigation } from "@react-navigation/native";

// ⚠️ IMPORTANT: Replace this with your actual free Mapbox Public Token
Mapbox.setAccessToken(
  "pk.eyJ1IjoieW91cm5hbWUiLCJhIjoiY2x4eHh4eHh4eHh4eHh4eHh4eHh4eHh4In0.xxxxxxxxx"
);

export const MapScreen = () => {
  const navigation = useNavigation();
  const [offlineDownloaded, setOfflineDownloaded] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  // Mock Coordinates for a Rural Village and nearby PHC
  const userLocation = [77.5946, 12.9716]; // Longitude, Latitude
  const phcLocation = [77.6046, 12.9816];

  // In a real app, this runs when the health worker first installs the app on Wi-Fi
  const downloadOfflineMap = async () => {
    try {
      const packName = "district_map_pack";

      // Define the geographic bounds for the offline map
      const bounds = {
        ne: [77.65, 13.0],
        sw: [77.55, 12.95],
      };

      Mapbox.offlineManager.createPack(
        {
          name: packName,
          styleURL: Mapbox.StyleURL.Street,
          minZoom: 10,
          maxZoom: 15,
          bounds: [bounds.ne, bounds.sw],
        },
        (offlineRegion, status) => {
          setDownloadProgress(Math.round(status.percentage));
          if (status.percentage === 100) {
            setOfflineDownloaded(true);
            Alert.alert("Success", "District map downloaded for offline use.");
          }
        },
        (err) => {
          console.error("Error downloading map:", err);
        }
      );
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nearest PHC Locator</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* The Actual Offline Map */}
      <View style={styles.mapContainer}>
        <Mapbox.MapView
          style={styles.map}
          styleURL={Mapbox.StyleURL.Street}
          logoEnabled={false}
        >
          <Mapbox.Camera
            zoomLevel={13}
            centerCoordinate={userLocation}
            animationMode="flyTo"
            animationDuration={2000}
          />

          {/* User Location Marker (Blue) */}
          <Mapbox.PointAnnotation id="user" coordinate={userLocation}>
            <View style={styles.userMarker} />
          </Mapbox.PointAnnotation>

          {/* PHC Location Marker (Red Cross) */}
          <Mapbox.PointAnnotation id="phc" coordinate={phcLocation}>
            <View style={styles.phcMarker}>
              <Text style={styles.phcText}>🏥</Text>
            </View>
          </Mapbox.PointAnnotation>
        </Mapbox.MapView>
      </View>

      {/* Offline Management Panel */}
      <View style={styles.footer}>
        <Text style={styles.footerTitle}>Distance to PHC: ~2.4 km</Text>
        <Text style={styles.footerSub}>
          Hardware GPS Active. No network required.
        </Text>

        {!offlineDownloaded ? (
          <TouchableOpacity
            style={styles.downloadBtn}
            onPress={downloadOfflineMap}
          >
            <Text style={styles.downloadBtnText}>
              {downloadProgress > 0
                ? `Downloading... ${downloadProgress}%`
                : "📥 Pre-Download District Map (Requires Wi-Fi)"}
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.readyPill}>
            <Text style={styles.readyText}>✅ Map Available Offline</Text>
          </View>
        )}
      </View>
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
    backgroundColor: "#FFF",
    zIndex: 10,
  },
  backBtn: { padding: 8 },
  backText: { color: "#4F46E5", fontSize: 16, fontWeight: "600" },
  headerTitle: { color: "#111827", fontSize: 18, fontWeight: "bold" },

  mapContainer: { flex: 1, backgroundColor: "#E5E7EB" },
  map: { flex: 1 },

  userMarker: {
    height: 20,
    width: 20,
    backgroundColor: "#3B82F6",
    borderRadius: 10,
    borderColor: "#FFF",
    borderWidth: 3,
  },
  phcMarker: {
    height: 40,
    width: 40,
    backgroundColor: "#FFF",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  phcText: { fontSize: 20 },

  footer: {
    padding: 24,
    backgroundColor: "#FFF",
    borderTopWidth: 1,
    borderColor: "#E5E7EB",
  },
  footerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  footerSub: {
    fontSize: 14,
    color: "#059669",
    marginBottom: 16,
    fontWeight: "500",
  },

  downloadBtn: {
    backgroundColor: "#111827",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  downloadBtnText: { color: "#FFF", fontSize: 16, fontWeight: "600" },
  readyPill: {
    backgroundColor: "#DCFCE7",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#86EFAC",
  },
  readyText: { color: "#16A34A", fontSize: 16, fontWeight: "bold" },
});
