import { supabase } from "@/supabaseClient";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import Header from "./components/header";
import Hero from "./components/hero";
import { useAuth } from "./contexts/AuthContext";
import { ChatHistoryItem, ChatMessage } from "./types/chat";

type ChatConversationRow = {
  id: string;
  title: string | null;
  messages: unknown;
  created_at: string;
  updated_at: string;
};

const parseMessages = (value: unknown): ChatMessage[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is { role: unknown; content: unknown } => {
      return typeof item === "object" && item !== null;
    })
    .map((item) => {
      const role = item.role === "assistant" ? "assistant" : "user";
      const content =
        typeof item.content === "string" ? item.content.trim() : "";
      return { role, content } as ChatMessage;
    })
    .filter((item) => item.content.length > 0);
};

const getChatTitle = (messages: ChatMessage[]) => {
  const firstUserMessage = messages.find(
    (message) => message.role === "user" && message.content.trim().length > 0,
  );

  if (!firstUserMessage) {
    return "New Chat";
  }

  const normalized = firstUserMessage.content.trim().replace(/\s+/g, " ");
  return normalized.length > 48 ? `${normalized.slice(0, 48)}...` : normalized;
};

const toHistoryItem = (row: ChatConversationRow): ChatHistoryItem => {
  const messages = parseMessages(row.messages);

  return {
    id: row.id,
    title: row.title?.trim() || getChatTitle(messages),
    messages,
    updatedAt: row.updated_at,
  };
};

const sortHistory = (items: ChatHistoryItem[]) => {
  return [...items].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
};

export default function Index() {
  const [showInputOnly, setShowInputOnly] = useState(false);
  const [heroKey, setHeroKey] = useState(0);
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeMessages, setActiveMessages] = useState<ChatMessage[]>([]);
  const { session, loading } = useAuth();
  const router = useRouter();
  const activeChatIdRef = useRef<string | null>(null);
  const pendingSaveRef = useRef<ChatMessage[] | null>(null);
  const saveRunningRef = useRef(false);

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  const persistConversation = async (messages: ChatMessage[]) => {
    const userId = session?.user?.id;
    if (!userId || messages.length === 0) {
      return;
    }

    const title = getChatTitle(messages);
    const currentChatId = activeChatIdRef.current;

    if (!currentChatId) {
      const { data, error } = await supabase
        .from("chat_conversations")
        .insert({
          user_id: userId,
          title,
          messages,
        })
        .select("id,title,messages,created_at,updated_at")
        .single();

      if (error) {
        console.error("Failed to create chat conversation:", error);
        return;
      }

      const created = toHistoryItem(data as ChatConversationRow);
      activeChatIdRef.current = created.id;
      setActiveChatId(created.id);
      setHistory((prev) =>
        sortHistory([created, ...prev.filter((item) => item.id !== created.id)]),
      );
      return;
    }

    const { data, error } = await supabase
      .from("chat_conversations")
      .update({
        title,
        messages,
        updated_at: new Date().toISOString(),
      })
      .eq("id", currentChatId)
      .eq("user_id", userId)
      .select("id,title,messages,created_at,updated_at")
      .single();

    if (error) {
      console.error("Failed to update chat conversation:", error);
      return;
    }

    const updated = toHistoryItem(data as ChatConversationRow);
    setHistory((prev) =>
      sortHistory([updated, ...prev.filter((item) => item.id !== updated.id)]),
    );
  };

  const runSaveQueue = async () => {
    if (saveRunningRef.current) {
      return;
    }

    saveRunningRef.current = true;

    try {
      while (pendingSaveRef.current) {
        const nextMessages = pendingSaveRef.current;
        pendingSaveRef.current = null;
        await persistConversation(nextMessages);
      }
    } finally {
      saveRunningRef.current = false;
    }
  };

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!session) {
      router.replace("/auth/login");
      setHistory([]);
      setActiveChatId(null);
      setActiveMessages([]);
      activeChatIdRef.current = null;
      pendingSaveRef.current = null;
    }
  }, [session, loading, router]);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) {
      return;
    }

    const loadHistory = async () => {
      setHistoryLoading(true);

      const { data, error } = await supabase
        .from("chat_conversations")
        .select("id,title,messages,created_at,updated_at")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(50);

      if (error) {
        console.error("Failed to load chat history:", error);
        setHistory([]);
        setActiveChatId(null);
        setActiveMessages([]);
        activeChatIdRef.current = null;
        setHistoryLoading(false);
        return;
      }

      const loadedHistory = (data as ChatConversationRow[]).map(toHistoryItem);
      setHistory(loadedHistory);
      setActiveChatId(null);
      setActiveMessages([]);
      activeChatIdRef.current = null;

      setHistoryLoading(false);
    };

    loadHistory();
  }, [session?.user?.id]);

  const handleMessagesChange = (messages: ChatMessage[]) => {
    setActiveMessages(messages);

    if (messages.length === 0) {
      return;
    }

    pendingSaveRef.current = messages;
    runSaveQueue();
  };

  const handleNewChat = () => {
    setShowInputOnly(true);
    setActiveChatId(null);
    setActiveMessages([]);
    activeChatIdRef.current = null;
    pendingSaveRef.current = null;
    setHeroKey((value) => value + 1);
  };

  const handleHistorySelect = (chatId: string) => {
    const selected = history.find((item) => item.id === chatId);
    if (!selected) {
      return;
    }

    setShowInputOnly(false);
    setActiveChatId(selected.id);
    setActiveMessages(selected.messages);
    activeChatIdRef.current = selected.id;
    setHeroKey((value) => value + 1);
  };

  const handleHome = () => {
    setShowInputOnly(false);
    setActiveChatId(null);
    setActiveMessages([]);
    activeChatIdRef.current = null;
    pendingSaveRef.current = null;
    setHeroKey((value) => value + 1);
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#f8f2e8",
        }}
      >
        <ActivityIndicator size="large" color="#FF6B6B" />
        <Text
          style={{
            marginTop: 20,
            fontSize: 16,
            color: "#666",
            fontWeight: "500",
          }}
        >
          Loading...
        </Text>
      </View>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <View style={{ backgroundColor: "#f8f2e8", flex: 1 }}>
      <Header
        onNewChat={handleNewChat}
        onHome={handleHome}
        onNewsAlerts={() => router.replace("/news")}
        onPortfolioWatchlist={() => router.replace("/pw")}
        history={history}
        activeHistoryId={activeChatId}
        historyLoading={historyLoading}
        onHistorySelect={handleHistorySelect}
      />
      <Hero
        key={heroKey}
        inputOnly={showInputOnly}
        onExitInputOnly={() => setShowInputOnly(false)}
        chatId={activeChatId}
        initialMessages={activeMessages}
        onMessagesChange={handleMessagesChange}
      />
    </View>
  );
}
