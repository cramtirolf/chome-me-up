import { ScrollView, StyleSheet, Text, View } from "react-native";

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {items.map((item, i) => (
        <View key={i} style={styles.bulletRow}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

export default function Info() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Section
        title="Family Head"
        items={[
          "Create the family and share the invite code with everyone else",
          "Add, edit, and delete chores",
          "Complete the current challenge to crown a winner and start a new one",
        ]}
      />
      <Section
        title="Family Members"
        items={[
          "Join a family with just a name and the invite code — no email needed",
          "Add new chores for the family",
          "Mark chores as done — chores can be completed more than once a day",
          "Leave feedback on chores completed by others",
          "View the leaderboard and past challenge results",
        ]}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 28 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 18, fontWeight: "700" },
  bulletRow: { flexDirection: "row", gap: 8, paddingRight: 8 },
  bullet: { fontSize: 15, color: "#3d7cf4" },
  bulletText: { flex: 1, fontSize: 15, lineHeight: 21, color: "#333" },
});
