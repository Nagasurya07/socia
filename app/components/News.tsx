import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Modal,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Header from "./header";
import NewsCards from "./newscards";

export default function News() {
  const router = useRouter();
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [emailModalVisible, setEmailModalVisible] = useState(false);
  const [alertEmail, setAlertEmail] = useState("");

  const handleNewsAlerts = () => {
    // Already on news screen, maybe refresh or something
    // The NewsCards component handles its own refresh
  };

  const handleHome = () => {
    router.replace("/");
  };

  const handleNewChat = () => {
    router.replace("/");
  };

  const handlePortfolioWatchlist = () => {
    router.replace("/pw");
  };

  const handleAlertToggle = (value: boolean) => {
    if (value) {
      setEmailModalVisible(true);
      return;
    }

    setAlertsEnabled(false);
  };

  const handleCancelAlertSetup = () => {
    setEmailModalVisible(false);
    setAlertsEnabled(false);
    setAlertEmail("");
  };

  const handleContinueAlertSetup = () => {
    const email = alertEmail.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    setAlertsEnabled(true);
    setEmailModalVisible(false);
    Alert.alert("Alerts Enabled", `News alerts will be sent to ${email}`);
  };

  return (
    <View style={styles.container}>
      <Header
        onNewsAlerts={handleNewsAlerts}
        onHome={handleHome}
        onNewChat={handleNewChat}
        onPortfolioWatchlist={handlePortfolioWatchlist}
      />
      <View style={styles.alertToggleCard}>
        <View>
          <Text style={styles.alertTitle}>News Alerts</Text>
          <Text style={styles.alertSubtitle}>
            Get updates by email when new headlines arrive
          </Text>
        </View>
        <Switch
          value={alertsEnabled}
          onValueChange={handleAlertToggle}
          trackColor={{ false: "#d1d5db", true: "#93c5fd" }}
          thumbColor={alertsEnabled ? "#2563eb" : "#f3f4f6"}
        />
      </View>
      <NewsCards />

      <Modal
        visible={emailModalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCancelAlertSetup}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Enable News Alerts</Text>
            <Text style={styles.modalSubtitle}>
              Enter your email to receive alert notifications.
            </Text>
            <TextInput
              value={alertEmail}
              onChangeText={setAlertEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.emailInput}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={handleCancelAlertSetup}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.continueButton]}
                onPress={handleContinueAlertSetup}
              >
                <Text style={styles.continueButtonText}>Continue</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f2e8",
  },
  alertToggleCard: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  alertSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: "#6b7280",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  modalCard: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  modalSubtitle: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 6,
    marginBottom: 12,
  },
  emailInput: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#111827",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 14,
    gap: 10,
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  cancelButton: {
    backgroundColor: "#f3f4f6",
  },
  continueButton: {
    backgroundColor: "#2563eb",
  },
  cancelButtonText: {
    color: "#111827",
    fontWeight: "600",
  },
  continueButtonText: {
    color: "#ffffff",
    fontWeight: "600",
  },
});
