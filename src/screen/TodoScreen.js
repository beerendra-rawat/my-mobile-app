import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Keyboard,
    TouchableWithoutFeedback,
    FlatList
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useEffect, useState } from "react";

export default function TodoScreen() {

    const [task, setTask] = useState('')
    const [tasks, setTasks] = useState([])
    const [editId, setEditId] = useState(null)

    useEffect(() => {
        loadTask()
    }, [])

    const asyncStorageLog = async () => {
        try {
            let keys = await AsyncStorage.getAllKeys()
            console.log("All keys", keys)
            const stores = await AsyncStorage.multiGet(keys);
            console.log("All Data:", stores);
        }
        catch (error) {
            console.log('async storage show error', error)
        }
    }
    useEffect(() => {
        asyncStorageLog();
    }, [tasks]);

    const loadTask = async () => {
        const saved = await AsyncStorage.getItem('tasks')
        if (saved) {
            setTasks(JSON.parse(saved));
        }
    }

    const saveTasks = async (data) => {
        await AsyncStorage.setItem('tasks', JSON.stringify(data))
    }

    const addTask = () => {
        if (!task.trim()) return;

        if (editId) {
            const updated = tasks.map(t =>
                t.id === editId ? { ...t, text: task } : t
            );
            setTasks(updated);
            saveTasks(updated);
            setEditId(null);
        } else {
            const newTasks = [
                ...tasks,
                { id: Date.now(), text: task }
            ];
            setTasks(newTasks);
            saveTasks(newTasks);
        }
        setTask('');
        Keyboard.dismiss();
    };

    const editTask = (item) => {
        setTask(item.text);
        setEditId(item.id);
    };
    const deleteTask = (id) => {
        const updated = tasks.filter(t => t.id !== id);
        setTasks(updated);
        saveTasks(updated);
        setTask('')
    };
    return (
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <KeyboardAvoidingView style={{ flex: 1 }}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}>
                    <View>
                        <View style={styles.container}>
                            <Text style={styles.heading}>📝 To-do List</Text>
                            <View style={styles.searchRow}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter the task..."
                                    value={task}
                                    onChangeText={setTask}
                                    returnKeyType="search"
                                    onSubmitEditing={addTask}
                                />
                                <TouchableOpacity onPress={addTask}
                                    style={styles.searchBtn}
                                >
                                    <Text style={styles.searchBtnText}>
                                        {editId ? "Save" : "Add"}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <FlatList
                            data={tasks}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={({ item }) => (
                                <View style={styles.taskRow}>
                                    <Text style={styles.taskText}>{item.text}</Text>

                                    <View style={styles.btnRow}>
                                        <TouchableOpacity
                                            onPress={() => editTask(item)}
                                            style={styles.editBtn}
                                        >
                                            <Text style={styles.btnText}>Edit</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            onPress={() => deleteTask(item.id)}
                                            style={styles.deleteBtn}
                                        >
                                            <Text style={styles.btnText}>Delete</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            )}
                            contentContainerStyle={{paddingBottom: 50}}
                        />
                    </View>
                </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
        </SafeAreaView>
    );
}
const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#eef2ff",
    },
    heading: {
        fontSize: 26,
        fontWeight: "700",
        textAlign: "center",
        marginBottom: 20,
        color: "#1a73e8",
    },

    searchRow: {
        marginLeft: 15,
        marginRight: 15,
        flexDirection: "row",
        marginBottom: 16,
    },

    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#bcd2ff",
        backgroundColor: "#fff",
        padding: 10,
        borderRadius: 10,
        marginRight: 10,
    },

    searchBtn: {
        backgroundColor: "#1a73e8",
        paddingHorizontal: 18,
        justifyContent: "center",
        borderRadius: 10,
    },

    searchBtnText: {
        color: "#fff",
        fontWeight: "600",
    },

    taskRow: {
        marginLeft: 10,
        marginRight: 10,
        flexDirection: "row",
        backgroundColor: "#fff",
        padding: 12,
        borderRadius: 10,
        marginBottom: 10,
        justifyContent: "space-between",
        alignItems: "center",
    },

    taskText: {
        fontSize: 16,
        flex: 1,
    },

    btnRow: {
        flexDirection: "row",
        gap: 8,
    },

    editBtn: {
        backgroundColor: "green",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 6,
    },

    deleteBtn: {
        backgroundColor: "red",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 6,
    },

    btnText: {
        color: "#fff",
        fontSize: 12,
    }
})
