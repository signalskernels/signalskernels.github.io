---
title: 'Privacy Policy — Zanydo'
layout: '~/layouts/PrivacyLayout.astro'
---

**Effective date:** 1 January 2027

Zanydo is an English learning game for children aged 4–9, published by
**Signals Kernels AI LLC**. Your child's pictures, drawings and game progress
stay on the device. The app is free. This policy explains local gameplay and
parent-started downloads.

## 1. The short version

- We do not collect your child's name, age, location, contacts, pictures,
  drawings or game progress.
- There are no ads, analytics, tracking SDKs, chat or Zanydo child accounts.
- Camera images and drawings are checked on the phone and discarded. They are
  never uploaded or saved to the photo gallery.
- Say it, on Android, is the only game that uses the microphone. It stays off
  until a parent turns it on. Your child's voice is checked on the phone and
  discarded. It is never saved, uploaded or used to recognize who is speaking.
- Every game is free. There is nothing to buy in the app.
- A parent downloads a picture-checking model once. Every game then works
  offline. Snack Snake, Trace it, Puzzle it, Say it and all speech work without
  the download.

## 2. Local gameplay and children's information

Find it and Act it use the camera to capture a single frame. The
app resizes the image, checks it with a model running inside the phone, and
discards it. The temporary capture file is deleted after it is read; the
in-memory image is released when the round ends.

Draw it and Count it render a drawing to an image in memory, check it
on the device, and discard it. Snack Snake's collection rules run locally and
use no camera or drawing capture. Trace it and Puzzle it also run on the phone
and use no camera; a traced line is checked as the finger moves and is not saved. Zany's voice is a set of recordings inside the
app, including the lines for what the picture model thinks it sees.

Say it asks a child to repeat a word. Its microphone is off until a parent
passes the parental gate, turns it on and accepts the phone's own permission
question. It then opens only after a tap on the microphone button and closes
once the word ends, after a few seconds of silence, or when the round or the
app is left. The sound stays in memory while a small speech model inside the app
compares it with the word on the screen, and is then discarded. No recording,
voiceprint or text of what was said is stored or sent. The app keeps only the
result of the round, as in every other game. A parent can turn the microphone
off again in the parent area or in the phone's settings.

We do not collect, upload or use your child's voice, pictures, drawings, game
progress, name, age, birthday, gender, location or contacts. No advertising identifiers,
usage analytics or crash-reporting SDKs are included. There is no child profile,
public sharing, chat or Zanydo sign-up. Models are not trained on child content.

## 3. No purchases

Every game is free. The app has no subscription, in-app purchase or paid
content. It does not connect to Google Play's payment service and never asks for
payment details.

Earlier versions offered a subscription and saved a signed access receipt
on the phone. This version neither reads nor sends that receipt, and deletes it
when the app starts.

## 4. Picture-model downloads and network controls

The open-source picture-checking model runs entirely on the device and is
credited with its license on the parent Licenses page. Its file is about
1.7 GB, and a parent downloads it once. Nothing downloads until a parent taps
Download.

When a parent taps Download now behind the parental gate, the app fetches the
file only from Hugging Face's public content delivery network. Hugging Face,
Inc. can see ordinary request metadata, such as public IP address, time,
requested file and app user agent. The download sends no pictures, drawings,
child information or game progress. The file is checksum-verified and stored
in app-private storage. The connection closes on completion, pause, cancellation
or failure; bounded retries remain part of the parent-started download.

Games and speech make no network requests. Zanydo's Dart HTTP policy blocks
requests outside a parent-started model download. This app policy is not an
operating-system firewall.

After model setup, a parent can play with Airplane mode on
and Wi-Fi off, or restrict network access in phone settings where supported.
Android's Internet permission cannot be revoked by the app. Some phones offer
separate per-app Wi-Fi and mobile-data switches; background-data restrictions
alone do not block all traffic. On iPhone, disabling cellular access still
allows Wi-Fi. Enable connectivity again for an intentional model download. The
app cannot verify phone restrictions.

Hugging Face's privacy policy governs its request logs; we do not receive those
logs. The app includes this policy for offline reading. A parent may also open
`signalskernels.com/zanydo-privacy/` in the phone's browser. The browser and
website hosting providers receive ordinary website request metadata. That
browser action does not send child content or progress from Zanydo.

On Android, a parent may also open Zanydo's Google Play page from the parent
area. Google handles that visit and any review under its own privacy policy.
Zanydo does not send child content or progress with it.

## 5. What is stored on the phone

| Data               | Purpose                                                                                                                                           |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Household settings | Starting level, session choices, timer, microphone, sound, voice and vibration preferences, chosen look, snake color and pattern, and setup state |
| Game progress      | Levels, stars, mosaic tiles, recent sessions and recent challenge IDs                                                                             |
| Picture model file | The downloaded picture model and processing preference                                                                                            |

These items are stored in app-private storage. Uninstalling removes local app
data. The app sends nothing to a speech service. A parent can erase game progress or run setup again in the parent area.

## 6. Children's privacy and the parental gate

Model downloads, external links and sensitive settings are protected by an adult-level arithmetic gate. There
are no links to websites, app stores, social media or email in child gameplay.
We do not enable children to make personal information publicly available and
do not use their information for advertising or profiling.

If you believe Zanydo has collected a child's personal information, contact us
and we will investigate and delete information under our control.

## 7. Permissions

| Permission                                              | Purpose                                                             |
| ------------------------------------------------------- | ------------------------------------------------------------------- |
| Camera                                                  | Capture the single frame used for a camera-game round               |
| Microphone (Android)                                    | Hear one word at a time in Say it, only after a parent turns it on  |
| Internet                                                | Parent-started model downloads                                      |
| See whether the phone is online (Android)               | Parent-started model downloads                                      |
| Keep the phone awake, and run after a restart (Android) | Part of the download library, to finish a download a parent started |
| App-private storage                                     | Local settings, game progress and models                            |

Zanydo does not run a foreground service to keep its AI model loaded in the
background. Android can reclaim the cached app process. When you return, a
model that was released reloads from its saved file without another download.

The app does not request photo-library, contacts, location,
advertising-identifier or notification permission.

## 8. Policy changes

We will update this document and its effective date when privacy practices
change. Material changes will be described in the parent area before the new
behaviour takes effect.

## 9. Contact

**Signals Kernels AI LLC**

Contact form: [signalskernels.com/contact](https://signalskernels.com/contact/)

Public policy: [signalskernels.com/zanydo-privacy/](https://signalskernels.com/zanydo-privacy/)
