# ESP Path for Android

A native Android app (WebView) that runs the whole ESP Path course offline: lessons, learning tree, Circuit Lab and fonts are bundled in `app/src/main/assets/www`.

## Option A: Android Studio
1. Unzip, then **File → Open** this folder in Android Studio.
2. Wait for Gradle sync (first time downloads Gradle 8.7 and the Android plugin).
3. Plug in your phone with USB debugging on and press **Run ▶**, or use **Build → Build App Bundle(s) / APK(s) → Build APK(s)** and copy `app/build/outputs/apk/debug/app-debug.apk` to your phone.

## Option B: a download link for your phone (no Android Studio needed)
1. On a computer, go to github.com → **New repository**. Name it `esp-path`, make it **Public**, and create it.
2. Click **uploading an existing file**. Drag in everything inside this folder, including the hidden `.github` folder. (On Mac press Cmd+Shift+. to show hidden folders; on Windows turn on View → Hidden items.) Then **Commit changes**.
3. Open the **Actions** tab and wait about 3 minutes for "Build APK" to turn green.
4. Your permanent phone link is:
   `https://github.com/YOUR-USERNAME/esp-path/releases/latest/download/ESP-Path.apk`
   Open it on your phone, download, and tap the file to install.

Every time you upload newer files, GitHub builds a new version at the same link.

## Updating the content
Replace the files in `app/src/main/assets/www` with a newer version and rebuild. Raise `versionCode` in `app/build.gradle` so the phone installs it as an update.
