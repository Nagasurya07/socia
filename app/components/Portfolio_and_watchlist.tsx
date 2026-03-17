import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { StockRow } from "./cards";

type PortfolioAndWatchlistProps = {
  portfolio: StockRow[];
  watchlist: StockRow[];
  loading?: boolean;
  onRemoveFromPortfolio?: (id: number) => void;
  onRemoveFromWatchlist?: (id: number) => void;
};

export default function PortfolioAndWatchlist({
  portfolio,
  watchlist,
  loading = false,
  onRemoveFromPortfolio,
  onRemoveFromWatchlist,
}: PortfolioAndWatchlistProps) {
  const [activeTab, setActiveTab] = useState<"portfolio" | "watchlist">(
    "portfolio",
  );

  const parseNumber = (value: string | null) => {
    if (!value) return 0;
    const cleaned = value.replace(/[^0-9.-]/g, "");
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  // Calculate portfolio value and change (using ltp and change_pct from StockRow)
  const totalPortfolioValue = portfolio.reduce(
    (total, item) => total + (parseFloat(item.ltp ?? "0") || 0),
    0,
  );
  const totalPortfolioChange = portfolio.reduce(
    (total, item) => total + (parseFloat(item.change_pct ?? "0") || 0),
    0,
  );
  const totalPortfolioChangePercent =
    portfolio.length > 0 ? totalPortfolioChange / portfolio.length : 0;

  const graphData = useMemo(
    () =>
      portfolio
        .map((item) => ({
          id: item.id,
          label: (item.screener || item.name || `#${item.id}`).slice(0, 8),
          price: parseNumber(item.ltp),
          changePct: parseNumber(item.change_pct),
        }))
        .filter((item) => item.price > 0),
    [portfolio],
  );

  const maxGraphValue = useMemo(() => {
    if (!graphData.length) return 1;
    return Math.max(1, ...graphData.map((item) => item.price));
  }, [graphData]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Tab Switcher */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "portfolio" && styles.activeTab]}
          onPress={() => setActiveTab("portfolio")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "portfolio" && styles.activeTabText,
            ]}
          >
            Portfolio
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "watchlist" && styles.activeTab]}
          onPress={() => setActiveTab("watchlist")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "watchlist" && styles.activeTabText,
            ]}
          >
            Watchlist
          </Text>
        </TouchableOpacity>
      </View>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Portfolio & Watchlist</Text>
        <Text style={styles.subtitle}>Track your investments</Text>
      </View>

      {/* Portfolio Summary */}
      {activeTab === "portfolio" && (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Portfolio Value</Text>
          <Text style={styles.summaryValue}>
            $
            {totalPortfolioValue.toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })}
          </Text>
          <Text
            style={[
              styles.summaryChange,
              { color: totalPortfolioChange >= 0 ? "#10a37f" : "#ff6b6b" },
            ]}
          >
            {totalPortfolioChange >= 0 ? "+" : ""}$
            {totalPortfolioChange.toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })}
            ({totalPortfolioChangePercent.toFixed(2)}%)
          </Text>
        </View>
      )}

      {activeTab === "portfolio" && graphData.length > 0 && (
        <View style={styles.graphCard}>
          <Text style={styles.graphTitle}>Portfolio Graph</Text>
          <Text style={styles.graphSubtitle}>Price view by holding</Text>
          <ScrollView
            horizontal
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.graphBarsContainer}
          >
            {graphData.map((item) => {
              const barHeight = Math.max(
                14,
                Math.round((item.price / maxGraphValue) * 120),
              );
              const positive = item.changePct >= 0;
              return (
                <View key={item.id} style={styles.graphItem}>
                  <View style={styles.graphBarTrack}>
                    <View
                      style={[
                        styles.graphBar,
                        {
                          height: barHeight,
                          backgroundColor: positive ? "#10a37f" : "#ef4444",
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.graphLabel} numberOfLines={1}>
                    {item.label}
                  </Text>
                  <Text
                    style={[
                      styles.graphChange,
                      { color: positive ? "#10a37f" : "#ef4444" },
                    ]}
                  >
                    {item.changePct >= 0 ? "+" : ""}
                    {item.changePct.toFixed(1)}%
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Portfolio List */}
      {activeTab === "portfolio" && (
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>
            All the companies you are interested in!
          </Text>
          {loading ? (
            <Text style={styles.emptyText}>Loading portfolio...</Text>
          ) : portfolio.length === 0 ? (
            <Text style={styles.emptyText}>No companies in portfolio.</Text>
          ) : (
            portfolio.map((item: StockRow) => (
              <View key={item.id} style={styles.portfolioItem}>
                <View style={styles.itemLeft}>
                  <Text style={styles.symbol}>
                    {item.screener || item.name || "Unknown"}
                  </Text>
                  <Text style={styles.name}>{item.name || "Unknown"}</Text>
                </View>
                <View style={styles.itemRight}>
                  <Text style={styles.currentPrice}>${item.ltp || "-"}</Text>
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => onRemoveFromPortfolio?.(item.id)}
                  >
                    <Text style={styles.removeButtonText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      )}

      {/* Watchlist List */}
      {activeTab === "watchlist" && (
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Your Watchlist</Text>
          {loading ? (
            <Text style={styles.emptyText}>Loading watchlist...</Text>
          ) : watchlist.length === 0 ? (
            <Text style={styles.emptyText}>No stocks in watchlist.</Text>
          ) : (
            watchlist.map((item: StockRow) => (
              <View key={item.id} style={styles.watchlistItem}>
                <View style={styles.itemLeft}>
                  <Text style={styles.symbol}>
                    {item.screener || item.name || "Unknown"}
                  </Text>
                  <Text style={styles.name}>{item.name || "Unknown"}</Text>
                </View>
                <View style={styles.itemRight}>
                  <Text style={styles.currentPrice}>${item.ltp || "-"}</Text>
                  <Text
                    style={[
                      styles.change,
                      {
                        color:
                          parseFloat(item.change_pct ?? "0") >= 0
                            ? "#10a37f"
                            : "#ff6b6b",
                      },
                    ]}
                  >
                    {" "}
                    {item.change_pct ? `${item.change_pct}%` : "-"}
                  </Text>
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => onRemoveFromWatchlist?.(item.id)}
                  >
                    <Text style={styles.removeButtonText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f2e8",
  },
  scrollContent: {
    paddingBottom: 24,
  },
  emptyText: {
    textAlign: "center",
    color: "#6b7280",
    marginTop: 28,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#6b7280",
  },
  summaryCard: {
    backgroundColor: "#ffffff",
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e8e8e8",
    elevation: 2,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 4,
  },
  summaryChange: {
    fontSize: 16,
    fontWeight: "600",
  },
  graphCard: {
    backgroundColor: "#ffffff",
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e8e8e8",
  },
  graphTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  graphSubtitle: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 2,
    marginBottom: 12,
  },
  graphBarsContainer: {
    alignItems: "flex-end",
    gap: 12,
    paddingRight: 8,
  },
  graphItem: {
    width: 42,
    alignItems: "center",
  },
  graphBarTrack: {
    width: 22,
    height: 128,
    borderRadius: 10,
    backgroundColor: "#f3f4f6",
    justifyContent: "flex-end",
    padding: 2,
    marginBottom: 8,
  },
  graphBar: {
    width: "100%",
    borderRadius: 8,
  },
  graphLabel: {
    fontSize: 10,
    color: "#374151",
    fontWeight: "600",
    maxWidth: "100%",
    textAlign: "center",
  },
  graphChange: {
    fontSize: 10,
    fontWeight: "700",
    marginTop: 2,
  },
  tabContainer: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e8e8e8",
    overflow: "hidden",
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: "#87bfff",
  },
  tabText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6b7280",
  },
  activeTabText: {
    color: "#ffffff",
  },
  content: {
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 16,
  },
  portfolioItem: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e8e8e8",
  },
  watchlistItem: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e8e8e8",
  },
  itemLeft: {
    flex: 1,
  },
  symbol: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 2,
  },
  name: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 4,
  },
  shares: {
    fontSize: 12,
    color: "#8e92a9",
  },
  itemRight: {
    alignItems: "flex-end",
  },
  currentPrice: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 2,
  },
  change: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  totalValue: {
    fontSize: 14,
    color: "#6b7280",
  },
  removeButton: {
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#fee2e2",
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  removeButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#b91c1c",
  },
});
