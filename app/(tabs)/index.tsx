import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

interface HistoryLog {
  date: string;
  workoutName: string;
  drillsCompleted: number;
  totalDrills: number;
  ratings: {
    passing: number;
    finishing: number;
    dribbling: number;
    physical: number;
  };
}

export default function Home() {
  const router = useRouter();

  const [dayStreak, setDayStreak] = useState<string>("00");
  const [weeklyMinutes, setWeeklyMinutes] = useState<string>("00");
  const [directive, setDirective] = useState({ target: "READY", desc: "No data yet. Launch your first session to calibrate the matrix." });
  const [lastSession, setLastSession] = useState<HistoryLog | null>(null);

  useFocusEffect(
    useCallback(() => {
      calculateLiveMetrics();
    }, [])
  );

  const calculateLiveMetrics = async () => {
    try {
      const storedHistory = await AsyncStorage.getItem("workout_history");
      if (!storedHistory) return;

      const logs: HistoryLog[] = JSON.parse(storedHistory);
      if (logs.length === 0) return;

      // 1. CALCULATE WEEKLY MINUTES
      let totalMins = 0;
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      logs.forEach((s) => {
        if (new Date(s.date) >= sevenDaysAgo) {
          totalMins += Math.round(65 * (s.drillsCompleted / (s.totalDrills || 1)));
        }
      });
      setWeeklyMinutes(totalMins < 10 ? `0${totalMins}` : `${totalMins}`);

      // 2. CALCULATE STREAK
      const dates = Array.from(new Set(logs.map(l => new Date(l.date).toLocaleDateString()))).sort((a,b) => new Date(b).getTime() - new Date(a).getTime());
      let streak = 0;
      if (dates.length > 0) {
        const today = new Date().toLocaleDateString();
        const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
        if (dates[0] === today || dates[0] === yesterday.toLocaleDateString()) {
          streak = 1;
          for (let i = 0; i < dates.length - 1; i++) {
            if (new Date(dates[i]).getTime() - new Date(dates[i+1]).getTime() <= 90000000) streak++;
            else break;
          }
        }
      }
      setDayStreak(streak < 10 ? `0${streak}` : `${streak}`);

      // 3. DERIVE DIRECTIVE (Weakest Link)
      const averages = logs.reduce((acc, l) => ({
        passing: acc.passing + (l.ratings?.passing || 0),
        finishing: acc.finishing + (l.ratings?.finishing || 0),
        dribbling: acc.dribbling + (l.ratings?.dribbling || 0),
        physical: acc.physical + (l.ratings?.physical || 0),
      }), { passing: 0, finishing: 0, dribbling: 0, physical: 0 });

      const keys = Object.keys(averages) as (keyof typeof averages)[];
      const lowestKey = keys.reduce((a, b) => (averages[a] < averages[b] ? a : b));
      
      setDirective({
        target: averages[lowestKey] === 0 ? "CALIBRATING" : lowestKey.toUpperCase(),
        desc: averages[lowestKey] === 0 ? "Perform your next session to establish a baseline." : `Average ${lowestKey} is lagging. Increase rep intensity.`
      });

      // 4. LAST SESSION
      setLastSession(logs[logs.length - 1]);

    } catch (err) { console.log(err); }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        <View style={styles.brandHeader}>
          <View>
            <Text style={styles.brandTitle}>TRAINR<Text style={styles.brandDot}>.</Text></Text>
            <Text style={styles.brandTagline}>Train Smarter. Play Better.</Text>
          </View>
          <Pressable style={styles.compactProfileBadge} onPress={() => router.push("/profile")}>
            <Text style={styles.profileText}>PND⚡</Text>
          </Pressable>
        </View>

        <View style={styles.metricsWrapper}>
          <View style={styles.metricItem}><Text style={styles.metricVal}>{dayStreak}</Text><View style={styles.metricIndicatorLine} /><Text style={styles.metricTag}>DAY STREAK 🔥</Text></View>
          <View style={[styles.metricItem, { borderColor: "#1f2937" }]}><Text style={styles.metricVal}>{weeklyMinutes}</Text><View style={[styles.metricIndicatorLine, { backgroundColor: "#a855f7" }]} /><Text style={styles.metricTag}>MINS THIS WEEK ⏱️</Text></View>
        </View>

        <Pressable style={styles.heroActionBtn} onPress={() => router.push("/workouts")}>
          <View style={styles.heroActionContent}><Text style={styles.heroActionHeading}>LAUNCH SESSION</Text><Text style={styles.heroActionSubheading}>TAP TO START YOUR TRAINING</Text></View>
          <View style={styles.heroActionIconCircle}><Text style={styles.heroActionArrow}>▶</Text></View>
        </Pressable>

        <Text style={styles.hubHeaderLabel}>CURRENT DIRECTIVES</Text>

        <View style={[styles.contentCard, { borderTopColor: "#ef4444" }]}>
          <View style={styles.cardHeaderRow}><Text style={styles.cardScopeText}>FOCUS SKILL</Text><View style={[styles.cardStatusPill, { backgroundColor: "rgba(239, 68, 68, 0.1)" }]}><Text style={[styles.cardPillText, { color: "#ef4444" }]}>{directive.target === "CALIBRATING" ? "PENDING" : "ACTION REQ"}</Text></View></View>
          <Text style={styles.cardPrimaryValue}>{directive.target}</Text>
          <Text style={styles.cardSecondaryDesc}>{directive.desc}</Text>
        </View>

        <View style={[styles.contentCard, { borderTopColor: "#6b7280" }]}>
          <View style={styles.cardHeaderRow}><Text style={styles.cardScopeText}>LATEST SESSION</Text><View style={[styles.cardStatusPill, { backgroundColor: "rgba(107, 114, 128, 0.1)" }]}><Text style={[styles.cardPillText, { color: "#9ca3af" }]}>{lastSession ? new Date(lastSession.date).toLocaleDateString() : "NONE"}</Text></View></View>
          <Text style={styles.cardPrimaryValue}>{lastSession ? lastSession.workoutName : "NO LOGS FOUND"}</Text>
          <Text style={styles.cardSecondaryDesc}>{lastSession ? `Drills: ${lastSession.drillsCompleted}/${lastSession.totalDrills}` : "Complete your first training session to unlock history."}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b0f17", paddingHorizontal: 20, paddingTop: 60 },
  brandHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 32 },
  brandTitle: { color: "white", fontSize: 40, fontFamily: "Oswald-Bold", letterSpacing: -0.5 },
  brandDot: { color: "#22c55e" },
  brandTagline: { color: "#4b5563", fontSize: 10, fontWeight: "700", letterSpacing: 1.5, marginTop: -2 },
  compactProfileBadge: { backgroundColor: "#111827", borderWidth: 1, borderColor: "#1f2937", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  profileText: { color: "white", fontSize: 12, fontFamily: "Oswald-Bold" },
  metricsWrapper: { flexDirection: "row", gap: 12, marginBottom: 24 },
  metricItem: { flex: 1, backgroundColor: "#111827", borderWidth: 1, borderColor: "#1f2937", borderRadius: 12, padding: 16 },
  metricVal: { color: "white", fontSize: 32, fontFamily: "Oswald-Bold", lineHeight: 36 },
  metricIndicatorLine: { height: 3, backgroundColor: "#22c55e", width: 24, borderRadius: 2, marginVertical: 8 },
  metricTag: { color: "#6b7280", fontSize: 10, fontWeight: "600", letterSpacing: 0.5 },
  heroActionBtn: { backgroundColor: "#22c55e", borderRadius: 14, padding: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 32 },
  heroActionContent: { flex: 1 },
  heroActionHeading: { color: "#000", fontSize: 20, fontFamily: "Oswald-Bold" },
  heroActionSubheading: { color: "rgba(0, 0, 0, 0.6)", fontSize: 10, fontWeight: "700", marginTop: 2 },
  heroActionIconCircle: { backgroundColor: "#000", width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  heroActionArrow: { color: "#22c55e", fontSize: 12, marginLeft: 2 },
  hubHeaderLabel: { color: "white", fontSize: 14, fontFamily: "Oswald-Bold", letterSpacing: 1, marginBottom: 16 },
  contentCard: { backgroundColor: "#111827", borderWidth: 1, borderColor: "#1f2937", borderTopWidth: 4, borderRadius: 12, padding: 18, marginBottom: 14 },
  cardHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  cardScopeText: { color: "#4b5563", fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  cardStatusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  cardPillText: { fontSize: 9, fontWeight: "700", letterSpacing: 0.5 },
  cardPrimaryValue: { color: "white", fontSize: 22, fontFamily: "Oswald-Bold", textTransform: "uppercase" },
  cardSecondaryDesc: { color: "#9ca3af", fontSize: 13, marginTop: 6, lineHeight: 18 }
});

