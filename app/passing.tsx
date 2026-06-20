import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function Passing() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        
        {/* MATRIX HEADER */}
        <Text style={styles.title}>PASSING & FIRST TOUCH<Text style={styles.titleDot}>.</Text></Text>
        <Text style={styles.subtitle}>
          ELITE MIDFIELDER DEVELOPMENT | PILLOW TOUCH | BREAK LINES
        </Text>

        {/* basic FT & Passing Card */}
        <Pressable
          style={({ pressed }) => [
            styles.card,
            {
              opacity: pressed ? 0.7 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
          onPress={() => router.push("/sessions/passing/basic-passing")}
        >
          <Text style={styles.cardTitle}>BASIC FT & PASSING</Text>
          <Text style={styles.cardSub}>
            Master the basics • Build confidence • Have ice cold composure
          </Text>
        </Pressable>

        {/* advanced FT & Passing Card */}
        <Pressable
          style={({ pressed }) => [
            styles.card,
            {
              opacity: pressed ? 0.7 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
          onPress={() => router.push("/sessions/passing/advanced-passing")}
        >
          <Text style={styles.cardTitle}>ADVANCED FT & PASSING</Text>
          <Text style={styles.cardSub}>
            Push your limits • Get a pro level touch • Be unpressable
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
    color: "#a855f7",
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
    borderTopColor: "#a855f7", // Locks in the module signature code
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