import { JournalEntry } from "@/types/journal";

let entries: JournalEntry[] = [];

export const journalService = {
  async getAll(): Promise<JournalEntry[]> {
    return [...entries].sort(
      (a, b) => b.date.localeCompare(a.date)
    );
  },

  async getById(id: string): Promise<JournalEntry | undefined> {
    return entries.find((entry) => entry.id === id);
  },

  async save(entry: JournalEntry): Promise<JournalEntry> {
    const index = entries.findIndex((item) => item.id === entry.id);

    if (index >= 0) {
      entries[index] = entry;
    } else {
      entries.unshift(entry);
    }

    return entry;
  },

  async delete(id: string): Promise<void> {
    entries = entries.filter((entry) => entry.id !== id);
  },
};