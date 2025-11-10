import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

const { width } = Dimensions.get("window");

export default function LandingScreen() {
  const router = useRouter();

  return (
    <LinearGradient
      colors={["#FFDAE7", "#f8e7f4ff", "#f3deeeff", "#FFDAE7"]}
      start={{ x: 1, y: 0 }}
      end={{ x: 1, y: 1 }}
      locations={[0, 0.4, 0.7, 1]}
      style={styles.container}
    >
      {/* Tengah: gambar + teks */}
      <View style={styles.middleSection}>
        <Image
          source={require("@/assets/images/splash-icon.png")}
          style={styles.image}
        />
        <Text style={styles.title}>Never forget again</Text>
      </View>

      {/* Bawah: tombol + link */}
      <View style={styles.bottomSection}>
        <TouchableOpacity
          style={styles.getStartedButton}
          onPress={() => router.push("/(auth)/sign-up")}
        >
          <Text style={styles.getStartedText}>GET STARTED</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity
            onPress={() => router.push("/(auth)/sign-in-email")}
          >
            <Text style={styles.signInText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  middleSection: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: width * 0.74,  // ukurannya 50% dari lebar layar
    height: width * 0.5, // proporsional dengan lebar
    marginTop: 70,
    marginBottom: 0,
    resizeMode: "contain",
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    color: "#000",
    textAlign: "center",
    marginTop: 8,
  },
  bottomSection: {
    width: "100%",
    alignItems: "center",
    marginBottom: 100,
  },
  getStartedButton: {
    backgroundColor: "#C73572",
    paddingVertical: 14,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
    marginBottom: 18,
  },
  getStartedText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  footerText: {
    color: "#000",
    fontSize: 12,
  },
  signInText: {
    color: "#0088FF",
    fontSize: 12,
    fontWeight: "500",
  },
});
