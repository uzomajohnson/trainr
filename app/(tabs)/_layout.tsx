import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="workouts" options={{ title: "Workouts" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />

      {/* IMPORTANT: hidden route */}
      <Tabs.Screen
        name="dribbling"
        options={{
          href: null, // hides from bottom tabs
        }}
      />
    </Tabs>
  );
}