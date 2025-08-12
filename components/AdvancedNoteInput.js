//components/AdvancedNoteInput.js
import React, { useState, useContext } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Text,
  Modal,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { ThemeContext } from '../constants/ThemeContext';

const formattingOptions = ['Bold', 'Italic', 'Underline', 'Bullet', 'Number'];

const AdvancedNoteInput = ({ value, onChangeText }) => {
  const { theme } = useContext(ThemeContext);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [showFormatMenu, setShowFormatMenu] = useState(false);

  const applyFormat = (format) => {
    let before = value.substring(0, selection.start);
    let selected = value.substring(selection.start, selection.end);
    let after = value.substring(selection.end);

    switch (format) {
      case 'Bold':
        selected = `**${selected}**`;
        break;
      case 'Italic':
        selected = `*${selected}*`;
        break;
      case 'Underline':
        selected = `__${selected}__`;
        break;
      case 'Bullet':
        selected = selected.split('\n').map(line => `\u2022 ${line}`).join('\n');
        break;
      case 'Number':
        selected = selected.split('\n').map((line, i) => `${i + 1}. ${line}`).join('\n');
        break;
      default:
        break;
    }
    onChangeText(before + selected + after);
    setShowFormatMenu(false);
  };

  const handleKeyPress = (e) => {
    if (e.nativeEvent.key === 'Enter') {
      const lines = value.split('\n');
      const lastLine = lines[lines.length - 1];
      if (lastLine.trim().startsWith('\u2022')) {
        onChangeText(value + '\n\u2022 ');
      } else if (/^\d+\.\s/.test(lastLine)) {
        const num = parseInt(lastLine.match(/^(\d+)/)[0]) + 1;
        onChangeText(value + `\n${num}. `);
      }
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TextInput
        style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
        multiline
        placeholder="Write notes, bullets, subtasks..."
        placeholderTextColor={theme.subText}
        value={value}
        onChangeText={onChangeText}
        onSelectionChange={({ nativeEvent }) => setSelection(nativeEvent.selection)}
        onLongPress={() => setShowFormatMenu(true)}
        onKeyPress={handleKeyPress}
        textAlignVertical="top"
      />
      <Modal
        visible={showFormatMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFormatMenu(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.4)' }]}>
          <View style={[styles.menu, { backgroundColor: theme.card }]}>
            {formattingOptions.map((opt) => (
              <TouchableOpacity key={opt} onPress={() => applyFormat(opt)} style={[styles.menuItem, { borderBottomColor: theme.border }]}>
                <Text style={[styles.menuText, { color: theme.text }]}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

export default AdvancedNoteInput;

const styles = StyleSheet.create({
  input: {
    minHeight: 120,
    borderWidth: 1,
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menu: {
    borderRadius: 8,
    padding: 15,
    width: 220,
  },
  menuItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  menuText: {
    fontSize: 16,
  },
});