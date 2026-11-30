# Four Ever ♡

A photo booth in your pocket!

## About

Four Ever is a mobile app inspired by Korean four-cut photo booths. I wanted to make something fun that I could actually use with my friends without having to go to a physical photo booth.

The name Four Ever comes from the four photos taken in each session and the idea of keeping those memories forever.

## Features

- Automatic four-photo sessions
- Front and back camera support
- Customizable countdowns and pose suggestions
- 15 decorative themes and 26 illustrated stickers
- Freely draggable stickers with resizing, rotation, and layering
- 10 photo filters with adjustable intensity
- Classic vertical strips and 2×2 collages
- Customizable text with different fonts, colors, sizes, and styles
- Custom captions and date stamps
- Animated photo strip printing
- Save and share photo strips as PNGs
- A personal Memories gallery that saves photos even after closing the app

## What I'm Most Proud Of

My favorite part of the app is definitely the photo strip editor. It originally only had different background colors and emoji stickers, which I thought looked pretty boring. I kept experimenting with different themes, patterns, and illustrations until the strips looked like something I would actually want to save.

I later added filters, draggable stickers, and customizable text because I wanted users to have more freedom when decorating their strips.

I also really like the printing animation. I thought it would be cute to have the finished strip come out of a little virtual printer, just like at an actual photo booth.

I'm also proud of the layout function I worked on. I generalized the original geometry function to support both vertical strips and 2×2 collages and added validation for invalid inputs.

## How to Run

You will need Node.js, npm, and Expo Go compatible with SDK 58 on your phone.

```bash
git clone https://github.com/whosamyy/four-ever.git
cd four-ever
npm ci
npx expo start
```

Scan the QR code with your phone and open the app in Expo Go.

If you have trouble connecting, try:

```bash
npx expo start --go --tunnel
```

## How to Use

1. Enter the photo booth and choose your settings.
2. Take four photos and review them.
3. Choose a layout, theme, and photo filter.
4. Decorate your strip with stickers and custom text.
5. Generate the finished strip and watch it print.
6. Save it to Photos, share it, or keep it in Memories.

## Technical Details

I built Four Ever using React Native, Expo, and TypeScript.

Expo Camera handles the photo capture. The editor uses a geometry function to calculate where each photo belongs based on the selected layout.

Skia is used to apply filters to the photos without changing the original images. Stickers and text use positions relative to the canvas so they can adjust when the layout changes.

React Native View Shot captures the decorated canvas as a PNG, which is also used in the printing animation.

I used SQLite to store information about saved memories, such as their captions, dates, themes, and image paths. The actual images are stored locally in the app's documents directory.

## Privacy

Four Ever does not require an account, API keys, or an external backend. Photos and memories are stored locally on the user's device and are not automatically uploaded anywhere.

## Testing

The project currently has 23 passing automated tests covering things like capture sequencing, cancellation, layout geometry, input validation, filters, sticker placement, and text customization.

```bash
npm test
npm run lint
npx tsc --noEmit
```

I also tested the app on my iPhone throughout development. GitHub Actions is configured to automatically run the checks on pushes and pull requests.

## Limitations

Users currently have to retake the entire session instead of being able to retake individual photos. I would also like to add an option to import existing photos from the camera roll and create shared albums with friends.

The standalone app icon and splash screen have not been verified outside of Expo Go.

## AI Usage

I used ChatGPT and Codex throughout this project. I mostly used ChatGPT for brainstorming, design ideas, and understanding code, while I used Codex for implementation, debugging, and testing.

I developed the app in smaller milestones instead of generating everything at once. I worked on the layout geometry and input validation with ChatGPT's guidance, and Codex helped with testing and integration.

I made a lot of design decisions throughout the project and gave AI feedback whenever something didn't look or work the way I wanted.
