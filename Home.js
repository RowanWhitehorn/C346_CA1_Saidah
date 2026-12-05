import React, {useState, useEffect} from 'react';
import {StyleSheet, Text, View, SectionList, TouchableOpacity, Image, Alert, ScrollView} from 'react-native';
import {MaterialCommunityIcons} from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {datasource} from './Data';

const Home = ({navigation, route}) => {
    const [foodData, setFoodData] = useState(datasource);
    const [water, setWater] = useState(4);
    const [isLoaded, setIsLoaded] = useState(false);
    const [summaryVisible, setSummaryVisible] = useState(false);

    // Retrieve saved data from Async Storage
    const loadData = async () => {
        try {
            const savedFood = await AsyncStorage.getItem('foodData');
            const savedWater = await AsyncStorage.getItem('water');

            if (savedFood !== null) {
                setFoodData(JSON.parse(savedFood));
            }

            if (savedWater !== null) {
                setWater(JSON.parse(savedWater));
            }

            setIsLoaded(true);

        } catch (error) {
            Alert.alert('Error', 'Unable to load saved data.');
        }
    };

    // Load saved data when the application opens
    useEffect(() => {
        loadData();
    }, []);

    // Save data to Async Storage
    const saveData = async () => {
        try {
            await AsyncStorage.setItem(
                'foodData',
                JSON.stringify(foodData)
            );

            await AsyncStorage.setItem(
                'water',
                JSON.stringify(water)
            );

        } catch (error) {
            Alert.alert('Error', 'Unable to save data.');
        }
    };

    // Save whenever food data or water intake changes
    useEffect(() => {
        if (isLoaded) {
            saveData();
        }
    }, [foodData, water, isLoaded]);

    // Receive information from Add and Edit screens
    useEffect(() => {

        if (!isLoaded) {
            return;
        }

        if (route.params == null) {
            return;
        }

        if (route.params.newFood) {

            const newFood = route.params.newFood;
            const category = route.params.category;

            const updatedData = JSON.parse(JSON.stringify(foodData));

            for (let i = 0; i < updatedData.length; i++) {
                if (updatedData[i].title === category) {
                    updatedData[i].data.push(newFood);
                }
            }

            setFoodData(updatedData);

        } else if (route.params.updatedFood) {

            const updatedFood = route.params.updatedFood;
            const category = route.params.category;

            const updatedData = JSON.parse(JSON.stringify(foodData));

            // Remove the original food entry
            for (let i = 0; i < updatedData.length; i++) {
                for (let j = 0; j < updatedData[i].data.length; j++) {
                    if (updatedData[i].data[j].key === updatedFood.key) {
                        updatedData[i].data.splice(j, 1);
                        break;
                    }
                }
            }

            // Insert the updated food into its selected category
            for (let i = 0; i < updatedData.length; i++) {
                if (updatedData[i].title === category) {
                    updatedData[i].data.push(updatedFood);
                }
            }

            setFoodData(updatedData);

        } else if (route.params.deletedKey) {

            const deletedKey = route.params.deletedKey;
            const updatedData = JSON.parse(JSON.stringify(foodData));

            // Remove the selected food entry
            for (let i = 0; i < updatedData.length; i++) {
                for (let j = 0; j < updatedData[i].data.length; j++) {
                    if (updatedData[i].data[j].key === deletedKey) {
                        updatedData[i].data.splice(j, 1);
                        break;
                    }
                }
            }
            setFoodData(updatedData);
        }

        // Clear processed parameters
        if (route.params.newFood ||
            route.params.updatedFood ||
            route.params.deletedKey) {

            navigation.setParams({
                newFood: undefined,
                updatedFood: undefined,
                deletedKey: undefined,
                category: undefined,
            });
        }

    }, [route.params, isLoaded]);

    // Calculate total calorie intake
    let totalCalories = 0;

    for (let i = 0; i < foodData.length; i++) {
        for (let j = 0; j < foodData[i].data.length; j++) {
            totalCalories += foodData[i].data[j].calories;
        }
    }

    // Daily calorie reference values for Singapore
    // Source: HealthHub Singapore
    const maleReference = 2200;
    const femaleReference = 1800;

    // Check whether reference intake is exceeded
    let maleStatus = 'Not exceeded';
    let femaleStatus = 'Not exceeded';

    if (totalCalories > maleReference) {
        maleStatus = 'Exceeded';
    }

    if (totalCalories > femaleReference) {
        femaleStatus = 'Exceeded';
    }

    // Increase water intake
    const addWater = () => {
        setWater(water + 1);
    };

    // Decrease water intake
    const removeWater = () => {
        if (water > 0) {
            setWater(water - 1);
        }
    };

    // Display each food item
    const renderItem = ({item, section}) => {
        return (
            <TouchableOpacity
                style={styles.foodCard}
                onPress={() => navigation.navigate('Edit', {
                    item: item,
                    category: section.title
                })}
            >
                {item.imageUrl ? (
                    <Image
                        source={{uri: item.imageUrl}}
                        style={styles.foodImage}
                    />
                ) : (
                    <View style={styles.imagePlaceholder}>
                        <MaterialCommunityIcons
                            name="food"
                            size={30}
                            color="#659D89"
                        />
                    </View>
                )}

                <View style={styles.foodInfo}>
                    <Text style={styles.foodName}>
                        {item.name}
                    </Text>

                    <Text style={styles.foodCalories}>
                        {item.calories} kcal
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    // Display meal category and subtotal
    const renderSectionHeader = ({section}) => {
        let subtotal = 0;

        for (let i = 0; i < section.data.length; i++) {
            subtotal += section.data[i].calories;
        }

        return (
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                    {section.title}
                </Text>

                <Text style={styles.sectionCalories}>
                    {subtotal} kcal
                </Text>
            </View>
        );
    };

    return (
        <View style={styles.container}>

            {/* App heading */}
            <View style={styles.header}>
                <Text style={styles.title}>
                    BiteBalance
                </Text>

                <MaterialCommunityIcons
                    name="silverware-fork-knife"
                    size={32}
                    color="#659D89"
                />
            </View>

            {/* Calories and water cards */}
            <View style={styles.dashboard}>
                <View style={styles.calorieCard}>
                    <MaterialCommunityIcons
                        name="fire"
                        size={26}
                        color="#659D89"
                    />

                    <Text style={styles.cardLabel}>
                        Total Calories
                    </Text>

                    <Text style={styles.calorieNumber}>
                        {totalCalories}
                    </Text>

                    <Text style={styles.cardLabel}>
                        kcal
                    </Text>
                </View>

                <View style={styles.waterCard}>
                    <MaterialCommunityIcons
                        name="water"
                        size={26}
                        color="#658DB7"
                    />

                    <Text style={styles.waterLabel}>
                        Water Intake
                    </Text>

                    <View style={styles.waterControls}>
                        <TouchableOpacity onPress={removeWater}>
                            <MaterialCommunityIcons
                                name="minus-circle-outline"
                                size={24}
                                color="#658DB7"
                            />
                        </TouchableOpacity>

                        <Text style={styles.waterNumber}>
                            {water}
                        </Text>

                        <TouchableOpacity onPress={addWater}>
                            <MaterialCommunityIcons
                                name="plus-circle-outline"
                                size={24}
                                color="#658DB7"
                            />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.waterLabel}>
                        glasses
                    </Text>
                </View>
            </View>

            {/* Daily Summary button */}
            <TouchableOpacity
                style={styles.summaryButton}
                onPress={() => setSummaryVisible(true)}
            >
                <MaterialCommunityIcons
                    name="chart-box-outline"
                    size={22}
                    color="#FFFFFF"
                />

                <Text style={styles.summaryButtonText}>
                    View Daily Summary
                </Text>
            </TouchableOpacity>

            {/* Food diary heading */}
            <View style={styles.diaryHeader}>
                <Text style={styles.diaryTitle}>
                    My food diary
                </Text>

                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => navigation.navigate('Add')}
                >
                    <MaterialCommunityIcons
                        name="plus"
                        size={18}
                        color="#FFFFFF"
                    />

                    <Text style={styles.addButtonText}>
                        Add Food
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Food list */}
            <SectionList
                sections={foodData}
                renderItem={renderItem}
                renderSectionHeader={renderSectionHeader}
                keyExtractor={(item) => item.key}
                stickySectionHeadersEnabled={false}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>
                        No food entries to display.
                    </Text>
                }
            />

            {/* Daily Summary pop-up */}
            {summaryVisible && (
                <View style={styles.summaryOverlay}>
                    <View style={styles.summaryCard}>

                        {/* Summary header */}
                        <View style={styles.summaryHeader}>
                            <Text style={styles.summaryTitle}>
                                Daily Summary
                            </Text>

                            <TouchableOpacity
                                onPress={() => setSummaryVisible(false)}
                            >
                                <MaterialCommunityIcons
                                    name="close"
                                    size={25}
                                    color="#355D50"
                                />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>

                            {/* Total calories */}
                            <View style={styles.summaryTotalCard}>
                                <MaterialCommunityIcons
                                    name="fire"
                                    size={30}
                                    color="#659D89"
                                />

                                <Text style={styles.cardLabel}>
                                    Total Calories
                                </Text>

                                <Text style={styles.calorieNumber}>
                                    {totalCalories} kcal
                                </Text>
                            </View>

                            {/* Daily calorie comparison */}
                            <Text style={styles.summarySectionTitle}>
                                Daily Calorie Reference
                            </Text>

                            {/* Male reference */}
                            <View style={styles.referenceCard}>
                                <View style={styles.summaryInfoRow}>
                                    <MaterialCommunityIcons
                                        name="gender-male"
                                        size={24}
                                        color="#658DB7"
                                    />

                                    <Text style={styles.referenceLabel}>
                                        Male
                                    </Text>
                                </View>

                                <Text style={styles.referenceText}>
                                    {totalCalories} / {maleReference} kcal
                                </Text>

                                <Text style={styles.referenceStatus}>
                                    {maleStatus}
                                </Text>
                            </View>

                            {/* Female reference */}
                            <View style={styles.referenceCard}>
                                <View style={styles.summaryInfoRow}>
                                    <MaterialCommunityIcons
                                        name="gender-female"
                                        size={24}
                                        color="#D77D98"
                                    />

                                    <Text style={styles.referenceLabel}>
                                        Female
                                    </Text>
                                </View>

                                <Text style={styles.referenceText}>
                                    {totalCalories} / {femaleReference} kcal
                                </Text>

                                <Text style={styles.referenceStatus}>
                                    {femaleStatus}
                                </Text>
                            </View>

                            {/* Water intake */}
                            <View style={styles.summaryWaterCard}>
                                <MaterialCommunityIcons
                                    name="water"
                                    size={30}
                                    color="#658DB7"
                                />

                                <Text style={styles.waterLabel}>
                                    Water Intake
                                </Text>

                                <Text style={styles.waterNumber}>
                                    {water}
                                </Text>

                                <Text style={styles.waterLabel}>
                                    glasses
                                </Text>
                            </View>

                            {/* Calorie reference disclaimer */}
                            <Text style={styles.summaryDisclaimer}>
                                Based on Singapore's average recommended daily
                                calorie intake.
                            </Text>
                        </ScrollView>
                    </View>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5FBF8',
        paddingHorizontal: 18,
        paddingTop: 50
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20
    },

    title: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#355D50'
    },

    dashboard: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 15
    },

    calorieCard: {
        flex: 1,
        backgroundColor: '#D6EBE0',
        borderRadius: 18,
        padding: 14,
        alignItems: 'center'
    },

    cardLabel: {
        fontSize: 12,
        color: '#355D50',
        marginTop: 3
    },

    calorieNumber: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#355D50',
        marginTop: 4
    },

    waterCard: {
        flex: 1,
        backgroundColor: '#E1EBF5',
        borderRadius: 18,
        padding: 14,
        alignItems: 'center'
    },

    waterLabel: {
        fontSize: 12,
        color: '#41678D',
        marginTop: 3
    },

    waterControls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        marginTop: 4
    },

    waterNumber: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#41678D'
    },

    summaryButton: {
        backgroundColor: '#659D89',
        borderRadius: 12,
        padding: 14,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        marginBottom: 22
    },

    summaryButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 15
    },

    diaryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14
    },

    diaryTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#355D50'
    },

    addButton: {
        backgroundColor: '#355D50',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 9,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4
    },

    addButtonText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: 'bold'
    },

    sectionHeader: {
        backgroundColor: '#D6EBE0',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 9,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8
    },

    sectionTitle: {
        color: '#355D50',
        fontSize: 14,
        fontWeight: 'bold'
    },

    sectionCalories: {
        color: '#355D50',
        fontSize: 12
    },

    foodCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 10,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E5EFE9'
    },

    foodImage: {
        width: 65,
        height: 65,
        borderRadius: 10
    },

    imagePlaceholder: {
        width: 65,
        height: 65,
        borderRadius: 10,
        backgroundColor: '#D6EBE0',
        justifyContent: 'center',
        alignItems: 'center'
    },

    foodInfo: {
        flex: 1,
        marginLeft: 12
    },

    foodName: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#355D50'
    },

    foodCalories: {
        fontSize: 13,
        color: '#777777',
        marginVertical: 3
    },

    emptyText: {
        textAlign: 'center',
        color: '#659D89',
        marginTop: 25
    },

    listContent: {
        paddingBottom: 25
    },

    // Daily Summary pop-up styles
    summaryOverlay: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        zIndex: 10
    },

    summaryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16
    },

    summaryTitle: {
        fontSize: 21,
        fontWeight: 'bold',
        color: '#355D50'
    },

    referenceLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#355D50'
    },

    summaryCard: {
        width: '100%',
        maxWidth: 400,
        maxHeight: '90%',
        backgroundColor: '#FFFFFF',
        borderRadius: 22,
        padding: 20
    },

    summaryTotalCard: {
        backgroundColor: '#D6EBE0',
        borderRadius: 18,
        padding: 18,
        alignItems: 'center',
        marginBottom: 20
    },

    summarySectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#355D50',
        marginBottom: 12
    },

    referenceCard: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D6EBE0',
        borderRadius: 14,
        padding: 14,
        marginBottom: 12
    },

    summaryInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8
    },

    referenceText: {
        fontSize: 15,
        color: '#355D50',
        marginBottom: 6
    },

    referenceStatus: {
        fontSize: 13,
        color: '#659D89'
    },

    summaryWaterCard: {
        backgroundColor: '#E1EBF5',
        borderRadius: 18,
        padding: 16,
        alignItems: 'center',
        marginTop: 4,
        marginBottom: 15
    },

    summaryDisclaimer: {
        fontSize: 11,
        color: '#777777',
        textAlign: 'center',
        lineHeight: 16
    }
});

export default Home;