
import React, { useCallback, useState } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";

import { Screen } from "@/components/ui/Screen";
import { Card } from "@/components/ui/Card";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { journalService } from "@/services/journal/journalService";
import { JournalEntry } from "@/types/journal";

export default function JournalDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEntry = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await journalService.getById(id);
      setEntry(result ?? null);
      if (!result) setError("This memory could not be found.");
    } catch {
      setError("We couldn't open this memory. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadEntry();
    }, [loadEntry])
  );

  if (loading) {
    return (
      <Screen>
        <AppText>Opening your memory...</AppText>
      </Screen>
    );
  }

  if (!entry) {
    return (
      <Screen>
        <AppText variant="heading">Oh no! 🌷</AppText>
        <AppText color={colors.danger}>{error}</AppText>
        <Button label="Back to Journal" onPress={() => router.replace("/(tabs)/journal")} />
        <Button label="Try again" variant="secondary" onPress={loadEntry} />
      </Screen>
    );
  }

  const removeEntry = async () => {
    try {
      await journalService.delete(entry.id);
      router.replace("/(tabs)/journal");
    } catch {
      setError("We couldn't delete this entry. Please try again.");
    }
  };

  return (
    <Screen>
      <Pressable onPress={() => router.back()}>
        <AppText color={colors.primary} weight="semibold">
          ← Back to pages
        </AppText>
      </Pressable>

      <View
        style={[
          styles.page,
          { backgroundColor: entry.decoration.background },
        ]}
      >
        <AppText variant="display">
          {entry.decoration.sticker}
        </AppText>

        <AppText color={colors.textSecondary} variant="caption">
          {entry.date}
        </AppText>

        <AppText variant="display" weight="bold">
          {entry.title || "A little memory"}
        </AppText>

        <AppText variant="heading">
          {entry.mood}
        </AppText>

        <View style={styles.divider} />

        <AppText style={styles.content}>
          {entry.content || "A moment saved in your journal."}
        </AppText>

        {entry.bulletPoints.length > 0 && (
          <View style={styles.highlights}>
            <AppText weight="bold" variant="heading">
              Little highlights ✨
            </AppText>
            {entry.bulletPoints.map((point, index) => (
              <AppText key={index}>•  {point}</AppText>
            ))}
          </View>
        )}

        {entry.photos.length > 0 && (
          <View style={styles.photos}>
            <AppText weight="bold" variant="heading">
              Captured moments 📸
            </AppText>
            <View style={styles.photoGrid}>
              {entry.photos.map((uri, index) => (
                <View
                  key={`${uri}-${index}`}
                  style={[
                    styles.photoFrame,
                    entry.decoration.frame === "Polaroid" && styles.polaroid,
                    entry.decoration.frame === "Soft" && styles.softFrame,
                  ]}
                >
                  <Image source={{ uri }} style={styles.photo} />
                  {entry.decoration.frame === "Polaroid" && (
                    <AppText variant="caption" textAlign="center">
                      A moment to remember
                    </AppText>
                  )}
                </View>
              ))}
            </View>
          </View>
        )}
      </View>

      <Button
        label="Edit this page ✏️"
        onPress={() =>
          router.push({
            pathname: "/journal/new",
            params: { id: entry.id },
          })
        }
      />

      <Button
        label="Delete entry"
        variant="ghost"
        onPress={removeEntry}
      />

      {!!error && (
        <AppText color={colors.danger}>{error}</AppText>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: spacing.xl,
    borderRadius: 24,
    gap: spacing.lg,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  content: {
    lineHeight: 27,
    fontSize: 16,
  },
  highlights: {
    gap: spacing.sm,
  },
  photos: {
    gap: spacing.md,
  },
  photoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  photoFrame: {
    width: "46%",
    backgroundColor: "#FFFFFF",
    padding: 6,
    borderRadius: 5,
  },
  polaroid: {
    paddingBottom: 16,
  },
  softFrame: {
    borderRadius: 16,
    overflow: "hidden",
  },
  photo: {
    width: "100%",
    height: 150,
    borderRadius: 4,
  },
});
