
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";

import { Screen } from "@/components/ui/Screen";
import { Card } from "@/components/ui/Card";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { colors } from "@/constants/colors";
import { spacing, radius } from "@/constants/spacing";
import { journalService } from "@/services/journal/journalService";
import { JournalEntry, JournalMood } from "@/types/journal";

const moods: { name: JournalMood; emoji: string }[] = [
  { name: "Happy", emoji: "😊" },
  { name: "Calm", emoji: "🌿" },
  { name: "Grateful", emoji: "💛" },
  { name: "Sad", emoji: "🌧️" },
  { name: "Anxious", emoji: "🫧" },
  { name: "Angry", emoji: "🔥" },
  { name: "Excited", emoji: "✨" },
];

const backgrounds = [
  { name: "Cream", color: "#FFF8EB" },
  { name: "Lavender", color: "#F0E9F8" },
  { name: "Blush", color: "#FBEAE6" },
  { name: "Sage", color: "#EAF0E5" },
];

const stickers = ["🌷", "🦋", "⭐", "🌙", "💗", "🍓", "☁️", "✨"];

export default function NewJournalEntry() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [date, setDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [mood, setMood] = useState<JournalMood>("Calm");
  const [bulletPoints, setBulletPoints] = useState<string[]>([]);
  const [bulletInput, setBulletInput] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [background, setBackground] = useState("#FFF8EB");
  const [sticker, setSticker] = useState("🌷");
  const [frame, setFrame] = useState("Polaroid");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    journalService.getById(id).then((entry) => {
      if (!entry) {
        setError("This journal page could not be found.");
        setLoading(false);
        return;
      }

      setTitle(entry.title);
      setContent(entry.content);
      setDate(entry.date);
      setMood(entry.mood);
      setBulletPoints(entry.bulletPoints);
      setPhotos(entry.photos);
      setBackground(entry.decoration.background);
      setSticker(entry.decoration.sticker);
      setFrame(entry.decoration.frame);
      setLoading(false);
    }).catch(() => {
      setError("We couldn't open this page. Please try again.");
      setLoading(false);
    });
  }, [id]);

  const addBullet = () => {
    const value = bulletInput.trim();
    if (!value) return;

    setBulletPoints((previous) => [...previous, value]);
    setBulletInput("");
  };

  const addPhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Photo permission",
          "Please allow photo access to add memories to your journal."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        quality: 0.8,
      });

      if (!result.canceled) {
        setPhotos((previous) => [
          ...previous,
          ...result.assets.map((asset) => asset.uri),
        ]);
      }
    } catch {
      Alert.alert("Photo error", "We couldn't open your photo library.");
    }
  };

  const saveEntry = async () => {
    if (!title.trim() && !content.trim() && bulletPoints.length === 0 && photos.length === 0) {
      setError("Write something or add a photo before saving.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const now = new Date().toISOString();
      const existing = id ? await journalService.getById(id) : undefined;

      const entry: JournalEntry = {
        id: id ?? `${Date.now()}`,
        date,
        title: title.trim(),
        mood,
        content: content.trim(),
        bulletPoints,
        photos,
        decoration: {
          background,
          sticker,
          frame,
        },
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };

      await journalService.save(entry);

      router.replace({
        pathname: "/journal/[id]",
        params: { id: entry.id },
      });
    } catch {
      setError("Your page couldn't be saved. Your writing is still here. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Screen>
        <AppText>Opening your journal page...</AppText>
      </Screen>
    );
  }

  if (error && !id) {
    // The editor remains usable so the user can correct and retry.
  }

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()}>
          <AppText color={colors.primary} weight="semibold">
            ← Back
          </AppText>
        </Pressable>
        <AppText weight="semibold">
          {id ? "Edit memory" : "New memory"}
        </AppText>
      </View>

      <View style={styles.heading}>
        <AppText variant="display" weight="bold">
          Dear Diary 🌷
        </AppText>
        <AppText color={colors.textSecondary}>
          This page belongs entirely to you.
        </AppText>
      </View>

      <Card>
        <AppText weight="semibold">Date</AppText>
        <TextInput
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          style={styles.input}
        />

        <AppText weight="semibold">Give this memory a title</AppText>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="A little moment worth remembering..."
          style={styles.input}
          maxLength={100}
        />

        <AppText weight="semibold">How are you feeling?</AppText>
        <View style={styles.moodGrid}>
          {moods.map((item) => (
            <Pressable
              key={item.name}
              onPress={() => setMood(item.name)}
              style={[
                styles.moodChip,
                mood === item.name && styles.selectedMood,
              ]}
            >
              <AppText>{item.emoji} {item.name}</AppText>
            </Pressable>
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="heading" weight="bold">
          Your thoughts 💌
        </AppText>
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="Start writing... What happened today? What made you smile? What is on your mind?"
          multiline
          textAlignVertical="top"
          style={styles.writingArea}
        />
        <AppText color={colors.textSecondary} variant="caption">
          There are no rules here. Write as much or as little as you like.
        </AppText>
      </Card>

      <Card>
        <AppText variant="heading" weight="bold">
          Little highlights ✨
        </AppText>
        {bulletPoints.map((point, index) => (
          <Pressable
            key={`${index}-${point}`}
            onPress={() =>
              setBulletPoints((previous) =>
                previous.filter((_, i) => i !== index)
              )
            }
            style={styles.bulletRow}
          >
            <AppText>•  {point}</AppText>
            <AppText color={colors.danger}>×</AppText>
          </Pressable>
        ))}
        <TextInput
          value={bulletInput}
          onChangeText={setBulletInput}
          placeholder="One little thing to remember..."
          style={styles.input}
          onSubmitEditing={addBullet}
          returnKeyType="done"
        />
        <Button label="+ Add highlight" variant="secondary" onPress={addBullet} />
        <AppText variant="caption" color={colors.textSecondary}>
          Tap a highlight to remove it.
        </AppText>
      </Card>

      <Card>
        <AppText variant="heading" weight="bold">
          Capture the moment 📸
        </AppText>
        <Button
          label="+ Add photos from gallery"
          variant="secondary"
          onPress={addPhoto}
        />
        <View style={styles.photoGrid}>
          {photos.map((uri, index) => (
            <View key={`${uri}-${index}`} style={styles.photoWrap}>
              <Image source={{ uri }} style={styles.photo} />
              <Pressable
                style={styles.removePhoto}
                onPress={() =>
                  setPhotos((previous) =>
                    previous.filter((_, i) => i !== index)
                  )
                }
              >
                <AppText color="#FFFFFF" weight="bold">×</AppText>
              </Pressable>
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="heading" weight="bold">
          Decorate your page 🎨
        </AppText>

        <AppText weight="semibold">Page background</AppText>
        <View style={styles.optionRow}>
          {backgrounds.map((item) => (
            <Pressable
              key={item.name}
              onPress={() => setBackground(item.color)}
              style={[
                styles.backgroundOption,
                { backgroundColor: item.color },
                background === item.color && styles.selectedOption,
              ]}
            >
              <AppText variant="caption">{item.name}</AppText>
            </Pressable>
          ))}
        </View>

        <AppText weight="semibold">Choose a sticker</AppText>
        <View style={styles.optionRow}>
          {stickers.map((item) => (
            <Pressable
              key={item}
              onPress={() => setSticker(item)}
              style={[
                styles.stickerOption,
                sticker === item && styles.selectedOption,
              ]}
            >
              <AppText variant="title">{item}</AppText>
            </Pressable>
          ))}
        </View>

        <AppText weight="semibold">Photo frame</AppText>
        <View style={styles.optionRow}>
          {["Polaroid", "Classic", "Soft"].map((item) => (
            <Pressable
              key={item}
              onPress={() => setFrame(item)}
              style={[
                styles.frameOption,
                frame === item && styles.selectedOption,
              ]}
            >
              <AppText variant="caption">{item}</AppText>
            </Pressable>
          ))}
        </View>

        <View style={[styles.preview, { backgroundColor: background }]}>
          <AppText variant="display">{sticker}</AppText>
          <AppText weight="bold">
            {title || "Your beautiful memory"}
          </AppText>
          <AppText color={colors.textSecondary}>
            {frame} frame · {mood}
          </AppText>
          {photos.length > 0 && (
            <AppText variant="caption">{photos.length} photo(s)</AppText>
          )}
        </View>
      </Card>

      {!!error && (
        <Card tone="peach">
          <AppText color={colors.danger}>{error}</AppText>
        </Card>
      )}

      <Button
        label={id ? "Save changes" : "Save my journal page 💗"}
        onPress={saveEntry}
        loading={saving}
        fullWidth
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  heading: { gap: spacing.xs },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    padding: spacing.md,
    color: colors.text,
    fontSize: 15,
  },
  writingArea: {
    minHeight: 180,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: "#FFFDF9",
    padding: spacing.md,
    color: colors.text,
    fontSize: 15,
    lineHeight: 24,
  },
  moodGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  moodChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedMood: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  bulletRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.xs,
  },
  photoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  photoWrap: { position: "relative" },
  photo: {
    width: 100,
    height: 120,
    borderRadius: radius.md,
  },
  removePhoto: {
    position: "absolute",
    right: 4,
    top: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  backgroundOption: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stickerOption: {
    padding: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  frameOption: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedOption: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  preview: {
    padding: spacing.xl,
    borderRadius: radius.lg,
    alignItems: "center",
    gap: spacing.sm,
    minHeight: 120,
  },
});
