import React, {useState} from 'react';
import {StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Image} from 'react-native';
import {Picker} from '@react-native-picker/picker';
import {MaterialCommunityIcons} from '@expo/vector-icons';

const Add = ({navigation}) => {
    const [name, setName] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [category, setCategory] = useState('Breakfast');
    const [calories, setCalories] = useState('');

    // Add a new food entry
    const addFood = () => {
        const newFood = {
            key: Date.now().toString(),
            name: name,
            imageUrl: imageUrl,
            calories: Number(calories),
        };

        navigation.popTo('Home', {
            newFood: newFood,
            category: category
        });
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
        >

            {/* Back button and heading */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <MaterialCommunityIcons
                        name="arrow-left"
                        size={25}
                        color="#355D50"
                    />
                </TouchableOpacity>

                <Text style={styles.title}>
                    Add Food
                </Text>
            </View>

            {/* Food image preview */}
            <View style={styles.imagePreview}>
                {imageUrl !== '' ? (
                    <Image
                        source={{uri: imageUrl}}
                        style={styles.previewImage}
                        resizeMode="cover"
                    />
                ) : (
                    <View style={styles.placeholder}>
                        <MaterialCommunityIcons
                            name="image-plus"
                            size={45}
                            color="#659D89"
                        />

                        <Text style={styles.previewHint}>
                            Enter an image URL below
                        </Text>
                    </View>
                )}
            </View>

            {/* Food name */}
            <Text style={styles.label}>
                Food Name
            </Text>

            <TextInput
                style={styles.input}
                placeholder="e.g. Chicken Rice"
                placeholderTextColor="#999999"
                value={name}
                onChangeText={setName}
            />

            {/* Image URL */}
            <Text style={styles.label}>
                Image URL
            </Text>

            <TextInput
                style={styles.input}
                placeholder="Paste your food image URL"
                placeholderTextColor="#999999"
                value={imageUrl}
                onChangeText={setImageUrl}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
            />

            {/* Meal category */}
            <Text style={styles.label}>
                Meal Category
            </Text>

            <View style={styles.pickerContainer}>
                <Picker
                    selectedValue={category}
                    onValueChange={(value) =>
                        setCategory(value)}
                    style={styles.picker}
                >
                    <Picker.Item
                        label="Breakfast"
                        value="Breakfast"
                    />
                    <Picker.Item
                        label="Lunch"
                        value="Lunch"
                    />
                    <Picker.Item
                        label="Dinner"
                        value="Dinner"
                    />
                    <Picker.Item
                        label=" Dessert"
                        value="Dessert"
                    />
                    <Picker.Item
                        label="Drinks"
                        value="Drinks"
                    />
                </Picker>
            </View>

            {/* Calories */}
            <Text style={styles.label}>
                Calories (kcal)
            </Text>

            <TextInput
                style={styles.input}
                placeholder="e.g. 350"
                placeholderTextColor="#999999"
                keyboardType="numeric"
                value={calories}
                onChangeText={setCalories}
            />

            {/* Add Food button */}
            <TouchableOpacity
                style={styles.addButton}
                onPress={addFood}
            >
                <MaterialCommunityIcons
                    name="plus"
                    size={24}
                    color="#FFFFFF"
                />

                <Text style={styles.addButtonText}>
                    Add Food
                </Text>
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5FBF8'
    },

    content: {
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 35
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 22
    },

    backButton: {
        marginRight: 15,
        padding: 5
    },

    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#355D50'
    },

    imagePreview: {
        height: 165,
        backgroundColor: '#D6EBE0',
        borderRadius: 18,
        overflow: 'hidden',
        marginBottom: 22
    },

    previewImage: {
        width: '100%',
        height: '100%'
    },

    placeholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    previewHint: {
        fontSize: 12,
        color: '#659D89',
        marginTop: 4
    },

    label: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#355D50',
        marginBottom: 7
    },

    input: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D6EBE0',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 13,
        fontSize: 14,
        color: '#355D50',
        marginBottom: 18
    },

    pickerContainer: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D6EBE0',
        borderRadius: 12,
        marginBottom: 18,
        overflow: 'hidden'
    },

    picker: {
        color: '#355D50'
    },

    addButton: {
        backgroundColor: '#659D89',
        borderRadius: 12,
        padding: 15,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6
    },

    addButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold'
    }
});
export default Add;