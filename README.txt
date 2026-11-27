JARVIS HINGLISH ASSISTANT — NEW FULL PROJECT

WHAT IS INCLUDED
- One conversational language mode: Hinglish (Hindi + English mix).
- Device text-to-speech voice for spoken replies (uses installed Hindi voice if available).
- Voice input through browser/WebView SpeechRecognition, plus text chat.
- Improved friendly Hinglish conversation: greetings (including “Hii yaar”), how-are-you, thanks, good morning/night, jokes, help and goodbye.
- Friendly fallback instead of exposing technical/API limitation messages.
- Improved keyless Wikipedia search before summary lookup.
- Built-in commands: time, date, Google, YouTube, Maps.
- Basic online encyclopedia lookup (Wikipedia REST summary). This is not a generative AI model.
- Local chat memory saved on this device (last 40 exchanges).
- Reminder scheduling and notification request while the page/app runtime is active.
- Optional continuous listening while app is open and visible.
- No API key field, no Gemini code, no API-key storage.

IMPORTANT LIMITATIONS
1. User selected both online and offline. Offline built-in commands work without a key. Online lookup uses a public encyclopedia, not a full AI chatbot. Full generative AI needs a secure backend/server or a compatible on-device AI model. This ZIP intentionally contains no API key.
2. “Hello Jarvis” wake word while the app is closed/backgrounded is NOT possible in a normal web page. Continuous listening here only attempts to restart speech recognition while the app is open and visible. A true background wake word needs native Android foreground service, microphone permission, persistent notification and battery-policy handling.
3. Opening websites/searches works. Launching every installed app, force-closing apps, setting alarms or changing phone settings requires native Android intents/permissions and is not guaranteed by this web project.
4. Reminder timers may not fire if Android suspends/closes the app or browser. Reliable background reminders need native Android scheduling/notifications.
5. Speech recognition depends on Android WebView/browser support and internet/service availability. Device TTS voice depends on installed Android voices.

HOPWEB IMPORT
1. Extract this ZIP.
2. Create/import a project from the extracted folder.
3. Keep index.html, style.css, app.js, manifest.json and sw.js together in the project root.
4. Set homepage/start page to index.html.
5. Preview; grant microphone and notification permissions when asked.
6. Use HopWeb Android APK build/export to package it.

This ZIP is a source project, not a compiled APK. Casual chat and common phrases have built-in replies; this does not turn the app into a full generative AI chatbot.
