export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type ChatHistoryItem = {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: string;
};
