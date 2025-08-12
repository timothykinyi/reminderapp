//components/PopupNotification.js
import React, { useContext } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../constants/ThemeContext';

const PopupNotification = ({ visible, message, type, onClose }) => {
  const { theme } = useContext(ThemeContext);

  let iconName = 'checkmark-circle';
  let iconColor = theme.success || 'green';
  let backgroundColor = theme.card;

  if (type === 'error') {
    iconName = 'close-circle';
    iconColor = theme.error || 'red';
  } else if (type === 'warning') {
    iconName = 'warning';
    iconColor = theme.warning || 'orange';
  }

  if (!visible) return null;

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.centeredView}>
        <View style={[styles.modalView, { backgroundColor: backgroundColor }]}>
          <Ionicons name={iconName} size={40} color={iconColor} style={{ marginBottom: 10 }} />
          <Text style={[styles.modalText, { color: theme.text }]}>{message}</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
          >
            <Text style={[styles.closeButtonText, { color: theme.primary }]}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalView: {
    margin: 20,
    borderRadius: 20,
    padding: 35,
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
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
    fontSize: 16,
  },
  closeButton: {
    marginTop: 10,
    padding: 10,
  },
  closeButtonText: {
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default PopupNotification;