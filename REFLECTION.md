# Project 3 Reflection

## 1. Describe your process.

I honestly went through a lot of project ideas before settling on Four Ever. I wanted to make something that I would actually use instead of just making an app for the sake of completing the assignment. I really like taking photo booth pictures with friends, so I thought having a photo booth on my phone would be fun.

I started with getting the camera and photo strip export to work on my iPhone. Then I gradually added the editor, Memories gallery, and other features. Even after the main features were working, I kept coming up with things I wanted to add, like filters, draggable stickers, customizable text, and the printing animation.

## 2. What AI tools and strategies did you use?

I used ChatGPT and Codex. I usually brainstormed and discussed ideas with ChatGPT, then brought those ideas to Codex to implement them.

I also used SPEC.md and REVIEW.md to keep track of what I wanted to build and what still needed fixing. For bigger features, I asked Codex to come up with a plan first instead of immediately changing my code. I tested the app on my phone throughout development and gave feedback based on how it actually looked and worked.

## 3. Why did you make these choices?

I wanted to build the app in smaller steps because it would be overwhelming to debug everything at once. It also gave me more control over how the app turned out.

For my own coding contribution, I worked on the photo strip geometry. I modified the existing function to support a 2×2 collage using rows and columns instead of hardcoding the photo positions. I also added input validation with ChatGPT's guidance and had Codex help test and integrate it.

## 4. Where did AI get it wrong?

One thing I wasn't happy with was the original photo strip editor. The themes were basically just different colors, and the stickers were emojis. It worked, but it looked pretty boring.

I had to be much more specific about the designs I wanted, such as gingham patterns, lace, bows, and actual illustrated stickers. Even after adding those, I realized I didn't like being restricted to certain sticker positions, so I decided to add freeform dragging.

There were also issues with exporting immediately after switching layouts because the canvas measurements could be outdated. Codex helped identify and fix this during testing. I realized that just because a feature works normally doesn't mean it works in every situation.

## 5. What changed from your pre-113 approach?

Before taking this class, I probably would have given AI one big prompt and hoped that everything worked. Now I tend to break things down, test more often, and ask AI to explain its decisions.

I've also gotten better at giving specific feedback instead of just saying that I don't like something. I think this project made me realize how much the final product depends on my own decisions, even when AI is helping with the code.

## 6. What might you do with this project with more time?

I would love to add individual photo retakes and an option to import pictures from the camera roll. Sometimes I already have cute pictures with my friends that I would want to turn into a photo strip.

I also think it would be really cute to have shared albums where friends could collect their photo booth pictures together. Eventually, I would love to publish Four Ever as an actual app.

This is probably one of the projects I've enjoyed making the most because it's something I can see myself actually using outside of class.