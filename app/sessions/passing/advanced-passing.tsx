import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

const initialDrills = [
  { id: 1, name: "WARM-UP ROUTINE", duration: 5 * 60 },
  { id: 2, name: "Juggling", duration: 10 * 60 },
  { id: 3, name: "2 Touch Wall Juggling", duration: 10 * 60 },
  { id: 4, name: "1 Touch Wall Juggling", duration: 5 * 60 },
  { id: 5, name: "Both Feet 1 Touch Passes", duration: 3 * 60 },
  { id: 6, name: "Outside Touch 2 Touch Passes", duration: 3 * 60 },
  { id: 7, name: "Inside Touch 2 Touch Passes", duration: 3 * 60 },
  { id: 8, name: "Sole Touch 2 Touch Passes", duration: 3 * 60 },
  { id: 9, name: "Grass Cutter/Long Passes", duration: 5 * 60 },
  { id: 10, name: "Unrestricted Passing", duration: 5 * 60 },
  { id: 11, name: "COOLDOWN", duration: 5 * 60 },
];

const REST_DURATION = 60; 

export default function AdvancedPassing() {
  const router = useRouter();

  const [started, setStarted] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [completed, setCompleted] = useState<number[]>([]);
  
  const [isResting, setIsResting] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);

  // Post-workout evaluation state variables
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [ratings, setRatings] = useState<{ [key: string]: number }>({
    Touch: 5,
    Pace: 5,
    Stamina: 5,
    Focus: 5,
    Execution: 5,
  });

  const intervalRef = useRef<any>(null);
  const progress = completed.length / initialDrills.length;
  const nextIndex = currentIndex + 1;

  useEffect(() => {
    return () => clearInterval(intervalRef.current);
  }, []);

  const triggerDrillStartHaptic = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const triggerRestHaptic = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  };

  const triggerCongratsHaptic = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const startSession = () => {
    setCountdown(3);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev === 1) {
          clearInterval(interval);
          setStarted(true);
          triggerDrillStartHaptic();
          startDrill(0);
          return 0;
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return prev - 1;
      });
    }, 1000);
  };

  const startDrill = (index: number) => {
    setCurrentIndex(index);
    setTimeLeft(initialDrills[index].duration);
    setIsResting(false);
    setRunning(true);
    setPaused(false);

    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current);
          setRunning(false);
          handleDrillEnd(index);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const handleDrillEnd = (index: number) => {
    if (!completed.includes(index)) {
      setCompleted((prev) => [...prev, index]);
    }

    if (index + 1 < initialDrills.length) {
      triggerRestHaptic();
      startRestPeriod(index + 1);
    } else {
      triggerCongratsHaptic();
      setRunning(false);
      setSessionCompleted(true);
      clearInterval(intervalRef.current);
    }
  };

  const startRestPeriod = (nextDrillIndex: number) => {
    setIsResting(true);
    setRunning(false);
    setTimeLeft(REST_DURATION);

    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current);
          triggerDrillStartHaptic();
          startDrill(nextDrillIndex);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const skipRest = () => {
    clearInterval(intervalRef.current);
    triggerDrillStartHaptic();
    startDrill(nextIndex);
  };

  const pause = () => {
    setRunning(false);
    setPaused(true);
    clearInterval(intervalRef.current);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const resume = () => {
    setPaused(false);
    if (timeLeft <= 0) return;
    setRunning(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current);
          setRunning(false);
          if (isResting) {
            startDrill(nextIndex);
          } else {
            handleDrillEnd(currentIndex);
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const saveSessionData = async () => {
    setIsSaving(true);
    try {
      const currentDate = new Date().toISOString();

      const newSession = {
        id: Date.now().toString(),
        date: currentDate,
        workoutName: "Advanced Passing",
        type: "passing",
        drillsCompleted: completed.length,
        totalDrills: initialDrills.length,
        ratings: ratings,
        notes: notes,
      };

      const existingHistory = await AsyncStorage.getItem("workout_history");
      const historyArray = existingHistory ? JSON.parse(existingHistory) : [];
      
      historyArray.unshift(newSession);
      await AsyncStorage.setItem("workout_history", JSON.stringify(historyArray));
      
      router.replace("/profile");
    } catch (error) {
      console.log("Error saving session history:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec < 10 ? "0" : ""}${sec}`;
  };

  // SCREEN VIEW 1: REVIEWS AND PROGRESS SUBMISSION SCREEN
  if (sessionCompleted) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
        <Text style={styles.congratsEmoji}>🏆</Text>
        <Text style={styles.congratsTitle}>SESSION COMPLETED<Text style={styles.titleDot}>.</Text></Text>
        <Text style={styles.congratsSubtitle}>Elite session completed. Evaluate your technical performance metrics below to save this data file to the live grid.</Text>

        <View style={[styles.reviewBox, { borderTopColor: "#a855f7" }]}>
          <Text style={styles.reviewSectionTitle}>PERFORMANCE EVALUATION</Text>
          
          {Object.keys(ratings).map((category) => (
            <View key={category} style={styles.ratingRow}>
              <Text style={styles.categoryName}>{category.toUpperCase()}</Text>
              <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((num) => (
                  <Pressable 
                    key={num} 
                    onPress={() => setRatings(prev => ({ ...prev, [category]: num }))}
                    style={[styles.starButton, ratings[category] >= num && styles.starActive]}
                  />
                ))}
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.inputLabel}>SESSION LOG NOTES</Text>
        <TextInput
          style={styles.notesInput}
          placeholder="e.g., Felt sharp on the 1v1 cuts, but stamina dipped. Need to work on changing pace next time..."
          placeholderTextColor="#4b5563"
          multiline
          numberOfLines={4}
          value={notes}
          onChangeText={setNotes}
        />

        <Pressable style={[styles.primaryActionBtn, isSaving && { opacity: 0.6 }]} onPress={saveSessionData} disabled={isSaving}>
          <Text style={styles.primaryActionText}>{isSaving ? "COMMITTING DATA..." : "SAVE SESSION"}</Text>
        </Pressable>
      </ScrollView>
    );
  }

  // SCREEN VIEW 2: PAUSE INTERCEPT SCREEN
  if (paused) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>SESSION PAUSED<Text style={styles.titleDot}>.</Text></Text>
        <Text style={styles.subtitle}>PRESS RESUME WHEN READY • STANDBY</Text>
        
        <View style={[styles.timerBox, { borderTopColor: "#868686" }]}>
          <Text style={styles.timerLabel}>{isResting ? "NEXT DRILL" : "CURRENT DRILL"}</Text>
          <Text style={styles.pausedDrillTitle}>
            {isResting ? initialDrills[nextIndex]?.name : initialDrills[currentIndex]?.name}
          </Text>
          <Text style={styles.timerDisplay}>{formatTime(timeLeft)}</Text>
        </View>

        <Pressable style={styles.primaryActionBtn} onPress={resume}>
          <Text style={styles.primaryActionText}>RESUME SESSION</Text>
        </Pressable>

        <Pressable style={styles.secondaryDangerBtn} onPress={() => router.back()}>
          <Text style={styles.secondaryDangerBtnText}>END SESSION</Text>
        </Pressable>
      </View>
    );
  }

  // SCREEN VIEW 3: ACTIVE TRAINING SCREEN LIST
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>ADVANCED PASSING<Text style={styles.titleDot}>.</Text></Text>
      <Text style={styles.subtitle}>FIND A TALL WALL & A BALL</Text>

      {/* SYSTEM PROGRESS TRACKER */}
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressFillColor, { flex: progress > 0 ? progress : 0.001 }]} />
        <View style={{ flex: 1 - progress }} />
      </View>

      <Text style={styles.progressCounterText}>
        COMPLETED DRILLS: {completed.length} / {initialDrills.length}
      </Text>

      {/* ACTION INTERFACE BUTTONS */}
      {!started && countdown === 0 && (
        <Pressable style={styles.primaryActionBtn} onPress={startSession}>
          <Text style={styles.primaryActionText}>START SESSION</Text>
        </Pressable>
      )}

      {countdown > 0 && (
        <View style={styles.countdownContainer}>
          <Text style={styles.countdownNumber}>{countdown}</Text>
        </View>
      )}

      {/* RESTING ACTIVE STATE CARD */}
      {started && isResting && (
        <View style={[styles.timerBox, { borderTopColor: "#3b82f6" }]}>
          <Text style={[styles.timerLabel, { color: "#3b82f6" }]}>⏸ REST & RESET CONES</Text>
          <Text style={styles.timerDisplay}>{formatTime(timeLeft)}</Text>
          <Text style={styles.nextDrillInstruction}>
            NEXT UP: <Text style={styles.nextDrillHighlight}>{initialDrills[nextIndex]?.name}</Text>
          </Text>

          <View style={styles.dualActionRow}>
            <Pressable style={styles.inlineUtilityBtn} onPress={pause}>
              <Text style={styles.inlineUtilityBtnText}>PAUSE REST</Text>
            </Pressable>
            <Pressable style={[styles.inlineUtilityBtn, { backgroundColor: "#3b82f6" }]} onPress={skipRest}>
              <Text style={[styles.inlineUtilityBtnText, { color: "white" }]}>SKIP REST</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* WORKING ACTIVE STATE CARD */}
      {started && !isResting && (
        <View style={[styles.timerBox, { borderTopColor: "#a855f7" }]}>
          <Text style={styles.timerLabel}>{initialDrills[currentIndex].name}</Text>
          <Text style={[styles.timerDisplay, { color: "#a855f7" }]}>{formatTime(timeLeft)}</Text>
          <View style={styles.dualActionRow}>
            <Pressable style={styles.inlineUtilityBtn} onPress={pause}>
              <Text style={styles.inlineUtilityBtnText}>PAUSE DRILL</Text>
            </Pressable>
            <Pressable style={[styles.inlineUtilityBtn, { backgroundColor: "#a855f7" }]} onPress={() => handleDrillEnd(currentIndex)}>
              <Text style={[styles.inlineUtilityBtnText, { color: "#000" }]}>COMPLETE</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* MATRIX DRILLS OVERVIEW MODULE LIST */}
      <View style={styles.drillStackFrame}>
        {initialDrills.map((d, i) => {
          const isDone = completed.includes(i);
          return (
            <View key={d.id} style={[styles.card, isDone && { borderLeftColor: "#a855f7", borderLeftWidth: 4 }]}>
              <View style={styles.drillRowMeta}>
                <Text style={[styles.cardTitle, isDone && { color: "#6b7280" }]}>
                  {isDone ? "✓ " : ""}{d.name}
                </Text>
                <Text style={styles.cardSub}>DURATION: {Math.floor(d.duration / 60)} MIN</Text>
              </View>
            </View>
          );
        })}
      </View>

      <Pressable style={styles.terminalBackBtn} onPress={() => router.back()}>
        <Text style={styles.terminalBackBtnText}>RETURN TO HUB</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#0b0f17", 
    paddingHorizontal: 20, 
    paddingTop: 60 
  },
  title: { 
    color: "white", 
    fontSize: 38, 
    fontFamily: "Oswald-Bold", 
    letterSpacing: -0.5 
  },
  titleDot: { 
    color: "#a855f7" 
  },
  subtitle: { 
    color: "#4b5563", 
    fontSize: 10, 
    fontFamily: "System", 
    fontWeight: "700", 
    letterSpacing: 1.5, 
    marginTop: -2, 
    marginBottom: 24 
  },

  /* PERFORMANCE MATRIX TRACKERS */
  progressBarContainer: { 
    height: 6, 
    flexDirection: "row", 
    backgroundColor: "#1f2937", 
    borderRadius: 3, 
    overflow: "hidden", 
    marginBottom: 8 
  },
  progressFillColor: { 
    backgroundColor: "#a855f7" 
  },
  progressCounterText: { 
    color: "#9ca3af", 
    fontSize: 11, 
    fontFamily: "System", 
    fontWeight: "600", 
    marginBottom: 20 
  },

  /* PRIMARY HUD CARD TIMERS */
  timerBox: { 
    backgroundColor: "#111827", 
    padding: 20, 
    borderRadius: 14, 
    borderWidth: 1, 
    borderColor: "#1f2937", 
    borderTopWidth: 4, 
    marginVertical: 10 
  },
  timerLabel: { 
    color: "#6b7280", 
    fontSize: 11, 
    fontFamily: "System", 
    fontWeight: "700", 
    letterSpacing: 1, 
    textTransform: "uppercase" 
  },
  pausedDrillTitle: { 
    color: "white", 
    fontFamily: "Oswald-Bold", 
    fontSize: 20, 
    marginTop: 4, 
    letterSpacing: 0.3 
  },
  timerDisplay: { 
    color: "white", 
    fontSize: 48, 
    fontFamily: "Oswald-Bold", 
    letterSpacing: -0.5, 
    marginVertical: 8 
  },
  nextDrillInstruction: { 
    color: "#4b5563", 
    fontSize: 11, 
    fontFamily: "System", 
    fontWeight: "700", 
    marginTop: 2 
  },
  nextDrillHighlight: { 
    color: "white" 
  },

  /* HUD ACTION ELEMENTS */
  dualActionRow: { 
    flexDirection: "row", 
    marginTop: 14, 
    gap: 12 
  },
  inlineUtilityBtn: { 
    flex: 1, 
    backgroundColor: "#1f2937", 
    paddingVertical: 14, 
    borderRadius: 10, 
    alignItems: "center" 
  },
  inlineUtilityBtnText: { 
    color: "#9ca3af", 
    fontFamily: "Oswald-Bold", 
    fontSize: 13, 
    letterSpacing: 0.5 
  },
  primaryActionBtn: { 
    backgroundColor: "#a855f7", 
    paddingVertical: 18, 
    borderRadius: 14, 
    marginVertical: 12, 
    alignItems: "center", 
    width: "100%" 
  },
  primaryActionText: { 
    color: "#000", 
    fontFamily: "Oswald-Bold", 
    fontSize: 15, 
    letterSpacing: 0.5 
  },
  secondaryDangerBtn: { 
    borderWidth: 1, 
    borderColor: "#ef4444", 
    paddingVertical: 16, 
    borderRadius: 14, 
    alignItems: "center", 
    width: "100%" 
  },
  secondaryDangerBtnText: { 
    color: "#ef4444", 
    fontFamily: "Oswald-Bold", 
    fontSize: 14, 
    letterSpacing: 0.5 
  },
  countdownContainer: { 
    alignItems: "center", 
    justifyContent: "center", 
    marginVertical: 24 
  },
  countdownNumber: { 
    color: "#a855f7", 
    fontSize: 64, 
    fontFamily: "Oswald-Bold" 
  },

  /* DRILL ROW DATA LISTS */
  drillStackFrame: { 
    marginTop: 10 
  },
  card: { 
    backgroundColor: "#111827", 
    padding: 18, 
    borderRadius: 14, 
    marginBottom: 10, 
    borderWidth: 1, 
    borderColor: "#1f2937" 
  },
  drillRowMeta: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center" 
  },
  cardTitle: { 
    color: "white", 
    fontFamily: "Oswald-Bold", 
    fontSize: 14, 
    letterSpacing: 0.3 
  },
  cardSub: { 
    color: "#4b5563", 
    fontFamily: "System", 
    fontWeight: "700", 
    fontSize: 10, 
    letterSpacing: 0.5 
  },

  /* TERMINAL EVALUATION SUBMISSIONS */
  congratsEmoji: { 
    fontSize: 54, 
    marginTop: 20, 
    textAlign: "center" 
  },
  congratsTitle: { 
    color: "white", 
    fontSize: 32, 
    fontFamily: "Oswald-Bold", 
    textAlign: "center", 
    letterSpacing: -0.5, 
    marginVertical: 8 
  },
  congratsSubtitle: { 
    color: "#6b7280", 
    fontSize: 13, 
    textAlign: "center", 
    lineHeight: 18, 
    paddingHorizontal: 12, 
    marginBottom: 28, 
    fontFamily: "System" 
  },
  reviewBox: { 
    backgroundColor: "#111827", 
    width: "100%", 
    padding: 20, 
    borderRadius: 14, 
    borderWidth: 1, 
    borderColor: "#1f2937", 
    borderTopWidth: 4, 
    marginBottom: 24 
  },
  reviewSectionTitle: { 
    color: "white", 
    fontSize: 14, 
    fontFamily: "Oswald-Bold", 
    letterSpacing: 0.5, 
    marginBottom: 16, 
    borderBottomWidth: 1, 
    borderBottomColor: "#1f2937", 
    paddingBottom: 8 
  },
  ratingRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    marginVertical: 6 
  },
  categoryName: { 
    color: "#9ca3af", 
    fontSize: 12, 
    fontFamily: "Oswald-Bold", 
    letterSpacing: 0.3 
  },
  starsContainer: { 
    flexDirection: "row", 
    gap: 6 
  },
  starButton: { 
    backgroundColor: "#1f2937", 
    width: 28, 
    height: 14, 
    borderRadius: 3 
  },
  starActive: { 
    backgroundColor: "#a855f7" 
  },
  inputLabel: { 
    color: "#4b5563", 
    fontSize: 10, 
    fontFamily: "System", 
    fontWeight: "700", 
    letterSpacing: 0.8, 
    marginBottom: 8 
  },
  notesInput: { 
    backgroundColor: "#111827", 
    width: "100%", 
    borderRadius: 12, 
    padding: 14, 
    color: "white", 
    fontSize: 14, 
    fontFamily: "System", 
    minHeight: 90, 
    textAlignVertical: "top", 
    marginBottom: 24, 
    borderWidth: 1, 
    borderColor: "#1f2937" 
  },
  terminalBackBtn: { 
    marginTop: 20, 
    paddingVertical: 18, 
    borderRadius: 14, 
    backgroundColor: "#111827", 
    borderWidth: 1, 
    borderColor: "#ef4444", 
    alignItems: "center" 
  },
  terminalBackBtnText: { 
    color: "#ef4444", 
    fontFamily: "Oswald-Bold", 
    fontSize: 13, 
    letterSpacing: 0.5 
  }
});