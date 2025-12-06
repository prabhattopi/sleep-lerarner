# Sleep Learner 👶

A smart React Native (Expo) application that learns a baby's sleep patterns to generate dynamic schedules and proactive coaching tips.

## 🚀 Features

* **Smart Scheduling:** Uses an EWMA algorithm to predict optimal wake windows based on age and recent history.
* **"What-If" Simulation:** Interactive slider to preview how schedule changes impact the day.
* **Offline First:** Built with `react-native-mmkv` for instant loading and zero data loss.
* **Coach Engine:** Analyzes data to flag overtiredness, short nap streaks, and consistency wins.
* **Visual Timeline:** Custom 24-hour visualization of sleep sessions and future recommendations.
* **Local Notifications:** Automated reminders for wind-down routines and nap times.

## 🛠 Tech Stack

* **Framework:** React Native (Expo SDK 54 - New Architecture Enabled)
* **Styling:** NativeWind v4 (TailwindCSS)
* **State Management:** Zustand + JSON Storage (MMKV)
* **Time Logic:** date-fns
* **Notifications:** expo-notifications
* **Language:** TypeScript

## 🏃‍♂️ How to Run

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **expo installation wrapper for some packages**
    ```bash
    npx expo install
    ```

3.  **Run on Android Emulator:**
    ```bash
    npx expo run:android
    ```
    *(Note: This creates a development build. Do not use Expo Go.)*

## 🧪 Running Tests

Run the logic unit tests for the EWMA engine and scheduler:
```bash
npm test
```

# Thank You