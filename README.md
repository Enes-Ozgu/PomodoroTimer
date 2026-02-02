# 🍎 Pomodoro Timer - Elma Temalı Zamanlayıcı

React Native ile geliştirilmiş, elma konseptli Pomodoro uygulaması. Çalışma ve mola sürelerinizi takip ederken, arka planda elmalar büyür ve süre dolduğunda düşer!

## ✨ Özellikler

- 🍎 **Elma Animasyonu**: Çalışma sırasında arka planda elmalar büyür, süre dolduğunda düşer
- 🔊 **Ses Efektleri**: Elma düşme sesi ve bildirimler
- 🌍 **Çoklu Dil Desteği**: Türkçe ve İngilizce
- ⏱️ **Özelleştirilebilir Süreler**: Çalışma (15-45 dk) ve mola (3-20 dk) süreleri
- 📱 **Mobil Uyumlu**: Modern ve kullanıcı dostu arayüz
- 🔔 **Bildirimler**: Süre dolduğunda push notification
- 📳 **Titreşim**: Haptic feedback desteği

## 🚀 Kurulum

1. **Gerekli yazılımları yükleyin:**
   - Node.js (v16 veya üzeri)
   - Expo CLI: `npm install -g @expo/cli`
   - Android Studio (Android için) veya Xcode (iOS için)

2. **Projeyi klonlayın ve bağımlılıkları yükleyin:**
   ```bash
   cd PomodoroTimer
   npm install
   ```

3. **Uygulamayı başlatın:**
   ```bash
   npm start
   ```

4. **Mobil cihazda test edin:**
   - Expo Go uygulamasını indirin
   - QR kodu tarayın

## 🎮 Kullanım

### Temel Kontroller
- **Başlat**: Zamanlayıcıyı başlatır
- **Duraklat**: Zamanlayıcıyı duraklatır/devam ettirir
- **Sıfırla**: Zamanlayıcıyı sıfırlar

### Ayarlar
- **Dil Değiştir**: Sağ üst köşedeki buton ile TR/EN arasında geçiş
- **Süre Ayarları**: Ayarlar butonuna tıklayarak çalışma ve mola sürelerini değiştirin

### Elma Sistemi
- Çalışma sırasında her 3 saniyede bir elma oluşur
- Süre dolduğunda tüm elmalar düşer
- Elma düşme sesi çalar

## 🛠️ Teknik Detaylar

### Kullanılan Teknolojiler
- **React Native**: Mobil uygulama framework'ü
- **Expo**: Geliştirme ve dağıtım platformu
- **Expo AV**: Ses çalma
- **Expo Notifications**: Push notification
- **React Native Vector Icons**: İkonlar

### Dosya Yapısı
```
PomodoroTimer/
├── App.js              # Ana uygulama bileşeni
├── package.json        # Proje bağımlılıkları
├── app.json           # Expo yapılandırması
├── babel.config.js    # Babel yapılandırması
├── assets/            # Ses dosyaları ve görseller
└── README.md          # Bu dosya
```

## 🎨 Tasarım Özellikleri

- **Elma Teması**: Arka planda ağaç ve elma animasyonları
- **Gradient Arka Plan**: Gökyüzü mavisi (#87CEEB)
- **Modern UI**: Yuvarlatılmış köşeler ve gölgeler
- **Responsive**: Farklı ekran boyutlarına uyumlu

## 📱 Desteklenen Platformlar

- ✅ Android
- ✅ iOS
- ✅ Web (Expo Web)

## 🔧 Geliştirme

### Ses Dosyası Ekleme
1. `assets/apple_drop.mp3` dosyasını ekleyin
2. Uygulama otomatik olarak ses dosyasını yükleyecektir

### Yeni Dil Ekleme
1. `translations` objesine yeni dil ekleyin
2. `language` state'ini güncelleyin

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📞 İletişim

Herhangi bir sorunuz veya öneriniz için issue açabilirsiniz.

---

**Not**: Bu uygulama eğitim amaçlı geliştirilmiştir. Gerçek bir Pomodoro uygulaması olarak kullanmak için ek optimizasyonlar gerekebilir.


