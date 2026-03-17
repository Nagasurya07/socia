import { supabase } from "@/supabaseClient";
import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { StockRow } from "../components/cards";
import { useAuth } from "./AuthContext";

type SavedListType = "portfolio" | "watchlist";

type SavedStockRecord = {
  stock_id: number;
  list_type: SavedListType;
  stock_data: StockRow | null;
};

interface PortfolioContextType {
  portfolio: StockRow[];
  watchlist: StockRow[];
  loading: boolean;
  addToPortfolio: (stock: StockRow) => void;
  addToWatchlist: (stock: StockRow) => void;
  removeFromPortfolio: (id: number) => void;
  removeFromWatchlist: (id: number) => void;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(
  undefined,
);

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error("usePortfolio must be used within a PortfolioProvider");
  }
  return context;
};

interface PortfolioProviderProps {
  children: ReactNode;
}

const normalizeStock = (stock: StockRow): StockRow => ({
  ...stock,
  id: Number(stock.id),
});

const addUnique = (items: StockRow[], stock: StockRow) => {
  return items.some((item) => item.id === stock.id) ? items : [...items, stock];
};

export const PortfolioProvider: React.FC<PortfolioProviderProps> = ({
  children,
}) => {
  const [portfolio, setPortfolio] = useState<StockRow[]>([]);
  const [watchlist, setWatchlist] = useState<StockRow[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const loadSavedStocks = async (userId: string) => {
    const { data, error } = await supabase
      .from("user_saved_stocks")
      .select("stock_id,list_type,stock_data")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to load portfolio/watchlist:", error);
      return;
    }

    const nextPortfolio: StockRow[] = [];
    const nextWatchlist: StockRow[] = [];

    (data as SavedStockRecord[]).forEach((record) => {
      const parsedStock = record.stock_data;
      if (!parsedStock) {
        return;
      }

      const stock = normalizeStock({ ...parsedStock, id: record.stock_id });
      if (record.list_type === "portfolio") {
        if (!nextPortfolio.some((item) => item.id === stock.id)) {
          nextPortfolio.push(stock);
        }
      } else {
        if (!nextWatchlist.some((item) => item.id === stock.id)) {
          nextWatchlist.push(stock);
        }
      }
    });

    setPortfolio(nextPortfolio);
    setWatchlist(nextWatchlist);
  };

  useEffect(() => {
    const userId = user?.id;
    if (!userId) {
      setPortfolio([]);
      setWatchlist([]);
      setLoading(false);
      return;
    }

    let active = true;

    const run = async () => {
      setLoading(true);
      await loadSavedStocks(userId);
      if (active) {
        setLoading(false);
      }
    };

    run();

    return () => {
      active = false;
    };
  }, [user?.id]);

  const persistStock = async (listType: SavedListType, stock: StockRow) => {
    const userId = user?.id;
    if (!userId) return;

    const { error } = await supabase.from("user_saved_stocks").upsert(
      {
        user_id: userId,
        stock_id: stock.id,
        list_type: listType,
        stock_data: stock,
      },
      {
        onConflict: "user_id,stock_id,list_type",
      },
    );

    if (error) {
      console.error(`Failed saving ${listType} stock:`, error);
    }
  };

  const deleteStock = async (listType: SavedListType, id: number) => {
    const userId = user?.id;
    if (!userId) return;

    const { error } = await supabase
      .from("user_saved_stocks")
      .delete()
      .eq("user_id", userId)
      .eq("list_type", listType)
      .eq("stock_id", id);

    if (error) {
      console.error(`Failed deleting ${listType} stock:`, error);
    }
  };

  const addToPortfolio = (stock: StockRow) => {
    const normalized = normalizeStock(stock);
    setPortfolio((prev) => addUnique(prev, normalized));
    void persistStock("portfolio", normalized);
  };

  const addToWatchlist = (stock: StockRow) => {
    const normalized = normalizeStock(stock);
    setWatchlist((prev) => addUnique(prev, normalized));
    void persistStock("watchlist", normalized);
  };

  const removeFromPortfolio = (id: number) => {
    setPortfolio((prev) => prev.filter((item) => item.id !== id));
    void deleteStock("portfolio", id);
  };

  const removeFromWatchlist = (id: number) => {
    setWatchlist((prev) => prev.filter((item) => item.id !== id));
    void deleteStock("watchlist", id);
  };

  return (
    <PortfolioContext.Provider
      value={{
        portfolio,
        watchlist,
        loading,
        addToPortfolio,
        addToWatchlist,
        removeFromPortfolio,
        removeFromWatchlist,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};
