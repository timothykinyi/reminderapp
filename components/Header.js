// components/Header.js
import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../constants/ThemeContext';
import moment from 'moment';

const Header = ({ title, showFilter = false, filter = 'All', onFilterPress, onAddPress }) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const greeting = moment().format('a') === 'am' ? 'Good morning' : 'Good afternoon';

  const titleToDisplay = title || greeting;

  return (
    <View style={styles.header}>
      <Text style={[styles.title, { color: theme.text }]}>{titleToDisplay}</Text>
      <View style={styles.headerButtons}>
        {showFilter && (
          <TouchableOpacity onPress={onFilterPress} style={styles.filterButton}>
            <Ionicons name="funnel-outline" size={24} color={theme.text} />
            <Text style={[styles.filterText, { color: theme.text }]}>{filter}</Text>
          </TouchableOpacity>
        )}
        {onAddPress && (
          <TouchableOpacity onPress={onAddPress}>
            <Ionicons name="add-circle" size={36} color={theme.primary} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
    height: 90, // 👈 Added a fixed height for consistency
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
  },
  filterText: {
    fontSize: 16,
    marginLeft: 5,
  },
});

export default Header;