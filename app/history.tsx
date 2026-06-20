import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

interface Session {
  id: string;
  date: string;
  workoutName: string;
  drillsCompleted: number;
  totalDrills: number;
  ratings: { [key: string]: number };
  notes: string;
}

export default function PreviousSessionsScreen() {
  const router = useRouter();
  const [history, setHistory] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHistory() {
      try {
        const savedData = await AsyncStorage.getItem("workout_history");
        if (savedData) {
          setHistory(JSON.parse(savedData));
        }
      } catch (e) {
        console.log("Error reading logs:", e);
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, []);

  const clearHistory = async () => {
    try {
      await AsyncStorage.removeItem("workout_history");
      setHistory([]);
    } catch (e) { console.log(e); }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>📈 Training History</Text>
        {history.length > 0 && (
          <Pressable onPress={clearHistory}>
            <Text style={styles.clearText}>Clear All</Text>
          </Pressable>
        )}
      </View>

      {loading ? (
        <Text style={styles.emptyText}>Loading logs...</Text>
      ) : history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No sessions tracked yet. Put in some hours on the pitch! ⚽</Text>
        </View>
      ) : (
        history.map((session) => (
          <View key={session.id} style={styles.sessionCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{session.workoutName}</Text>
              <Text style={styles.cardDate}>{session.date}</Text>
            </View>
            
            <Text style={styles.completionStat}>
              ⚡ Drills: {session.drillsCompleted}/{session.totalDrills} finished
            </Text>

            <View style={styles.metricsGrid}>
              {Object.entries(session.ratings).map(([cat, score]) => (
                <Text key={cat} style={styles.metricText}>
                  {cat}: <Text style={{ color: "#22c55e", fontWeight: "bold" }}>{score}/5</Text>
                </Text>
              ))}
            </View>

            {session.notes ? (
              <View style={styles.notesBox}>
                <Text style={styles.notesTitle}>Notes:</Text>
                <Text style={styles.notesText}>"{session.notes}"</Text>
              </View>
            ) : null}
          </View>
        ))
      )}

      <Pressable onPress={() => router.back()}>
        <Text style={styles.backLink}>← Back</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b0f17", padding: 20, paddingTop: 60 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  title: { color: "white", fontSize: 26, fontWeight: "bold" },
  clearText: { color: "#ef4444", fontWeight: "600" },
  emptyContainer: { marginVertical: 40, alignItems: "center" },
  emptyText: { color: "#9ca3af", textAlign: "center", fontSize: 16, lineHeight: 22 },
  sessionCard: { backgroundColor: "#1f2937", padding: 16, borderRadius: 12, marginBottom: 15 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  cardTitle: { color: "white", fontWeight: "bold", fontSize: 18 },
  cardDate: { color: "#9ca3af", fontSize: 14 },
  completionStat: { color: "#22c55e", fontSize: 14, fontWeight: "600", marginBottom: 12 },
  metricsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 12, backgroundColor: "#111827", padding: 10, borderRadius: 8 },
  metricText: { color: "#cbd5e1", fontSize: 13 },
  notesBox: { borderTopWidth: 1, borderTopColor: "#374151", paddingTop: 8, marginTop: 4 },
  notesTitle: { color: "#9ca3af", fontSize: 13, fontWeight: "bold", marginBottom: 2 },
  notesText: { color: "#cbd5e1", fontSize: 14, fontStyle: "italic", lineHeight: 20 },
  backLink: { color: "#22c55e", marginTop: 20, fontSize: 16, fontWeight: "600" }
});