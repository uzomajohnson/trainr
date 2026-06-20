import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

export default function SleekAnalyticsProfile() {
  const router = useRouter();

  // Profile data states
  const [name, setName] = useState("Alex Morgan");
  const [age, setAge] = useState("16");
  const [positions, setPositions] = useState("Winger / Striker");
  const [goal, setGoal] = useState("MLS NEXT Level");
  const [password, setPassword] = useState("password123");
  
  // UI toggles
  const [showPlayerInfo, setShowPlayerInfo] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [streak, setStreak] = useState(0);

  // Analytics states
  const [weeklyActivity, setWeeklyActivity] = useState([0, 0, 0, 0, 0, 0, 0]);
  const [sessionDistribution, setSessionDistribution] = useState({
    dribbling: 0,
    passing: 0,
    finishing: 0,
    physical: 0,
    recovery: 0,
  });

  // Settings inputs
  const [editName, setEditName] = useState("");
  const [editAge, setEditAge] = useState("");
  const [editPositions, setEditPositions] = useState("");
  const [editGoal, setEditGoal] = useState("");
  const [editPassword, setEditPassword] = useState("");

  useEffect(() => {
    loadProfileData();
    processAnalyticsData();
  }, []);

  const loadProfileData = async () => {
    try {
      const savedData = await AsyncStorage.getItem("player_profile");
      if (savedData) {
        const parsed = JSON.parse(savedData);
        setName(parsed.name || "Alex Morgan");
        setAge(parsed.age || "16");
        setPositions(parsed.positions || "Winger / Striker");
        setGoal(parsed.goal || "MLS NEXT Level");
        setPassword(parsed.password || "password123");
      }
    } catch (e) {
      console.log("Error loading profile info:", e);
    }
  };

  const saveProfileData = async () => {
    try {
      const updatedProfile = {
        name: editName,
        age: editAge,
        positions: editPositions,
        goal: editGoal,
        password: editPassword,
      };
      await AsyncStorage.setItem("player_profile", JSON.stringify(updatedProfile));
      
      setName(editName);
      setAge(editAge);
      setPositions(editPositions);
      setGoal(editGoal);
      setPassword(editPassword);
      
      setIsSettingsOpen(false);
    } catch (e) {
      console.log("Error saving profile info:", e);
    }
  };

  const openSettings = () => {
    setEditName(name);
    setEditAge(age);
    setEditPositions(positions);
    setEditGoal(goal);
    setEditPassword(password);
    setIsSettingsOpen(true);
  };

  const getWeekNumber = (date: Date) => {
    const target = new Date(date.valueOf());
    const dayNr = (date.getDay() + 6) % 7;
    target.setDate(target.getDate() - dayNr + 3);
    const firstThursday = target.valueOf();
    target.setMonth(0, 1);
    if (target.getDay() !== 4) {
      target.setMonth(0, 1 + ((4 - target.getDay() + 7) % 7));
    }
    return 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000);
  };

  const processAnalyticsData = async () => {
    try {
      const savedData = await AsyncStorage.getItem("workout_history");
      
      if (!savedData) {
        setStreak(0);
        setWeeklyActivity([0, 0, 0, 0, 0, 0, 0]);
        setSessionDistribution({ dribbling: 0, passing: 0, finishing: 0, physical: 0, recovery: 0 });
        return;
      }
      
      const history = JSON.parse(savedData);
      if (history.length === 0) {
        setStreak(0);
        setWeeklyActivity([0, 0, 0, 0, 0, 0, 0]);
        setSessionDistribution({ dribbling: 0, passing: 0, finishing: 0, physical: 0, recovery: 0 });
        return;
      }

      const getLocalDateString = (dateObj: Date) => {
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      // STREAK ENGINE
      const trainedDates = [...new Set(history.map((session: any) => getLocalDateString(new Date(session.date))))];
      let currentStreak = 0;
      let checkDate = new Date();

      while (true) {
        const checkDateStr = getLocalDateString(checkDate);
        if (trainedDates.includes(checkDateStr)) {
          currentStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          if (currentStreak === 0) {
            checkDate.setDate(checkDate.getDate() - 1);
            if (trainedDates.includes(getLocalDateString(checkDate))) {
              currentStreak++;
              checkDate.setDate(checkDate.getDate() - 1);
              continue;
            }
          }
          break;
        }
      }
      setStreak(currentStreak);

      // 7-DAY VOLUME GRAPH ENGINE
      const weeklyBars = [0, 0, 0, 0, 0, 0, 0];
      const today = new Date();
      
      history.forEach((session: any) => {
        const sessionDate = new Date(session.date);
        const diffTime = Math.abs(today.getTime() - sessionDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays <= 7) {
          const dayOfWeek = sessionDate.getDay();
          weeklyBars[dayOfWeek] += 1; 
        }
      });
      setWeeklyActivity(weeklyBars);

      // FOCUS MATRIX DISTRIBUTION
      const dist = { dribbling: 0, passing: 0, finishing: 0, physical: 0, recovery: 0 };
      const sortedHistory = [...history].sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
      const mostRecentSessionDate = new Date(sortedHistory[0].date);
      
      const currentWeekNumber = getWeekNumber(today);
      const lastSessionWeekNumber = getWeekNumber(mostRecentSessionDate);

      if (currentWeekNumber !== lastSessionWeekNumber) {
        setSessionDistribution(dist);
        return;
      }

      history.forEach((session: any) => {
        const sessionDate = new Date(session.date);
        if (getWeekNumber(sessionDate) === currentWeekNumber) {
          const type = (session.type || "dribbling").toLowerCase();
          if (type.includes("dribbl")) dist.dribbling += 1;
          else if (type.includes("pass")) dist.passing += 1;
          else if (type.includes("finish") || type.includes("shoot")) dist.finishing += 1;
          else if (type.includes("phys") || type.includes("speed")) dist.physical += 1;
          else if (type.includes("recov") || type.includes("rest")) dist.recovery += 1;
        }
      });
      
      setSessionDistribution(dist);

    } catch (e) {
      console.log("Error processing dashboard metrics:", e);
    }
  };

  const triggerMasterStorageReset = () => {
    Alert.alert(
      "Reset Analytics Data",
      "Are you sure you want to permanently clear your training logs? This will wipe your charts, distribution matrix, and streaks.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Clear Everything", 
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem("workout_history");
            setStreak(0);
            setWeeklyActivity([0, 0, 0, 0, 0, 0, 0]);
            setSessionDistribution({ dribbling: 0, passing: 0, finishing: 0, physical: 0, recovery: 0 });
            Alert.alert("Reset Complete", "All training data metrics have been set to zero.");
          }
        }
      ]
    );
  };

  const maxSessionsInWeek = Math.max(...weeklyActivity, 1);
  const totalSessions = Object.values(sessionDistribution).reduce((a, b) => a + b, 0) || 1;
  const getPercent = (val: number) => Math.round((val / totalSessions) * 100);

  return (
    <View style={styles.container}>
      {/* HEADER SECTION */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>ANALYTICS<Text style={styles.titleDot}>.</Text></Text>
          <Text style={styles.subtitle}>TACTICAL PERFORMANCE ANALYZATION</Text>
        </View>
        <Pressable style={styles.settingsGear} onPress={openSettings}>
          <Text style={styles.gearIcon}>⚙️</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        
        {/* IDENTITY HERO BANNER */}
        <View style={styles.welcomeBanner}>
          <Text style={styles.welcomeName}>{name}</Text>
          <Text style={styles.welcomeSub}>{positions}  •  AGE {age}</Text>
        </View>

        {/* METRIC CARD: STREAK */}
        <View style={styles.streakCard}>
          <View style={styles.streakLeftBlock}>
            <Text style={styles.streakValue}>{String(streak).padStart(2, '0')}</Text>
            <Text style={styles.streakDaysLabel}>DAYS</Text>
          </View>
          <View style={styles.streakRightBlock}>
            <Text style={styles.streakHeading}>ACTIVE STREAK</Text>
            <Text style={styles.streakSubheading}>Consecutive daily sessions completed.</Text>
          </View>
        </View>

        {/* WEEKLY ACTIVITY GRAPH CHART */}
        <View style={[styles.chartCard, { borderTopColor: "#22c55e" }]}>
          <Text style={styles.chartCardTitle}>WEEKLY TRAINING VOLUME</Text>
          <Text style={styles.chartCardSub}>TOTAL COMPLETED SESSIONS BY LOG DAY</Text>
          
          <View style={styles.barGraphContainer}>
            {weeklyActivity.map((count, index) => {
              const labels = ["S", "M", "T", "W", "T", "F", "S"];
              const calculatedHeight = (count / maxSessionsInWeek) * 85 + 5;
              const isToday = new Date().getDay() === index;

              let barColor = "#1f2937";
              if (count > 0) {
                barColor = isToday ? "#3b82f6" : "#22c55e";
              }

              return (
                <View key={index} style={styles.barColumn}>
                  <View style={styles.barTrackFrame}>
                    <View style={[styles.barFillActive, { height: `${calculatedHeight}%`, backgroundColor: barColor }]} />
                  </View>
                  <Text style={[styles.barLabelText, isToday && { color: "#3b82f6" }]}>
                    {labels[index]}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* FOCUS MATRIX PROGRESS DISTRIBUTION */}
        <View style={[styles.chartCard, { borderTopColor: "#3b82f6" }]}>
          <Text style={styles.chartCardTitle}>FOCUS SKILLS DISTRIBUTION</Text>
          <Text style={styles.chartCardSub}>CURRENT LIVE PROFILE SPLIT • ROLLS WEEKLY</Text>

          {/* DRIBBLING */}
          <View style={styles.distRow}>
            <View style={styles.distMeta}>
              <Text style={styles.distName}>⚽ DRIBBLING</Text>
              <Text style={styles.distNum}>{sessionDistribution.dribbling} SESSIONS</Text>
            </View>
            <View style={styles.progressTrackContainer}>
              <View style={[styles.progressFillColor, { width: `${getPercent(sessionDistribution.dribbling)}%`, backgroundColor: "#22c55e" }]} />
            </View>
          </View>

          {/* PASSING */}
          <View style={styles.distRow}>
            <View style={styles.distMeta}>
              <Text style={styles.distName}>➡️ PASSING</Text>
              <Text style={styles.distNum}>{sessionDistribution.passing} SESSIONS</Text>
            </View>
            <View style={styles.progressTrackContainer}>
              <View style={[styles.progressFillColor, { width: `${getPercent(sessionDistribution.passing)}%`, backgroundColor: "#a855f7" }]} />
            </View>
          </View>

          {/* FINISHING */}
          <View style={styles.distRow}>
            <View style={styles.distMeta}>
              <Text style={styles.distName}>🎯 FINISHING</Text>
              <Text style={styles.distNum}>{sessionDistribution.finishing} SESSIONS</Text>
            </View>
            <View style={styles.progressTrackContainer}>
              <View style={[styles.progressFillColor, { width: `${getPercent(sessionDistribution.finishing)}%`, backgroundColor: "#f59e0b" }]} />
            </View>
          </View>

          {/* PHYSICAL */}
          <View style={styles.distRow}>
            <View style={styles.distMeta}>
              <Text style={styles.distName}>⚡ PHYSICAL</Text>
              <Text style={styles.distNum}>{sessionDistribution.physical} SESSIONS</Text>
            </View>
            <View style={styles.progressTrackContainer}>
              <View style={[styles.progressFillColor, { width: `${getPercent(sessionDistribution.physical)}%`, backgroundColor: "#ef4444" }]} />
            </View>
          </View>

          {/* RECOVERY */}
          <View style={styles.distRow}>
            <View style={styles.distMeta}>
              <Text style={styles.distName}>🧘 RECOVERY</Text>
              <Text style={styles.distNum}>{sessionDistribution.recovery} SESSIONS</Text>
            </View>
            <View style={styles.progressTrackContainer}>
              <View style={[styles.progressFillColor, { width: `${getPercent(sessionDistribution.recovery)}%`, backgroundColor: "#06b6d4" }]} />
            </View>
          </View>
        </View>

        {/* ACCORDION DROP MODULE */}
        <Pressable 
          style={[styles.infoAccordionHeader, showPlayerInfo && { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }]} 
          onPress={() => setShowPlayerInfo(!showPlayerInfo)}
        >
          <Text style={styles.infoAccordionTitle}>PLAYER INFORMATION</Text>
          <Text style={styles.accordionArrow}>{showPlayerInfo ? "▼" : "▶"}</Text>
        </Pressable>

        {showPlayerInfo && (
          <View style={styles.infoDropdownContainer}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>FULL NAME</Text>
              <Text style={styles.detailValue}>{name}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>AGE PROFILE</Text>
              <Text style={styles.detailValue}>{age} YEARS OLD</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>TACTICAL ROLES</Text>
              <Text style={styles.detailValue}>{positions}</Text>
            </View>
          <View style={[styles.detailItem, { borderBottomWidth: 0, paddingBottom: 0 }]}>
              <Text style={styles.detailLabel}>TARGET PATHWAY DEVELOPMENT GOAL</Text>
              <Text style={styles.detailValue}>{goal}</Text>
            </View>
          </View>
        )}

        {/* BOTTOM MATRIX ACTIONS */}
        <Pressable style={styles.historyMenuBtn} onPress={() => router.push("/history")}>
          <Text style={styles.historyMenuBtnText}>VIEW PREVIOUS WORKOUT LOGS</Text>
        </Pressable>

        <Pressable style={styles.masterResetBtn} onPress={triggerMasterStorageReset}>
          <Text style={styles.masterResetBtnText}>RESET ALL LOG METRICS</Text>
        </Pressable>
      </ScrollView>

      {/* EDIT CONFIG MODAL */}
      <Modal visible={isSettingsOpen} animationType="slide" transparent={true}>
        <View style={styles.modalBlurOverlay}>
          <View style={styles.modalContentCard}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>EDIT SYSTEM CONFIG ⚙️</Text>
              <Pressable onPress={() => setIsSettingsOpen(false)}>
                <Text style={styles.closeModalText}>CANCEL</Text>
              </Pressable>
            </View>

            <ScrollView style={{ width: "100%" }} contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
              <Text style={styles.inputTitle}>FULL NAME</Text>
              <TextInput style={styles.textInput} value={editName} onChangeText={setEditName} placeholder="Edit name..." placeholderTextColor="#4b5563" />

              <Text style={styles.inputTitle}>PLAYER AGE</Text>
              <TextInput style={styles.textInput} value={editAge} onChangeText={setEditAge} keyboardType="numeric" placeholder="Edit age..." placeholderTextColor="#4b5563" />

              <Text style={styles.inputTitle}>FIELD CONFIG POSITIONS</Text>
              <TextInput style={styles.textInput} value={editPositions} onChangeText={setEditPositions} placeholder="e.g., Winger / Striker..." placeholderTextColor="#4b5563" />

              <Text style={styles.inputTitle}>DEVELOPMENT PATHWAY TARGET</Text>
              <TextInput style={styles.textInput} value={editGoal} onChangeText={setEditGoal} placeholder="e.g., MLS NEXT Level..." placeholderTextColor="#4b5563" />

              <Text style={styles.inputTitle}>ACCOUNT SECURITY PASSKEY</Text>
              <TextInput style={styles.textInput} value={editPassword} onChangeText={setEditPassword} secureTextEntry placeholder="Change password..." placeholderTextColor="#4b5563" />

              <Pressable style={styles.saveSettingsButton} onPress={saveProfileData}>
                <Text style={styles.saveSettingsButtonText}>APPLY NEW METRICS ✅</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#0b0f17", 
    paddingHorizontal: 20, 
    paddingTop: 60 
  },
  
  /* BRAND HEADER STYLING */
  headerRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    marginBottom: 28 
  },
  title: { 
    color: "white", 
    fontSize: 38, 
    fontFamily: "Oswald-Bold", 
    letterSpacing: -0.5 
  },
  titleDot: {
    color: "#22c55e",
  },
  subtitle: { 
    color: "#4b5563", 
    fontSize: 10, 
    fontFamily: "System", 
    fontWeight: "700", 
    letterSpacing: 1.5, 
    marginTop: -2 
  },
  settingsGear: { 
    paddingHorizontal: 12, 
    paddingVertical: 10, 
    backgroundColor: "#111827", 
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2937"
  },
  gearIcon: { 
    fontSize: 16 
  },

  /* WELCOME BANNER DISPLAY */
  welcomeBanner: { 
    backgroundColor: "#111827", 
    padding: 20, 
    borderRadius: 14, 
    borderWidth: 1,
    borderColor: "#1f2937",
    borderLeftWidth: 5, 
    borderLeftColor: "#22c55e",
    marginBottom: 16
  },
  welcomeName: { 
    color: "white", 
    fontSize: 26, 
    fontFamily: "Oswald-Bold", 
    letterSpacing: -0.2, 
    textTransform: "uppercase" 
  },
  welcomeSub: { 
    color: "#6b7280", 
    fontSize: 11, 
    marginTop: 4, 
    fontFamily: "System", 
    fontWeight: "600",
    letterSpacing: 0.5
  },

  /* STREAK BLOCK COMPONENT */
  streakCard: { 
    flexDirection: "row", 
    backgroundColor: "#111827", 
    borderRadius: 14, 
    alignItems: "center", 
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#1f2937",
    overflow: "hidden"
  },
  streakLeftBlock: {
    backgroundColor: "#1f2937",
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center"
  },
  streakValue: { 
    color: "white", 
    fontSize: 34, 
    fontFamily: "Oswald-Bold", 
    lineHeight: 38
  },
  streakDaysLabel: {
    color: "#9ca3af",
    fontSize: 9,
    fontFamily: "System",
    fontWeight: "700",
    letterSpacing: 0.5
  },
  streakRightBlock: {
    flex: 1,
    paddingHorizontal: 16
  },
  streakHeading: {
    color: "white",
    fontSize: 14,
    fontFamily: "Oswald-Bold",
    letterSpacing: 0.5
  },
  streakSubheading: { 
    color: "#6b7280", 
    fontSize: 11, 
    marginTop: 2, 
    fontFamily: "System" 
  },

  /* CONTAINER GRAPH CARDS WITH TOP ACCENT LINES */
  chartCard: { 
    backgroundColor: "#111827", 
    padding: 20, 
    borderRadius: 14, 
    marginBottom: 16, 
    borderWidth: 1, 
    borderColor: "#1f2937",
    borderTopWidth: 4
  },
  chartCardTitle: { 
    color: "white", 
    fontSize: 15, 
    fontFamily: "Oswald-Bold", 
    letterSpacing: 0.5 
  },
  chartCardSub: { 
    color: "#4b5563", 
    fontSize: 9, 
    marginTop: 2, 
    marginBottom: 20, 
    fontFamily: "System",
    fontWeight: "700",
    letterSpacing: 0.5
  },

  /* GRAPH DATA CHART TRACKS */
  barGraphContainer: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    height: 110, 
    alignItems: "flex-end" 
  },
  barColumn: { 
    alignItems: "center", 
    width: "11%" 
  },
  barTrackFrame: { 
    height: "100%", 
    width: 6, 
    backgroundColor: "#1f2937", 
    borderRadius: 3, 
    justifyContent: "flex-end", 
    overflow: "hidden" 
  },
  barFillActive: { 
    width: "100%", 
    borderRadius: 3 
  },
  barLabelText: { 
    color: "#6b7280", 
    fontSize: 11, 
    marginTop: 8, 
    fontFamily: "Oswald-Bold" 
  },

  /* PROGRESS MATRIX SPLITS */
  distRow: { 
    marginBottom: 14 
  },
  distMeta: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    marginBottom: 5 
  },
  distName: { 
    color: "white", 
    fontSize: 12, 
    fontFamily: "Oswald-Bold", 
    letterSpacing: 0.3 
  },
  distNum: { 
    color: "#6b7280", 
    fontSize: 10, 
    fontFamily: "System",
    fontWeight: "600"
  },
  progressTrackContainer: { 
    height: 5, 
    width: "100%", 
    backgroundColor: "#1f2937", 
    borderRadius: 3, 
    overflow: "hidden" 
  },
  progressFillColor: { 
    height: "100%", 
    borderRadius: 3 
  },

  /* ACCORDION BAR SYSTEM */
  infoAccordionHeader: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    backgroundColor: "#111827", 
    padding: 18, 
    borderRadius: 14, 
    borderWidth: 1,
    borderColor: "#1f2937",
    marginTop: 4 
  },
  infoAccordionTitle: { 
    color: "white", 
    fontSize: 14, 
    fontFamily: "Oswald-Bold", 
    letterSpacing: 0.5 
  },
  accordionArrow: { 
    color: "#6b7280", 
    fontSize: 12 
  },
  infoDropdownContainer: { 
    backgroundColor: "#111827", 
    padding: 18, 
    borderBottomLeftRadius: 14, 
    borderBottomRightRadius: 14, 
    gap: 14, 
    borderWidth: 1, 
    borderColor: "#1f2937", 
    borderTopWidth: 0 
  },
  detailItem: { 
    borderBottomWidth: 1, 
    borderBottomColor: "#1f2937", 
    paddingBottom: 10 
  },
  detailLabel: { 
    color: "#4b5563", 
    fontSize: 9, 
    letterSpacing: 1, 
    fontFamily: "System", 
    fontWeight: "700" 
  },
  detailValue: { 
    color: "white", 
    fontSize: 15, 
    marginTop: 2, 
    fontFamily: "System",
    fontWeight: "500" 
  },

  /* ACTION COMMAND BUTTONS */
  historyMenuBtn: { 
    backgroundColor: "#22c55e", 
    paddingVertical: 18, 
    borderRadius: 14, 
    marginTop: 24, 
    alignItems: "center" 
  },
  historyMenuBtnText: { 
    color: "#000", 
    fontSize: 15, 
    fontFamily: "Oswald-Bold", 
    letterSpacing: 0.5 
  },
  masterResetBtn: { 
    backgroundColor: "transparent", 
    paddingVertical: 16, 
    borderRadius: 14, 
    marginTop: 12, 
    alignItems: "center", 
    borderWidth: 1, 
    borderColor: "#ef4444" 
  },
  masterResetBtnText: { 
    color: "#ef4444", 
    fontSize: 13, 
    fontFamily: "Oswald-Bold", 
    letterSpacing: 0.5 
  },

  /* CONFIG OVERLAY INTERFACE */
  modalBlurOverlay: { 
    flex: 1, 
    backgroundColor: "rgba(5, 7, 11, 0.85)", 
    justifyContent: "flex-end" 
  },
  modalContentCard: { 
    backgroundColor: "#0b0f17", 
    borderTopLeftRadius: 24, 
    borderTopRightRadius: 24, 
    borderWidth: 1,
    borderColor: "#1f2937",
    padding: 24, 
    maxHeight: "85%", 
    alignItems: "center" 
  },
  modalHeaderRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    width: "100%", 
    marginBottom: 16, 
    borderBottomWidth: 1, 
    borderBottomColor: "#1f2937", 
    paddingBottom: 14 
  },
  modalTitle: { 
    color: "white", 
    fontSize: 16, 
    fontFamily: "Oswald-Bold", 
    letterSpacing: 0.5 
  },
  closeModalText: { 
    color: "#ef4444", 
    fontSize: 12, 
    fontFamily: "Oswald-Bold", 
    letterSpacing: 0.5 
  },
  inputTitle: { 
    color: "#4b5563", 
    fontSize: 10, 
    marginTop: 14, 
    marginBottom: 6, 
    alignSelf: "flex-start", 
    fontFamily: "System", 
    fontWeight: "700", 
    letterSpacing: 0.8 
  },
  textInput: { 
    backgroundColor: "#111827", 
    width: "100%", 
    borderRadius: 10, 
    padding: 14, 
    color: "white", 
    fontSize: 14, 
    fontFamily: "System",
    borderWidth: 1,
    borderColor: "#1f2937"
  },
  saveSettingsButton: { 
    backgroundColor: "#22c55e", 
    width: "100%", 
    paddingVertical: 16, 
    borderRadius: 12, 
    marginTop: 28, 
    alignItems: "center" 
  },
  saveSettingsButtonText: { 
    color: "#000", 
    fontSize: 15, 
    fontFamily: "Oswald-Bold", 
    letterSpacing: 0.5 
  }
});