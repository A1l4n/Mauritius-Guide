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

export default function SavedScreen() {
  const { session, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<Business[]>([]);
  const [photoIndex, setPhotoIndex] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (authLoading) return;
      if (!session) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");

      const { data: favs, error: fErr } = await supabase
        .from("favorites")
        .select("business_id")
        .eq("user_id", session.user.id);

      if (!mounted) return;
      if (fErr) {
        setError(fErr.message);
        setLoading(false);
        return;
      }

      const ids = (favs ?? []).map((r) => (r as { business_id: string }).business_id);
      if (ids.length === 0) {
        setItems([]);
        setLoading(false);
        return;
      }

      const { data: businesses, error: bErr } = await supabase
        .from("businesses")
        .select("*")
        .in("id", ids)
        .order("featured", { ascending: false })
        .order("name", { ascending: true });

      if (!mounted) return;
      if (bErr) setError(bErr.message);
      const list = (businesses ?? []) as Business[];
      setItems(list);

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

      setLoading(false);
    })();

    return () => {
      mounted = false;
    };
  }, [authLoading, session]);

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#FDF3DC", dark: "#1D3D47" }}
      headerImage={<View style={{ height: 120 }} />}
    >
      <ThemedView style={styles.header}>
        <ThemedText type="title">Saved</ThemedText>
      </ThemedView>

      {!authLoading && !session ? (
        <View style={{ gap: 10 }}>
          <ThemedText style={{ opacity: 0.75 }}>
            Sign in to save and sync favorites across devices.
          </ThemedText>
          <Pressable onPress={() => router.push("/sign-in")} style={styles.primaryBtn}>
            <ThemedText style={styles.primaryText}>Sign in</ThemedText>
          </Pressable>
        </View>
      ) : loading ? (
        <View style={{ paddingVertical: 30 }}>
          <ActivityIndicator />
        </View>
      ) : error ? (
        <ThemedText style={{ color: "#E8543A" }}>Error: {error}</ThemedText>
      ) : items.length === 0 ? (
        <ThemedText style={{ opacity: 0.75 }}>
          No favorites yet. Save a business from the directory.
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
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  primaryBtn: {
    backgroundColor: "#005F6B",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  primaryText: { color: "white", fontWeight: "900" },
});

