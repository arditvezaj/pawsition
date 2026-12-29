# Pawsition

[![CI](https://github.com/arditvezaj/pawsition/actions/workflows/ci.yml/badge.svg)](https://github.com/arditvezaj/pawsition/actions/workflows/ci.yml)

A pet logic puzzle built with React Native, Expo SDK 58 and TypeScript. Put one pet in every row, column and garden, with no two pets touching. You have three hearts: each pet in a wrong square costs one, leaves a red cross there, and losing all three means a restart. Each puzzle has 1 to 4 hints depending on how hard it is, and finding three pets in a row earns a used one back. The 40 levels are split into Easy, Medium, Hard and Expert, and some add pets with habits, such as an owl that only lives on the edge.

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go on a phone, or press `w` for the browser.

## Commands

- `npm test`: checks the rules, all 40 levels and a year of daily puzzles
- `npm run levels`: regenerates `src/game/levels.json`
- `npm run lint` and `npx tsc --noEmit`: code checks

## Where things are

- `src/game`: puzzle generator, logic solver, hints and board rules (no UI code)
- `src/game/habits.ts`: the special pet rules and their wording
- `src/game/difficulty.ts`: which levels are in each difficulty, and in what order
- `src/game/help.ts`: how many hints a puzzle gets, what they cost and how to earn one back
- `src/screens`: home and play screens
- `src/components/pet.tsx`: a pet, with its blink and spin
- `src/game/praise.ts`: the kind words for each pet
- `src/sound.ts`: plays the sounds and remembers the sound switch
- `src/motion.ts`: shared animations
- `src/theme.ts`: colours, fonts and spacing

## Pictures and sounds

- `tools/render-3d`: the 3D models of the pets, icons, garden scene and app icon. To change one, edit it, then run `npm install` and `npm run render` in that folder. It needs Google Chrome.
- `node tools/make-sounds.mjs`: makes every sound in `assets/sounds`. Pet calls start with `pet-`
- `assets/icon-monochrome.svg`: the drawing behind Android's one-colour icon

Changing the generator changes future daily puzzles, and today's puzzle if it is already out.
