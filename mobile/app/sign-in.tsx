import { useState } from "react";
import { Alert, Pressable, StyleSheet, TextInput, View } from "react-native";
import { router } from "expo-router";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { supabase } from "@/lib/supabase";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSignIn = async () => {
    if (!email.trim() || !password) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        Alert.alert("Sign in failed", error.message);
        return;
      }
      router.back();
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.wrap}>
      <ThemedText type="title">Sign in</ThemedText>
      <ThemedText style={styles.sub}>
        Use your Supabase email/password account.
      </ThemedText>

      <View style={styles.form}>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          style={styles.input}
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          secureTextEntry
          style={styles.input}
        />
        <Pressable
          onPress={onSignIn}
          disabled={loading || !email.trim() || !password}
          style={({ pressed }) => [
            styles.button,
            (loading || !email.trim() || !password) && styles.buttonDisabled,
            pressed && !loading && styles.buttonPressed,
          ]}
        >
          <ThemedText type="defaultSemiBold" style={{ color: "white" }}>
            {loading ? "Signing in…" : "Sign in"}
          </ThemedText>
        </Pressable>

        <Pressable onPress={() => router.back()} style={styles.link}>
          <ThemedText style={styles.linkText}>Close</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 20, gap: 8 },
  sub: { opacity: 0.7 },
  form: { marginTop: 10, gap: 10 },
  input: {
    borderWidth: 1,
    borderColor: "rgba(120,120,120,0.35)",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#005F6B",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 6,
  },
  buttonPressed: { transform: [{ scale: 0.99 }], opacity: 0.95 },
  buttonDisabled: { opacity: 0.5 },
  link: { paddingVertical: 10, alignItems: "center" },
  linkText: { color: "#005F6B", fontWeight: "700" },
});

