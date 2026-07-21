import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { signOut } from "firebase/auth";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  deleteDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

// Returns today's date as YYYY-MM-DD, used as a simple key for "done today"
function todayKey() {
  return new Date().toISOString().split("T")[0];
}

export default function HabitsScreen() {
  const [habits, setHabits] = useState([]);
  const [newHabit, setNewHabit] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    const q = query(collection(db, "habits"), where("uid", "==", uid));

    // Real-time listener - UI updates instantly across devices/sessions
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setHabits(list);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.log(err);
        setError("Couldn't load habits. Check your connection.");
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const addHabit = async () => {
    const title = newHabit.trim();
    if (!title) return;
    setNewHabit("");
    try {
      await addDoc(collection(db, "habits"), {
        uid: auth.currentUser.uid,
        title,
        streak: 0,
        lastCompleted: null,
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      Alert.alert("Error", "Couldn't add habit. Please try again.");
    }
  };

  const toggleToday = async (habit) => {
    const key = todayKey();
    const alreadyDoneToday = habit.lastCompleted === key;
    try {
      await updateDoc(doc(db, "habits", habit.id), {
        lastCompleted: alreadyDoneToday ? null : key,
        streak: alreadyDoneToday
          ? Math.max(0, habit.streak - 1)
          : habit.streak + 1,
      });
    } catch (e) {
      Alert.alert("Error", "Couldn't update habit.");
    }
  };

  const removeHabit = (habit) => {
    Alert.alert("Delete habit", `Delete "${habit.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteDoc(doc(db, "habits", habit.id)),
      },
    ]);
  };

  const renderItem = ({ item }) => {
    const doneToday = item.lastCompleted === todayKey();
    return (
      <View style={styles.card}>
        <TouchableOpacity
          style={[styles.checkbox, doneToday && styles.checkboxDone]}
          onPress={() => toggleToday(item)}
        >
          {doneToday && <Text style={styles.checkmark}>✓</Text>}
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={[styles.habitTitle, doneToday && styles.habitDone]}>
            {item.title}
          </Text>
          <Text style={styles.streakText}>🔥 {item.streak} day streak</Text>
        </View>

        <TouchableOpacity onPress={() => removeHabit(item)} style={styles.deleteBtn}>
          <Text style={styles.deleteText}>✕</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Your Habits</Text>
          <Text style={styles.headerSubtitle}>{auth.currentUser?.email}</Text>
        </View>
        <TouchableOpacity onPress={() => signOut(auth)}>
          <Text style={styles.signOut}>Sign out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.addRow}>
        <TextInput
          style={styles.addInput}
          placeholder="Add a new habit (e.g. Drink water)"
          value={newHabit}
          onChangeText={setNewHabit}
          onSubmitEditing={addHabit}
          returnKeyType="done"
        />
        <TouchableOpacity style={styles.addBtn} onPress={addHabit}>
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#4F46E5" />
        </View>
      )}

      {!loading && error && (
        <View style={styles.centerBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {!loading && !error && habits.length === 0 && (
        <View style={styles.centerBox}>
          <Text style={styles.emptyEmoji}>🌱</Text>
          <Text style={styles.emptyTitle}>No habits yet</Text>
          <Text style={styles.emptySubtitle}>
            Add your first habit above to start tracking your streak.
          </Text>
        </View>
      )}

      {!loading && !error && habits.length > 0 && (
        <FlatList
          data={habits}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0F172A",
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#94A3B8",
    marginTop: 2,
  },
  signOut: {
    color: "#EF4444",
    fontWeight: "600",
    marginTop: 4,
  },
  addRow: {
    flexDirection: "row",
    marginBottom: 20,
  },
  addInput: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    marginRight: 10,
  },
  addBtn: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#4F46E5",
    justifyContent: "center",
    alignItems: "center",
  },
  addBtnText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "600",
    marginTop: -2,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#EEF2F6",
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  checkboxDone: {
    backgroundColor: "#22C55E",
    borderColor: "#22C55E",
  },
  checkmark: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  habitTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0F172A",
  },
  habitDone: {
    color: "#94A3B8",
    textDecorationLine: "line-through",
  },
  streakText: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 3,
  },
  deleteBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  deleteText: {
    color: "#CBD5E1",
    fontSize: 16,
    fontWeight: "600",
  },
  centerBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 60,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#0F172A",
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
    paddingHorizontal: 30,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 14,
    textAlign: "center",
    paddingHorizontal: 30,
  },
});
