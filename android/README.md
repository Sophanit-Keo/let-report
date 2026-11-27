# Let Report for Android

The Android app is a **Trusted Web Activity**: a small Android app that opens the live site, https://let-report.vercel.app, full screen in Chrome, with no address bar. Everything people see is the web app, so every deploy on Vercel reaches the Android app at once; the Android app only needs a new upload when this folder changes (its name, icons, colours, version).

It was generated with [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) 1.28 from `twa-manifest.json`, the file to edit.

| | |
|---|---|
| Package name (permanent on Google Play) | `app.vercel.let_report` |
| Opens | `https://let-report.vercel.app/` |
| Version | `appVersion` 1.0.0, `appVersionCode` 1 (in `twa-manifest.json`) |
| Android | 7.0 (API 24) and up; targets API 36 |
| Signing key | `let-report-upload.jks`, alias `letreport` — **not in this repository** |

## The signing key

Every upload to Google Play must be signed with the same **upload key**. Its file, `let-report-upload.jks`, and its password were handed to the owner separately and are never committed (`.gitignore` blocks `*.jks`). Keep both somewhere safe, such as a password manager. With Google Play App Signing (the default for new apps), Google holds the key that signs what people install; if the upload key is lost, the owner can ask Google to reset it from Play Console.

The upload key's SHA-256 fingerprint is public by design:

```
27:6A:D4:FD:D0:D5:6A:55:B7:A5:73:03:A9:1C:9C:5C:54:E6:DD:B6:93:CE:87:D2:48:F7:64:7E:F2:76:02:05
```

## Proving the app and the site belong together

Android shows the site without an address bar only when the site lists the app in `/.well-known/assetlinks.json` (in this repository: `web/public/.well-known/assetlinks.json`, served by Vercel). It lists the package name and the fingerprints of the keys the app is signed with. Until it is live on let-report.vercel.app, the app still works but shows a thin address bar.

**After the first upload to Google Play:** Play re-signs the app with its own key. In Play Console, open the app's **App integrity** page (under *Test and release* or *Release* → *Setup*), tab **App signing**, copy the **App signing key certificate** SHA-256 fingerprint, and add it to `sha256_cert_fingerprints` in `web/public/.well-known/assetlinks.json` (keep the upload key's line too, for test installs). Deploy, and the app installed from Play opens full screen.

## Build

Needs Node.js, JDK 17 and the Android SDK (Bubblewrap can download both on first run: `npx @bubblewrap/cli doctor`).

```bash
cd android
# put the key file here as let-report-upload.jks (it is git-ignored)
npx @bubblewrap/cli@1.28.0 build
```

It asks for the key's password, then writes:

- `app-release-bundle.aab`: the file to upload to Google Play;
- `app-release-signed.apk`: for installing straight on a phone to test (`adb install app-release-signed.apk`, or copy it to the phone and open it).

To release a new version, raise `appVersionCode` (and `appVersion`, the name people see) in `twa-manifest.json`, run `npx @bubblewrap/cli@1.28.0 update`, then build. After editing `twa-manifest.json` for anything else (colours, icons, name), run `update` before `build` as well.

## Publish on Google Play (first time)

1. Create a Google Play developer account (play.google.com/console; a one-time fee).
2. *Create app*: name "Let Report", default language, app, free.
3. Fill in the store listing (short and full description, the 512 × 512 icon — `store_icon.png` here — a 1024 × 500 feature graphic, at least two phone screenshots), the content rating questionnaire, the data safety form (the app stores accounts, reports and photos in Supabase), the privacy policy link and the target audience.
4. *Test and release* → *Internal testing* (or *Closed testing*) → create a release → upload `app-release-bundle.aab`. New personal developer accounts must run a closed test with testers for a period before they can publish to everyone; Play Console says what applies to the account.
5. Add the app signing key fingerprint to `assetlinks.json` (above), then promote the release to *Production*.

## What works in the app

Sign-in, reports, photos with the phone's camera, chat, the line board and the Khmer/English and dark/light switches all work as on the web. Push notifications go through Android's notification system (`enableNotifications` is on; the white badge, `badge-96.png`, is the notification icon).
