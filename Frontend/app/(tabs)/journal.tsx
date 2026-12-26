
import React, { useCallback, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { Screen } from "@/components/ui/Screen";
import { Card } from "@/components/ui/Card";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { colors } from "@/constants/colors";
import { spacing, radius } from "@/constants/spacing";
import { journalService } from "@/services/journal/journalService";
import { JournalEntry } from "@/types/journal";

const moodEmoji: Record<string, string> = {
  Happy: "😊",
  Calm: "🌿",
  Grateful: "💛",
  Sad: "🌧️",
  Anxious: "🫧",
  Angry: "🔥",
  Excited: "✨",
};

export default function JournalScreen() {
  const router = useRouter();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEntries = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setEntries(await journalService.getAll());
    } catch {
      setError("We couldn't load your pages. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [loadEntries])
  );

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <AppText color={colors.textSecondary} variant="label">
            YOUR LITTLE CORNER
          </AppText>
          <AppText variant="display" weight="bold">
            Dear Diary 📖
          </AppText>
          <AppText color={colors.textSecondary}>
            {today}
          </AppText>
        </View>
        <View style={styles.headerIcon}>
          <AppText variant="title">🌷</AppText>
        </View>
      </View>

      <Card tone="lavender">
        <AppText variant="heading" weight="bold">
          A page just for you
        </AppText>
        <AppText color={colors.textSecondary}>
          Your thoughts, little moments and memories deserve a place to bloom.
        </AppText>
        <Button
          label="+  Write a new entry"
          fullWidth
          onPress={() => router.push("/journal/new")}
        />
      </Card>

      <Card tone="peach">
        <AppText variant="heading" weight="bold">
          Today's little reminder ✨
        </AppText>
        <AppText>
          You don't need a perfect day to create a beautiful memory.
        </AppText>
      </Card>

      <View style={styles.section}>
        <SectionHeader
          title="Your journal pages"
          subtitle="A collection of moments that make you, you."
        />

        {loading ? (
          <AppText color={colors.textSecondary}>
            Gathering your memories...
          </AppText>
        ) : error ? (
          <Card>
            <AppText color={colors.danger}>{error}</AppText>
            <Button label="Try again" variant="secondary" onPress={loadEntries} />
          </Card>
        ) : entries.length === 0 ? (
          <Card>
            <View style={styles.emptyIcon}>
              <AppText variant="display">📔</AppText>
            </View>
            <AppText variant="heading" weight="semibold">
              Your first page is waiting
            </AppText>
            <AppText color={colors.textSecondary}>
              Start with one small thing about today. It doesn't have to be extraordinary.
            </AppText>
            <Button
              label="Create my first page"
              onPress={() => router.push("/journal/new")}
            />
          </Card>
        ) : (
          entries.map((entry) => (
            <Pressable
              key={entry.id}
              onPress={() =>
                router.push({
                  pathname: "/journal/[id]",
                  params: { id: entry.id },
                })
              }
              accessibilityRole="button"
              accessibilityLabel={`Open journal entry ${entry.title}`}
            >
              <Card>
                <View style={styles.entryTop}>
                  <AppText color={colors.textSecondary} variant="caption">
                    {entry.date}
                  </AppText>
                  <AppText variant="heading">
                    {moodEmoji[entry.mood] ?? "🌷"}
                  </AppText>
                </View>
                <AppText variant="heading" weight="bold">
                  {entry.title || "Untitled memory"}
                </AppText>
                <AppText color={colors.textSecondary} numberOfLines={3}>
                  {entry.content || entry.bulletPoints.join(" • ") || "A little moment saved."}
                </AppText>
                {entry.photos.length > 0 && (
                  <AppText color={colors.primary} variant="caption">
                    📷 {entry.photos.length} photo(s) attached
                  </AppText>
                )}
                <AppText color={colors.primary} weight="semibold" variant="label">
                  Open page →
                </AppText>
              </Card>
            </Pressable>
          ))
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.peachSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  section: { gap: spacing.md },
  emptyIcon: { alignItems: "center", padding: spacing.sm },
  entryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
