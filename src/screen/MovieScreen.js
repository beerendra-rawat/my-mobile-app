import { useState } from "react";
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
    Image,
    FlatList
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const DUMMY_IMAGE = require("../../assets/cinema.jpg");

export default function MovieScreen() {

    const [movieName, setMovieName] = useState('');
    const [movie, setMovie] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [imgError, setImgError] = useState(false);

    const handleSearch = async () => {
        if (!movieName.trim()) return;
        setMovie(null)
        setLoading(true)
        setError('')

        try {
            setImgError(false);
            // const response = await fetch(`https://www.omdbapi.com/?t=${movieName}&apikey=521d81bc`);
            const response = await fetch(`https://www.omdbapi.com/?apikey=521d81bc&s=${encodeURIComponent(
                movieName
            )}`)
            const data = await response.json();
            console.log(data)
            if (data.Error) {
                setError(data.Error);
                return;
            }
            setMovie(data.Search);
        } catch (error) {
            console.error("movie not found", error);
        }
        finally {
            setLoading(false)
        }

    };
    return (
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                >
                    <View style={{ flex: 1 }}>
                        <View style={styles.container}>
                            <Text style={styles.heading}>🎬 Movie Explorer</Text>
                            <View style={styles.searchRow}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter the movie name..."
                                    value={movieName}
                                    onChangeText={setMovieName}
                                    returnKeyType="search"
                                    onSubmitEditing={handleSearch}
                                />
                                <TouchableOpacity
                                    style={styles.searchBtn}
                                    onPress={handleSearch}
                                >
                                    <Text style={styles.searchBtnText}>Search</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={{ flex: 1 }}>
                            {movie && (
                                <FlatList
                                    data={movie}
                                    keyExtractor={(item, index) => item.imdbID + "_" + index}
                                    renderItem={({ item }) => (
                                        <View style={styles.movieCard}>
                                            <Image
                                                source={
                                                    !imgError && item.Poster && item.Poster !== "N/A"
                                                        ? { uri: item.Poster }
                                                        : DUMMY_IMAGE
                                                }
                                                onError={() => setImgError(true)}
                                                style={styles.poster}
                                            />
                                            <View style={styles.info}>
                                                <Text style={styles.title}>{item.Title}</Text>
                                                <Text style={styles.meta}>Year: {item.Year}</Text>
                                            </View>
                                        </View>
                                    )}
                                    contentContainerStyle={{ paddingBottom: 40 }}
                                />
                            )}
                            {loading && <Text>Loading...</Text>}
                            {error && <Text>{error}</Text>}
                        </View>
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

    movieCard: {
        backgroundColor: "#fff",
        borderRadius: 14,
        marginTop: 10,
        elevation: 4,
        marginLeft: 15,
        marginRight: 15,
        padding: 14,
        alignItems: "center",
    },


    poster: {
        width: "80%",
        height: 420,
        borderRadius: 12,
        marginBottom: 12,
    },

    title: {
        fontSize: 18,
        fontWeight: "700",
        color: "#black",
        textAlign: "center",
        marginBottom: 4,
    },

    meta: {
        fontSize: 14,
        color: "#black",
        textAlign: "center",
    },
});