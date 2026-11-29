# Four Ever specification

## Goal and course constraints

Build an offline pocket photo booth that friends can use to capture four moments, personalize a strip, and keep or share it. The primary demo is a physical iPhone running Expo Go. Expo/React Native and SQLite fulfill two of the [Project 3 technical criteria](https://www.cs.cmu.edu/~113/project3.html).

Plan around the course's approximately eight hours of new student work. Preserve evidence of student-authored code, decisions, and iteration in the prompt log and across several commits. For submission, prepare the public GitHub repository with a student-written README and reflection, tests and a passing Actions run on the final commit, a working phone demo, a deployed portfolio link, and a short phone demo video with a link verified in an incognito window. Submit the repository and video links by Wednesday, December 2 at 11:59 p.m. and prepare for the in-person oral exam.

## Proposed scope and design

- Booth: four consecutive timed shots, front and rear cameras, a randomized pose prompt per shot, and a preview with a full-session retake.
- Editor: start with a vertical four-cut strip, a small frame palette, a caption, and a preset sticker. Consider a 2×2 layout, individual-shot retakes, and photo filters once the core loop passes on device.
- Memories: display local finished strips newest first and reopen them after a restart.
- Export: save the composed strip to Photos or open the native share sheet. Permission denial should leave the strip available in Memories.
- Visual direction: cream paper, pastel pink accents, cherry-red actions, vintage display typography with legible controls, perforation or date-stamp details, and a brief shutter animation. Review early sketches and caption legibility on the phone.

## Proposed architecture

- Expo Router screens in `src/app/`: Booth, checkout preview/editor, and Memories. Use a stack for the capture/edit flow and keep a single active camera screen.
- A small React session provider holds the four temporary image URIs, capture state, and editor choices across routes. Keep camera scheduling and cancellation in a booth hook. Keep pose selection, slot replacement if added, and strip layout calculations in plain TypeScript.
- A reusable strip component renders the ordered photos, frame, optional sticker, and caption. Prototype `captureRef` from `react-native-view-shot` on a mounted, fully loaded strip. Confirm image dimensions and appearance before building the whole editor around it.
- A storage module saves composed files under the app's documents directory. SQLite stores one row per finished strip with ID, creation time, and relative image path. Use parameterized queries and a versioned schema. Write the image first and remove it if inserting the row fails. Guard duplicate saves and handle missing image files in Memories. Preserve originals only if later requirements include re-editing.
- Photos export and sharing consume the same saved local image. Request the least Photos access supported by the chosen SDK API and Expo Go configuration. App-private storage does not require Photos access.

## Milestones and acceptance checks

| Milestone | Check before moving on |
| --- | --- |
| 0. Audit and plan | Review scope, student ownership, baseline errors, and the phone test checklist. |
| 1. iPhone feasibility | Capture once with each lens, compose four sample images into one strip, inspect its pixel dimensions and orientation, save to Photos, and reopen the share sheet. Confirm SDK match on the actual phone. |
| 2. Booth and preview | Capture four ordered shots with one Start tap. Cancel mid-countdown or background the app, then return and verify there are no phantom captures. Deny camera access and verify recovery. Retake and confirm the preview uses the new session. |
| 3. Student-built editor | Change a frame, add a sticker and caption, and export. Confirm every visible customization appears in the flattened result without clipping or blank cells. |
| 4. Memories and delivery | Save twice, force quit, reopen offline, and verify both strips appear newest first. Deny Photos permission, verify that Memories remains usable, and cancel then reopen the share sheet. |
| 5. Finish and submit | Run lint, typecheck, and tests. Verify Actions on the final commit, repeat the phone demo, and complete the coursework submissions. |

Review each milestone before starting the next and make a focused commit after each verified increment.

## Student ownership

A proposed substantial contribution is the editor's layout and preset logic plus its controls and unit tests. A layout function turns a chosen paper size, padding, and gutter into four photo rectangles. A preset supplies colors and sticker placement, while the component renders those choices. This lets the same layout drive preview and export. Another option is the booth sequence and pose picker, where timer cleanup, awaited captures, and explicit session states determine whether callbacks can still change a cancelled session.

## Test strategy

Use four focused automated tests as the relevant logic lands: four captures in order with a fake clock and shutter, cancellation preventing stale completions from changing the session, pose selection avoiding adjacent repeats with deterministic randomness, and layout geometry keeping all four cells within bounds with the intended spacing and order. Prefer Node's built-in test runner on plain TypeScript with a pinned compatible Node version. Use Expo's Jest preset if tests need React Native components or native mocks.

Proposed GitHub Actions on every push and pull request: install from the npm lockfile, run lint and TypeScript checks, and run the automated suite. Record actual results in REVIEW.md. The physical iPhone checks above cover native behavior separately from unit tests.

## SDK references

[Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/) · [Expo Router](https://docs.expo.dev/router/introduction/) · [Camera](https://docs.expo.dev/versions/v58.0.0/sdk/camera/) · [View-shot](https://docs.expo.dev/versions/v58.0.0/sdk/captureRef/) · [FileSystem](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/) · [SQLite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) · [MediaLibrary](https://docs.expo.dev/versions/v58.0.0/sdk/media-library/) · [Sharing](https://docs.expo.dev/versions/v58.0.0/sdk/sharing/)

## Approved Milestone 1 prototype

Use four manual shutter taps to isolate camera and export behavior. The prototype uses a fixed vertical layout and previews the generated PNG before saving or sharing it. The student owns the final layout geometry function and preset controls in the editor milestone. Additional layouts, individual retakes, and filters stay deferred until the core workflow is verified. Pause after this prototype for student iPhone testing and feedback.

## Approved Milestone 2 booth

Home opens a dedicated booth screen in the Expo Router stack. A session locks the selected lens, shows a three-second countdown and a fresh pose for each of four shots, and checks off each successful capture with a short flash. Cancellation on exit or background clears progress and discards late shutter results. A complete session opens a four-shot review with a full retake and a handoff to the existing fixed-strip export screen. Completed photo URIs are held in memory across these screens. The student owns the production strip geometry and preset controls in Milestone 3.

## Approved Milestone 3 editor

The editor displays a live four-cut strip alongside caption, sticker, and date controls. Compose the strip from the four session photos, preserving their capture order. Users can select any combination of heart, star, bow, and flower stickers. The date stamp is optional and uses the phone's local date when the editor opens.

The exporter captures the same native view shown in the editor after its photos are loaded. It shows the generated PNG before saving or sharing it. **Keep decorating** returns to the draft with its options intact. Regenerating after an edit creates a fresh PNG. The editor remains session-local until Milestone 4.

### Student implementation guide

1. Create `src/features/editor/strip-layout.ts` for your pure geometry function. Decide the inputs first, such as available photo-area width, horizontal inset, gap, and photo aspect ratio. Decide whether the function returns separate photo rectangles plus total height. Keep the strip header, caption, stickers, and date in regular layout.
2. Calculate the width available after insets, derive the photo height from the aspect ratio, then place the four photos from top to bottom. Use the photo index to advance by one photo height plus one gap. Reserve extra space for the final cell only if you want a bottom inset. Check that all four rectangles fit and have equal gaps at two different widths.
3. Wire your result into `src/features/editor/strip-canvas.tsx` at the temporary four-image stack. Measure the photo area with `onLayout`, give its container the total height your function returns, and position each image from its corresponding rectangle. Keep the existing image load handlers and the capture ref on the outer strip. Write a small automated test for order, spacing, and bounds before checking it visually.
4. Create `src/features/editor/preset-controls.tsx`. Choose your own pastel and bold swatches and at least two themes. In `strip-design.ts`, the `StripAppearance` type already exposes `frameColor`, `inkColor`, and `accentColor`. Use those fields to show a different frame, readable text, and a distinct decorative accent. Give each control an accessible name and a selected state.
5. In `strip-editor.tsx`, replace the temporary `const appearance = defaultAppearance` with preset selection state. Mount your controls at the marked spot and pass a callback that updates the appearance. Decide whether choosing a theme resets the custom frame color or preserves it, and make that behavior consistent. Pass the same derived appearance to `StripCanvas`. Disable the controls during export using `busy`.
6. Test a pale frame and a bold frame with light and dark text as appropriate. Switch themes, regenerate, and compare the saved PNG with the live view. Record the behavior you chose, what you wrote, and any changes you made after the phone test.

### Integrated editor

The supplied `strip-layout.ts` places four photos at the measured workbench width. The canvas uses its photo rectangles and footer boundary, then lays out the caption, stickers, and date at their natural height. The supplied frame/theme presets set the frame and text together. Strawberry Milk is the initial choice. The selected preset is editor state and survives **Keep decorating**. Capturing the live canvas keeps export and preview on the same rendering path.

## Approved Milestone 4 Memories

A generated strip can be saved inside Four Ever independently of iPhone Photos. The gallery opens from the Memories tab and lists saved strips newest first. Each entry opens its full image and offers Photos, sharing, and confirmed deletion. The scrapbook uses paper cards, pink tape accents, and a first-capture empty state.

The repository initializes SQLite lazily and stores ID, relative PNG path, creation timestamp, caption, and theme. It uses a SHA-256 digest of the generated PNG as the primary key, so a byte-identical export only creates one memory. Files live under the app's documents directory. Mutations are serialized, file copies are staged before being published, and the row is inserted after the copy succeeds. Deletion removes the file before removing the row. A missing image remains visible as a removable record. The app keeps temporary editor output available until its current save or export finishes.

Acceptance requires two differently decorated strips to survive force quit and reopen in the same Expo Go project, with correct order and content. Verify independent Photos and Memories saves, repeated-save protection, re-export from detail, and both dismissal and confirmation of deletion.

## Proposed Milestone 5 plan

### 1. Booth controls and reliability

- Add 3, 5, and 10 seconds and Besties, Couples, Silly, Cute, and Random before Start. Default to 3 seconds and Random. Each duration applies before each shot, so the 10-second setting takes about 40 seconds plus capture time. Each named pack has enough distinct prompts for four shots. Random draws from the combined pool without repeats.
- Pass a snapshot of the choices into the existing capture sequence. Keep awaited shots, progress, and cancellation behavior. Animate each countdown tick and the brief flash with existing animation APIs. Respect Reduce Motion and keep pose directions away from faces and camera controls.
- Confirm discarding a completed unsaved session when leaving review or starting over in the editor. Preserve fast cancellation while the timer is running. Review back gestures and in-progress exports so an accidental navigation does not discard a draft or invalidate a pending write.

### 2. Decorating and the student collage contribution

- Keep the current preset palette and give the themes distinct exportable motifs. Suggested directions are milk-label dots, bakery scallops, tea leaves, berry stars, pop hearts, and film perforations. Add a small set of optional retro stickers, such as a cherry, postage stamp, and cassette. Keep decoration outside photo focal areas and keep caption and date legible on dark and pale frames.
- Group frame, caption, sticker, and date controls. Keep a readable preview near the controls, and allow a stacked workbench on narrow screens or at larger text sizes. Check caption focus, scrolling, and keyboard dismissal on the iPhone.
- The student owns the 2×2 geometry and selection logic. Start with [strip-layout.ts](src/features/strip-layout.ts) and [strip-layout.test.mjs](tests/strip-layout.test.mjs). The current geometry contract returns ordered `photos` rectangles and `footerY` at a measured width. Keep that contract for the collage. Derive cell width from two columns, the horizontal insets, and one column gap. Derive height from the aspect ratio and map photos row-major so shots one and two are on top. Check the cells do not overlap at narrow widths.
- The student can add a draft layout choice in [strip-editor.tsx](src/features/editor/strip-editor.tsx) and pass it to [strip-canvas.tsx](src/features/editor/strip-canvas.tsx). Reuse the one canvas capture target and its image readiness handlers for both layouts. Preserve the choice across **Keep decorating**. A saved memory remains a flattened PNG, so the collage needs no SQLite schema change.

### 3. Home, branding, and scrapbook

- Give Home a Four Ever wordmark, layered sample strips, punch-card or ticket details, and one clear booth entrance. Use the existing cream, pastel pink, and cherry red palette. Use local artwork and one restrained entrance animation, with static artwork under Reduce Motion.
- Replace the starter icon, splash configuration, and in-app Expo logo overlay with Four Ever branding. Verify the in-app transition in Expo Go. A standalone iOS app icon and release splash require a native build for verification.
- Keep the Memories repository and export flow. Refine card hierarchy, caption/date typography, and empty-state details. Check thumbnail cropping, long captions, and error and missing-image states in the same scrapbook layout.

### Filter feasibility and scope

Expo SDK 58 lists Skia as bundled in Expo Go. Color transforms can express grayscale, a warmer color balance, or a low-contrast soft-film look. Expo ImageManipulator exposes geometric operations and encoding, with no documented color-transform API. The narrow Skia feasibility test would process one resized photo into a temporary bitmap, then check that the existing Image-based preview and view capture render that same bitmap on the iPhone. This keeps the export path shared and avoids relying on capture of a live graphics surface. Measure processing latency, memory, output sharpness, and cleanup before testing four photos. Defer production filters until the prototype passes and the student approves the added dependency.

[Expo SDK 58 Skia](https://docs.expo.dev/versions/v58.0.0/sdk/skia/) · [ImageManipulator](https://docs.expo.dev/versions/v58.0.0/sdk/imagemanipulator/) · [View capture](https://docs.expo.dev/versions/v58.0.0/sdk/captureRef/) · [Splash behavior](https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/)

### Verification gates

Run lint, TypeScript, the automated tests, and iOS bundling after each increment. Extend the capture tests for the selected duration and pack, and use the student's geometry tests for the collage. Review and test Milestone 5 on the physical iPhone before final submission preparation.

### Milestone 5 decoration implementation

Use the seven original transparent PNG illustrations in `assets/decorations/` both in the sticker tray and in a wrapping strip footer. Each selected sticker appears once, in pack order. The nine presets use combinations of repeatable frame patterns, header illustrations, photo borders, film perforations, and theme-specific caption and date treatments. Existing presets remain available and Coquette, Scrapbook, and Y2K Sparkle extend the set.

The canvas contains the decoration layers and photo slots. Export waits for the four photos and all selected artwork to load, then captures the live canvas with the existing PNG exporter. **Keep decorating** retains theme and sticker choices. Saved Memories remain flattened images. The student's four-cut geometry and reserved 2×2 contribution continue to use the existing layout interfaces.

### Milestone 5 theme previews and sticker packs

The editor shows a horizontal rail of miniature four-cut strips using the theme's palette, artwork, borders, and footer. The eight featured themes are Strawberry Milk, Cherry Pop, Coquette, Classic Film, Scrapbook, Matcha Picnic, Y2K Sparkle, and Love Letter. Vanilla, Matcha, and Blueberry remain available. Matcha Picnic adds sage checkerboard and a tape corner. Love Letter uses ruled stationery, a sealed envelope, and a postmark date treatment. The shared decoration data drives the selector and the live strip.

Sweet, Dreamy, and Keepsakes organize 13 transparent PNG stickers. Browsing a pack does not change the draft's selected sticker IDs. Selected stickers wrap in the footer and the canvas waits for selected art and theme corner embellishments before exporting. Export, Memories, and the original four-cut layout use their existing paths.

### Milestone 5 personalized decorating

Preserve the existing theme names and artwork. Teddy Bear Café, Cloud Nine, Doodle Diary, and Midnight Memories extend the selection. Matcha Picnic and Love Letter build on their existing presets with a daisy and vintage postage illustration. Themes use the same frame metadata in the miniature previews and full strip.

Themes, Stickers, and Text have dedicated editor tabs. Four sticker packs hold original bundled PNGs. Tapping an artwork adds a distinct copy to the wrapping footer. Select any copy from **On this strip** to move it to one of six edge positions, set one of three sizes or tilts, or remove it. Edge positions use normalized canvas centers, sizes scale with canvas width, and each edge slot holds one copy. Footer stickers stay in the wrapping layout. Active tab, pack, sticker selection, placements, caption, and date persist through **Keep decorating**. The 2×2 layout stays reserved for the student's contribution.

The live canvas renders the positioned copies without picker controls. Export waits for each mounted copy to load. A copy moved between the footer and edge rendering layers is treated as pending until its new image view reports readiness. Save to Photos, Share, and Memories reuse the existing PNG.
