import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { supabase } from "@/lib/supabase";
import type { Deal } from "@/lib/types";

export default function DealsScreen() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<Deal[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setError("");
      const { data, error } = await supabase
        .from("deals")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(50);

      if (!mounted) return;
      if (error) setError(error.message);
      setItems((data ?? []) as Deal[]);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#FFF0EE", dark: "#1D3D47" }}
      headerImage={<View style={{ height: 120 }} />}
    >
      <ThemedView style={styles.header}>
        <ThemedText type="title">Deals</ThemedText>
        <ThemedText style={{ opacity: 0.7 }}>Active discounts</ThemedText>
      </ThemedView>

      {loading ? (
        <View style={{ paddingVertical: 30 }}>
          <ActivityIndicator />
        </View>
      ) : error ? (
        <ThemedText style={{ color: "#E8543A" }}>Error: {error}</ThemedText>
      ) : (
        <View style={{ gap: 10 }}>
          {items.map((d) => (
            <View key={d.id} style={styles.card}>
              <ThemedText type="defaultSemiBold" style={{ fontSize: 16 }}>
                {d.category ?? "Deal"}
              </ThemedText>
              <ThemedText style={{ marginTop: 4 }}>{d.offer}</ThemedText>
              <ThemedText style={{ opacity: 0.7, marginTop: 6 }}>
                {d.when_text ? `When: ${d.when_text} · ` : ""}{d.code ? `Code: ${d.code}` : ""}
              </ThemedText>
              {d.affiliate_code ? (
                <ThemedText style={{ opacity: 0.7, marginTop: 6 }}>
                  Affiliate: {d.affiliate_code}
                </ThemedText>
              ) : null}
            </View>
          ))}
        </View>
      )}
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  header: { gap: 4, marginBottom: 4 },
  card: {
    borderWidth: 1,
    borderColor: "rgba(226,217,205,1)",
    borderRadius: 16,
    padding: 14,
    backgroundColor: "white",
  },
});

