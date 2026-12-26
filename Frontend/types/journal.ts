export type JournalMood =
  | "Happy"
  | "Calm"
  | "Grateful"
  | "Sad"
  | "Anxious"
  | "Angry"
  | "Excited";

export type JournalEntry = {
  id: string;
  date: string;
  title: string;
  mood: JournalMood;
  content: string;
  bulletPoints: string[];
  photos: string[];
  decoration: {
    background: string;
    sticker: string;
    frame: string;
  };
  createdAt: string;
  updatedAt: string;
};