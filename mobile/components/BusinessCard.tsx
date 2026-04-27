import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";
import { ThemedText } from "@/components/themed-text";
import type { Business } from "@/lib/types";

export function BusinessCard({
  business,
  imageUrl,
  onPress,
}: {
  business: Pick<Business, "name" | "type" | "location" | "featured" | "badge">;
  imageUrl?: string | null;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.thumb}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.thumbImg} contentFit="cover" />
        ) : (
          <View style={styles.thumbFallback}>
            <ThemedText style={{ opacity: 0.6, fontWeight: "800" }}>No photo</ThemedText>
          </View>
        )}
        {business.featured ? (
          <View style={styles.featuredPill}>
            <ThemedText style={styles.featuredText}>Featured</ThemedText>
          </View>
        ) : null}
      </View>
      <ThemedText type="defaultSemiBold" style={styles.name}>
        {business.name}
      </ThemedText>
      <ThemedText style={styles.meta}>
        {business.type} · {business.location}
      </ThemedText>
      {business.badge ? (
        <View style={styles.badge}>
          <ThemedText style={styles.badgeText}>{business.badge}</ThemedText>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: "rgba(226,217,205,1)",
    borderRadius: 18,
    padding: 12,
    backgroundColor: "white",
    gap: 6,
  },
  pressed: { transform: [{ scale: 0.99 }], opacity: 0.95 },
  thumb: {
    height: 140,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "rgba(220,242,245,0.7)",
  },
  thumbImg: { width: "100%", height: "100%" },
  thumbFallback: { flex: 1, alignItems: "center", justifyContent: "center" },
  featuredPill: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(253,243,220,0.95)",
    borderColor: "rgba(212,168,67,0.45)",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  featuredText: { color: "#D4A843", fontWeight: "900", fontSize: 12 },
  name: { fontSize: 16 },
  meta: { opacity: 0.75 },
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
  badgeText: { color: "#005F6B", fontWeight: "800", fontSize: 12 },
});

