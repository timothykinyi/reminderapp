// screens/SettingsScreen.js
import React, { useContext } from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import { ThemeContext } from '../constants/ThemeContext';
import AppLayout from '../components/AppLayout'; // 👈 Import the new layout component

const SettingsScreen = ({ navigation }) => {
  const { theme, isDarkMode, toggleTheme } = useContext(ThemeContext);

  return (
    <AppLayout title="Settings">
      <View style={[styles.container, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.settingText, { color: theme.text }]}>Dark Mode</Text>
        <Switch
          trackColor={{ false: theme.subText, true: theme.primary }}
          thumbColor={theme.buttonText}
          ios_backgroundColor={theme.subText}
          onValueChange={toggleTheme}
          value={isDarkMode}
        />
      </View>
    </AppLayout>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    margin: 20,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
  },
  settingText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});