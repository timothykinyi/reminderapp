// screens/HomeScreen.js
import React, { useState, useEffect, useCallback, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import moment from 'moment';
import { getReminders, saveReminder, deleteReminder } from '../services/storage';
import { ThemeContext } from '../constants/ThemeContext';
import ReminderCard from '../components/ReminderCard';
import AppLayout from '../components/AppLayout'; // 👈 Import the new layout component
import { cancelReminderNotification } from '../services/notificationService';


const HomeScreen = ({ navigation }) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const [reminders, setReminders] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('All');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const resetRecurringReminders = async (allReminders) => {
    const updatedReminders = allReminders.map(r => {
      const reminderMoment = moment(r.date);
      const now = moment();
      let shouldReset = false;
  
      if (r.completed) {
        if (r.repeat === 'Daily' && now.dayOfYear() > reminderMoment.dayOfYear()) {
          shouldReset = true;
        } else if (r.repeat === 'Weekly' && now.isoWeek() > reminderMoment.isoWeek()) {
          shouldReset = true;
        } else if (r.repeat === 'Monthly' && now.month() > reminderMoment.month()) {
          shouldReset = true;
        }
      }
      
      if (shouldReset) {
        return { ...r, completed: false, date: now.toISOString() };
      }
  
      return r;
    });
  
    for (const r of updatedReminders) {
      await saveReminder(r);
    }
    
    return updatedReminders;
  };
  
  const fetchAndSortReminders = async () => {
    let fetchedReminders = await getReminders();
    fetchedReminders = await resetRecurringReminders(fetchedReminders);

    const sortedReminders = fetchedReminders.sort((a, b) => {
      const aDate = moment(a.date);
      const bDate = moment(b.date);
      const now = moment();

      const aIsOverdue = !a.completed && aDate.isBefore(now, 'minute');
      const bIsOverdue = !b.completed && bDate.isBefore(now, 'minute');

      if (aIsOverdue && !bIsOverdue) return -1;
      if (!aIsOverdue && bIsOverdue) return 1;

      const aIsToday = aDate.isSame(now, 'day');
      const bIsToday = bDate.isSame(now, 'day');

      if (aIsToday && !bIsToday) return -1;
      if (!aIsToday && bIsToday) return 1;
      if (aIsToday && bIsToday) {
        return aDate.diff(bDate);
      }

      if (aDate.diff(bDate) !== 0) {
        return aDate.diff(bDate);
      }

      const priorityOrder = { 'High': 1, 'Medium': 2, 'Low': 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    setReminders(sortedReminders);
  };

  useFocusEffect(
    useCallback(() => {
      fetchAndSortReminders();
    }, [])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAndSortReminders();
    setRefreshing(false);
  }, []);

  const toggleComplete = async (reminder) => {
    const updated = { ...reminder, completed: !reminder.completed };
    await saveReminder(updated);
    fetchAndSortReminders();
  };

  const onDelete = async (id, notificationId) => {
    await deleteReminder(id);
    await cancelReminderNotification(notificationId);
    fetchAndSortReminders();
  };

  const onEdit = (reminder) => {
    navigation.navigate('AddReminderEdit', { reminder });
  };

  const getFilteredReminders = () => {
    let filteredList = reminders;
  
    if (filter === 'Completed') {
      filteredList = filteredList.filter(r => r.completed);
    } else if (filter !== 'All') {
      filteredList = filteredList.filter(r => r.category === filter && !r.completed);
    } else {
      filteredList = filteredList.filter(r => !r.completed);
    }
  
    if (searchQuery) {
      const lowerCaseQuery = searchQuery.toLowerCase();
      filteredList = filteredList.filter(r => 
        r.title.toLowerCase().includes(lowerCaseQuery) ||
        (r.notes && r.notes.toLowerCase().includes(lowerCaseQuery)) ||
        r.category.toLowerCase().includes(lowerCaseQuery)
      );
    }
  
    return filteredList;
  };

  const filteredReminders = getFilteredReminders();
  const allCategories = [...new Set(reminders.map(r => r.category))];
  const greeting = moment().format('a') === 'am' ? 'Good morning' : 'Good afternoon';

  const renderReminder = ({ item }) => (
    <ReminderCard
      reminder={item}
      onEdit={() => onEdit(item)}
      onComplete={() => toggleComplete(item)}
      onDelete={onDelete}
    />
  );

  return (
    <AppLayout
      title={greeting}
      showFilter={true}
      filter={filter}
      onFilterPress={() => setIsFilterModalVisible(true)}
      onAddPress={() => navigation.navigate('Add')}
    >
      <View style={[styles.searchContainer, { backgroundColor: isDarkMode ? '#444' : '#fff', borderColor: theme.border }]}>
        <Ionicons name="search" size={20} color={theme.subText} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search reminders..."
          placeholderTextColor={theme.subText}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <FlatList
        data={filteredReminders}
        keyExtractor={(item, index) => item?.id?.toString() || index.toString()}
        renderItem={renderReminder}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Ionicons name="checkmark-done-circle-outline" size={80} color={theme.subText} />
            <Text style={[styles.emptyText, { color: theme.subText }]}>No reminders match your criteria.</Text>
            {searchQuery === '' && (
              <TouchableOpacity onPress={() => navigation.navigate('Add')} style={[styles.addButton, { backgroundColor: theme.primary }]}>
                <Text style={[styles.addButtonText, { color: theme.buttonText }]}>Add your first reminder</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={isFilterModalVisible}
        onRequestClose={() => {
          setIsFilterModalVisible(!isFilterModalVisible);
        }}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPressOut={() => setIsFilterModalVisible(false)}
        >
          <View style={[styles.modalView, { backgroundColor: theme.card }]}>
            <TouchableOpacity
              key="all-filter"
              style={[styles.modalOption, { borderBottomColor: theme.border }]}
              onPress={() => { setFilter('All'); setIsFilterModalVisible(false); }}
            >
              <Text style={[styles.modalOptionText, { color: theme.text }]}>All</Text>
            </TouchableOpacity>
            {allCategories.map((category, index) => (
              <TouchableOpacity
                key={`${category}-${index}`}
                style={[styles.modalOption, { borderBottomColor: theme.border }]}
                onPress={() => { setFilter(category); setIsFilterModalVisible(false); }}
              >
                <Text style={[styles.modalOptionText, { color: theme.text }]}>{category}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              key="completed-filter"
              style={[styles.modalOption, { borderBottomWidth: 0 }]}
              onPress={() => { setFilter('Completed'); setIsFilterModalVisible(false); }}
            >
              <Text style={[styles.modalOptionText, { color: theme.text }]}>Completed</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </AppLayout>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    paddingHorizontal: 15,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
    height: 50,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    fontSize: 18,
    marginTop: 10,
    marginBottom: 20,
    textAlign: 'center',
  },
  addButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  addButtonText: {
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalOption: {
    width: '100%',
    padding: 15,
    borderBottomWidth: 1,
  },
  modalOptionText: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});