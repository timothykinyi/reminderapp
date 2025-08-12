//components/NotesDisplay.js
import React, { useContext } from 'react';
import { StyleSheet } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { ThemeContext } from '../constants/ThemeContext';

const NotesDisplay = ({ content }) => {
  const { theme } = useContext(ThemeContext);

  // Define styles for markdown elements to match your app's theme.
  const markdownStyles = {
    body: {
      color: theme.text,
      fontSize: 16,
    },
    heading1: {
      color: theme.text,
    },
    heading2: {
      color: theme.text,
    },
    heading3: {
      color: theme.text,
    },
    bullet_list: {
      marginLeft: 10,
    },
    ordered_list: {
      marginLeft: 10,
    },
    listItem: {
      marginBottom: 5,
    },
    strong: {
      fontWeight: 'bold',
    },
    em: {
      fontStyle: 'italic',
    },
    u: {
      textDecorationLine: 'underline',
    },
  };

  return <Markdown style={markdownStyles}>{content}</Markdown>;
};

export default NotesDisplay;