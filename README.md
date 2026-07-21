# Habit Tracker (React Native + Expo + Firebase)

A small habit-tracking app with email/password auth and a real-time
Firestore-backed habit list with streak counting.

## What it demonstrates
- Auth flow (sign up / log in / log out) with Firebase Auth
- Persisted login state across app restarts (`onAuthStateChanged`)
- Real-time data sync with Firestore (`onSnapshot`) — no manual refresh needed
- CRUD: add, complete, and delete habits
- Basic "streak" logic (increments/decrements based on daily completion)
- Loading state, empty state, and error state handled explicitly
- Simple stack navigation that swaps between auth screens and the app
  based on whether a user is logged in

## Setup (10 minutes)

1. **Install dependencies**
   ```
   npm install
   ```

2. **Create a Firebase project**
   - Go to https://console.firebase.google.com → "Add project"
   - Inside the project, click the **</>** (web) icon to register a web app
   - Copy the config object it gives you

3. **Fill in `firebaseConfig.js`**
   Replace the placeholder values (`YOUR_API_KEY`, etc.) with the values
   from step 2.

4. **Enable Auth**
   - Firebase Console → Build → Authentication → Get started
   - Sign-in method tab → enable **Email/Password**

5. **Enable Firestore**
   - Firebase Console → Build → Firestore Database → Create database
   - Start in **test mode** (fine for a demo — just don't ship it to
     production like this; see note below)

6. **Run it**
   ```
   npx expo start
   ```
   Scan the QR code with Expo Go (iOS/Android), or press `i` / `a` for a
   simulator.

## Note on Firestore rules
Test mode leaves the database open. For anything beyond a demo you'd
lock it down, e.g.:
```
match /habits/{habitId} {
  allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
}
```
Worth mentioning in an interview even if you don't implement it — shows
you know test mode isn't production-safe.

## Talking points for the interview
- **Why Firestore's `onSnapshot` instead of a one-time fetch?** Real-time
  listeners mean the UI updates immediately after a write, without a
  manual refetch — closer to what users expect from a modern app.
- **Why keep auth state in `App.js` instead of each screen checking it?**
  Single source of truth — one listener decides which stack (auth vs.
  app) renders, so screens don't duplicate that logic.
- **What would you add with more time?** Push reminders (Expo
  Notifications), weekly stats/charts, habit categories, offline queue
  for writes made while offline (Firestore actually handles a lot of
  this for you out of the box, which is worth mentioning).
- **What's the trickiest part?** Probably the streak logic — right now
  it's simplified (increments on toggle, decrements on undo) rather
  than checking for missed days, which is worth being upfront about if
  asked.

## Possible extensions if you have extra time before the interview
- Add a date/history view per habit (calendar heatmap of completions)
- Add pull-to-refresh on the list
- Add form validation messages inline instead of `Alert`
- Swap `Alert.alert` delete confirmation for a swipe-to-delete gesture
