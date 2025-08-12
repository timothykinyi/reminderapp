// components/AppLayout.js
import React, { useContext } from 'react';
import { View, StyleSheet, ImageBackground, SafeAreaView } from 'react-native';
import { ThemeContext } from '../constants/ThemeContext';
import Header from './Header'; // 👈 Import the new Header component

const background = require('../assets/mountain-background.jpeg');

const AppLayout = ({ children, title, showFilter, filter, onFilterPress, onAddPress }) => {
  const { isDarkMode } = useContext(ThemeContext);

  const overlayStyle = {
    backgroundColor: isDarkMode ? 'rgba(31, 29, 43, 0.8)' : 'rgba(240, 240, 255, 0.8)',
  };

  return (
    <ImageBackground source={background} style={styles.imageBackground}>
      <View style={[styles.overlay, overlayStyle]}>
        <SafeAreaView style={styles.container}>
          <Header
            title={title}
            showFilter={showFilter}
            filter={filter}
            onFilterPress={onFilterPress}
            onAddPress={onAddPress}
          />
          {children}
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  imageBackground: {
    flex: 1,
    resizeMode: 'cover',
  },
  overlay: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
});

export default AppLayout;