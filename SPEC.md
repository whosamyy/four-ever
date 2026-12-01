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

## Milestone 5 scope update · November 29, 2026

The student approved the expanded editor and its preset placement controls. Keep the existing 15 themes and 26 stickers. The remaining booth settings, Home branding, release artwork, and unsaved-session behavior are pending. The current scrapbook and responsive foundations are in place. See REVIEW.md for the details and iPhone checks. Filters remain deferred.

### Student guide · 2×2 collage

1. **Read the existing geometry contract.** [src/features/strip-layout.ts](src/features/strip-layout.ts) exports `getStripLayout(width, padding, gap, aspectRatio, footerHeight = 60)`. It returns `{ width, height, photos, footerY }`. Each photo rectangle has `{ x, y, width, height }`. Keep the existing vertical branch and its default behavior. Add your collage as a second pure geometry function or a mode in a small dispatcher. Both paths should return the same shape.
2. **Design the grid on paper.** Let W be the measured strip width, P the existing inset, G the gap, and R the photo aspect ratio as width divided by height. The available width is W − 2P − G. Each column gets half of that and each cell height is the cell width divided by R. The left column begins at P and the right column begins one cell width plus G farther right. The top row begins at P and the second row begins one cell height plus G lower. Assign the four shots in reading order (top left, top right, bottom left, bottom right). The footer boundary is the bottom of row two, with no extra row gap. If you keep the geometry helper's total-height convention, use the footer boundary plus the footer allowance and bottom padding. Reject an invalid aspect ratio or skip rendering until W exceeds 2P + G, so cells can never have zero or negative dimensions.
3. **Write the geometry test first.** Extend [tests/strip-layout.test.mjs](tests/strip-layout.test.mjs). For W = 191, P = 11, G = 7, R = 1.5, expect four 81 × 54 rectangles with top-left positions (11, 11), (99, 11), (11, 72), and (99, 72), and `footerY` = 126. Also check a narrower or fractional-width case, a 16-point Classic Film inset, equal horizontal and vertical gutters, outer margins, no overlap, and the invalid-width behavior you chose. Use a tolerance for fractional values. Keep the current four-cut test passing.
4. **Own the selection in [src/features/editor/strip-editor.tsx](src/features/editor/strip-editor.tsx).** Add your layout choice alongside `selectedPreset`, defaulting to the vertical strip. Add a **Layout** tab or an accessible two-option control with selected states and disable it during `busy`. Pass the choice to the canvas. The editor keeps draft state above the live/export branch, so **Keep decorating** should preserve your choice. A new editor session should start vertical.
5. **Connect it in [src/features/editor/strip-canvas.tsx](src/features/editor/strip-canvas.tsx).** The canvas receives `width` and `height` from the editor's measured `stripSize`, along with `photos`, `details`, `appearance`, and `captureTarget`. Choose the geometry using your mode once width is valid. Reuse the same image mapping, URI readiness callbacks, and the photo-area height of `footerY`. The real footer grows with the caption, stickers, and date. Keep its height in normal layout. Classic Film currently draws a rail for every photo rectangle. In 2×2, decide whether to keep one pair of perforation rails per row or use the frame without perforations in that mode. Check for duplicate holes.
6. **Keep one export surface.** The editor calls `captureRef` on the canvas view, and `readyToGenerate` checks measured height, photo loads, and decoration loads. On a layout change, verify the new measurement has arrived before enabling capture. If you remount images as part of your implementation, reset their load readiness so a previous mount cannot unlock the new one. The generated preview should use the new width-to-height ratio. [src/features/editor/sticker-placement.ts](src/features/editor/sticker-placement.ts) scales sticker centers by the measured canvas width and height. Try the shortest collage with a large tilted sticker in each corner and check face clearance and clipping. Photos, sharing, and SQLite continue to use the flattened PNG and need no new layout fields.
7. **Test the full draft flow.** Run `npx expo lint`, `npx tsc --noEmit`, `node --test tests/*.test.mjs`, and `npx expo export --platform ios`. On your iPhone, capture shots labeled 1–4. Switch vertical → collage → vertical and check order, aspect ratio, gaps, and caption/sticker/date retention. In collage, tap Generate immediately after a layout change. Compare the live strip with Photos and a share to Files, reopen it in Memories, then use **Keep decorating** and check your selection is still active. Record what you wrote, tested, and decided in the prompt log and review.

### Milestone 5 booth and branding implementation

- Home introduces the Four Ever wordmark, a ticket-style booth entrance, and two local sample prints styled as Strawberry Milk and Classic Film. The launch mark is shared across the branded in-app splash and native assets configured in `app.json`.
- The pre-camera setup offers 3, 5, or 10 seconds per photo and Besties, Couples, Silly, Cute, or Random. The app defaults to 3 seconds and Random. Each named pack has six prompts and the capture sequence samples without replacement. Retaking to the camera keeps the setup choices. Reduce Motion keeps the counter readable and skips the animated pulse and flash.
- Review and editor use Expo Router removal protection for Back, route replacement, and the iOS back gesture. Continuing from review preserves the session and bypasses the discard prompt. Saving the current editor design to Memories or Photos releases the unsaved warning for that design. Subsequent edits can make the draft unsaved again.
- Narrow or larger-text workbenches stack their controls, the editor ScrollView adjusts for the keyboard, and Memories previews up to three lines of each caption with full text in detail. The 15 themes, 26 stickers, and 2×2 ownership boundary continue from the previous milestone.

### Student collage geometry implementation

The student extended `getStripLayout` in `src/features/strip-layout.ts` with a sixth argument, `mode: LayoutMode = 'vertical'`. The original four- and five-argument calls retain vertical behavior for valid inputs. Both modes use the same rectangle contract and footer calculation. The editor and capture canvas still use the vertical default. Layout selection and integration remain the student's next contribution.

The reference collage at width 191, inset 11, gap 7, ratio 1.5, and footer allowance 60 has four 81 × 54 cells, `footerY = 126`, and `height = 197`. The current guard rejects insufficient available width and non-positive aspect ratios. Before adding broader input support, consider rejecting non-finite dimensions and negative padding, gap, or footer allowance.

### Validated geometry and student integration points

The student's validation now rejects non-finite values in all five numeric arguments, negative padding/gap/footer height, insufficient available width, and non-positive aspect ratios. Zero padding, gap, and footer height are valid. The editor still uses the vertical default. The following integration remains student work.

1. In `src/features/editor/strip-editor.tsx`, import `LayoutMode` as a type from `@/features/strip-layout`. Add `selectedLayout` state beside `selectedPreset`. Initialize it to `'vertical'` and include it in `designKey` so a layout change is treated as an unsaved change. Leave it out of the resets inside `editStrip()`.
2. Add `'Layout'` to `editorTabs`. In the live-editor branch, below the tab row and before the workbench, render **Classic Strip** and **2×2 Collage** when `tab === 'Layout'`. Map the labels to `'vertical'` and `'collage'`. Use the existing Pressable accessibility and selected-state pattern, and disable the controls while `busy`.
3. Pass `layoutMode={selectedLayout}` where the editor renders `StripCanvas`. In `src/features/editor/strip-canvas.tsx`, add the type to the existing `getStripLayout` import, add `layoutMode: LayoutMode` to `Props`, and destructure it. Keep the current 7-point gap and 3:2 ratio. The width must exceed `2 * inset` in vertical mode and `2 * inset + gap` in collage mode. At the geometry call, pass the choice as the sixth argument and keep 60 as the fifth argument.
4. Keep the photo area's height tied to `layout.footerY`. The header and real footer are siblings and need to grow naturally with the caption, stickers, and date. For Classic Film, render its pair of perforation rails only for the left photo in each collage row, or omit the perforations in collage mode. Confirm the rings, photo borders, and gutters remain aligned.
5. Keep positioned stickers tied to the measured outer canvas width and height through `getStickerFrame`. Footer stickers should still wrap normally. Check the largest tilted sticker at the highest and lowest anchors with the shortest possible collage. If an edge clips, constrain the rendered center by the rotated sticker's half extent. Keep the stored normalized position and adjustments shared by preview and export.
6. Keep the existing canvas ref and PNG path. Treat measurement as pending after switching layouts and allow Generate once the current layout has reported its outer dimensions and the existing photo/artwork checks pass. Keep the last usable measured width while waiting for the new height. Use the width and height from the generated layout for the output preview's aspect ratio. The photo URIs remain the same, so keep the existing readiness state unless you intentionally remount the images. In that case, clear the corresponding load flags. No SQLite change is needed.
7. On iPhone, use four visibly ordered shots. Switch layouts, add a long caption and date, and try a large tilted sticker under a Classic Film frame. Generate immediately after switching and compare the live preview with the PNG. Tap **Keep decorating** and confirm the selection remains. After saving, change only the layout and verify Back protects the updated draft.

### Integrated 2×2 collage

The **Layout** tab offers miniature previews of **Classic Strip** and **2×2 Collage**. A new editor draft defaults to Classic Strip. The layout choice is part of the saved-design comparison and is retained by **Keep decorating**. Layout selection is disabled while an export action runs.

The canvas passes the chosen mode to the student's existing geometry and keeps its reading-order rectangles, theme-dependent insets, and `footerY`. Classic Film draws one outer perforation pair per row. The footer grows with its contents. Sticker positions use the measured outer canvas. Rendering constrains rotated edge stickers within the canvas and reserves each footer sticker's rotated footprint while leaving the stored preferences intact.

Export waits for the current canvas measurement and existing image/artwork readiness, then captures the same native view shown in the editor. The output preview uses the captured layout's measured aspect ratio. Photos, Share, and SQLite Memories still use the same flattened PNG.

### Collage regression safeguards

Generate requires four loaded photos, loaded selected artwork, and a valid measurement for the current canvas revision. Edit and width events advance that revision immediately. The Generate handler rechecks it before capture and discards a PNG if the revision changed during capture. The canvas uses the same geometry in both editor and export. Footer stickers have a constrained wrapping row, captions have a bounded width, and decorative corner art has reserved clearance.

## Milestone 5 completion and proposed Milestone 6 · November 29, 2026

All nine audited feature areas are implemented. The student confirmed that both photo layouts work on their physical iPhone and approved the regression fixes. Final device regression remains the first Milestone 6 activity. Verify system icon and launch artwork in a native build only if evaluating the standalone presentation. Expo Go remains the primary demo path.

### Proposed Milestone 6

1. Run a final iPhone checklist on the candidate commit. Cover timer and pose settings, cancellation, draft protection, both layouts, a long decorated footer, PNG preview/export, and Memories after force quitting Expo Go. Record only observed results.
2. Add a minimal GitHub Actions workflow for every push and for pull requests. Use the project's tested Node 24/npm setup and lockfile, then run `npm ci`, lint, typecheck, and tests. Verify the checks from a fresh checkout, including Expo Router type behavior without pre-existing `.expo` files. Keep iOS bundling as a release verification step and check that Actions is green on the submitted commit.
3. Audit tracked files for credentials, personal photos, generated artifacts, unused code, and starter content. Limit changes to verified cleanup and bugs. Retain the student-written geometry, its validation, and the separate attribution in the prompt log.
4. Reconcile deliverables with the [official CMU Project 3 instructions](https://www.cs.cmu.edu/~113/project3.html). The public repository and test suite are present. The student completes the README and a separate unaided reflection, and verifies the prompt log accounts for their contributions and the AI tools used. Expo on a physical phone and SQLite satisfy the two technology categories.
5. Verify the public repository and demo from a clean setup, link Four Ever from the deployed portfolio, record a short demo on the physical iPhone, and check that the video opens in a signed-out or incognito window. Submit the repository URL and video link via the course form by Wednesday, December 2 at 11:59 p.m. Prepare for the in-person oral exam, including explaining the student-authored layout math and validation.

### Milestone 6 verification and delivery gates

Four Ever CI runs on each push and pull request with Node 24.13.1, `npm ci`, lint, TypeScript, and the complete automated suite. A fresh checkout must typecheck before Expo generates local files. iOS Metro bundling is a separate local verification. GitHub must report a passing workflow for the commit submitted to the course.

The demo platform is a physical iPhone in SDK 58-compatible Expo Go. The in-app branded launch is visible there. Verification of the installed icon, system splash, and app-specific native permission descriptions requires a native build. The course accepts a working phone demo with local run instructions.

The student writes the README and separate reflection. The portfolio, short device video, submission form, and oral exam remain student responsibilities. The complete readiness and device checklist is in REVIEW.md.

## Post-Milestone 6 polish · November 30, 2026

1. **Animated printing.** The editor generates and validates the actual PNG before opening the printer. The release animation shows that file at its own aspect ratio. Skip and Reduce Motion lead to the standard result. The same captured URI feeds Photos, the share sheet, and Memories.
2. **Filters.** Prototype one local, size-bounded Skia transform first. Keep original photo URIs, cache derived results, and test the transformed bitmap through the existing native view capture on iPhone. Proceed to the full palette when preview/export parity, processing time, and cleanup are verified. A stale filter job must never replace a newer selection.
3. **Stickers.** Use the installed gesture tools for sticker-body dragging and normalized positions. Begin with explicit size and rotation controls, individual selection, duplication, deletion, and layer order. Verify drag-versus-scroll handling and keep editor selection affordances outside the captured view. Preserve accessible preset positions.
4. **Text.** Model separately editable elements with normalized positions, a curated palette, existing system fonts where possible, and the same gesture/export boundary. Preserve the date stamp and current caption. Any bundled font must be licensed and ready before export.
5. **Regression.** Verify both layouts, old Memories, original-photo integrity, export parity, cleanup, and small-screen interactions. Run lint, typecheck, and tests at each stage and preserve a known working demo build.

### Stage 2 prototype · Classic B&W

The iPhone Filters tab offers Original and Classic B&W with first-photo thumbnails. SDK 58's bundled Skia 2.14.0 rasterizes Classic B&W one original at a time with a luminance matrix, preserves orientation/aspect as decoded, and limits the processed raster to 960 pixels on its longest edge. Lossless temporary PNGs feed the same image views used by the capture canvas. The editor waits for the complete set of four images and their native load events before enabling Generate. Original always selects the unmodified camera URIs. The chosen option persists across Keep decorating and is part of the unsaved design key. Cached derivatives are cleaned up on editor exit or retry. Full presets and intensity are deferred until iPhone verification.

### Stage 2 expansion · Full filter collection

After the student's iPhone approval of Classic B&W, the Filters tab adds Soft Film, Strawberry Milk, Golden Hour, Disposable Camera, Dreamy, Vintage, Cool Film, and Peach Glow alongside Original and Classic B&W. Thumbnails are rendered once from the first shot at full strength with a 176-pixel maximum edge. The native slider adjusts intensity from 0% to 100%. Choosing another effect retains the intensity. Reset selects Original and restores the default 100% for the next effect.

Only camera images enter the Skia pipeline. A nonzero selection debounces processing for 210 ms, then renders from the four originals sequentially into temporary PNGs with a 960-pixel maximum edge. Original and zero intensity use the original URIs. A revision check rejects late batches and export waits for all four current images to load. Pending previews show the original photos with a processing message. Derived files are removed when superseded or when the editor closes. Both layouts use the same capture view, and Keep decorating retains the filter and strength. Filter and intensity both participate in discard detection.

### Stage 3 · Interactive stickers

The Stickers tab uses all 26 existing illustrations. Tap a thumbnail to add a copy. Tap a sticker on the canvas to select it or tap bare paper to clear the selection. On native, a one-finger drag moves the sticker and a pinch changes its size. The inspector offers size, 15-degree rotation, duplicate, delete, one-step layer ordering, and quick placement. The other tabs retain the regular scrollable preview.

Sticker centers are normalized to the measured canvas width and height. Scale is a fraction of canvas width, rotation is in degrees, and array order runs from back to front. A rotated-footprint calculation keeps the full sticker inside the preview at either aspect ratio. Layout changes recompute the rendered frame without altering the authored transform. Stickers can overlap photos, frames, and footer content.

Gesture Handler and Reanimated update the artwork on the UI thread. The editor commits the final transform to the draft, waits for the new canvas measurement, and locks new transforms while capturing. The selection outline is a sibling of the capture view and all inspector controls live elsewhere. Both layouts capture the live artwork through the existing PNG/export path. Keep decorating retains the draft, including each sticker's identifier, transform, and layer order. The draft comparison uses those same values. The transform helper is independent of sticker artwork and can support later movable elements.

### Stage 4 · Movable text

The Text tab has a separate **Add text** action and a field for editing the selected label. Optional **Caption ideas** fills the selected label or creates one when nothing is selected. Each movable label supports up to 72 characters with a three-line fitted preview. Footer caption and date remain separate settings.

Labels and stickers share stable IDs, normalized centers, width-relative scaling, rotation, and one back-to-front layer array. The same drag and pinch component handles square stickers and rectangular labels. The rotated rectangle is constrained against the measured boundaries for either layout. Use the corresponding tab to select and move each kind of decoration, or select an item from its list. Text's **Arrange** panel includes size, rotation, layers, duplication, and deletion.

The **Style** panel previews eight font styles, with four fonts bundled locally and four system styles on iPhone. It also includes ink and background presets or custom six-digit hex values, alignment, 20–100% opacity, and optional shadow. Bold and italic are available where the selected family supports them. Existing `expo-font` loads the bundled faces. Generate requires the fonts in use, loaded artwork and photos, a current canvas measurement, and a settled gesture. Labels render inside the same capture view shown in the editor. Selection and controls remain outside it, and the full draft survives **Keep decorating** and participates in unsaved-change detection.

### Final submission polish

The review screen uses the editor's 3:2 photo crop and puts **Decorate your strip** first. The iPhone editor supports interactive keyboard dismissal and closes the keyboard at Generate. A larger drag threshold reduces accidental movement, and Generate indicates when current photo or frame artwork must still load. The printing overlay leaves more room for Skip at larger text sizes. The native navigation accents use the booth palette.

On cancellation or capture failure, the booth releases partial and late camera files. A completed draft keeps its originals available for the editor and filters. Replacing the session releases the previous originals. Filter and export derivatives retain their separate cleanup lifecycles, and Memories keeps its independent copy in Documents.

### Sign Your Strip

The Draw tab provides a wider canvas, pen, translucent highlighter, and whole-stroke eraser. The stationery tray includes eight preset colors, validated custom hex input, thickness, undo, redo, and confirmed Clear all. Turning drawing off gives the canvas back to page scrolling. The color and drawing tools stay outside the exported artwork.

Strokes store normalized x/y coordinates against the measured paper and a thickness relative to paper width. Switching layouts redraws the marks proportionally over the full paper. The current drawing participates in draft comparisons and survives Keep decorating. Confirmed clearing is undoable. Undo retains the latest 40 edits and a stroke can store up to 2,048 points.

Gesture Handler owns the drawing touch and blocks the editor scroll gesture while drawing. Reanimated shared values feed the live Skia path. Completed strokes render to a transparent Skia PNG in memory. A standard image displays that bitmap inside the same view used by PNG capture in both layouts. Capture waits for the current bitmap to load and reads both the active gesture lock and ink revision. Printing, Photos, Share, and SQLite Memories use the same flattened output.

### Live Memories · GIF prototype

After generating a strip on iPhone, **Share Live Memory GIF** reads the four original capture files in order and applies the current photo-only filter and intensity during Skia rasterization. Frames are center-cropped to 320 × 240 and encoded one at a time by the pure JavaScript `gifenc` package. The prototype encodes a Classic Loop with 350 ms per frame and infinite repeat. It writes a temporary GIF only once encoding completes and shares it as `image/gif`. Cancelling stops between frames, and the temporary file is removed after the share sheet returns.

The full preview, speed control, additional modes, themed frame, caption, and SQLite migration are deferred until the exported GIF is verified on a physical iPhone. The current strip, printing, drawing, and Memories workflows retain their existing behavior.

### Live Memories · Animation Studio

After the strip prints, open **Live Memories studio**. The preview plays the completed 384 × 352 GIF, with Play and Pause, three loop modes, and Slow, Normal, and Fast. Classic Loop and Slow Memory go 1 → 2 → 3 → 4. Boomerang goes 1 → 2 → 3 → 4 → 3 → 2. Classic and Boomerang use 500/350/210 ms per frame. Slow Memory uses 850/650/450 ms per frame. Each animation repeats indefinitely.

The four original photos are center-cropped to a 352 × 264 opening and receive the current filter at the current intensity. Frames reuse the selected theme's paper, ink, and accent colors, with perforations for film themes and animated sparkles for other themes. Caption and optional branding are baked into every GIF frame. The studio keeps one current cache file, cancels outdated jobs, and uses that same GIF for preview, Save to Memories, and native sharing or Save to Files. Back to strip preserves the original strip and all its edits.

The SQLite v2 migration adds a constrained file kind with PNG as the default for all existing records. New GIFs use the same content-hash deduplication and separate Documents copy as strips. Gallery filters show All, Photo Strips, or Live Memories. GIF thumbnails are still and badged. Opening a detail plays the GIF and offers native sharing and confirmed deletion.

### Final drawing and animation regression guards

Ink image callbacks are scoped to both the measured canvas revision and the ink revision. The image sits inside the PNG capture target, and Generate only accepts the current loaded image. The eraser samples the gaps between touch events so quick swipes still erase intersected strokes.

Live Memories uses bounded 384 × 352 frames and one current preview GIF. The selected design's encoded file is the source for playback, sharing, and saving. Cancellation occurs between frames, and the studio retires superseded files after any active save or share has finished using them. SQLite v2 preserves existing PNG rows and adds GIF support through the existing content-addressed storage.
