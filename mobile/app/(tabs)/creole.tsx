import { useMemo, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

const PHRASES = [
  { en: "Hello / Good morning", cr: "Bonzour", pron: "bohn-zhoor", cat: "Greetings" },
  { en: "Good evening", cr: "Bonswar", pron: "bohn-swahr", cat: "Greetings" },
  { en: "How are you?", cr: "Koter?", pron: "koh-tehr", cat: "Greetings" },
  { en: "Fine, thank you", cr: "Mo byen, mersi", pron: "mo byan, mair-see", cat: "Greetings" },
  { en: "Thank you", cr: "Mersi", pron: "mair-see", cat: "Essentials" },
  { en: "Please", cr: "Silvouple", pron: "sil-voo-play", cat: "Essentials" },
  { en: "Excuse me / Sorry", cr: "Pardon", pron: "par-dohn", cat: "Essentials" },
  { en: "Yes / No", cr: "Wi / Non", pron: "wee / nohn", cat: "Essentials" },
  { en: "Where is...?", cr: "Kot ete...?", pron: "koht eh-teh", cat: "Navigation" },
  { en: "How much?", cr: "Konbyen?", pron: "kohn-byan", cat: "Shopping" },
  { en: "Water", cr: "Dilo", pron: "dee-loh", cat: "Food & Drink" },
  { en: "Help!", cr: "Ed mwa!", pron: "ehd mwah", cat: "Emergency" },
];

export default function CreoleScreen() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");

  const categories = useMemo(() => ["All", ...Array.from(new Set(PHRASES.map((p) => p.cat)))], []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PHRASES.filter((p) => (cat === "All" ? true : p.cat === cat)).filter((p) => {
      if (!q) return true;
      return p.en.toLowerCase().includes(q) || p.cr.toLowerCase().includes(q);
    });
  }, [query, cat]);

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#DCF2F5", dark: "#1D3D47" }}
      headerImage={<View style={{ height: 120 }} />}
    >
      <ThemedView style={styles.header}>
        <ThemedText type="title">Creole</ThemedText>
        <ThemedText style={{ opacity: 0.7 }}>Quick phrases for Mauritius</ThemedText>
      </ThemedView>

      <View style={styles.search}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search phrases…"
          style={styles.input}
          autoCapitalize="none"
        />
        {query ? (
          <Pressable onPress={() => setQuery("")} style={styles.clearBtn}>
            <ThemedText style={{ fontWeight: "900" }}>✕</ThemedText>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.cats}>
        {categories.map((c) => (
          <Pressable
            key={c}
            onPress={() => setCat(c)}
            style={[styles.pill, cat === c && styles.pillOn]}
          >
            <ThemedText style={[styles.pillText, cat === c && styles.pillTextOn]}>
              {c}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      <View style={{ gap: 10 }}>
        {filtered.map((p) => (
          <View key={p.en + p.cr} style={styles.card}>
            <ThemedText style={{ opacity: 0.7 }}>{p.en}</ThemedText>
            <ThemedText type="defaultSemiBold" style={{ fontSize: 18, marginTop: 2 }}>
              {p.cr}
            </ThemedText>
            <ThemedText style={{ color: "#E8543A", marginTop: 2 }}>/{p.pron}/</ThemedText>
          </View>
        ))}
      </View>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  header: { gap: 4, marginBottom: 6 },
  search: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(226,217,205,1)",
    borderRadius: 14,
    paddingHorizontal: 12,
    backgroundColor: "white",
    marginBottom: 12,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 16 },
  clearBtn: { paddingHorizontal: 8, paddingVertical: 8, opacity: 0.7 },
  cats: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  pill: {
    borderWidth: 1,
    borderColor: "rgba(226,217,205,1)",
    backgroundColor: "white",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  pillOn: { backgroundColor: "#005F6B", borderColor: "#005F6B" },
  pillText: { fontWeight: "800", opacity: 0.75 },
  pillTextOn: { color: "white", opacity: 1 },
  card: {
    borderWidth: 1,
    borderColor: "rgba(226,217,205,1)",
    borderRadius: 16,
    padding: 14,
    backgroundColor: "white",
  },
});

