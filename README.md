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
- Sticker positioning, resizing, and rotation
- Classic vertical strips and 2×2 collages
- Custom captions and date stamps
- Save and share photo strips as PNGs
- A personal Memories gallery that saves photos even after closing the app

## What I'm Most Proud Of

My favorite part of the app is definitely the photo strip editor. It originally only had different background colors and emoji stickers, which I thought looked pretty boring. I kept experimenting with different themes, patterns, and illustrations until the strips looked like something I would actually want to save.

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
3. Choose a layout and decorate your photo strip.
4. Generate the finished strip.
5. Save it to Photos, share it, or keep it in Memories.

## Technical Details

I built Four Ever using React Native, Expo, and TypeScript.

Expo Camera handles the photo capture. The editor uses a geometry function to calculate where each photo belongs based on the selected layout. React Native View Shot captures the decorated canvas as a PNG.

I used SQLite to store information about saved memories, such as their captions, dates, themes, and image paths. The actual images are stored locally in the app's documents directory.

## Privacy

Four Ever does not require an account, API keys, or an external backend. Photos and memories are stored locally on the user's device and are not automatically uploaded anywhere.

## Testing

The project has 13 passing automated tests covering things like capture sequencing, cancellation, layout geometry, input validation, and sticker placement.

```bash
npm test
npm run lint
npx tsc --noEmit
```

I also tested the app on my iPhone throughout development. GitHub Actions is configured to automatically run the checks on pushes and pull requests.

## Limitations

Stickers currently use preset positions rather than freeform dragging. I would like to add draggable stickers, photo filters, and individual photo retakes in the future.

The standalone app icon and splash screen have not been verified outside of Expo Go.

## AI Usage

I used ChatGPT and Codex throughout this project. I mostly used ChatGPT for brainstorming, design ideas, and understanding code, while I used Codex for implementation, debugging, and testing.

I developed the app in smaller milestones instead of generating everything at once. I worked on the layout geometry and input validation with ChatGPT's guidance, and Codex helped with testing and integration.