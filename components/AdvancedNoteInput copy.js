//components/
import React, { useState, useContext, useRef } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../constants/ThemeContext';

// This component is the new, simple markdown editor.
const AdvancedNoteInput = ({ value, onChangeText }) => {
  const { theme } = useContext(ThemeContext);
  const inputRef = useRef(null);
  const [selection, setSelection] = useState({ start: 0, end: 0 });

  // This function wraps the selected text with markdown syntax.
  const applyFormat = (prefix, suffix = prefix) => {
    const currentText = value || '';
    const start = selection.start;
    const end = selection.end;

    const before = currentText.substring(0, start);
    const selected = currentText.substring(start, end);
    const after = currentText.substring(end);

    const newText = `${before}${prefix}${selected}${suffix}${after}`;

    onChangeText(newText);
    
    // Position the cursor correctly after applying the format.
    const newCursorPosition = start + prefix.length + selected.length;
    inputRef.current.setSelection(newCursorPosition, newCursorPosition);
  };

  // This function toggles bullet or numbered lists.
  const toggleList = (type) => {
    const currentText = value || '';
    const start = selection.start;
    
    const lines = currentText.substring(0, start).split('\n');
    const lastLine = lines[lines.length - 1];

    if (lastLine.startsWith('- ') || /^\d+\. /.test(lastLine)) {
      // If a list already exists, remove the list prefix.
      const newList = lines.map(line => line.replace(/^- /, '').replace(/^\d+\. /, '')).join('\n');
      onChangeText(newList + currentText.substring(start));
    } else {
      // Add the list prefix to the current line.
      const newListPrefix = type === 'bullet' ? '- ' : '1. ';
      const updatedLine = newListPrefix + lastLine;
      const newText = lines.slice(0, -1).join('\n') + (lines.length > 1 ? '\n' : '') + updatedLine + currentText.substring(start);
      onChangeText(newText);
    }
    inputRef.current.focus();
  };

  // This handles the automatic addition of new list items on 'Enter'.
  const handleKeyPress = (e) => {
    if (e.nativeEvent.key === 'Enter') {
      const lines = value.substring(0, selection.end).split('\n');
      const lastLine = lines[lines.length - 1];

      if (lastLine.startsWith('- ')) {
        // Add a new bullet point on enter.
        onChangeText(value + '\n- ');
        e.preventDefault();
      } else if (/^\d+\. /.test(lastLine)) {
        // Add a new numbered list item on enter.
        const num = parseInt(lastLine.match(/^(\d+)/)[0]) + 1;
        onChangeText(value + `\n${num}. `);
        e.preventDefault();
      }
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.toolbar, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <TouchableOpacity onPress={() => applyFormat('**')}>
          <Ionicons name="bold" size={24} color={theme.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => applyFormat('*')}>
          <Ionicons name="italic" size={24} color={theme.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => applyFormat('__')}>
          <Ionicons name="underline" size={24} color={theme.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => toggleList('bullet')}>
          <Ionicons name="list" size={24} color={theme.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => toggleList('number')}>
          <Ionicons name="list-outline" size={24} color={theme.text} />
        </TouchableOpacity>
      </View>
      <TextInput
        ref={inputRef}
        style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
        multiline
        placeholder="Write notes, bullets, subtasks..."
        placeholderTextColor={theme.subText}
        value={value}
        onChangeText={onChangeText}
        onSelectionChange={({ nativeEvent }) => setSelection(nativeEvent.selection)}
        onKeyPress={handleKeyPress}
        textAlignVertical="top"
      />
    </KeyboardAvoidingView>
  );
};

export default AdvancedNoteInput;

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  input: {
    minHeight: 120,
    borderWidth: 1,
    padding: 10,
    borderRadius: 8,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    marginBottom: 12,
  },
});