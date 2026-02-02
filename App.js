import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Animated,
  Dimensions,
  Alert,
  Platform,
} from 'react-native';
import { Audio } from 'expo-av';
import * as Notifications from 'expo-notifications';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

// Dil desteği
const translations = {
  tr: {
    workTime: 'Çalışma Süresi',
    breakTime: 'Mola Süresi',
    start: 'Başlat',
    pause: 'Duraklat',
    reset: 'Sıfırla',
    work: 'Çalışma',
    break: 'Mola',
    settings: 'Ayarlar',
    language: 'Dil',
    minutes: 'dakika',
    workCompleted: 'Çalışma tamamlandı! Mola zamanı!',
    breakCompleted: 'Mola tamamlandı! Çalışma zamanı!',
  },
  en: {
    workTime: 'Work Time',
    breakTime: 'Break Time',
    start: 'Start',
    pause: 'Pause',
    reset: 'Reset',
    work: 'Work',
    break: 'Break',
    settings: 'Settings',
    language: 'Language',
    minutes: 'minutes',
    workCompleted: 'Work completed! Time for a break!',
    breakCompleted: 'Break completed! Time to work!',
  },
};

// Bildirim ayarları
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const { width, height } = Dimensions.get('window');

export default function App() {
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isWorkTime, setIsWorkTime] = useState(true);
  const [workDuration, setWorkDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [timeLeft, setTimeLeft] = useState(workDuration * 60);
  const [language, setLanguage] = useState('tr');
  const [showSettings, setShowSettings] = useState(false);
  const [apples, setApples] = useState([]);
  const [sound, setSound] = useState();

  const animatedValue = useRef(new Animated.Value(0)).current;
  const appleAnimations = useRef([]).current;

  const t = translations[language];

  // Ses dosyasını yükle
  useEffect(() => {
    loadSound();
    requestPermissions();
  }, []);

  const loadSound = async () => {
    try {
      // Ses dosyası yoksa sessiz çalış
      console.log('Ses sistemi devre dışı');
    } catch (error) {
      console.log('Ses dosyası yüklenemedi, sessiz çalışacak:', error);
    }
  };

  const requestPermissions = async () => {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.log('Bildirim izni verilmedi');
      }
    } catch (error) {
      console.log('Bildirim izni hatası:', error);
    }
  };

  // Elma oluşturma fonksiyonu
  const createApple = () => {
    const newApple = {
      id: Date.now() + Math.random(),
      x: Math.random() * (width - 40),
      y: 0,
      rotation: Math.random() * 360,
      scale: 0.5 + Math.random() * 0.5,
    };
    setApples(prev => [...prev, newApple]);
    return newApple;
  };

  // Elma düşme animasyonu
  const animateAppleFall = (appleId) => {
    const appleIndex = apples.findIndex(apple => apple.id === appleId);
    if (appleIndex === -1) return;

    const animatedValue = new Animated.Value(0);
    appleAnimations[appleId] = animatedValue;

    Animated.timing(animatedValue, {
      toValue: height - 100,
      duration: 2000,
      useNativeDriver: true,
    }).start(() => {
      setApples(prev => prev.filter(apple => apple.id !== appleId));
      delete appleAnimations[appleId];
    });
  };

  // Timer mantığı
  useEffect(() => {
    let interval = null;
    if (isRunning && !isPaused) {
      interval = setInterval(() => {
        setTimeLeft(time => {
          if (time <= 1) {
            // Süre bitti
            handleTimeComplete();
            return isWorkTime ? breakDuration * 60 : workDuration * 60;
          }
          return time - 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning, isPaused, isWorkTime, workDuration, breakDuration]);

  // Elma büyüme animasyonu
  useEffect(() => {
    if (isRunning && !isPaused) {
      const interval = setInterval(() => {
        createApple();
      }, 3000); // Her 3 saniyede bir elma oluştur

      return () => clearInterval(interval);
    }
  }, [isRunning, isPaused]);

  const handleTimeComplete = async () => {
    setIsRunning(false);
    setIsPaused(false);
    setIsWorkTime(!isWorkTime);
    
    // Tüm elmaları düşür
    apples.forEach(apple => {
      animateAppleFall(apple.id);
    });

    // Ses çal (şimdilik devre dışı)
    console.log('Elma düşme sesi çalacak');

    // Titreşim (sadece mobil cihazlarda)
    if (Platform.OS !== 'web') {
      const { Vibration } = require('react-native');
      Vibration.vibrate([0, 500, 200, 500]);
    }

    // Bildirim gönder
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: isWorkTime ? t.workCompleted : t.breakCompleted,
          body: isWorkTime ? t.break : t.work,
          sound: true,
        },
        trigger: null,
      });
    } catch (error) {
      console.log('Bildirim gönderilemedi:', error);
    }

    // Yeni süreyi ayarla
    setTimeLeft(isWorkTime ? breakDuration * 60 : workDuration * 60);
  };

  const startTimer = () => {
    setIsRunning(true);
    setIsPaused(false);
  };

  const pauseTimer = () => {
    setIsPaused(!isPaused);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setIsPaused(false);
    setTimeLeft(isWorkTime ? workDuration * 60 : breakDuration * 60);
    setApples([]);
  };

  const toggleLanguage = () => {
    setLanguage(language === 'tr' ? 'en' : 'tr');
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const updateWorkDuration = (minutes) => {
    setWorkDuration(minutes);
    if (isWorkTime && !isRunning) {
      setTimeLeft(minutes * 60);
    }
  };

  const updateBreakDuration = (minutes) => {
    setBreakDuration(minutes);
    if (!isWorkTime && !isRunning) {
      setTimeLeft(minutes * 60);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      {/* Arka plan ağaç */}
      <View style={styles.treeContainer}>
        <View style={styles.tree} />
        {apples.map((apple, index) => {
          const animatedStyle = appleAnimations[apple.id] ? {
            transform: [
              { translateY: appleAnimations[apple.id] },
              { rotate: `${apple.rotation}deg` },
              { scale: apple.scale },
            ],
          } : {};
          
          return (
            <Animated.View
              key={apple.id}
              style={[
                styles.apple,
                {
                  left: apple.x,
                  top: apple.y,
                },
                animatedStyle,
              ]}
            >
              <Text style={styles.appleEmoji}>🍎</Text>
            </Animated.View>
          );
        })}
      </View>

      {/* Ana içerik */}
      <View style={styles.content}>
        {/* Dil değiştirme butonu */}
        <TouchableOpacity style={styles.languageButton} onPress={toggleLanguage}>
          <Text style={styles.languageButtonText}>
            {language === 'tr' ? 'EN' : 'TR'}
          </Text>
        </TouchableOpacity>

        {/* Başlık */}
        <Text style={styles.title}>
          {isWorkTime ? t.work : t.break}
        </Text>

        {/* Zamanlayıcı */}
        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>
            {formatTime(timeLeft)}
          </Text>
        </View>

        {/* Kontrol butonları */}
        <View style={styles.buttonContainer}>
          {!isRunning ? (
            <TouchableOpacity style={styles.startButton} onPress={startTimer}>
              <Ionicons name="play" size={30} color="white" />
              <Text style={styles.buttonText}>{t.start}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.pauseButton} onPress={pauseTimer}>
              <Ionicons name={isPaused ? "play" : "pause"} size={30} color="white" />
              <Text style={styles.buttonText}>{isPaused ? t.start : t.pause}</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity style={styles.resetButton} onPress={resetTimer}>
            <Ionicons name="refresh" size={30} color="white" />
            <Text style={styles.buttonText}>{t.reset}</Text>
          </TouchableOpacity>
        </View>

        {/* Ayarlar butonu */}
        <TouchableOpacity 
          style={styles.settingsButton} 
          onPress={() => setShowSettings(!showSettings)}
        >
          <Ionicons name="settings" size={24} color="#666" />
          <Text style={styles.settingsButtonText}>{t.settings}</Text>
        </TouchableOpacity>

        {/* Ayarlar paneli */}
        {showSettings && (
          <View style={styles.settingsPanel}>
            <Text style={styles.settingsTitle}>{t.settings}</Text>
            
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>{t.workTime}</Text>
              <View style={styles.durationButtons}>
                {[15, 20, 25, 30, 45].map(minutes => (
                  <TouchableOpacity
                    key={minutes}
                    style={[
                      styles.durationButton,
                      workDuration === minutes && styles.durationButtonActive
                    ]}
                    onPress={() => updateWorkDuration(minutes)}
                  >
                    <Text style={[
                      styles.durationButtonText,
                      workDuration === minutes && styles.durationButtonTextActive
                    ]}>
                      {minutes}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>{t.breakTime}</Text>
              <View style={styles.durationButtons}>
                {[3, 5, 10, 15, 20].map(minutes => (
                  <TouchableOpacity
                    key={minutes}
                    style={[
                      styles.durationButton,
                      breakDuration === minutes && styles.durationButtonActive
                    ]}
                    onPress={() => updateBreakDuration(minutes)}
                  >
                    <Text style={[
                      styles.durationButtonText,
                      breakDuration === minutes && styles.durationButtonTextActive
                    ]}>
                      {minutes}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#87CEEB',
  },
  treeContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  tree: {
    position: 'absolute',
    bottom: 0,
    left: '50%',
    marginLeft: -50,
    width: 100,
    height: 200,
    backgroundColor: '#8B4513',
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
  },
  apple: {
    position: 'absolute',
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appleEmoji: {
    fontSize: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 2,
  },
  languageButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  languageButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 30,
    textAlign: 'center',
  },
  timerContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 40,
    paddingVertical: 20,
    borderRadius: 20,
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  timerText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 30,
  },
  startButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  pauseButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  resetButton: {
    backgroundColor: '#F44336',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  settingsButtonText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 5,
  },
  settingsPanel: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  settingsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  settingRow: {
    marginBottom: 20,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  durationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  durationButton: {
    backgroundColor: '#E0E0E0',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    minWidth: 50,
    alignItems: 'center',
  },
  durationButtonActive: {
    backgroundColor: '#4CAF50',
  },
  durationButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  durationButtonTextActive: {
    color: 'white',
  },
});
