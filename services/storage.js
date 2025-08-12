// services/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const REMINDERS_KEY = 'WITH_U_REMINDERS';
const CATEGORIES_KEY = 'WITH_U_CATEGORIES';

export const saveReminder = async (reminder) => {
  try {
    const existing = await getReminders();
    const updated = (Array.isArray(existing) ? existing : []).filter((r) => r.id !== reminder.id);
    updated.push(reminder);

    await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(updated));
    return true;
  } catch (err) {
    console.error('❌ Save error:', err);
    return false;
  }
};

export const getReminders = async () => {
  try {
    const json = await AsyncStorage.getItem(REMINDERS_KEY);
    return json ? JSON.parse(json) : [];
  } catch (err) {
    console.error('❌ Fetch error:', err);
    return [];
  }
};

export const deleteReminder = async (id) => {
  try {
    const existing = await getReminders();
    const filtered = (Array.isArray(existing) ? existing : []).filter((r) => r.id !== id);
    await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(filtered));
    return true;
  } catch (err) {
    console.error('❌ Delete error:', err);
    return false;
  }
};

export const getReminderById = async (id) => {
  const reminders = await getReminders();
  return reminders.find((r) => r.id === id);
};

export const getCategories = async () => {
  try {
    const categoriesString = await AsyncStorage.getItem(CATEGORIES_KEY);
    const defaultCategories = ['Health', 'Work', 'School', 'Personal'];
    return categoriesString ? JSON.parse(categoriesString) : defaultCategories;
  } catch (e) {
    console.error('❌ Failed to get categories', e);
    return ['Health', 'Work', 'School', 'Personal'];
  }
};

export const addCategory = async (newCategory) => {
  try {
    const categories = await getCategories();
    if (!categories.includes(newCategory)) {
      const updatedCategories = [...categories, newCategory];
      await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(updatedCategories));
      return updatedCategories;
    }
    return categories;
  } catch (e) {
    console.error('❌ Failed to add category', e);
    return [];
  }
};