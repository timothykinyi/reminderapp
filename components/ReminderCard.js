import React, { useState, useEffect, useRef, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  LayoutAnimation,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../constants/ThemeContext';
import { useAlarmSound } from '../constants/AlarmSoundContext'; // 👈 Import the hook
import moment from 'moment';

const ReminderCard = ({ reminder, onDelete, onComplete, onEdit }) => {
  const { theme, isDarkMode } = useContext(ThemeContext);
  const { stopAlarmSound } = useAlarmSound(); // 👈 Use the hook
  const [isExpanded, setIsExpanded] = useState(false);
  
  const flashAnimation = useRef(new Animated.Value(0)).current;

  const isOverdue = !reminder.completed && moment(reminder.date).isBefore(moment(), 'minute');

  useEffect(() => {
    let animationLoop;
    if (isOverdue) {
      animationLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(flashAnimation, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: false,
          }),
          Animated.timing(flashAnimation, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: false,
          }),
          Animated.delay(2000),
        ]),
      );
      animationLoop.start();
    } else {
      animationLoop?.stop();
      flashAnimation.setValue(0);
    }

    return () => {
      animationLoop?.stop();
    };
  }, [isOverdue]);

  const handleComplete = () => {
    stopAlarmSound(); // 👈 Stop the alarm when the reminder is completed
    onComplete(reminder);
  };

  const renderRightActions = () => (
    <View style={styles.swipeActionsContainer}>
      <TouchableOpacity
        key="snooze-button"
        style={[styles.swipeButton, styles.snoozeButton, { backgroundColor: theme.secondary }]}
        onPress={() => {
          stopAlarmSound(); // 👈 Stop the alarm on snooze
          // Add snooze logic here
        }}
      >
        <Ionicons name="alarm" size={24} color="#fff" />
      </TouchableOpacity>
      <TouchableOpacity
        key="edit-button"
        style={[styles.swipeButton, styles.editButton, { backgroundColor: theme.primary }]}
        onPress={() => onEdit(reminder)}
      >
        <Ionicons name="create" size={24} color="#fff" />
      </TouchableOpacity>
      <TouchableOpacity
        key="delete-button"
        style={[styles.swipeButton, styles.deleteButton, { backgroundColor: '#ff3b30' }]}
        onPress={() => onDelete(reminder.id, reminder.notificationId)}
      >
        <Ionicons name="trash" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const getPriorityBorderColor = (priority) => {
    switch (priority) {
      case 'High':
        return '#FF6B6B';
      case 'Medium':
        return '#FFD166';
      case 'Low':
        return '#06D6A0';
      default:
        return 'transparent';
    }
  };

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsExpanded(!isExpanded);
  };

  const timeString = moment(reminder.date).format('h:mm A');
  let dateOrRepeatString = '';

  if (reminder.repeat !== 'Never') {
    dateOrRepeatString = ` • ${reminder.repeat}`;
  } else if (reminder.days && reminder.days.length > 0) {
    dateOrRepeatString = ` • ${reminder.days.join(', ')}`;
  } else {
    dateOrRepeatString = ` • ${moment(reminder.date).format('MMMM Do YYYY')}`;
  }

  const overdueBgColor = flashAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [isDarkMode ? 'rgba(52, 52, 52, 0.5)' : 'rgba(255, 255, 255, 0.5)', '#FF6B6B'],
  });
  
  const overdueShadowRadius = flashAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [4, 15],
  });

  const overdueScale = flashAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.015],
  });

  const animatedCardStyle = {
    backgroundColor: reminder.completed
      ? isDarkMode ? theme.border : '#e6e6e6'
      : isOverdue
      ? overdueBgColor
      : theme.card,
    borderLeftColor: getPriorityBorderColor(reminder.priority),
    borderLeftWidth: 6,
    shadowColor: isOverdue ? 'rgba(255, 0, 0, 1)' : '#000',
    shadowOpacity: isOverdue ? 0.9 : 0.1,
    shadowRadius: isOverdue ? overdueShadowRadius : 4,
    transform: isOverdue ? [{ scale: overdueScale }] : [{ scale: 1 }],
  };

  const renderPriority = () => {
    if (!reminder.priority || reminder.priority === 'Low') return null;

    const iconColor = reminder.priority === 'High' ? theme.accent : theme.secondary;
    const dotText = ' • ';

    return (
      <View key="priority-info" style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={[styles.metaDot, { color: theme.subText }]}>{dotText}</Text>
        <Ionicons name="flag" size={16} color={iconColor} />
        <Text style={[styles.metaPriority, { color: theme.subText }]}>
          {reminder.priority}
        </Text>
      </View>
    );
  };

  return (
    <Swipeable renderRightActions={renderRightActions} containerStyle={styles.swipeContainer}>
      <Animated.View style={[styles.card, animatedCardStyle]}>
        <View style={styles.cardContent}>
          <TouchableOpacity onPress={toggleExpand} style={styles.textContainer}>
            <Text style={[styles.title, { color: theme.text }, reminder.completed && styles.completedText]}>
              {reminder.title}
            </Text>
            <View style={styles.metaRow}>
              <Text key="category-text" style={[styles.meta, { color: theme.subText }]}>{reminder.category}</Text>
              {renderPriority()}
            </View>
            <Text style={[styles.time, { color: theme.subText }]}>
              <Ionicons name="time-outline" size={14} color={theme.subText} /> {timeString}
              {dateOrRepeatString}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleComplete}>
            <Ionicons
              name={reminder.completed ? "checkmark-circle" : "ellipse-outline"}
              size={32}
              color={reminder.completed ? theme.primary : theme.subText}
            />
          </TouchableOpacity>
        </View>
        {isExpanded && (
          <View style={styles.expandedContent}>
            {reminder.notes && <Text style={[styles.notes, { color: theme.subText }]}>📝 {reminder.notes}</Text>}
          </View>
        )}
      </Animated.View>
    </Swipeable>
  );
};

export default ReminderCard;

const styles = StyleSheet.create({
  swipeContainer: {
    marginBottom: 12,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    elevation: 3,
    overflow: 'hidden',
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 1,
  },
  textContainer: {
    flex: 1,
    paddingRight: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  completedText: {
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  meta: {
    fontSize: 13,
  },
  metaDot: {
    fontSize: 13,
    marginHorizontal: 4,
  },
  metaPriority: {
    fontSize: 13,
    marginLeft: 4,
  },
  time: {
    marginTop: 8,
    fontStyle: 'italic',
    fontSize: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  notes: {
    marginTop: 8,
    fontSize: 13,
  },
  expandedContent: {
    marginTop: 10,
  },
  swipeActionsContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderRadius: 12,
    overflow: 'hidden',
    height: '100%',
  },
  swipeButton: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 60,
    flex: 1,
  },
  deleteButton: {
    backgroundColor: '#ff3b30'
  },
  editButton: {
  },
  snoozeButton: {
    backgroundColor: '#FFD166'
  },
});