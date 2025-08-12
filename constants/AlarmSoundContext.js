// constants/AlarmSoundContext.js
import React, { createContext, useContext, useState } from 'react';

const AlarmSoundContext = createContext();

export const useAlarmSound = () => useContext(AlarmSoundContext);

export const AlarmSoundProvider = ({ children }) => {
  const [alarmIsPlaying, setAlarmIsPlaying] = useState(false);

  const stopAlarmSound = () => {
    setAlarmIsPlaying(false);
  };

  const startAlarmSound = () => {
    setAlarmIsPlaying(true);
  };

  return (
    <AlarmSoundContext.Provider value={{ alarmIsPlaying, startAlarmSound, stopAlarmSound }}>
      {children}
    </AlarmSoundContext.Provider>
  );
};