// screens/AddReminderScreen.js
import React, { useState, useContext, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Modal,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { v4 as uuidv4 } from 'uuid';
import { saveReminder, getCategories, addCategory } from '../services/storage';
import { ThemeContext } from '../constants/ThemeContext';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { useFocusEffect } from '@react-navigation/native';
import PopupNotification from '../components/PopupNotification';
import AdvancedNoteInput from '../components/AdvancedNoteInput';
import { scheduleReminderNotification, cancelReminderNotification } from '../services/notificationService';
import AppLayout from '../components/AppLayout';

const repeatOptions = ['Never', 'Daily', 'Weekly', 'Monthly'];
const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const priorities = ['High', 'Medium', 'Low'];

const AddReminderEditScreen = ({ navigation, route }) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const existingReminder = route.params?.reminder;

  const [title, setTitle] = useState(existingReminder?.title || '');
  const [notes, setNotes] = useState(existingReminder?.notes || '');
  const [date, setDate] = useState(existingReminder?.date ? new Date(existingReminder.date) : new Date());
  const [isDatePickerVisible, setDatePickerVisible] = useState(false);
  const [isTimePickerVisible, setTimePickerVisible] = useState(false);
  const [repeat, setRepeat] = useState(existingReminder?.repeat || 'Never');
  const [selectedDays, setSelectedDays] = useState(existingReminder?.days || []);
  const [category, setCategory] = useState(existingReminder?.category || 'Personal');
  const [priority, setPriority] = useState(existingReminder?.priority || 'Medium');
  const [categories, setCategories] = useState([]);
  const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);
  const [isPriorityModalVisible, setIsPriorityModalVisible] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [popupVisible, setPopupVisible] = useState(false);
  const [popupMessage, setPopupMessage] = useState('');
  const [popupType, setPopupType] = useState('success');

  const showPopup = (message, type = 'success') => {
    setPopupMessage(message);
    setPopupType(type);
    setPopupVisible(true);
  };

  const closePopup = () => {
    setPopupVisible(false);
  };

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchCategories();
    setIsRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      onRefresh();
      if (route.params?.reminder) {
        const reminder = route.params.reminder;
        setTitle(reminder.title || '');
        setNotes(reminder.notes || '');
        setDate(reminder.date ? new Date(reminder.date) : new Date());
        setRepeat(reminder.repeat || 'Never');
        setSelectedDays(reminder.days || []);
        setCategory(reminder.category || 'Personal');
        setPriority(reminder.priority || 'Medium');
      } else {
        handleClearForm();
      }
    }, [route.params])
  );

  const fetchCategories = async () => {
    try {
      const fetchedCategories = await getCategories();
      setCategories(fetchedCategories);
    } catch (e) {
      showPopup('Failed to load categories.', 'error');
    }
  };

  const handleAddCategory = async () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      try {
        const updatedCategories = await addCategory(newCategory.trim());
        setCategories(updatedCategories);
        setCategory(newCategory.trim());
        setNewCategory('');
        setIsCategoryModalVisible(false);
        setShowNewCategoryInput(false);
      } catch (e) {
        showPopup('Failed to add category.', 'error');
      }
    }
  };

  const showDatePicker = () => setDatePickerVisible(true);
  const hideDatePicker = () => setDatePickerVisible(false);
  const showTimePicker = () => setTimePickerVisible(true);
  const hideTimePicker = () => setTimePickerVisible(false);

  const handleConfirmDate = (selectedDate) => {
    setDate(selectedDate);
    if (repeat !== 'Never') {
        setRepeat('Never');
    }
    hideDatePicker();
  };

  const handleConfirmTime = (selectedTime) => {
    setDate(selectedTime);
    hideTimePicker();
  };

  const toggleDay = (day) => {
    if (repeat !== 'Weekly') {
      setRepeat('Weekly');
    }
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleClearForm = () => {
    setTitle('');
    setNotes('');
    setDate(new Date());
    setRepeat('Never');
    setSelectedDays([]);
    setCategory('Personal');
    setPriority('Medium');
    setValidationError('');
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setValidationError('Please enter a reminder title.');
      return;
    }
    setValidationError('');

    const finalCategory = showNewCategoryInput && newCategory.trim() ? newCategory.trim() : category;

    const reminderDays = 
      repeat === 'Daily' 
      ? daysOfWeek
      : repeat === 'Weekly'
      ? selectedDays
      : [];

    const newReminder = {
      id: existingReminder?.id || uuidv4(),
      title,
      notes,
      date: date.toISOString(),
      category: finalCategory,
      priority,
      completed: existingReminder?.completed || false,
      repeat,
      days: reminderDays,
    };

    try {
      if (existingReminder?.notificationId) {
        await cancelReminderNotification(existingReminder.notificationId);
      }

      const notificationId = await scheduleReminderNotification(newReminder);
      
      newReminder.notificationId = notificationId;

      const success = await saveReminder(newReminder);
      
      if (success) {
        showPopup(existingReminder ? 'Reminder Updated!' : 'Reminder Added!', 'success');
        navigation.goBack();
      } else {
        showPopup('Failed to save reminder due to unknown issue.', 'error');
      }
    } catch (e) {
      showPopup(`Failed to save reminder: ${e.message}`, 'error');
    }
  };

  const CustomHeader = () => (
    <View style={[styles.header, { backgroundColor: isDarkMode ? 'rgba(31, 29, 43, 0.8)' : 'rgba(240, 240, 255, 0.8)' }]}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Ionicons name="chevron-back" size={28} color={theme.text} />
      </TouchableOpacity>
      <Text style={[styles.headerTitle, { color: theme.text }]}>
        {existingReminder ? 'Edit Reminder' : 'Add Reminder'}
      </Text>
      <TouchableOpacity onPress={handleClearForm} style={styles.clearButton}>
        <Ionicons name="refresh-outline" size={24} color={theme.text} />
      </TouchableOpacity>
    </View>
  );

  return (
    <AppLayout>
      <ScrollView
        contentContainerStyle={[styles.contentContainer, { paddingBottom: 100 }]} // Added padding to prevent content from being hidden by the nav bar
        style={[styles.scrollView, { backgroundColor: 'transparent' }]}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor={isDarkMode ? theme.primary : theme.buttonText} />
        }
      >
        <View style={styles.paddingContainer}>
          <View style={styles.cardSection}>
            <Text style={[styles.label, { color: theme.text }]}>Title</Text>
            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border }]}
              placeholder="Reminder title..."
              placeholderTextColor={theme.subText}
              value={title}
              onChangeText={setTitle}
            />
            {validationError ? <Text style={styles.errorText}>{validationError}</Text> : null}
          </View>

          <View style={styles.cardSection}>
            <Text style={[styles.label, { color: theme.text }]}>Time</Text>
            <TouchableOpacity onPress={showTimePicker} style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row', alignItems: 'center' }]}>
              <Ionicons name="time-outline" size={20} color={theme.subText} />
              <Text style={[styles.inputText, { color: theme.text }]}>{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
            </TouchableOpacity>
            <DateTimePickerModal
              isVisible={isTimePickerVisible}
              mode="time"
              date={date}
              onConfirm={handleConfirmTime}
              onCancel={hideTimePicker}
            />

            {repeat === 'Never' && (
              <>
                <Text style={[styles.label, { color: theme.text, marginTop: 20 }]}>Date</Text>
                <TouchableOpacity onPress={showDatePicker} style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row', alignItems: 'center' }]}>
                  <Ionicons name="calendar-outline" size={20} color={theme.subText} />
                  <Text style={[styles.inputText, { color: theme.text }]}>{date.toLocaleDateString()}</Text>
                </TouchableOpacity>
                <DateTimePickerModal
                  isVisible={isDatePickerVisible}
                  mode="date"
                  date={date}
                  onConfirm={handleConfirmDate}
                  onCancel={hideDatePicker}
                />
              </>
            )}
          </View>

          <View style={styles.cardSection}>
            <Text style={[styles.label, { color: theme.text }]}>Repeat</Text>
            <View style={styles.repeatButtonsContainer}>
              {repeatOptions.map(option => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.repeatButton,
                    { borderColor: theme.border },
                    repeat === option && { backgroundColor: theme.primary, borderColor: theme.primary }
                  ]}
                  onPress={() => {
                      setRepeat(option);
                      if (option === 'Daily') {
                          setSelectedDays(daysOfWeek);
                      } else if (option === 'Weekly' && selectedDays.length === 0) {
                          setSelectedDays(['Sun']);
                      } else if (option === 'Never') {
                          setSelectedDays([]);
                      }
                  }}
                >
                  <Text style={[styles.repeatButtonText, { color: repeat === option ? theme.buttonText : theme.text }]}>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {(repeat === 'Daily' || repeat === 'Weekly') && (
            <View style={styles.cardSection}>
              <Text style={[styles.label, { color: theme.text }]}>Days</Text>
              <View style={styles.daysContainer}>
                {daysOfWeek.map(day => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.dayButton,
                      { borderColor: theme.border },
                      selectedDays.includes(day) && { backgroundColor: theme.primary }
                    ]}
                    onPress={() => toggleDay(day)}
                  >
                    <Text style={[styles.dayButtonText, { color: selectedDays.includes(day) ? theme.buttonText : theme.text }]}>{day}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <View style={styles.cardSection}>
            <Text style={[styles.label, { color: theme.text }]}>Category</Text>
            <TouchableOpacity
              style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
              onPress={() => setIsCategoryModalVisible(true)}
            >
              <Text style={[styles.inputText, { color: theme.text }]}>{category}</Text>
              <Ionicons name="chevron-down" size={20} color={theme.subText} />
            </TouchableOpacity>
          </View>

          <View style={styles.cardSection}>
            <Text style={[styles.label, { color: theme.text }]}>Priority</Text>
            <TouchableOpacity
              style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
              onPress={() => setIsPriorityModalVisible(true)}
            >
              <Text style={[styles.inputText, { color: theme.text }]}>{priority}</Text>
              <Ionicons name="chevron-down" size={20} color={theme.subText} />
            </TouchableOpacity>
          </View>

          <View style={styles.cardSection}>
            <Text style={[styles.label, { color: theme.text }]}>Notes</Text>
            <AdvancedNoteInput
              value={notes}
              onChangeText={setNotes}
            />
          </View>

          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: theme.primary }]}
            onPress={handleSave}
          >
            <Text style={[styles.saveButtonText, { color: theme.buttonText }]}>
              {existingReminder ? 'Save Changes' : 'Save Reminder'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={isCategoryModalVisible}
        onRequestClose={() => setIsCategoryModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPressOut={() => {
            if (!showNewCategoryInput) {
              setIsCategoryModalVisible(false);
            }
          }}
        >
          <View style={[styles.modalView, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Select Category</Text>
            <ScrollView style={{ maxHeight: 200 }}>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.modalOption, { borderBottomColor: theme.border }]}
                  onPress={() => {
                    setCategory(cat);
                    setIsCategoryModalVisible(false);
                    setShowNewCategoryInput(false);
                  }}
                >
                  <Text style={[styles.modalOptionText, { color: theme.text }]}>{cat}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                key="other-category-option"
                style={[styles.modalOption, { borderBottomColor: theme.border, marginTop: 10 }]}
                onPress={() => {
                  setShowNewCategoryInput(true);
                  setCategory('');
                }}
              >
                <Text style={[styles.modalOptionText, { color: theme.primary }]}>Other...</Text>
              </TouchableOpacity>
            </ScrollView>
            {showNewCategoryInput && (
              <>
                <TextInput
                  key="new-category-input"
                  style={[styles.newCategoryInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
                  placeholder="Type new category..."
                  placeholderTextColor={theme.subText}
                  value={newCategory}
                  onChangeText={setNewCategory}
                  onSubmitEditing={handleAddCategory}
                  autoFocus={true}
                />
                <TouchableOpacity
                    key="add-category-button"
                    style={[styles.saveNewCategoryButton, {backgroundColor: theme.primary}]}
                    onPress={handleAddCategory}
                >
                    <Text style={[styles.saveButtonText, {color: theme.buttonText}]}>Add</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={isPriorityModalVisible}
        onRequestClose={() => setIsPriorityModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPressOut={() => setIsPriorityModalVisible(false)}
        >
          <View style={[styles.modalView, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Select Priority</Text>
            <ScrollView style={{ maxHeight: 200 }}>
              {priorities.map(p => (
                <TouchableOpacity
                  key={p}
                  style={[styles.modalOption, { borderBottomColor: theme.border }]}
                  onPress={() => {
                    setPriority(p);
                    setIsPriorityModalVisible(false);
                  }}
                >
                  <Text style={[styles.modalOptionText, { color: theme.text }]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      <PopupNotification
        visible={popupVisible}
        message={popupMessage}
        type={popupType}
        onClose={closePopup}
      />
    </AppLayout>
  );
};

export default AddReminderEditScreen;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 20,
    marginTop: Platform.OS === 'ios' ? 0 : 20,
    height: 90,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 20,
    paddingTop: 5,
  },
  clearButton: {
    position: 'absolute',
    right: 20,
    paddingTop: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
    marginTop: 0,
  },
  contentContainer: {
    // We added this to make sure content is not hidden by the nav bar
    paddingBottom: 100,
  },
  paddingContainer: {
    padding: 20,
  },
  cardSection: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
  },
  inputText: {
    fontSize: 16,
    marginLeft: 10,
  },
  notesInput: {
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#FFD700',
    marginTop: 5,
  },
  repeatButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  repeatButton: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 12,
    borderWidth: 1,
    marginVertical: 5,
  },
  repeatButtonText: {
    fontWeight: '600',
    fontSize: 14,
  },
  daysContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  dayButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  dayButtonText: {
    fontWeight: '600',
  },
  saveButton: {
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalOption: {
    width: '100%',
    padding: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalOptionText: {
    fontSize: 18,
    textAlign: 'center',
  },
  newCategoryInput: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 15,
    fontSize: 16,
  },
  saveNewCategoryButton: {
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
});