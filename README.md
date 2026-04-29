# Yeladim

Yeladim is an Expo-managed React Native mobile app for daycare and school communication. It connects to a WordPress backend over REST, supports JWT-based authentication, lets parents follow a child’s day in a calm feed, and gives teachers a fast way to log classroom activities with optional media uploads through signed S3 URLs.

The app is designed for two roles:

- `parent`: views kids, activities, and messages
- `teacher`: views kids, sends messages, and creates activities quickly with large tap targets

## Core Features

- Email/password login
- Parent signup using an invite code
- JWT token persistence with AsyncStorage
- Role-aware navigation and UI
- Kids list and kid detail flow
- Activity feed with pagination-ready structure
- Teacher quick-add activity screen
- Optional image/video upload using signed S3 URLs
- Chat-style messaging per child
- Friendly empty states, skeleton loaders, and warm daycare-focused UI
- Auto logout on expired or invalid token responses

## Tech Stack

- Expo SDK / Expo Go
- JavaScript
- React Navigation
- Context API
- Axios
- AsyncStorage
- expo-image-picker
- expo-linear-gradient
- @expo/vector-icons

## Project Structure

```text
src/
├── components/     Reusable UI building blocks
├── context/        Global auth/session state
├── hooks/          Shared hooks like paginated activities
├── navigation/     Auth/app/tab navigation
├── screens/        Feature screens
├── services/       API client and upload flow
├── theme/          Colors, spacing, activity metadata
├── utils/          Config, formatting, storage helpers
```

## User Flows

### Parent

- Sign up with invite code
- Log in
- View linked children
- Open a child profile
- Browse activities
- Read and send messages

### Teacher

- Log in
- View classroom children
- Open child details
- Send messages
- Create activities quickly
- Optionally upload photo/video with an activity

## Main Screens

- `LoginScreen`
- `SignupWithCodeScreen`
- `KidsScreen`
- `KidDetailScreen`
  - `Activities`
  - `Messages`
- `AddActivityScreen` for teachers only

## Activity Types

Teachers can quickly create these built-in activity types:

- `lunch`
- `snack`
- `nap_start`
- `nap_end`
- `diaper`
- `potty`

Each type maps to a label, icon, and pastel color in [src/theme/index.js](/Users/moshe/Documents/BenDavid%20Projects/yeladim/yeladim-app/src/theme/index.js).

## API Expectations

The app expects a WordPress REST backend exposed at:

- `https://your-wordpress-site.com/wp-json/yeladim/v1`

Update the base URL in [src/utils/config.js](/Users/moshe/Documents/BenDavid%20Projects/yeladim/yeladim-app/src/utils/config.js).

### Endpoints Used

- `POST /login`
- `POST /signup-with-code`
- `GET /kids`
- `GET /activities?kid_id=&page=&per_page=`
- `POST /activities`
- `GET /messages?kid_id=`
- `POST /message`
- `POST /upload-url`

### Typical Auth Response Shape

The app works best if the login/signup responses include:

```json
{
  "token": "jwt-token",
  "role": "parent",
  "user": {
    "id": 12,
    "name": "Leah Cohen",
    "email": "leah@example.com",
    "role": "parent"
  },
  "kids": [
    {
      "id": 101,
      "name": "Yosef",
      "classroom": "Blue Room"
    }
  ]
}
```

### Activities Response

The paginated activities hook supports either of these shapes:

```json
{
  "items": [],
  "has_more": true
}
```

or

```json
{
  "activities": [],
  "pagination": {
    "has_more": true
  }
}
```

### Messages Response

The app accepts either:

```json
{
  "messages": []
}
```

or a direct array response.

### Signed Upload Response

`POST /upload-url` should return:

```json
{
  "upload_url": "https://signed-s3-url",
  "file_url": "https://public-file-url"
}
```

The client then uploads directly to S3 and sends `file_url` when creating an activity.

## Media Upload Flow

Teacher media upload works like this:

1. Choose an image or video with `expo-image-picker`
2. Call `POST /upload-url`
3. Receive `upload_url` and `file_url`
4. Upload the file directly to S3 with `PUT`
5. Submit the activity with the returned `file_url`

Built-in behavior:

- Upload progress indicator
- Upload retry
- Error alerts
- Prevent saving an activity before upload completes

## State Management

Global session state lives in [src/context/AuthContext.js](/Users/moshe/Documents/BenDavid%20Projects/yeladim/yeladim-app/src/context/AuthContext.js).

Stored values:

- `token`
- `user`
- `role`
- `kids`

The app also:

- caches session data in AsyncStorage
- caches kids locally
- restores the session on launch
- logs out automatically on `401 Unauthorized`

## Navigation

Navigation is defined in [src/navigation/RootNavigator.js](/Users/moshe/Documents/BenDavid%20Projects/yeladim/yeladim-app/src/navigation/RootNavigator.js).

Structure:

- Auth stack
  - Login
  - Signup with code
- App stack
  - Bottom tabs
    - Kids
    - Add Activity for teachers only
  - Kid detail

## Setup

### Demo test logins

For local app testing without a live backend login, these built-in demo credentials are available on the login screen:

- `teacher` / `demo`
- `admin` / `demo`
- `parent` / `demo`

These demo users use an in-app mock data layer for kids, activities, messages, quick activity creation, and mock signed-upload success so developers can test the main flows immediately.

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the backend base URL

Edit:

- [src/utils/config.js](/Users/moshe/Documents/BenDavid%20Projects/yeladim/yeladim-app/src/utils/config.js)

Replace the placeholder WordPress REST base URL with the real environment URL.

### 3. Start Expo

```bash
npm start
```

### 4. Test with Expo Go on your phone

1. Install Expo Go from the App Store or Google Play.
2. Make sure your phone and development machine are on the same Wi-Fi network.
3. Run:

```bash
npm start
```

If LAN discovery is flaky on your network, use:

```bash
npx expo start --tunnel
```

4. Scan the QR code from the terminal or browser with Expo Go.
5. Log in with one of the demo accounts if you want to test immediately without backend auth:

- `teacher` / `demo`
- `admin` / `demo`
- `parent` / `demo`

### 5. Optional direct launch from the same machine

iOS Simulator:

```bash
npm run ios
```

Android Emulator:

```bash
npm run android
```

Web preview:

```bash
npm run web
```

## Local Development Notes

- This repo is an Expo-managed app and is intended to work in Expo Go
- The app is written in JavaScript, not TypeScript
- The UI is intentionally warm, minimal, and mobile-first
- Teacher UX minimizes typing and emphasizes big quick actions
- Parent UX emphasizes a clean, reassuring feed

## Testing

### Current validation completed in this repo

The project has already been smoke-tested at the Expo/Metro level:

- `npm install` completed successfully
- `npm run lint` passes
- `npx expo export --platform all` completes successfully

### Commands

Lint:

```bash
npm run lint
```

Export Expo bundles:

```bash
npx expo export --platform all
```

### Manual QA Checklist

- Log in as parent
- Sign up as parent with valid invite code
- Log in as teacher
- Confirm teacher sees `Add Activity` tab
- Confirm parent does not see `Add Activity` tab
- Open kid details and switch between `Activities` and `Messages`
- Send a message and confirm bubble alignment
- Create each activity type
- Upload image with an activity
- Upload video with an activity
- Confirm retry behavior on failed upload
- Confirm invalid token causes logout

## Deployment Notes

For App Store / Play Store deployment, the recommended path is EAS Build:

```bash
npx eas build:configure
```

Then build:

```bash
npx eas build --platform ios
npx eas build --platform android
```

Before production release:

- Set the real API base URL in [src/utils/config.js](/Users/moshe/Documents/BenDavid%20Projects/yeladim/yeladim-app/src/utils/config.js)
- Replace placeholder bundle/package identifiers in [app.json](/Users/moshe/Documents/BenDavid%20Projects/yeladim/yeladim-app/app.json) if needed
- Add real app icons and splash assets
- Configure EAS credentials and store metadata

## Configuration and Environment

This project currently keeps the API base URL in code for simplicity:

- [src/utils/config.js](/Users/moshe/Documents/BenDavid%20Projects/yeladim/yeladim-app/src/utils/config.js)

For production teams, consider moving environment-specific values to a proper Expo config strategy such as:

- app config per environment
- EAS environment variables
- runtime constants via Expo config

Common values to externalize:

- API base URL
- S3/media policy values if needed
- feature flags
- logging keys

## Important Implementation Notes

- JWT is attached automatically by Axios request interceptors
- `401` responses trigger logout through the auth context
- Kids are cached locally for faster warm starts
- Activities use a pagination-ready hook in [src/hooks/usePaginatedActivities.js](/Users/moshe/Documents/BenDavid%20Projects/yeladim/yeladim-app/src/hooks/usePaginatedActivities.js)
- Media previews support both image and video display patterns
- The app expects the backend to enforce permissions by role

## Expo Go Notes

This repo has been migrated to Expo-compatible libraries so it can be tested in Expo Go on both iPhone and Android. The current implementation uses:

- `expo-image-picker` instead of `react-native-image-picker`
- `expo-linear-gradient` instead of `react-native-linear-gradient`
- `@expo/vector-icons` instead of direct native vector icon integration

That means the main app flows can now be tested on a phone with Expo Go without installing native toolchains first.

## Suggested Next Improvements

- Add automated unit tests and screen tests
- Add environment-based config management
- Add pull-to-refresh for messages
- Add video thumbnail generation
- Add offline-friendly caching for activities/messages
- Add push notifications
- Add analytics and crash reporting
- Add release build scripts and CI workflows

## Developer Handoff Summary

If you are picking this project up fresh, start here:

1. Run `npm install`
2. Set the real API base URL in `src/utils/config.js`
3. Run `npm start`
4. Scan the QR code in Expo Go
5. Use a demo login or connect to the real backend
6. Run `npm run lint`
7. Run `npx expo export --platform all`
8. Verify login, activities, messages, and signed uploads against the real backend

## License

No license file has been added yet. Add one before external distribution if needed.
# Yeladim Mobile App

## Live API

The app reads the backend URL from:

```text
EXPO_PUBLIC_API_BASE_URL
```

For staging/testing:

```text
EXPO_PUBLIC_API_BASE_URL=https://api.eynomer.com/v1
```

## EAS Builds

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --profile preview --platform ios
eas build --profile preview --platform android
```

Use the `preview` profile for TestFlight/internal testing.
