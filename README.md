# Four Ever ♡

A photo booth in your pocket!

## About

Four Ever is a mobile app inspired by Korean four-cut photo booths. I love taking photo booth pictures with my friends, so I wanted to make an app that lets us do that anywhere.

The name Four Ever comes from the four photos taken in each session and the idea of keeping those memories forever.

## Features

- Automatic four-photo sessions
- Front and back camera support
- Customizable countdowns and pose suggestions
- 15 decorative themes and 26 illustrated stickers
- 10 photo filters with adjustable intensity
- Classic vertical strips and 2×2 collages
- Draggable stickers and customizable text
- Custom captions and date stamps
- Sign Your Strip for handwritten signatures and doodles
- Animated photo strip printing
- Live Memories for creating animated GIFs with different styles and speeds
- Save and share PNGs and GIFs
- A personal Memories gallery

## What I'm Most Proud Of

My favorite part is definitely the photo strip editor. It originally just had different background colors and emoji stickers, which I thought looked pretty boring. I kept experimenting with different designs until the strips looked like something I would actually want to save.

I also really like the printing animation, handwritten signatures, and Live Memories because they make the app feel more personal.

I'm also proud of the layout function I worked on. I modified it to support both vertical strips and 2×2 collages and added input validation.

## How to Run

You will need Node.js, npm, and Expo Go compatible with SDK 58.

```bash
git clone https://github.com/whosamyy/four-ever.git
cd four-ever
npm ci
npx expo start
```

Scan the QR code with your phone to open the app in Expo Go.

If you're having trouble connecting, try:

```bash
npx expo start --go --tunnel
```

## How to Use

1. Choose your photo booth settings and take four photos.
2. Pick a layout, theme, and filter.
3. Decorate your strip with stickers, text, and drawings.
4. Generate your strip and watch it print.
5. Create a Live Memory if you want an animated version.
6. Save, share, or keep your creations in Memories.

## Technical Details

I built Four Ever using React Native, Expo, and TypeScript.

Expo Camera handles photo capture, and the layout function calculates the size and position of each photo.

I used Skia for photo filters, drawings, and GIF frame rendering. React Native View Shot captures the decorated photo strip as a PNG.

SQLite stores information about saved memories, while the actual PNG and GIF files are stored locally on the device.

## Privacy

Four Ever does not require an account, API keys, or a backend. Photo editing, GIF generation, and memory storage all happen locally on the user's device.

## Testing

The project has 34 passing automated tests covering photo capture, layout geometry, filters, stickers, text, drawing, GIF generation, and memory storage.

```bash
npm test
npm run lint
npx tsc --noEmit
```

I also tested the app on my iPhone throughout development. GitHub Actions automatically runs checks on pushes and pull requests.

## Limitations

Users cannot currently retake individual photos or import pictures from their camera rolls. Live Memories carries over the photo filter and theme colors but not every decoration from the original strip.

The standalone app icon and splash screen have not been tested outside of Expo Go.

## AI Usage

I used ChatGPT for brainstorming, design ideas, understanding code, and documentation. I used OpenAI Codex to help implement, debug, and test a substantial portion of the app.

I built the app in smaller steps and gave feedback whenever something didn't look or work the way I wanted. For my own coding contribution, I worked on the layout geometry and input validation with ChatGPT's guidance, and Codex helped with testing and integration.