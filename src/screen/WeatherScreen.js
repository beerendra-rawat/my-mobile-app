import { useState, useEffect, use } from "react";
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
    Image
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Location from "expo-location";

export default function WeatherScreen() {

    const [city, setCity] = useState('');
    const [weather, setWeather] = useState(null)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadCurrentLocationWeather();
    }, []);

    const loadCurrentLocationWeather = async () => {
        setLoading(true)
        setError('')
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();

            if (status !== "granted") {
                setError("Location permission denied");
                return;
                setLoading(data.loading);
            }

            const location = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = location.coords;

            const response = await fetch(`https://api.weatherapi.com/v1/current.json?key=d62ae84d24454e5f83245510251410&q=${latitude},${longitude}&aqi=no`)
            let data = await response.json()

            if (data.error) {
                setError(data.error.message);
                return;
            }
            setWeather(data)
        }
        catch (error) {
            console.error('Failed to fetch weather data', error)
            setError("Something went wrong. Please try again.")
        }
        finally {
            setLoading(false);
        }
        setCity('')
    };
    
    const handleSearch = async () => {
        if (!city.trim()) return;

        setWeather(null)
        setError('')
        try {
            const response = await fetch(`https://api.weatherapi.com/v1/current.json?key=d62ae84d24454e5f83245510251410&q=${city}&aqi=yes`)
            let data = await response.json()
            console.log(data)
            if (data.error) {
                setError(data.error.message);
                return;
            }
            setWeather(data)
        }
        catch (error) {
            console.error('Failed to fetch weather data', error)
        }
        setCity('')
    }

    return (
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <KeyboardAvoidingView style={{ flex: 1 }}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}>
                    <View>
                        <View style={styles.container}>
                            <Text style={styles.heading}>🌦 Weather Updates</Text>
                            <View style={styles.searchRow}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter the city name..."
                                    value={city}
                                    onChangeText={setCity}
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
                        {weather && (
                            <View style={styles.card}>
                                <Text style={styles.cityName}>
                                    {weather.location.name},{" "}
                                    {weather.location.region}
                                </Text>
                                <Text>
                                    {weather.location.country} •{" "}
                                    {weather.location.localtime}
                                </Text>
                                <View>
                                    <Image
                                        source={{ uri: "https:" + weather.current.condition.icon }}
                                        style={{ width: 80, height: 80 }}
                                    />
                                    <View>
                                        <Text>{weather.current.temp_c}°C</Text>
                                        <Text>{weather.current.condition.text}</Text>
                                    </View>
                                </View>
                            </View>
                        )}
                        {loading && <Text>Loading...</Text>}
                        {error && <Text>{error}</Text>}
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
    card: {
        backgroundColor: "#fff",
        padding: 16,
        borderRadius: 12,
        margin: 16,
    },
    cityName: {
        fontSize: 20,
        fontWeight: "700",
    },
})