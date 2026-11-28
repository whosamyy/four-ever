# Four Ever implementation review

## November 28, 2026 · Baseline audit

- The repository contains the Expo Router home and explore starter routes, a root tab layout, reusable starter components, and npm's lockfile. Native project directories are absent. The manifest and installed packages show Expo 58.1.0, React Native 0.88.1, React 19.3.0, and TypeScript 6.0.3. Local Node is 24.13.1. Camera, SQLite, FileSystem, media-library, sharing, and view-shot are absent as direct dependencies.
- `npm ls --depth=0` exited successfully. `npx expo install --check` reported the installed dependency versions match the local Expo map. Network validation was unavailable.
- `npx tsc --noEmit` failed with TS2322 in `src/components/app-tabs.web.tsx:38`. The starter forwards a ref type incompatible with the web Pressable's expected ref. Resolve it when revising the starter navigation, then rerun the check.
- `npx expo lint` could not complete. ESLint and its Expo config were absent. The CLI attempted to bootstrap them, and the install was stopped in the restricted environment. Its package manifest edits were reverted to keep the coursework audit documentation-only.
- No automated application tests or CI workflow exist yet. The student's report of the starter running in Expo Go is the current phone evidence. Camera access, composition, persistence, Photos export, and sharing still need device verification.
- This milestone adds the specification, initial review, README outline, and prompt log. Feedback and implementation changes will be recorded when they occur.

## Technical risks to verify

- **Camera lifecycle** — Wait for camera readiness, await every shot before timing the next, cancel on blur or background, and ignore late completions. Check front mirroring, orientation, and crop on the iPhone. Test navigation away during a shot and repeated Start taps.
- **Composition** — View capture can produce blank cells if images have not finished rendering, and logical points differ from exported pixels. Test the tall strip at a deliberate output size and view it in Photos at zoom. Use bounded image sizes to limit memory. Filters are conditional on a simple Expo Go-compatible implementation that appears in both preview and export.
- **Persistence** — SQLite and file writes fail independently. Persist the composed file before inserting the metadata row and clean up after partial failures. A process termination between the operations can leave an orphaned file. Verify restart persistence and missing-file handling.
- **Expo Go** — SDK 58 docs list the candidate modules as bundled. Verify the installed iPhone client supports SDK 58, then install only the packages needed for each milestone with `npx expo install`. Test camera and Photos permissions under Expo Go's host app configuration. Android and web behavior are outside this initial verification.

## November 28, 2026 · Milestone 1 prototype

- Fixed the starter web navigation ref at the Router slot boundary. Replaced the starter hydration effect with separate server and client snapshots so the web theme still starts with a light server render and follows the client color scheme after hydration.
- Configured Expo's ESLint preset with ESLint and its Expo config as development dependencies. Installed SDK-matched Camera, MediaLibrary, Sharing, and view-shot packages. The network-restricted install failed at DNS, then the network-enabled retry completed.
- The Home tab opens the iPhone prototype. The camera is mounted only while the booth is focused and the app is active. Captures are serialized, and a completion from a camera that has been replaced or unmounted is ignored.
- Four loaded image views are flattened into a temporary PNG. The app previews that file and uses it for both Save and Share. Photos uses the SDK 58 legacy write-only entry points for an add-only save. The PNG uses device pixel density and a fixed prototype layout. Camera captures and the PNG are temporary. The student owns the final editor geometry and preset controls.
- Local results: `npx expo lint` and `npx tsc --noEmit` passed. `npx expo install --check` matched the installed Expo dependency map offline. Metro exported an iOS bundle successfully. Automated application tests and CI are still pending their planned milestone.
- Physical iPhone results are **pending student confirmation**. The iOS bundle verifies JavaScript bundling. It does not exercise permissions, capture output, or the share sheet.

### iPhone test checklist

1. From the repository root, run `npm ci` and `npx expo start --clear`. Connect the Mac and iPhone to the same Wi-Fi. Scan Metro's QR code with the iPhone Camera app and open it in the SDK 58-compatible Expo Go client you used for the starter. Open the Home tab if needed.
2. Tap **Allow camera** and grant access. Confirm the front preview appears. Tap **Switch to rear camera** and confirm it shows the scene behind the phone. Switch back and confirm the front preview returns.
3. Hold the iPhone upright. Tap **Take photo** four times, waiting for the count to update each time. Use four distinguishable subjects or poses, and take at least one shot with each lens. Confirm the count reaches four and four shots appear in top-to-bottom capture order.
4. Tap **Generate strip** once enabled. Confirm the generated preview is one vertical image with all four photos and the FOUR EVER footer. Check for blank cells, unexpected cropping, rotation, or mirroring. A subject containing readable text makes mirroring easy to spot.
5. Tap **Save to Photos** and grant add access if asked. Open the iPhone Photos app and inspect the newest image. Confirm it is a single strip with the same four pictures and footer. Zoom in to check sharpness and use the Photos info panel to record its pixel dimensions.
6. Return to Expo Go and tap **Share strip**. Confirm the iOS share sheet opens. Dismiss it, tap **Share strip** again, and choose **Save to Files** to verify a share destination receives the PNG. Open that file and compare it with the preview.
7. Tap **Start over**. Confirm the count returns to zero and the camera works again. During another session, background the app and return. Verify the count does not advance by itself and the camera becomes usable again.
8. If iOS offers a permission prompt, test denial for Camera and Photos separately, then re-enable access in iPhone Settings for Expo Go. Verify denied camera access provides a recovery path. Verify denied Photos access keeps the strip available for sharing and that saving works after restoring access.

Record iPhone model, iOS and Expo Go versions, the result of each step, and the exact text of any error before starting Milestone 2.

## Milestone 1 · Physical iPhone confirmation

The student reported that the core workflow worked successfully on a physical iPhone using Expo Go and approved Milestone 2. No device model, image dimensions, permission-denial results, or individual checklist outcomes were supplied.

## Milestone 2 · Timed booth

- The dedicated booth and review screens use an Expo Router stack. After four successful shots, review opens automatically. Retake starts a fresh booth session. Continue opens the fixed-strip prototype with its existing Photos and share actions.
- The plain TypeScript capture sequence counts down before each awaited shutter call, draws a pose without replacement for each shot, and clears the countdown timer on abort. The booth screen aborts on blur or iOS inactivity and ignores a late shutter result. It prevents another shutter sequence from starting while an interrupted native capture is settling.
- The booth uses cream paper, pink framing, cherry-red controls, serif headings, and a short opacity-driven flash. No dependencies were added.
- Local checks passed: `npx expo lint`, `npx tsc --noEmit`, `node --test tests/capture-session.test.mjs` (three passing), and Metro's iOS export. Node 24 reports a module-format warning when loading the TypeScript test target. The suite covers countdown order, distinct poses, and cancellation before and during a shot. Physical iPhone results for Milestone 2 are pending.

### Milestone 2 iPhone checklist

1. From the repository root run `npm ci` if dependencies need installing, then `npx expo start --clear`. On the same Wi-Fi, scan the QR code and open Four Ever in Expo Go. Tap **Home → Enter the booth**. Grant camera access if prompted.
2. Switch to the rear camera and back before starting. Confirm the live image and lens label both change. Tap **Start four photos** once.
3. Use a visibly different pose, gesture, or numbered card for each shot. Verify **3 → 2 → 1** before every shot, a different pose prompt on each cycle, a brief flash and one new checkmark per shot, and a total of four shots. Confirm the review screen opens automatically and the photos appear in order.
4. Tap **Retake session**. Confirm the booth returns with four empty indicators and waits for Start. Complete another session, tap **Continue to strip editor**, tap **Generate strip**, then verify **Save to Photos** and **Share strip** each use the new four-shot strip.
5. Start a new session and tap **Cancel session** during a countdown. Wait several seconds on the booth screen. Verify the indicators reset, the camera remains usable, and review does not open.
6. Start another session, tap **Back** during the countdown, then wait on Home. Reenter the booth and confirm it starts idle with zero checkmarks. Repeat by backgrounding Expo Go mid-countdown or as a shot fires. Return and verify the session is cancelled, no review opens, and a new session works.

Record which checks passed and any visible errors or timing differences before Milestone 3.
