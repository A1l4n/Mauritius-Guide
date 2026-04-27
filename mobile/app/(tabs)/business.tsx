import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";

import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export default function BusinessScreen() {
  const { session, loading } = useAuth();

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#DCF2F5", dark: "#1D3D47" }}
      headerImage={<View style={{ height: 120 }} />}
    >
      <ThemedView style={{ gap: 6 }}>
        <ThemedText type="title">For Business</ThemedText>
        <ThemedText style={{ opacity: 0.7 }}>
          Sign in to create and manage your listings.
        </ThemedText>
      </ThemedView>

      <View style={{ height: 12 }} />

      {!loading && !session ? (
        <Pressable onPress={() => router.push("/sign-in")} style={styles.primaryBtn}>
          <ThemedText style={styles.primaryText}>Sign in</ThemedText>
        </Pressable>
      ) : (
        <View style={{ gap: 10 }}>
          <View style={styles.card}>
            <ThemedText type="defaultSemiBold">Signed in</ThemedText>
            <ThemedText style={{ opacity: 0.75, marginTop: 4 }}>
              {session?.user.email ?? "Account"}
            </ThemedText>
          </View>
          <Pressable onPress={() => router.push("/business/manage")} style={styles.primaryBtn}>
            <ThemedText style={styles.primaryText}>Create a listing</ThemedText>
          </Pressable>
          <Pressable onPress={() => supabase.auth.signOut()} style={[styles.primaryBtn, styles.dangerBtn]}>
            <ThemedText style={[styles.primaryText, { color: "#E8543A" }]}>Sign out</ThemedText>
          </Pressable>
        </View>
      )}
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  primaryBtn: {
    backgroundColor: "#005F6B",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  primaryText: { color: "white", fontWeight: "900" },
  dangerBtn: { backgroundColor: "#FFF0EE", borderWidth: 1, borderColor: "#FFD0C8" },
  card: {
    borderWidth: 1,
    borderColor: "rgba(226,217,205,1)",
    borderRadius: 16,
    padding: 14,
    backgroundColor: "white",
  },
});

