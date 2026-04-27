import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";

import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BusinessCard } from "@/components/BusinessCard";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import type { Business, BusinessPhoto } from "@/lib/types";
import { getBusinessImageUrl } from "@/lib/storageUrls";

export default function ExploreScreen() {
  const { session, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<Business[]>([]);
  const [photoIndex, setPhotoIndex] = useState<Record<string, string>>({});
  const [error, setError] = useState<string>("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setError("");
      const { data, error } = await supabase
        .from("businesses")
        .select("*")
        .order("featured", { ascending: false })
        .order("name", { ascending: true })
        .limit(30);

      if (!mounted) return;
      if (error) setError(error.message);
      const businesses = (data ?? []) as Business[];
      setItems(businesses);

      const ids = businesses.map((b) => b.id);
      if (ids.length > 0) {
        const { data: photos } = await supabase
          .from("business_photos")
          .select("business_id,storage_path,sort_order")
          .in("business_id", ids)
          .order("sort_order", { ascending: true });

        const first: Record<string, string> = {};
        (photos ?? []).forEach((p) => {
          const row = p as Pick<BusinessPhoto, "business_id" | "storage_path">;
          if (!first[row.business_id]) first[row.business_id] = row.storage_path;
        });
        setPhotoIndex(first);
      }
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#DCF2F5", dark: "#003D47" }}
      headerImage={<View style={{ height: 120 }} />}
    >
      <ThemedView style={styles.headerRow}>
        <ThemedText type="title">Directory</ThemedText>
        {!authLoading && !session ? (
          <Pressable onPress={() => router.push("/sign-in")} style={styles.signInBtn}>
            <ThemedText style={styles.signInText}>Sign in</ThemedText>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => supabase.auth.signOut()}
            style={[styles.signInBtn, { backgroundColor: "#FFF0EE", borderColor: "#FFD0C8" }]}
          >
            <ThemedText style={[styles.signInText, { color: "#E8543A" }]}>Sign out</ThemedText>
          </Pressable>
        )}
      </ThemedView>

      {loading ? (
        <View style={{ paddingVertical: 30 }}>
          <ActivityIndicator />
        </View>
      ) : error ? (
        <ThemedText style={{ color: "#E8543A" }}>
          Supabase error: {error}
        </ThemedText>
      ) : (
        <View style={{ gap: 10 }}>
          {items.map((b) => {
            const path = photoIndex[b.id];
            const imageUrl = path ? getBusinessImageUrl(path) : null;
            return (
              <BusinessCard
                key={b.id}
                business={b}
                imageUrl={imageUrl}
                onPress={() => router.push(`/business/${b.id}`)}
              />
            );
          })}
        </View>
      )}
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  signInBtn: {
    backgroundColor: "#005F6B",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(0,95,107,0.25)",
  },
  signInText: { color: "white", fontWeight: "800" },
});
