import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function Workouts() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        
        {/* HEADER */}
        <Text style={styles.title}>SESSIONS<Text style={styles.titleDot}>.</Text></Text>
        <Text style={styles.subtitle}>TRAINING HUB | SELECT YOUR FOCUS</Text>

        {/* Dribbling */}
        <Pressable
          style={({ pressed }) => [
            styles.card,
            {
              borderTopColor: "#22c55e", // Matches Dribbling Focus Color
              opacity: pressed ? 0.7 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
          onPress={() => router.push("/dribbling")}
        >
          <Text style={styles.cardTitle}>DRIBBLING</Text>
          <Text style={styles.cardSub}>
            Ball Mastery • 1v1 Dominance • Control Under Pressure
          </Text>
        </Pressable>

        {/* Passing & First Touch */}
        <Pressable
          style={({ pressed }) => [
            styles.card,
            {
              borderTopColor: "#a855f7", // Matches Passing Focus Color
              opacity: pressed ? 0.7 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
            onPress={() => router.push("/passing")}
        >s
          <Text style={styles.cardTitle}>PASSING & FIRST TOUCH</Text>
          <Text style={styles.cardSub}>
            Accuracy • Scanning • First Touch Under Pressure
          </Text>
        </Pressable>

        {/* Finishing */}
        <Pressable
          style={({ pressed }) => [
            styles.card,
            {
              borderTopColor: "#f59e0b", // Matches Finishing Focus Color
              opacity: pressed ? 0.7 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
           onPress={() => router.push("/finishing")}
        >
          <Text style={styles.cardTitle}>FINISHING</Text>
          <Text style={styles.cardSub}>
            Shooting • Composure • Shot Power
          </Text>
        </Pressable>

        {/* Speed */}
        <Pressable
          style={({ pressed }) => [
            styles.card,
            {
              borderTopColor: "#ef4444", // Matches Physical/Speed Focus Color
              opacity: pressed ? 0.7 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
          
        >
          <Text style={styles.cardTitle}>PHYSICAL</Text>
          <Text style={styles.cardSub}>
            Acceleration • Sprint Mechanics • Recovery
          </Text>
        </Pressable>


        {/* Create Custom Session */}
        <Pressable
          style={({ pressed }) => [
            styles.createButton,
            {
              opacity: pressed ? 0.7 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
          
        >
          <Text style={styles.createText}>
            + CREATE CUSTOM SESSION
          </Text>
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
    borderTopWidth: 4, // Clean top-anchored accent bars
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

  createButton: {
    marginTop: 10,
    paddingVertical: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#22c55e",
    alignItems: "center",
    backgroundColor: "transparent",
  },

  createText: {
    color: "#22c55e",
    fontFamily: "Oswald-Bold",
    fontSize: 15,
    letterSpacing: 0.5,
  },
});