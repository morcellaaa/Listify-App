import React from "react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import {
  StyleSheet,
  View,
  TouchableOpacity,
  TextInput as RNTextInput,
} from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import Button from "@/components/ui/button";
import TextInput from "@/components/ui/text-input";
import { isClerkAPIResponseError, useSignIn, useSSO } from "@clerk/clerk-expo";
import { ClerkAPIError } from "@clerk/types";
import * as WebBrowser from "expo-web-browser";
import { useWarmUpBrowser } from "@/hooks/useWarmUpBrowser";
import * as AuthSession from "expo-auth-session";
import { Ionicons } from "@expo/vector-icons";

WebBrowser.maybeCompleteAuthSession();

export default function SignInEmail() {
  useWarmUpBrowser();
  const { startSSOFlow } = useSSO();
  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSigningIn, setIsSigningIn] = React.useState(false);
  const [errors, setErrors] = React.useState<ClerkAPIError[]>([]);

  const onSignInPress = React.useCallback(async () => {
    if (!isLoaded) return;
    if (process.env.EXPO_OS === "ios") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setIsSigningIn(true);
    setErrors([]);
    try {
      const signInAttempt = await signIn.create({
        identifier: emailAddress,
        password,
      });
      if (signInAttempt.status === "complete") {
        await setActive({ session: signInAttempt.createdSessionId });
        router.replace("/(index)");
      } else {
        console.error(JSON.stringify(signInAttempt, null, 2));
      }
    } catch (err) {
      if (isClerkAPIResponseError(err)) setErrors(err.errors);
      console.error(JSON.stringify(err, null, 2));
    } finally {
      setIsSigningIn(false);
    }
  }, [isLoaded, signIn, emailAddress, password, setActive]);

  return (
    <BodyScrollView contentContainerStyle={styles.container}>
      <View style={styles.formSection}>
        <TextInput
          autoCapitalize="none"
          value={emailAddress}
          label="Email"
          keyboardType="email-address"
          placeholder="Enter your email"
          onChangeText={setEmailAddress}
        />

        <View style={{ position: "relative" }}>
          <TextInput
            value={password}
            label="Password"
            placeholder="Enter your password"
            secureTextEntry={!showPassword}
            onChangeText={setPassword}
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={{
              position: "absolute",
              right: 12,
              top: 40,
            }}
          >
            <Ionicons
              name={showPassword ? "eye-off" : "eye"}
              size={22}
              color="#736a6eff"
            />
          </TouchableOpacity>
        </View>

        {errors.map((error) => (
          <ThemedText key={error.longMessage} style={styles.errorText}>
            {error.longMessage}
          </ThemedText>
        ))}

        <Button
          onPress={onSignInPress}
          loading={isSigningIn}
          disabled={!emailAddress || !password || isSigningIn}
          style={styles.signInButton}
        >
          Sign in
        </Button>
      </View>

      <View style={styles.footer}>
        <View style={styles.footerSection}>
          <ThemedText style={styles.footerText}>
            Don't have an account?
          </ThemedText>
          <Button onPress={() => router.push("/sign-up")} variant="ghost">
            Sign up
          </Button>
        </View>

        <View style={styles.footerSection}>
          <ThemedText style={styles.footerText}>Forgot password?</ThemedText>
          <Button
            onPress={() => router.push("/reset-password")}
            variant="ghost"
          >
            Reset password
          </Button>
        </View>
      </View>
    </BodyScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    gap: 32,
  },
  formSection: {
    gap: 16,
  },
  errorText: {
    color: "red",
    marginBottom: 8,
  },
  signInButton: {
    marginTop: 8,
  },
  footer: {
    gap: 24,
  },
  footerSection: {
    alignItems: "center",
  },
  footerText: {
    color: "gray",
  },
});
