import { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { Stack, router } from "expo-router";
import * as ImagePicker from "expo-image-picker";

import { ThemedText } from "@/components/themed-text";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

type PickedImage = { uri: string };

async function uploadImageToSupabase(params: {
  ownerId: string;
  businessId: string;
  uri: string;
  sortOrder: number;
}) {
  const { ownerId, businessId, uri, sortOrder } = params;

  const ext = uri.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${ownerId}/${businessId}/${Date.now()}-${sortOrder}.${ext}`;

  const resp = await fetch(uri);
  const blob = await resp.blob();

  const { error: uploadError } = await supabase.storage
    .from("business-images")
    .upload(path, blob, {
      contentType: blob.type || "image/jpeg",
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { error: rowError } = await supabase.from("business_photos").insert({
    business_id: businessId,
    storage_path: path,
    sort_order: sortOrder,
  });

  if (rowError) throw rowError;

  return path;
}

export default function ManageBusiness() {
  const { session } = useAuth();
  const ownerId = session?.user?.id ?? null;

  const [form, setForm] = useState({
    name: "",
    type: "",
    location: "",
    description: "",
    price_range: "",
    contact: "",
    website: "",
    badge: "",
  });
  const [images, setImages] = useState<PickedImage[]>([]);
  const [saving, setSaving] = useState(false);

  const canSave = useMemo(() => {
    return !!ownerId && !!form.name.trim() && !!form.type.trim() && !!form.location.trim();
  }, [ownerId, form.name, form.type, form.location]);

  const pickImages = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission needed", "Please allow photo library access to upload photos.");
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.85,
      allowsMultipleSelection: true,
      selectionLimit: 6,
    });
    if (res.canceled) return;
    setImages(res.assets.map((a) => ({ uri: a.uri })));
  };

  const onCreate = async () => {
    if (!ownerId) {
      Alert.alert("Sign in required", "Please sign in to create a listing.");
      return;
    }
    if (!canSave) return;
    setSaving(true);
    try {
      const { data: inserted, error } = await supabase
        .from("businesses")
        .insert({
          owner_id: ownerId,
          name: form.name.trim(),
          type: form.type.trim(),
          location: form.location.trim(),
          description: form.description.trim(),
          price_range: form.price_range.trim() || null,
          contact: form.contact.trim() || null,
          website: form.website.trim() || null,
          badge: form.badge.trim() || null,
          featured: false,
        })
        .select("id")
        .single();

      if (error) throw error;
      const businessId = inserted.id as string;

      // Upload images (best effort)
      for (let i = 0; i < images.length; i++) {
        await uploadImageToSupabase({
          ownerId,
          businessId,
          uri: images[i].uri,
          sortOrder: i,
        });
      }

      Alert.alert("Created", "Your business listing was created.");
      router.back();
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "Failed to create business.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: "Create listing" }} />
      <ScrollView contentContainerStyle={styles.container}>
        <ThemedText type="title">Create a listing</ThemedText>
        <ThemedText style={{ opacity: 0.7 }}>
          This will be owned by your account and editable later.
        </ThemedText>

        <View style={styles.group}>
          <ThemedText type="defaultSemiBold">Name *</ThemedText>
          <TextInput value={form.name} onChangeText={(v) => setForm((f) => ({ ...f, name: v }))} style={styles.input} />
        </View>
        <View style={styles.group}>
          <ThemedText type="defaultSemiBold">Type *</ThemedText>
          <TextInput value={form.type} onChangeText={(v) => setForm((f) => ({ ...f, type: v }))} style={styles.input} placeholder="Hotel, Restaurant, Activity…" />
        </View>
        <View style={styles.group}>
          <ThemedText type="defaultSemiBold">Location *</ThemedText>
          <TextInput value={form.location} onChangeText={(v) => setForm((f) => ({ ...f, location: v }))} style={styles.input} placeholder="Grand Baie, North Mauritius" />
        </View>
        <View style={styles.group}>
          <ThemedText type="defaultSemiBold">Description</ThemedText>
          <TextInput
            value={form.description}
            onChangeText={(v) => setForm((f) => ({ ...f, description: v }))}
            style={[styles.input, { height: 100 }]}
            multiline
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.group, { flex: 1 }]}>
            <ThemedText type="defaultSemiBold">Price range</ThemedText>
            <TextInput value={form.price_range} onChangeText={(v) => setForm((f) => ({ ...f, price_range: v }))} style={styles.input} placeholder="MUR 400–800" />
          </View>
          <View style={[styles.group, { flex: 1 }]}>
            <ThemedText type="defaultSemiBold">Badge</ThemedText>
            <TextInput value={form.badge} onChangeText={(v) => setForm((f) => ({ ...f, badge: v }))} style={styles.input} placeholder="Local favourite" />
          </View>
        </View>

        <View style={styles.group}>
          <ThemedText type="defaultSemiBold">Contact</ThemedText>
          <TextInput value={form.contact} onChangeText={(v) => setForm((f) => ({ ...f, contact: v }))} style={styles.input} placeholder="+230 … / email@…" />
        </View>
        <View style={styles.group}>
          <ThemedText type="defaultSemiBold">Website</ThemedText>
          <TextInput value={form.website} onChangeText={(v) => setForm((f) => ({ ...f, website: v }))} style={styles.input} placeholder="https://…" autoCapitalize="none" />
        </View>

        <View style={styles.group}>
          <ThemedText type="defaultSemiBold">Photos</ThemedText>
          <Pressable onPress={pickImages} style={styles.secondaryBtn}>
            <ThemedText style={styles.secondaryText}>
              {images.length ? `Change photos (${images.length})` : "Pick photos"}
            </ThemedText>
          </Pressable>
          <ThemedText style={{ opacity: 0.65, marginTop: 6 }}>
            Photos upload to Supabase Storage bucket `business-images`.
          </ThemedText>
        </View>

        <Pressable
          onPress={onCreate}
          disabled={!canSave || saving}
          style={({ pressed }) => [
            styles.primaryBtn,
            (!canSave || saving) && { opacity: 0.5 },
            pressed && !saving && { transform: [{ scale: 0.99 }] },
          ]}
        >
          <ThemedText style={styles.primaryText}>
            {saving ? "Creating…" : "Create listing"}
          </ThemedText>
        </Pressable>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18, gap: 10 },
  group: { gap: 6, marginTop: 10 },
  row: { flexDirection: "row", gap: 10 },
  input: {
    borderWidth: 1,
    borderColor: "rgba(226,217,205,1)",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "white",
    fontSize: 16,
  },
  primaryBtn: {
    marginTop: 14,
    backgroundColor: "#005F6B",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryText: { color: "white", fontWeight: "900", fontSize: 16 },
  secondaryBtn: {
    backgroundColor: "rgba(220,242,245,1)",
    borderWidth: 1,
    borderColor: "rgba(0,95,107,0.22)",
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },
  secondaryText: { color: "#005F6B", fontWeight: "900" },
});

