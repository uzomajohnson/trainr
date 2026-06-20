import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function Dribbling() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        
        {/* MATRIX HEADER */}
        <Text style={styles.title}>DRIBBLING<Text style={styles.titleDot}>.</Text></Text>
        <Text style={styles.subtitle}>
          ELITE WINGER DEVELOPMENT | 1V1 DOMINANCE | CONTROL UNDER PRESSURE
        </Text>

        {/* 1v1 Dribbling Card */}
        <Pressable
          style={({ pressed }) => [
            styles.card,
            {
              opacity: pressed ? 0.7 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
          onPress={() => router.push("/sessions/dribbling/one-v-one-dribbling")}
        >
          <Text style={styles.cardTitle}>1V1 DRIBBLING</Text>
          <Text style={styles.cardSub}>
            Attack defenders • Change speed & direction • Win isolated duels
          </Text>
        </Pressable>

        {/* Close Space Control Card */}
        <Pressable
          style={({ pressed }) => [
            styles.card,
            {
              opacity: pressed ? 0.7 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
          onPress={() => router.push("/sessions/dribbling/close-space-control")}
        >
          <Text style={styles.cardTitle}>CLOSE SPACE CONTROL</Text>
          <Text style={styles.cardSub}>
            Tight touches • Intense pressure resistance • Small area mastery
          </Text>
        </Pressable>

        {/* Speed Dribbling Card */}
        <Pressable
          style={({ pressed }) => [
            styles.card,
            {
              opacity: pressed ? 0.7 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
          onPress={() => router.push("/sessions/dribbling/speed-dribbling")}
        >
          <Text style={styles.cardTitle}>SPEED DRIBBLING</Text>
          <Text style={styles.cardSub}>
            Explosive linear runs • Ball at full pace • Transition phase attacks
          </Text>
        </Pressable>

        {/* BACK ACTION TERMINAL */}
        <Pressable 
          style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.8 }]} 
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>RETURN TO WORKOUT HUB</Text>
        </Pressable>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0b0f17",
    paddingHorizontal: 20,
    paddingTop: 60,
  },

  title: {
    color: "white",
    fontSize: 38,
    fontFamily: "Oswald-Bold",
    letterSpacing: -0.5,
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
    marginTop: -2,
    marginBottom: 28,
  },

  card: {
    backgroundColor: "#111827",
    padding: 18,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#1f2937",
    borderTopWidth: 4,
    borderTopColor: "#22c55e", // Locks in the module signature code
  },

  cardTitle: {
    color: "white",
    fontSize: 18,
    fontFamily: "Oswald-Bold",
    letterSpacing: 0.3,
  },

  cardSub: {
    color: "#9ca3af",
    fontFamily: "System",
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
  },

  backButton: {
    marginTop: 20,
    paddingVertical: 18,
    borderRadius: 14,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1f2937",
    alignItems: "center",
  },

  backButtonText: {
    color: "#6b7280",
    fontFamily: "Oswald-Bold",
    fontSize: 14,
    letterSpacing: 0.5,
  },
});