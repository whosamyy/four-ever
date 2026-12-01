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

## Milestone 2 · Physical iPhone confirmation

The student reported that Milestone 2 worked successfully on a physical iPhone using Expo Go and approved Milestone 3. No individual checklist results or timing measurements were supplied.

## Milestone 3 · Editor infrastructure

- The live strip updates for caption entry, sticker selection, and the optional date stamp. The editable canvas is captured directly as a temporary PNG. Save and Share use that same file. Returning to edit releases the old capture and preserves the draft.
- Frame/theme selection and production geometry are pending the student's contribution. The infrastructure ships with one default appearance and a temporary vertical stack. See SPEC.md for file locations and implementation steps.
- No dependencies were added. Lint, typecheck, and all three existing automated tests passed locally. Metro exported an iOS bundle. Physical iPhone results for this milestone are pending.

### Milestone 3 iPhone checklist

1. Run `npx expo start --go` from the repository root. If LAN mode still fails, use `npx expo start --go --tunnel`. Scan the current QR code in the iPhone Camera app and open in Expo Go.
2. Open **Home → Enter the booth**, finish a four-shot session, then tap **Continue to strip editor**. Confirm all four photos appear in order on the same screen as the controls.
3. Type a caption, including a longer caption, and confirm the strip updates while you type. Clear the caption and verify it disappears.
4. Tap Heart, Star, Bow, and Flower. Confirm each appears on the strip, and tap one again to remove it. Toggle **Date stamp** on and off and check that the displayed date matches the phone.
5. With a caption, stickers, and date visible, tap **Generate strip**. Compare the PNG preview against the live design. Tap **Save to Photos**, inspect the saved image in Photos, and use **Share strip → Save to Files** to verify the shared file. Look for cropped photos, missing glyphs, clipped captions, and incorrect colors.
6. Tap **Keep decorating**, verify the existing choices are restored, change the caption, and regenerate. Confirm the new PNG contains the change. Tap **Start over** and verify the booth returns for a new session.
7. After implementing the geometry and preset controls, repeat with your pastel frames, bold frames, and themes. Check equal spacing, correct photo order, text contrast, and preview/export parity. Record actual outcomes before Milestone 4.

### Milestone 3 · Geometry and preset integration

- Integrated the student-supplied geometry and six presets developed with ChatGPT. Codex kept the supplied geometry function and preset definitions intact, adapted the swatch sizing for the workbench, and connected preset selection to the existing appearance prop. Preset text color also supplies the decorative accent.
- The canvas measures width through the existing workbench layout callback, uses the supplied photo rectangles, and allows the footer to grow with its contents. Export still captures that canvas. Image loading, temporary PNG cleanup, mounted checks, Photos permission handling, and duplicate-save prevention remain in the original editor flow.
- Lint, typecheck, four automated tests, and iOS bundling passed locally. The new test checks geometry at two widths. Compact-screen fit and preview/export parity are pending iPhone verification.

### Completed editor iPhone checks

1. Run `npx expo start --go --tunnel` and scan the QR code in the iPhone Camera app. Complete a session, then tap **Continue to strip editor**.
2. Try **Strawberry Milk**, **Cherry Pop**, and **Classic Film**. Confirm the six options fit within the controls column and the frame, text, and selected checkmark update immediately. Check the photos remain in order and evenly spaced.
3. On a dark frame, add all four stickers, enable the date, and type a long caption. Generate the strip, save it to Photos, and use **Share strip → Save to Files**. Compare both files against the live design, including all four photos and the full footer. Confirm the Save button shows **Saved to Photos** after a successful save.
4. Tap **Keep decorating** and confirm the selected preset, caption, stickers, and date are restored. Choose a different preset and regenerate. Confirm the new PNG reflects the change.

## Milestone 3 · Physical iPhone confirmation

The student reported that the customizable strip editor worked successfully on a physical iPhone using Expo Go and approved Milestone 4. No individual checklist results or measurements were supplied.

## Milestone 4 · Memories

- Added SDK 58-compatible `expo-sqlite` and `expo-file-system`. The gallery uses a versioned local table and stores PNGs under the Expo Go project's persistent documents directory. Web has no local Memories storage.
- The editor and memory detail share Photos and sharing helpers, while **Save to Memories** uses only SQLite and the filesystem. A disabled saved state prevents repeat taps and the database deduplicates byte-identical PNGs across generated exports.
- Failed storage operations show retryable errors. Missing files leave a removable record. A force quit during a filesystem/SQLite mutation can leave an unindexed file or a missing-image record because the two resources commit separately. An identical save can replace an abandoned copy or repair a missing image. Gallery detail can remove a missing-image record.
- Lint and typecheck passed locally after refreshing generated Expo Router types. All four existing automated tests and iOS bundling passed. Native persistence, Photos permission behavior, and file removal await physical iPhone testing.

### Milestone 4 iPhone checklist

1. From the project root run `npm ci` and `npx expo start --go --tunnel`. Open the current QR code in the iPhone Camera app and launch this project in Expo Go. Keep Metro running for the reopen test.
2. Open **Memories**. On a fresh project, check the empty scrapbook state and use **Enter the booth**. Capture four shots, continue to the editor, choose a theme, enter a distinct caption such as `Memory One`, and tap **Generate strip**.
3. To test independent saves, deny Photos access if prompted. If already granted, set Expo Go's Photos access to **None** in iPhone Settings first. Back in the generated strip, tap **Save to Photos** and verify denial feedback. Tap **Save to Memories** and verify **Saved to Memories** appears. Rapidly tapping the save action should still yield one entry.
4. Tap **Back** and open **Memories**. Confirm one card for `Memory One`, then open it and check the full strip, selected theme, and date. Capture and save a second strip with a different caption or theme. Verify the second entry appears first.
5. Open the iPhone app switcher and swipe Expo Go away to force quit. Reopen the same Four Ever project from the current QR code. Open **Memories** and verify the same two strips and order. Check both full images load.
6. Open a saved strip, tap **Share strip → Save to Files**, and open the PNG from Files. Re-enable Photos access, tap **Save to Photos** from the saved strip, and confirm the newest image in Photos is the correct strip.
7. In detail, tap **Delete memory**, then **Cancel** and verify the strip remains. Repeat and confirm **Delete**. Verify the gallery shows only the other memory, even after another force quit and reopen. Remove the last test memory if you want to verify the empty state again. Previously exported copies in Photos and Files should remain.

## Milestone 5 · Planning baseline

- The student approved proceeding to Milestone 5. The approval did not include individual Milestone 4 test results.
- The existing booth uses a fixed three-second timer and one prompt pool. It already awaits each shutter and cancels on blur or background. The editor uses a measured four-cut canvas for preview and PNG capture, and the preset data currently supplies color and text. The existing gallery and SQLite store can support new visual treatments without a schema change.
- Home and the launch overlay still use starter branding. The editor workbench is two columns and uses a shared scroll view. Review keyboard behavior, touch targets, larger text sizes, and destructive navigation on the physical iPhone during the polish pass.
- Baseline lint, typecheck, four automated tests, and iOS bundling passed. The test runner still emits its TypeScript module-format warning. Milestone 5 implementation and its device results are pending.

### Planned iPhone acceptance checks

1. Start Expo Go with `npx expo start --go --tunnel` and scan the current QR code. Verify the Home wordmark, first paint, tap target, and scrolling on the smallest available iPhone. Try larger text and iOS Reduce Motion.
2. Run a session at each of 3, 5, and 10 seconds. Select different named packs and Random. Verify four distinct prompts per session, one flash and progress update per shot, and automatic review. Cancel a long countdown and background the app during another. Reopen and verify the shutter stays idle until Start.
3. In the editor, test the darkest and lightest themes, all new sticker types, a long caption, and the date. Verify the keyboard leaves caption editing and export reachable. Compare the live design with the generated, Photos, and shared PNG. Try to back out or start over with unsaved work and test both choices in the confirmation.
4. After the student adds the collage, repeat export for both layouts. Check photo order, consistent gutters, readable footer, and retention of the layout after **Keep decorating**.
5. Save one strip in each available layout. Force quit, reopen the same project, and verify order, full-size viewing, saved captions and dates, share, Photos permission independence, and deletion. Use an empty gallery to check the first-capture path when available.
6. If a filter prototype is approved, compare original, live filtered preview, generated PNG, and the saved image on the same iPhone. Test repeated switching and exporting before enabling filters.

## Milestone 5 · Photo strip decoration

- Replaced emoji/text stickers with seven original outlined transparent PNGs. Added reusable pattern tiles and print details, including gingham, lace, ruled paper, sparkles, and Classic Film perforations. Preserved the six existing themes and added Coquette, Scrapbook, and Y2K Sparkle.
- The picker and footer share the same bundled artwork. Selected stickers wrap inside the footer, away from the photos. Export waits for the theme artwork and selected stickers in addition to the four images. No runtime package was added. The original four-cut geometry function is unchanged.
- Inspected a contact sheet of the generated assets. Lint, typecheck, all four automated tests, and iOS bundling passed. Native preview/export parity and compact-screen behavior await iPhone verification.

### Decoration iPhone checks

1. Run `npx expo start --go --tunnel` and scan the fresh QR code. Complete a booth session and open the editor.
2. Compare Strawberry Milk, Cherry Pop, Classic Film, Coquette, Scrapbook, and Y2K Sparkle. Look for the distinct header illustrations, border/texture details, and Classic Film side perforations. Verify Vanilla, Matcha, and Blueberry remain selectable.
3. Type a long caption, turn on **Date stamp**, and select all seven stickers. Check that the stickers wrap in the footer without covering photos or clipping the caption and date. Deselect one, select it again, and switch between a dark and pale frame.
4. Tap **Generate strip** immediately after changing a preset or sticker. Check that the button becomes available once the artwork appears and that the generated PNG includes the latest pattern, stickers, and date. Compare the same strip in Photos, Files via **Share strip**, and **Memories**.
5. Tap **Keep decorating**, verify the selections remain, remove a sticker, and regenerate. Verify the new PNG reflects the removal.

### Milestone 5 · Theme art and sticker packs

- Upgraded the selector from motif swatches to miniature four-cut samples. Added Matcha Picnic and Love Letter, retained the existing presets, and enriched the requested themes with stationery accents, footer typography, and date stamp treatments.
- Added original strawberry, teddy bear, butterfly, cloud, washi tape, and handwritten Love label stickers. The picker shows Sweet, Dreamy, and Keepsakes by category. Choices remain selected across packs and after Keep decorating. The same assets appear in the wrapping footer and the generated PNG.
- Inspected the new transparent artwork on light and dark backgrounds. Final lint, typecheck, four existing tests, and iOS bundling passed locally. Native appearance, small-screen usability, and export parity await iPhone testing.

#### iPhone test

1. Run `npx expo start --go --tunnel`, scan the fresh QR code, and complete four shots. Open the editor. Swipe the theme rail through all eight featured themes and confirm the existing Vanilla, Matcha, and Blueberry options remain available.
2. Compare Matcha Picnic and Love Letter with Classic Film and Coquette. Turn on the date stamp and check that the pattern, border, caption, and date change together. Confirm no decorations overlap the photos.
3. Pick a Strawberry from Sweet, a Butterfly from Dreamy, and a Teddy bear and Washi tape from Keepsakes. Return to Sweet and confirm the Strawberry remains selected. Deselect it and verify that the other packs' choices remain.
4. Add a long caption and more stickers, then generate the strip. Compare the exported preview and an image saved to Photos or shared to Files. Save another copy to Memories and reopen it.
5. Tap **Keep decorating** and confirm the theme, visible pack, selections, caption, and date remain. Change themes and generate again. Check the newest PNG reflects the change.

### Milestone 5 · Personalized sticker placement

- Preserved the original nine presets and seven illustrated stickers, and kept the artwork and presets from the prior sticker-pack pass. Added four new themes and developed Love Letter and Matcha Picnic further. The editor now has 15 themes and 26 selectable stickers in four packs.
- Expo Go-compatible gesture libraries are already present. Freeform manipulation would require scroll arbitration, simultaneous gesture transforms, and extra physical-device checks. The implemented per-copy inspector uses six normalized edge positions, small/medium/large sizes, and straight or ±15° tilts. The wrapping footer is the default. Occupied edge slots are disabled for other copies. The 2×2 geometry and layout selection are still reserved for the student.
- Verified PNG transparency and inspected an artwork contact sheet. Lint, typecheck, five tests, and iOS bundling passed locally. The new positioning test checks all supported sizes and tilts at two representative canvas sizes. Device interaction and PNG parity are pending.

#### iPhone acceptance checks

1. Launch with `npx expo start --go --tunnel`, scan the fresh QR code, complete four shots, and open the editor. Swipe through the **Themes** rail and compare Teddy Bear Café, Cloud Nine, Doodle Diary, and Midnight Memories. Verify Love Letter and Matcha Picnic still appear, and try one of the original themes.
2. Open **Stickers**. Add the same sticker twice, then add an illustration from a different pack and a label from **Notes**. Verify that each tap creates a copy and every copy appears in **On this strip**.
3. Select the first copy and choose **Top left**, **Large**, and **Left**. Select the second and verify **Top left** is unavailable until the slot is freed. Put the second at **Low right**, resize it, and choose **Right**. Remove just the first copy, then verify the slot becomes available again. Move another copy back to **Footer**.
4. Open **Text**, type a long caption, switch on the date, and return to **Stickers**. Verify the placements remain aligned with the strip as its footer grows. Check that the controls scroll on your iPhone and the large tilted stickers are not clipped at an edge.
5. Generate a strip, compare the PNG with the live preview, and export it through Photos, Files, and Memories. In **Keep decorating**, verify the theme, copies, positions, sizes, tilts, caption, date, and selected pack are restored. Change one copy and generate again to check that the change appears.

### Milestone 5 audit · November 29, 2026

| Requirement | Status | Evidence and remaining work |
| --- | --- | --- |
| Selectable countdown | Pending | `capture-session.ts` still uses three seconds before each shot. Add 3, 5, and 10 second choices and pass the selection into the existing cancellation-safe sequence. |
| Pose packs | Pending | The booth samples unique prompts from one pool. Besties, Couples, Silly, Cute, and Random are still pending. |
| Booth motion | Partial | The countdown is visible and a brief shutter flash and automatic review are implemented. Animated ticks, a transition polish pass, and Reduce Motion verification remain. |
| Home and branding | Partial | Home has a booth entrance and the shared palette. The dedicated wordmark, sample strips, ticket details, and entrance polish are pending. |
| Memories scrapbook | Implemented baseline | Paper cards, pink tape, captions, dates, and a booth-linked empty state ship with the gallery. Compact screen and long-caption review remain. |
| Custom icon and splash | Pending | `app.json` points to starter assets and blue splash styling. The in-app transition uses the Expo logo. Verify branded in-app visuals in Expo Go and use a native build for standalone icon and release splash checks. |
| Small-screen usability and navigation | Partial | Shared safe areas, vertical scrolling, horizontal pickers, labeled controls, and dedicated routes exist. The editor is still side by side for Stickers and Text. Verify keyboard reach, larger text, compact widths, and back gestures on iPhone. |
| Unsaved confirmation | Pending | Review Retake, editor Start over, and the shared Back path do not prompt. The existing gallery deletion dialog only covers saved items. Implement protection for completed unsaved drafts while preserving explicit cancellation during capture. |
| Editor decoration | Implemented and approved | The student approved 15 themes, 26 illustrations, and preset sticker positions. This closes additional theme and sticker expansion. This approval does not establish new device test results. |
| 2×2 collage | Pending student contribution | The canvas still uses four-cut geometry. See SPEC.md for the exact file, interface, math, and test guide. |
| Photo filters | Deferred | SDK feasibility was researched. No filter UI or GPU processing was implemented. |

This was a documentation-only audit. Lint, typecheck, and all five existing tests passed locally. No new iPhone results were supplied.

### Milestone 5 · Booth settings, branding, and draft protection

- Added a booth ticket before camera entry with three timer values and five pose packs. Photos are still awaited in order and cancellation discards late results. The updated capture test checks all durations and pose packs. No runtime dependencies were added.
- Home uses the new wordmark and sample Strawberry Milk and Classic Film prints. The photo samples were created with OpenAI's built-in ImageGen and formatted locally. The camera icon, launch mark, and adaptive icon assets are under `assets/branding/`. Expo's public config resolves the new icon and splash settings. Expo Go can show the branded in-app transition. The standalone app icon, system launch screen, and Android adaptive icon require a native build for verification.
- Review and the editor guard destructive navigation. Advancing from review retains the photos. Confirming an exit repeats the original route action. Canceling keeps the draft. After the current design is saved to Photos or Memories, navigation proceeds without the unsaved alert. An edited design is protected again. In-progress export actions also block navigation until they finish.
- Added keyboard insets and scroll dismissal to the editor, a stacked workbench below 365 points or at font scale 1.3 and above, larger Back touch targets, and fuller memory captions. Lint, typecheck, the five automated tests, and iOS bundling passed locally. No physical iPhone tests were run in this pass.

#### Physical iPhone checks

1. Run `npx expo start --go --tunnel`. Scan the current QR code, open Four Ever, and look for the cream in-app splash, Home wordmark, two sample prints, and **Enter the booth**.
2. Open the setup ticket, choose a duration and pack, and tap **Open camera**. Run a session for each of 3, 5, and 10 seconds, trying at least two named packs and Random. Verify the selected count applies before each shot, prompts differ within a session, and only four shots appear. Background Expo Go during a countdown and check it returns idle. Repeat with Reduce Motion enabled.
3. At review, try **Retake session** and Back, including an iOS edge swipe if enabled. Cancel each discard alert and verify the four shots remain. Then confirm Retake and check the selected timer and pack are retained. Complete another session and tap **Continue to strip editor**. Verify it opens without a discard alert.
4. Customize a strip, then try editor Back and **Start over**. Cancel and confirm the draft stays. Generate and tap **Save to Memories**. Try leaving again and confirm the saved design does not prompt. In another draft, save, tap **Keep decorating**, change the caption, and verify a discard warning returns.
5. In **Text**, enter a 48-character caption and enable the date. Scroll and dismiss the keyboard. Try larger iOS text or a compact iPhone and verify the tab, picker, and export controls stay reachable. Save and reopen the memory. Confirm the full caption is readable in detail and verify Photos and Share still use the generated strip.
6. A standalone native build is required to verify the installed iPhone icon and launch screen. The Android adaptive and monochrome variants require an Android native build to verify their launcher treatment.

### Student 2×2 geometry review

- The student implemented the 2×2 geometry in `src/features/strip-layout.ts` using the earlier geometry and guidance. Codex reviewed and tested the student implementation without changing the geometry or connecting it to the editor.
- The reference case returned four 81 × 54 rectangles in order at (11, 11), (99, 11), (11, 72), and (99, 72), with footer at 126 and total height 197. Tests also covered default vertical compatibility, fractional widths, the 16-point Classic Film inset, matching gutters, boundaries, a custom footer allowance, insufficient width, and non-positive aspect ratios.
- Direct probes confirmed a remaining validation gap. NaN width propagates to the layout, infinite aspect ratio creates zero-height photos, negative insets can put photos outside the canvas, negative gaps can cause overlaps, and a negative footer can make total height smaller than the photo area. Suggested correction is to check finite inputs, positive width and aspect ratio, and nonnegative padding, gap, and footer allowance before the existing available-width check. The geometry stays as written for the student to decide.
- Added an npm test command for the existing Node test runner. `npm test` passed 8 tests and `npm run lint` passed. The first `npx tsc --noEmit` hit a missing local TypeScript declaration. Restoring the exact locked TypeScript 6.0.3 declaration from the npm cache resolved it, and the rerun passed. No new device testing occurred.

### Student geometry validation follow-up

- The student added finite-input and nonnegative-spacing validation in `src/features/strip-layout.ts`. Codex preserved the implementation and tested all five numeric parameters with NaN and both infinities, negative spacing on each independent argument, and valid zero padding, gap, and footer height. The existing width and aspect-ratio checks still pass in both modes.
- `npm test` passed all 10 tests. `npm run lint` and `npx tsc --noEmit` both passed. Node still emits its TypeScript module-format warning. No new iPhone testing occurred.
- Codex inspected the editor and canvas and documented layout state, the Layout tab, geometry calls, remeasurement, and export readiness in SPEC.md. The integration remains student work.

### Student geometry and editor integration

- The student's `src/features/strip-layout.ts` geometry and input validation were reused without edits. The editor offers both modes, tracks layout changes as unsaved work, and retains the selection across preview generation and Keep decorating.
- A fresh canvas measurement gates export after layout and size-affecting edits. Late measurements from earlier revisions cannot enable Generate for the current layout. The original photo and artwork readiness checks remain. Classic Film draws one pair of outer perforations per row. Rotated stickers fit the measured canvas and wrapping footer.
- Lint, typecheck, all 11 tests, and iOS bundling passed locally. The new regression test covers large stickers across every placement and tilt on short canvases. No iPhone results have been reported for this integration.

#### iPhone collage verification

1. From the repository root run `npx expo start --go --tunnel`. Scan the new QR code and complete a booth session with four distinguishable shots (hold up one through four fingers).
2. Continue into the editor and open **Layout**. Check **Classic Strip** is selected and shows shots 1–4 vertically. Tap **2×2 Collage**. Check that 1 and 2 are on top, 3 and 4 on the bottom, with matching horizontal and vertical gaps. Toggle both options quickly and generate immediately after choosing collage. Verify the generated PNG follows the final choice and has the same proportions.
3. In **Themes**, test all 15 presets in a collage, paying special attention to Classic Film. It should have outer perforations without duplicated holes down the center. Switch back to Classic Strip and check the original film treatment.
4. Under **Stickers**, add a large tilted sticker at **Top left** and another at **Low right**. Add and rotate several footer stickers. Under **Text**, enter a long caption and enable the date. Verify the stickers stay inside the shorter canvas and the footer grows without clipping the caption or date.
5. Generate and compare the PNG preview with copies saved to Photos, shared through **Save to Files**, and reopened from SQLite-backed **Memories**. Compare photo order, rotation, frame, footer, and proportions.
6. Tap **Keep decorating** and verify the theme, layout, stickers, caption, and date are restored. After saving, change only the layout and tap Back. Verify the unsaved dialog appears and **Keep editing** preserves the draft.

### Classic Strip and collage regression review

- Fixed a stale-measurement window where Generate could still use the previous render's ready state immediately after a layout or width change. The handler now checks the current revision before and after the native capture. A superseded temporary PNG is released. A complete four-photo session is required.
- Constrained caption and sticker row width and reserved space above the footer corner illustration. The student's geometry and existing frame, sticker, Photos, share, and SQLite paths remain in use.
- Added a revision regression test and a JavaScript canvas element-tree test. The latter exercises 30 combinations (15 themes × 2 layouts) with all 26 sticker assets, a caption, and a date. It checks exactly four photos in reading order, rectangle wiring, artwork readiness callbacks, and Classic Film rail counts. It does not execute native rendering or pixel capture.
- `npm run lint`, `npx tsc --noEmit`, `npm test` (13 passing), and iOS bundling passed locally. Node emitted its existing module-format warning. Up-to-date PNG dimensions, text wrapping, native rendering, and device Photos/sharing/SQLite behavior still require the following iPhone checks.

#Local lint, TypeScript, all 22 automated tests, and iOS bundling passed. The iOS export included all four font assets. Tests cover independent edits, font readiness, rotated bounds, duplication and deletion, mixed layer ordering, transform round trips, and exclusion of selection chrome from the capture tree. No physical-device tests were run for Stage 4.

### Final iPhone regression checklist

1. Run `npx expo start --go --tunnel`. Scan the current QR code, take four visibly numbered or distinct photos, and open the editor.
2. Confirm Classic Strip shows shots 1–4 vertically. Select **2×2 Collage** and confirm 1–2 above 3–4 and matching gutters. Toggle Classic → Collage → Classic quickly. Attempt Generate immediately. The output must follow the last choice when the button becomes available. Repeat ending on collage.
3. Browse the 15 themes with both layouts. Check Classic Film perforations only appear on the outer rails. Add one sticker from each pack, then try all 26 if verifying the complete pack. Place Large tilted stickers at opposite edges and add enough Large tilted footer stickers for multiple rows. Add a 48-character caption (including an unbroken word) and turn on the date. Check the narrowest workbench at the largest text setting you use. Check the full footer on a corner-art theme such as Love Letter.
4. Generate in each layout. Compare the preview with the PNG saved to Photos and shared to Files. Verify four photos, order, rotation, all footer decorations, and image proportions. Use Photos Info to note both PNG dimensions. iOS captures the measured canvas at the device's native scale, so the pixel values depend on the phone and preview width.
5. Tap **Keep decorating** and confirm the layout, theme, caption, date, and sticker copies remain. Save the design to Memories, go back to editing, change only the layout, and tap Back. Confirm the discard dialog appears and **Keep editing** preserves the edit.
6. Save both shapes to Memories, force quit Expo Go, reopen the same project, and confirm both records open and match their exported PNGs. From a reopened memory, verify Share and Save to Photos.

## Final Milestone 5 audit · November 29, 2026

| Requirement | Status and evidence |
| --- | --- |
| Countdown | Implemented. The setup screen offers 3, 5, and 10 seconds per photo. Capture tests cover all three durations. |
| Pose packs | Implemented. Besties, Couples, Silly, Cute, and Random are selectable. Tests check that the chosen pack supplies four distinct prompts. |
| Home and branding | Implemented. Home uses the Four Ever wordmark, sample strips, and a ticket-style booth entrance. |
| Icon and splash | Implemented and configured in app.json, with an in-app launch overlay. The installed icon and native launch screen still require a standalone native build to verify. |
| Unsaved-session protection | Implemented. Review and editor guard destructive exits. Saving the current design clears its warning, and a subsequent edit can restore it. |
| Small-screen usability and navigation | Implemented. Shared safe areas, adjusted keyboard insets, compact layouts, and a larger-text fallback are present. Final checks across compact screens, larger text, and native navigation remain. |
| Themes and stickers | Implemented. The source contains 15 themes and 26 sticker assets. The canvas test exercises both layouts with every theme and sticker. |
| Classic Strip and 2×2 Collage | Implemented and student confirmed working on their physical iPhone. The student authored and validated the geometry. Codex wired the geometry into the editor and export, with earlier ChatGPT assistance recorded separately. |
| Persistent SQLite Memories | Implemented. SQLite stores metadata, PNGs live in persistent documents storage, and the gallery supports reopening, exporting, and confirmed deletion. Repeat persistence and permission checks during the final iPhone regression. |

No Milestone 5 implementation requirement remains open in the audited scope. The student confirmed both layouts worked and approved the implementation and fixes. They did not report individual outcomes for the entire regression checklist. Local lint, typecheck, 13 automated tests, and iOS bundling passed. Node emits its existing module-format warning.

GitHub's public repository metadata reports that the repository is public with default branch main. The root README remains a student outline, no reflection file is present, and no GitHub Actions workflow is tracked. Demo video, portfolio link, submission form, and oral exam are outside this repository audit. The course requirements were checked against the [official CMU Project 3 page](https://www.cs.cmu.edu/~113/project3.html).

## Milestone 6 · Final verification and submission readiness · November 29, 2026

### Code and repository review

- Camera: reviewed the permission request and Settings recovery, lens readiness, sequential capture, and cancellation on blur/background. The captured photos are temporary camera cache files managed by the platform. Native-facing permission configuration now describes camera use and add-only Photos access. Config introspection confirmed the camera and add-only Photos descriptions and the absence of microphone and photo-read descriptions.
- Review and editor: traced the confirmed discard actions, saved-design comparison, keyboard/compact layout behavior, and export gating. The tests exercise the two geometry modes, rapid revision changes, rotated sticker bounds, and the canvas element tree across all 15 themes and 26 stickers. The same native canvas generates the PNG used for Photos, sharing, and the gallery.
- Memories: reviewed bound SQLite parameters, staged local PNG writes, deduplication, missing-file handling, Photos/share feedback, and confirmed deletion. SQLite and filesystem writes use separate resources. Interrupted writes can still leave an abandoned image or a missing-image record. The missing-image state remains removable. SQLite persistence and device exports require final on-phone verification.
- Repository: removed the Expo starter Explore tab, reset script, and their unused components and assets. The web tab bar links to Home and the existing Memories fallback. Kept the installed SDK and dependency lockfile unchanged. The template still declares some packages beyond the app's direct usage. Removed no packages in this pass to preserve the tested Expo graph.
- Privacy: checked tracked filenames and retained Git history for common private-key, GitHub, AWS, and API-token signatures. No matches were found by that scan, and no user photos or database files were tracked. Local environment files are now ignored. Sample photos are the fictional ImageGen assets recorded in the prompt log. No API credentials are needed to run the app.

### Actual verification

| Check | Result |
| --- | --- |
| Fresh `npm ci` using the committed lockfile | Passed in an isolated source copy with no node_modules or generated Expo declarations. Node 24.13.1 and npm 11.8.0. |
| `npm run lint` | Passed in the fresh copy. |
| `npx tsc --noEmit` | Initially failed because the clean copy had no generated CSS side-effect declaration. Passed after adding a tracked declaration for the existing global stylesheet. |
| `npm test` | 13 passed, 0 failed. Node emitted its existing TypeScript module-format warning. |
| iOS bundling | Passed with `npx expo export --platform ios`. This is JavaScript bundling, not a native build. |
| GitHub Actions | Workflow added. Hosted execution is pending the student's commit and push. Check the matching commit in the repository's Actions tab. |
| Final physical iPhone regression | Pending. Earlier student reports confirmed both layouts on a physical iPhone and successful earlier milestone workflows. No new device results were provided for this pass. |

npm reported three moderate dependency entries in the `expo` / `@expo/fingerprint` / `minimatch` chain and an ESLint 9 deprecation notice. npm's offered audit remediation would switch Expo to SDK 52. Retained SDK 58 and its committed lockfile for compatibility.

### Course submission checklist

| Status | Requirement |
| --- | --- |
| Complete in this repository | Public GitHub source, Expo on a physical iPhone and SQLite as the two technical categories, specification, review, prompt log, and automated tests. |
| Documented evidence | Pushed milestones show incremental development. The log shows student decisions such as limiting features, choosing preset sticker positions, and implementing and validating the layout geometry. Codex's implementation and tests and the earlier ChatGPT assistance are credited separately. Commit dates and recorded work do not establish the number of hours. |
| Needs a hosted result | Commit and push the new workflow and verify a green run on the exact submission SHA. |
| Needs iPhone verification | Run the checklist below on the release candidate and record the observed results. If testing standalone branding, use a native iOS build to inspect the installed icon and system splash. |
| Student authorship | The root README skeleton covers description, features worth highlighting, installation, usage, architecture and secrets, testing, limitations, and AI disclosure. Fill it in yourself. Cite AI tools that generated substantial code. If any AI-generated documentation is added to the README, label it at the bottom. Write and add a separate unaided reflection. |
| Student submission | Publish the portfolio entry, record and upload the physical-phone demo, verify links signed out, submit through the official form, and attend the in-person oral exam. The assignment page's current form link points to a placeholder that returned 404 during this review. Use the working link published through the course's official channel or ask course staff where to find it. |

The [official assignment](https://www.cs.cmu.edu/~113/project3.html) lists a deadline of Wednesday, December 2 at 11:59 p.m. The repository already contains the student-authored geometry and input validation. The prompt log preserves the significant in-workspace prompts, iterations, and actual results. Separate ChatGPT prompts and the exact model used outside this workspace remain unavailable and can be added by the student if available.

### Physical iPhone regression checklist

1. From a fresh checkout run `npm ci` and `npx expo start --go --tunnel`. Scan the new QR code in the iPhone Camera app and open the SDK 58 project in Expo Go. Verify the in-app launch, Home, booth ticket, and Memories navigation with the Expo starter tab absent.
2. Deny camera permission, confirm recovery guidance, and grant permission in Settings. Test both lenses. Run 3-, 5-, and 10-second settings across multiple pose packs. Confirm one countdown and one progress update per shot, four ordered shots, and automatic review. Cancel one session and background another, then verify neither opens review or takes late photos.
3. Try Retake, Back, and Start over with unsaved work. Cancel the confirmation and verify the edits remain. Save the exact design to Memories and confirm leaving it is unblocked. Change only the layout and verify the warning returns.
4. Test both layouts with distinct photos, Classic Film perforations, pale and dark themes, and stickers from all packs. Swap layout rapidly and generate. Check the final layout, long caption, date, multiple footer stickers, large tilted edge stickers, and **Keep decorating**. Repeat with larger iPhone text and the keyboard open.
5. Save a PNG to Photos and share it to Files. Compare each with the preview and use Photos Info to record pixel dimensions. Deny Photos permission and verify Memories still saves. Restore Photos access and verify save from memory detail.
6. Save both shapes, check newest-first order, force quit Expo Go, and reopen the same project. Open and re-export both memories. Cancel a deletion and confirm the record stays. Then confirm deletion and reopen again to verify that it is gone from Memories and its separate Photos/Files copies remain.
7. Use a release/native build only to verify the installed icon, system splash, and app-specific permission wording. Expo Go runs inside its own app and is suitable for testing the in-app experience.

### Portfolio, demo, and oral exam preparation

- In the deployed portfolio's Projects section, add the name, a short student-written description, a screenshot of both layouts, and links labeled **Source code** and **Demo video**. Link Source code to [the public Four Ever repository](https://github.com/whosamyy/four-ever), deploy the portfolio update, and verify the links in an incognito window. Briefly identify your geometry and validation, the Expo/SQLite architecture, and a design choice you made.
- Suggested demo sequence: open Four Ever on the iPhone, show timer and pose settings, capture, then demonstrate Classic Strip and 2×2 Collage. Add a theme and sticker, generate the PNG, save to Memories, and reopen it. Explain the rectangle math you wrote and how the app uses SQLite metadata and the local PNG. Upload to YouTube or Drive and verify guest access before using the link.
- Oral exam prep: explain your geometry function and input validation from source, including row-major ordering and gutters. Trace from shutter cancellation to editor, measured canvas, PNG, and SQLite. Be ready to explain the test cases, preset positioning tradeoff, and the division between your work and AI assistance. Review the commit and prompt log for actual iterations you can discuss.
- Before the deadline: check the latest pushed SHA is green in Actions, README and separate reflection are in the public repo, portfolio and video links work signed out, and the official submission form receives the repository and video URLs.

## Post-Milestone 6 polish · Stage 1 printing

- Added a vintage-printer reveal after the existing canvas capture succeeds. It waits for the actual PNG to load, feeds it through a clipped paper slot, and reveals illustrated sparkles. Skip opens the existing result, and iOS Reduce Motion opens the result directly. The existing temporary file and export lifecycle is shared by both paths.
- No runtime dependencies were added. Printing is quiet in this pass. Optional sound and gentle haptics were deferred to preserve the existing dependency graph.
- The remaining stages are planned in SPEC.md. SDK 58 includes Skia in Expo Go. Filter reliability still requires a device prototype using a processed bitmap in the existing export path. Gestures must account for canvas coordinates, hit testing, scrolling, and exclusion of editor chrome from PNGs.
- Local lint, typecheck, and 14 automated tests passed. The added test checks aspect-preserving fit for tall and wide prints. No iPhone tests were run for this stage. Hosted CI runs when the changes are committed and pushed.

### Printing iPhone checks

1. Open Four Ever with `npx expo start --go --tunnel`. Capture four distinguishable photos and decorate a Classic Strip.
2. Tap **Generate strip**. Check that the actual customized strip feeds out of the printer with all four photos and its footer. Let the animation finish, then save or share the result.
3. Tap **Keep decorating**, switch to 2×2 Collage, and generate again. Tap **Skip animation** while the print is moving and confirm the result appears intact. Save to Memories and reopen it.
4. Turn on iOS Reduce Motion, reopen the Expo Go project, and generate another strip. Confirm it opens directly in the standard result with the existing export options.

iOS bundling also passed. The initial local typecheck needed the missing TypeScript DOM declaration restored from the prior clean-install copy. The rerun passed.

## Post-Milestone 6 polish · Stage 2 filter prototype

- Confirmed the installed Expo SDK is 58 and its bundled module table selects Skia 2.14.0. The filter renderer is iPhone-specific, matching the existing live booth. The runtime drop-in keeps the standard native image render and view capture path, with no filter effect applied to frames or decorations.
- The first generated monochrome photo supplies the thumbnail. Four derivatives are prepared sequentially and are only used as a complete set. Switching back to Original uses the untouched inputs immediately. A late filter batch cannot change the selected filter, and Generate waits for images in the current selection to load. The selection persists through Keep decorating and participates in the saved-design comparison.
- The local CanvasKit check loaded a color sample, applied the luminance transform, and decoded a 120 × 90 output PNG with equal RGB channels and retained contrast. A JPEG round-trip failed in that local engine, so the prototype uses bounded lossless PNG derivatives. This checks the raster transform without running native Expo Go or view-shot.
- Local lint, typecheck, all 16 tests, and iOS bundling passed. Native decode orientation, real-device latency, visual result, and PNG export parity are unverified. The full filter collection, intensity, dragging, and text expansion await later stages.

### Stage 2 iPhone test

1. Run `npm ci` and `npx expo start --go --tunnel`, then scan the QR code in your SDK 58-compatible Expo Go. Take four visibly different, colorful photos, using both cameras if practical.
2. Open **Filters** and check the first-photo thumbs. Select **Classic B&W**. Confirm Generate waits until all four images are ready. Check monochrome contrast, orientation/mirroring, and whether the UI remains responsive while loading.
3. Try both layouts with a colorful frame, sticker, and caption. Generate, watch or skip the print reveal, save to Photos and Memories, and compare the PNG with the editor. The four photos should be monochrome and the surrounding decorations should still be colored.
4. Tap **Keep decorating**. Verify Classic B&W remains selected. Quickly switch B&W → Original while a new draft is still processing. Confirm later work never recolors an Original selection. Switch back and check all four photos change together.
5. Save a design, then change only the filter and go Back. Confirm the discard dialog appears. Share a filtered PNG to Files and reopen the saved Memory to verify each export contains the filtered photos.

## Post-Milestone 6 polish · Stage 2 filter collection

- The student reports testing Classic B&W on their iPhone and approved the expansion. Codex added eight color looks, first-photo thumbnails, and SDK 58's Expo Go-bundled native slider. Color matrices tune luminance, contrast, saturation, and color balance on the photo itself. The student-authored layout geometry and validation were left unchanged.
- The full photo batch starts after a 210 ms idle window, always uses original captures, and replaces the preview only when the current set is complete. Generate also waits for that set's image load events. Each superseded batch and the thumbnail set have their own cache cleanup. Individual Skia transforms are synchronous, so slider changes can cancel work between photos but cannot interrupt a transform already running.
- Lint, TypeScript, all 16 automated tests, and iOS bundling passed. Filter tests cover matrix uniqueness, identity at 0%, interpolation at 50%, intensity normalization, preset switching, reset, and incomplete batches. A local CanvasKit smoke test produced ten distinct, decodable PNGs from the same sample. Visual quality, slider responsiveness, device memory behavior, and native PNG parity for the expanded collection remain to be verified on iPhone.

### Expanded filter iPhone checklist

1. Run `npm ci` and `npx expo start --go --tunnel`. Scan the QR code and open the project in SDK 58-compatible Expo Go. Take four distinct photos with varied colors and skin tones.
2. Open **Filters** and scroll through all ten options. Confirm the thumbnails show your first shot and the selected option is clear. Compare the stronger and softer looks on all four photos. Check orientation and mirroring.
3. Try 0%, 50%, and 100%. At 0% the photos should match **Original**. Drag repeatedly, switch presets quickly, then tap **Reset**. Confirm the latest choice wins, Generate waits when processing is pending, and returning to a filter after reset starts at 100%.
4. In **Classic Strip**, add a colored frame, sticker, caption, and date. Generate with an effect and watch the print animation. Save to Photos and share to Files. Compare the PNG with the live preview, including the unchanged colors of the frame, sticker, and text.
5. Tap **Keep decorating** to verify the preset and intensity persist. Switch to **2×2 Collage**, adjust the slider, generate as soon as the button enables, and skip the print animation. Check the output shape and photo order. Save to Memories, force quit Expo Go, reopen, and compare the stored print.
6. Save a design, return with **Keep decorating**, and change only its intensity. Press Back and verify the discard prompt appears. Cancel and check that the intensity remains selected.

## Post-Milestone 6 polish · Stage 3 interactive stickers

- Codex reused the installed Expo SDK 58-compatible Gesture Handler 3.3, Reanimated 4.7.1, and Worklets 0.13.0. No dependencies or assets were added. The student's geometry and input validation are unchanged. The stage approval does not report a device test of the expanded filters or interactive stickers.
- The key risks were fighting the editor scroll, clamping a rotated sticker on a short collage, exporting while a gesture or measurement was pending, and accidentally capturing selection UI. Sticker gestures take precedence for touches started on a sticker in the Stickers tab. Movement and pinch updates stay on the UI thread. Each final transform is committed before capture can acquire the UI-thread lock. The captured artwork and its live preview are the same views. The selection outline is outside the capture ref. Rotation uses buttons in 15-degree steps. Quick placement and size buttons provide an alternative to touch manipulation.
- The canvas regression test walks both layouts, checks all 15 themes and 26 rendered sticker entries, and asserts the outline is outside the capture tree. Transform tests verify relative coordinates, corner bounds, scale limits, wrapped angles, layer order, collision-free copy IDs, layout round trips, and the export guard. These checks exercise the model and render tree. Recognition, scroll arbitration, rendering speed, and PNG parity require an iPhone.

Local verification passed for `npm run lint`, `npx tsc --noEmit`, all 19 tests in `npm test`, and `CI=1 npx expo export --platform ios`. No physical-device tests were run for this change.

### Stage 3 iPhone checklist

1. Run `npm ci` and `npx expo start --go --tunnel`. Scan the QR code in SDK 58-compatible Expo Go. Set a countdown and pose pack, capture four distinguishable photos, and open the editor.
2. In **Stickers**, select a pack and tap the same illustration twice. Tap each copy on the canvas and from **On this strip**. Check that the outline follows selection. Tap a bare part of the paper to deselect.
3. Drag a sticker slowly, then flick it across the top photo, a border, a second photo, and the caption/footer area. The page should stay still while dragging artwork and scroll when swiping on bare paper or beside the preview. Drag into all four edges and back towards the center. On a small iPhone, verify the thumbnail row scrolls horizontally and all inspector buttons are reachable.
4. Pinch a sticker smaller and larger with both touches beginning on the artwork. Use **Smaller**, **Larger**, and both rotation buttons. Push a large rotated sticker against each edge and verify it stays visible and selectable. Try one quick placement option.
5. Overlap two different illustrations. Verify **Backward** and **Forward** each change the visible stacking. Duplicate a rotated sticker and move or delete the copy. Confirm the original keeps its transform.
6. Set a filter and intensity, choose a theme, add a long caption and date, and switch between **Classic Strip** and **2×2 Collage**. Check that positions remain relative to each canvas and the original arrangement returns on switching back. Hold a drag or pinch with one hand and try Generate with the other. Release, then generate when the button becomes available. Repeat immediately after a layout switch.
7. On each layout, generate while a sticker is selected. Watch or skip the print reveal. Compare the PNG with the preview for edge placement, image and sticker order, rotation, scale, theme, filter, caption, and date. The PNG should contain no selection outline or controls. Tap **Keep decorating** and verify every transform and layer remains in the draft.
8. Save a print to Photos, share it to Files, and save it to Memories. Force quit Expo Go and reopen the stored Memory. After another save, change only a sticker's position, angle, scale, or layer and press Back. Confirm the discard prompt and verify **Keep editing** retains the change.
9. Background Expo Go during a touch manipulation and return. Verify the editor can select and move another sticker and Generate becomes available again. Stage 4 remains pending the student's approval.

## Post-Milestone 6 polish · Stage 4 movable text

- Codex added independent editable labels and extended the sticker transform math to handle rotated rectangles. Stickers and text now share one ordered draft, so either can move above or below the other. The editor continues to use the student's geometry and layout validation. No package dependencies were added.
- The font rail previews Georgia, Courier New, Arial Rounded, and the iPhone system sans, plus locally bundled Kalam, Allura, Abril Fatface, and Italiana. Each bundled face has its original SIL Open Font License in `assets/fonts`. The app loads these files with its existing `expo-font` dependency and gates export on the fonts used by the current draft.
- Labels use the same native views in the preview and capture. The editing affordances sit outside the capture ref. Label limits are 72 characters and a three-line fitted preview. Size is relative to the strip and can be adjusted by pinch or buttons. Rotate uses 15-degree steps. Styling includes a shadow, preset ink and paper colors, and custom six-digit hex input. Only the font families with supported variants expose bold and italic. Full iPhone behavior, keyboard reachability, and exported font appearance remain to be verified.

Local lint, TypeScript, all 22 automated tests, and iOS bundling passed. The iOS export included all four font assets. Tests cover independent edits, font readiness, rotated bounds, duplication and deletion, mixed layer ordering, transform round trips, and exclusion of selection chrome from the capture tree. No physical-device tests were run for Stage 4.

### Final iPhone regression checklist

1. Run `npm ci` and `npx expo start --go --tunnel`, then scan the QR code for the project in SDK 58-compatible Expo Go. Choose timer and pose settings, take four visibly distinct shots, and open the editor.
2. In **Text**, tap **Add text** twice. Edit both labels independently with the iPhone keyboard. Open **Caption ideas**, apply one to the selected label, then edit it. Tap bare paper to deselect and try applying an idea with no label selected. Scroll and dismiss the keyboard, and confirm the field, inspector, and Generate are reachable on your screen.
3. Preview all eight fonts. Choose a bundled font, then test a family that offers Bold and Italic. Try left, center, and right alignment, an opacity change, a shadow, a paper color, and **None**. Apply a custom hex value such as `#77446f`. Try a long label and a multiline label to see how they fit.
4. Drag the label across a photo and into a border and footer. Pinch with both touches on the label. In **Arrange**, use resize and rotation, then push a large rotated label against all four edges. Tap outside the label and then select it again from the list. Confirm swiping on blank paper still scrolls.
5. Add a sticker from **Stickers**, return to **Text**, select the label, and overlap them. Use **Backward** and **Forward** to move the text behind and in front of the sticker. Duplicate the text, edit the copy, delete it, then drag the sticker from its own tab. Confirm the original label and sticker remain independent.
6. Set the footer caption and date separately. Choose a theme and a filter at a non-default intensity. Switch between **Classic Strip** and **2×2 Collage**, then back. Confirm transforms stay proportional and the original layout restores its arrangement. Try Generate during a gesture and while switching layout. After Generate enables, compare both PNGs with their live previews. Check fonts, alignment, effects, layer order, photos, footer, and the absence of selection chrome.
7. Watch or skip the print reveal, use **Keep decorating**, and verify all text and sticker settings return. Save to Photos, share to Files, and save to Memories. Force quit Expo Go and open the saved Memory. After saving again, change only a label's text or style and press Back. Verify the discard dialog and that **Keep editing** retains the change.

## Final visual and reliability review · November 30, 2026

The final pass reviewed the source for Home and the branded launch, booth setup, camera, four-shot review, editor, printer, Memories gallery, and memory detail. Home and the setup ticket already share the booth palette and paper motifs. Native tab accents now use the booth colors. Review puts the primary action first and uses the editor's 3:2 crop. The printer keeps the captured PNG and original animation, with more room for Skip at larger text sizes. The editor retains its larger layout-aware canvas and five tabs, raises the drag threshold, supports interactive iPhone keyboard dismissal, closes the keyboard on Generate, and labels a disabled Generate button while images are still loading. Shared buttons expose their disabled state to accessibility services.

The camera now disposes partial or late photo files on cancellation and failure. The session provider releases the previous completed set when it is replaced. Tests cover a late shutter after abort and cleanup of earlier photos after a shutter failure. Filter results remain revision-bound and size-bounded, with temporary files retired on selection change or editor exit. Capture locks transformations and checks measurement and filter revisions. Saving to Memories copies the flattened PNG before recording the SQLite row. Physical verification is still needed for native screen appearance, keyboard and gesture arbitration, animation timing, Photos permissions, on-device cache behavior, persistence, and PNG parity.

The submission target is a physical iPhone in Expo Go. The installed icon, native splash, and standalone permission strings need a native build to verify. Retake operates on the whole four-photo session. Movable labels fit 72 characters across up to three lines. Skia processing still runs a bounded synchronous transform per photo. The gallery loads its shelf from SQLite in one query, so large-gallery performance has not been measured.

A clean `npm ci` on Node 24.13.1 installed 804 packages. Lint, TypeScript, all 23 automated tests, and iOS bundling passed. The lockfile, Expo SDK, and CI workflow were unchanged. The workflow runs the same install and checks on every push and pull request. The [pushed Stage 4 commit](https://github.com/whosamyy/four-ever/actions/runs/46366070451) passed hosted CI. The final polish changes still need a run on their pushed SHA. The clean install logged an ESLint 9 deprecation warning.

### Submission iPhone checklist

1. Run `npm ci` and `npx expo start --go --tunnel`. Open the project in SDK 58-compatible Expo Go. Walk through Home, booth setup, camera, review, editor, printing, and Memories on the smallest available iPhone. Check the controls with the keyboard open and with larger system text.
2. Run 3-, 5-, and 10-second sessions, exercising Besties, Couples, Silly, Cute, and Random. Switch lenses, cancel during a countdown and after a shot, and background a session. Confirm no cancelled session opens review. Check the retake confirmation and four-shot order.
3. In both layouts, check the theme rail, all sticker packs, and all ten first-photo filter thumbnails. Try 0%, 50%, and 100% and switch filters rapidly. Add separate text labels in a bundled and a system font, plus a caption and date. Drag, pinch, rotate, duplicate, order, and delete text and stickers. Check bare-paper scrolling, edge bounds, and layout switches.
4. Generate each layout immediately after a filter or layout change once the button enables. Check the PNG against the preview for crop, artwork, photos, font styles, opacity, and layer order. Verify the selection outline is absent. Let one print finish, Skip another, and try iOS Reduce Motion. Tap **Keep decorating** and confirm the full draft returns.
5. Deny Photos permission and save to Memories. Reopen after force quitting Expo Go. Then save to Photos and share to Files. Open saved prints and verify cancellation and confirmation of deletion. After saving a design, change only a text style or sticker position and confirm leaving prompts you to keep or discard the draft.

### Submission readiness

Run the device checklist on the final commit, then commit and push the polish changes and verify the Actions run for that SHA. Check that the public repository, portfolio entry, and demo are accessible signed out. The student handles the course form and oral exam. The README's personal descriptions and the student reflection remain the student's work.

## Sign Your Strip

- Codex reused the existing SDK 58 Skia, Gesture Handler, Reanimated, slider, and View Shot packages. The drawing tab uses a larger preview with a scroll toggle. Marks sit above all decorations, and Eraser removes touched strokes. Clear requires confirmation and is undoable. The student's `getStripLayout` and validation remain unchanged.
- The live Skia surface stays outside the capture view. Completed ink is encoded as a transparent PNG in memory and shown as a regular image inside the captured view. No temporary ink files are written. Export waits for bitmap load and blocks on an active gesture or an outdated ink or layout revision.
- Lint, TypeScript, all 26 tests, and iOS bundling passed. The tests cover normalization, smoothing path generation, layouts, history, erasing, and clearing. A CanvasKit test runs the raster function with a Skia adapter, decodes the PNG, composites it over a base image, re-encodes it, and verifies the resulting colored and unmarked pixels for both canvas shapes. A separate React tree test checks the raster image is inside the capture ref. These checks leave the native iPhone View Shot output and actual touch responsiveness pending. The local Xcode tools did not include an iOS simulator.

### Sign Your Strip on iPhone

1. Run `npx expo start --go --tunnel` and scan the fresh QR code. Capture a session and select **Draw** in the editor.
2. Draw a signature over the first photo, a line crossing the edge of a photo, and a doodle near the footer. Tap once for a dot. Try narrow and thick strokes, all preset swatches, and a custom hex color. Overlap a pen stroke with a highlighter and check that the photo shows through.
3. Draw several separate strokes, erase one, and try Undo and Redo. Cancel a Clear all prompt, then confirm it and undo the clear. While drawing, verify the page stays put. Toggle drawing off and swipe the same area to scroll.
4. Add a filter, theme, sticker, and text label. Switch Classic Strip → 2×2 Collage → Classic Strip. Check that the ink reflows proportionally and returns to its original arrangement. Try Generate while a stroke is active and immediately after a stroke or layout change. Generate after the current preview is ready.
5. Export each layout with marks on a photo, border, and footer. Save to Photos or Files and open the actual PNG. Compare stroke color, opacity, thickness, placement, and the surrounding artwork against the preview. Verify the controls are absent. Watch or skip printing, use **Keep decorating**, and verify strokes and undo history survive.
6. Save the signed strip to Memories. Force quit and reopen Expo Go, then reopen the Memory. Change only the drawing in an already saved draft and verify that Back warns about unsaved changes.

## Live Memories · Classic Loop GIF prototype

- Skia's installed APIs decode source photos and expose RGBA pixels. The local GIF encoding step uses `gifenc` 1.0.3, a zero-dependency JavaScript encoder, since the current Skia image encoding API outputs still images. No native modules were added. Sources are read one at a time, center-cropped to 320 × 240, and processed with the current filter. The existing capture files are untouched.
- The prototype writes a GIF only after all four frames are encoded. Cancellation is checked before and after each source read and between frames. A single frame's rasterization and quantization are synchronous. The temporary file is deleted after native sharing completes or fails. Force quitting during sharing may leave a file for the operating system's cache cleanup.
- The automated test independently decodes the encoded GIF with CanvasKit, checks all four recognizable frame colors in order, checks 350 ms timing on every frame, and validates the GIF header, trailer, and infinite-repeat extension. Separate tests cover cancellation, invalid source count and buffer size, and portrait and landscape crops. Native orientation, actual photo encoding time, share destinations, and playback outside Four Ever on iPhone await device verification.
- The complete Live Memories interface and database integration remain paused. The existing PNG and SQLite workflows and the student-authored `getStripLayout` remain unchanged.

Local lint, typecheck, all 29 automated tests, and iOS bundling passed.

### Physical iPhone verification

1. Run `npm ci`, then `npx expo start --go --tunnel`. Scan the QR code in SDK 58-compatible Expo Go. Capture four visibly distinguishable poses in order.
2. Choose a filter and intensity, then tap **Generate strip**. Finish or skip printing. Tap **Share Live Memory GIF** and choose **Save to Files**.
3. In Files, confirm the name ends in `.gif`. Preview it and let it run through at least two repetitions. Check the pose order 1 → 2 → 3 → 4 → 1, center crop, orientation, and filter. If a particular destination only shows a still thumbnail, try opening the file in a GIF-capable viewer.
4. Run another GIF and tap **Cancel GIF** during preparation if there is time. Confirm that sharing closes or never opens and that the original strip can still be shared. Generate with the other layout and check the standalone GIF still uses the same four photos. Save a PNG to Memories and reopen it to check the existing storage path.

## Live Memories · Animation Studio and persistent GIFs

- Codex expanded the encoder to three sequences and nine mode/speed combinations. The studio opens after printing and plays the same 384 × 352 GIF it shares or saves. It keeps the chosen filter and intensity, reuses the theme palette, adds moving frame accents, and burns the optional caption and Four Ever signature into the file. The photo crop is centered and preserves proportions. Boomerang reuses the four rasterized and quantized sources.
- Settings changes abort obsolete encoding and retire obsolete cache files. A short debounce limits encoding during caption entry. The same current cached file serves preview, sharing, and saving. Closing cancels pending processing and releases the cache file when no operation is using it. GIF Save to Files uses the iOS share sheet. PNG Photos export continues through its existing path.
- SQLite v2 adds a file kind in a transaction. Existing rows keep their IDs, paths, metadata, and PNG type. A saved GIF keeps the exact bytes in Documents. A content hash prevents duplicate saved records. The gallery offers three filters, keeps GIF thumbnails still, and plays the selected GIF in its detail screen. Deletion still asks for confirmation.
- Theme reuse covers paper, accent, and ink colors and the film rail. The studio uses its own animated print frame. Captions are a single line, limited to 48 characters, and fitted to the width. Available glyphs depend on the font used by the native renderer. GIF frames use indexed color and may show banding. Force quitting during processing can leave a disposable cache file. The deadline pass targets the existing physical iPhone and Expo Go booth path.

Lint, typecheck, all 33 automated tests, and iOS bundling passed. Independent decoding verified Boomerang's six frames, timing, and infinite loop extension. The renderer test decoded a GIF and sampled the filtered photo, frame, caption, and branding. Node SQLite tests exercised fresh and upgraded databases, exact GIF bytes after reopen, deduplication, and deletion alongside a PNG. Native playback, sharing, and migration of Expo Go's on-device database still need the student's iPhone check.

### Live Memories studio iPhone checklist

1. Open the new build with `npx expo start --go --tunnel` in SDK 58-compatible Expo Go. Keep Expo Go's existing data. Open Memories first and check that an older PNG is still visible, opens, and can be shared.
2. Capture four visibly distinct poses. In the editor choose a filter at a non-default intensity, a theme, sticker, styled text, and some ink. Generate and finish or skip printing. Open **Live Memories studio**.
3. Check Classic Loop and Boomerang against the pose order. Compare Slow Memory to the other modes and try Slow, Normal, and Fast. Pause and resume the GIF. Verify a long caption and the Four Ever signature toggle. Try a film theme and a non-film theme to compare the frame treatments. Check the crop for both front and rear cameras.
4. Change settings rapidly while the progress counter is visible. Cancel an encode and retry. Confirm the final GIF shows the latest mode, speed, filter, and caption. Choose **Share or save GIF…** and **Save to Files**. Open the external GIF and watch at least two repeats. Compare timing, crop, filter, frame, caption, and branding with the studio.
5. Save to Memories twice and check just one entry exists for that GIF. Return to the strip and choose **Keep decorating**. Confirm the original filter, theme, stickers, text, and drawing are still there. Repeat the flow after generating the other strip layout.
6. In Memories check All, Photo Strips, and Live Memories. Confirm thumbnails stay still, the badge identifies GIFs, and a selected Live Memory animates in its detail. Force quit Expo Go and reopen it. Check that PNGs and GIFs still open. Share the GIF again, cancel deletion once, then confirm deletion and verify the original PNG is still present.

## Submission readiness after Sign Your Strip and Live Memories · December 1, 2026

- The final pass reviewed capture sessions and the four-shot review, layout and gesture readiness, filters, decorative layers, PNG capture and printing, GIF playback and file ownership, and the SQLite v2 migration. Codex did not edit `getStripLayout` or the reflection.
- Fast eraser swipes now catch ink between touch events. PNG capture readiness ignores obsolete ink load callbacks and requires the bitmap to match both the current canvas and drawing revisions.
- Automated ink tests rasterize pen and highlighter strokes, composite and re-encode a PNG, sample the resulting pixels, and verify the ink image is inside the capture view. GIF tests independently decode frame order, timing, looping, and rendered filter, frame, and text pixels. The SQLite tests exercise legacy rows, exact GIF bytes after reopening, duplicate saves, and deletion alongside PNGs. Native View Shot capture of a handwritten strip, Expo Go touch behavior, share destinations, and the existing device database still need the iPhone checks below.
- The studio reuses one encoded GIF for its current design. It processes one source photo at a time, reuses Boomerang frames, bounds the output size, and cancels between frames. The drawing raster is capped at 2,048 pixels on its longest side. No iPhone memory or performance measurements were taken. The OS may reclaim a leftover cache file after force quitting mid-encode or share. The standalone icon and splash require a native build to verify.

Local lint, typecheck, all 34 automated tests, and iOS bundling passed. GitHub Actions passed on [the published Live Memories commit](https://github.com/whosamyy/four-ever/actions/runs/46582070270). The current fixes still need a hosted run after pushing. The workflow already uses Node 24.13.1, which supports the SQLite regression tests, and installs the locked dependencies with `npm ci`.

The earlier README paste in `REFLECTION.md` was resolved by the student. The final document check confirmed six populated reflection sections in a separate file.

### Final iPhone submission smoke test

1. Use SDK 58-compatible Expo Go with `npx expo start --go --tunnel`. Check an existing PNG in Memories before capturing. Test camera permission, both lenses, four-shot order on the review screen, and one cancelled session.
2. In the editor, add a theme, filter, text, sticker, and pen and highlighter marks. Try a fast erase and undo it. Generate both layouts, save to Files or Photos, and inspect the exported PNGs for ink placement, transparency, and the absence of edit controls. Test printing, Skip, and Keep decorating.
3. Open Live Memories studio from a generated strip. Check all modes and speeds and Play/Pause. Change the caption quickly, cancel one preparation, and save the resulting GIF to Files. Open it externally and watch two loops. Save to Memories twice and check that it appears once.
4. Force quit and reopen Expo Go. In Memories, check the earlier PNG and latest GIF, verify gallery thumbnails stay still and the GIF animates on its detail screen, then share or delete the GIF. Confirm the PNG remains.
