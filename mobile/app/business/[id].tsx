import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import * as Linking from "expo-linking";

import { ThemedText } from "@/components/themed-text";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { getBusinessImageUrl } from "@/lib/storageUrls";
import type { Business, BusinessPhoto } from "@/lib/types";

export default function BusinessDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const [loading, setLoading] = useState(true);
  const [business, setBusiness] = useState<Business | null>(null);
  const [photos, setPhotos] = useState<BusinessPhoto[]>([]);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!id) return;
      setLoading(true);
      setError("");

      const { data: b, error: bErr } = await supabase
        .from("businesses")
        .select("*")
        .eq("id", id)
        .single();

      if (!mounted) return;
      if (bErr) {
        setError(bErr.message);
        setLoading(false);
        return;
      }
      setBusiness(b as Business);

      if (session?.user?.id) {
        const { data: fav } = await supabase
          .from("favorites")
          .select("business_id")
          .eq("user_id", session.user.id)
          .eq("business_id", id)
          .maybeSingle();
        if (!mounted) return;
        setSaved(!!fav);
      }

      const { data: p, error: pErr } = await supabase
        .from("business_photos")
        .select("*")
        .eq("business_id", id)
        .order("sort_order", { ascending: true });

      if (!mounted) return;
      if (pErr) setError(pErr.message);
      setPhotos((p ?? []) as BusinessPhoto[]);
      setLoading(false);
    })();

    return () => {
      mounted = false;
    };
  }, [id, session?.user?.id]);

  const firstPhotoUrl = useMemo(() => {
    const p = photos.find(Boolean);
    if (!p) return null;
    // If you seeded placeholder paths, these won’t resolve until you upload real files.
    return getBusinessImageUrl(p.storage_path);
  }, [photos]);

  const toggleFavorite = async () => {
    if (!session?.user?.id || !id) return;
    setSaving(true);
    try {
      if (saved) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", session.user.id)
          .eq("business_id", id);
        if (!error) setSaved(false);
      } else {
        const { error } = await supabase
          .from("favorites")
          .insert({ user_id: session.user.id, business_id: id });
        if (!error) setSaved(true);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: business?.name ?? "Business" }} />
      <ScrollView contentContainerStyle={styles.container}>
        {loading ? (
          <View style={{ paddingVertical: 30 }}>
            <ActivityIndicator />
          </View>
        ) : error ? (
          <ThemedText style={{ color: "#E8543A" }}>Error: {error}</ThemedText>
        ) : !business ? (
          <ThemedText>Not found.</ThemedText>
        ) : (
          <>
            <View style={styles.hero}>
              <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <ThemedText type="title">{business.name}</ThemedText>
                  <ThemedText style={styles.meta}>
                    {business.type} · {business.location}
                  </ThemedText>
                </View>
                {session ? (
                  <Pressable
                    onPress={toggleFavorite}
                    disabled={saving}
                    style={[
                      styles.saveBtn,
                      saved && styles.saveBtnOn,
                      saving && { opacity: 0.6 },
                    ]}
                  >
                    <ThemedText style={[styles.saveText, saved && styles.saveTextOn]}>
                      {saved ? "Saved" : "Save"}
                    </ThemedText>
                  </Pressable>
                ) : null}
              </View>
              {business.badge ? (
                <View style={styles.badge}>
                  <ThemedText style={styles.badgeText}>{business.badge}</ThemedText>
                </View>
              ) : null}
            </View>

            <ThemedText style={styles.desc}>{business.description}</ThemedText>

            <View style={styles.actions}>
              <Pressable
                onPress={() =>
                  Linking.openURL(
                    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${business.name} ${business.location}`
                    )}`
                  )
                }
                style={styles.actionBtn}
              >
                <ThemedText style={styles.actionText}>Maps</ThemedText>
              </Pressable>
              {business.website ? (
                <Pressable
                  onPress={() => Linking.openURL(business.website!)}
                  style={[styles.actionBtn, { backgroundColor: "rgba(220,242,245,1)" }]}
                >
                  <ThemedText style={[styles.actionText, { color: "#005F6B" }]}>Website</ThemedText>
                </Pressable>
              ) : null}
            </View>

            <View style={{ height: 16 }} />
            <ThemedText style={{ opacity: 0.7 }}>
              Photos: {photos.length} {firstPhotoUrl ? "" : "(upload needed to display)"}
            </ThemedText>
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18, gap: 10 },
  hero: { gap: 6 },
  meta: { opacity: 0.7 },
  saveBtn: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "rgba(226,217,205,1)",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    height: 42,
  },
  saveBtnOn: {
    backgroundColor: "rgba(253,243,220,1)",
    borderColor: "rgba(212,168,67,0.5)",
  },
  saveText: { fontWeight: "900", color: "#546E7A" },
  saveTextOn: { color: "#D4A843" },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(220,242,245,1)",
    borderColor: "rgba(0,95,107,0.18)",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: 2,
  },
  badgeText: { color: "#005F6B", fontWeight: "800" },
  desc: { lineHeight: 20, opacity: 0.85, marginTop: 4 },
  actions: { flexDirection: "row", gap: 10, marginTop: 8 },
  actionBtn: {
    flex: 1,
    backgroundColor: "#005F6B",
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },
  actionText: { color: "white", fontWeight: "900" },
});

