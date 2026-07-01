# 4W SoulShot Photobooth v4

A web-based Korean-style and customizable event photobooth. It can run on Windows, macOS, Android, and iPhone/iPad browsers when hosted on `localhost` or an HTTPS site.

## What changed in v4

- Added a **mobile-friendly layout** for Android and iPhone browsers.
- Added **front/selfie camera** and **back/rear camera** options for mobile devices.
- Added PWA mobile tags so it can be added to the home screen on supported browsers.
- Added a **session timelapse video** option:
  - Enable **Create timelapse video during Capture Set**.
  - The recording uses the **selected output canvas/layout**, not the camera preview.
  - The countdown stays only on the camera preview, so it does **not** appear in the exported video.
  - The video stops after the final captured image is placed on the layout.
  - The app saves **MP4 when the browser supports it** and falls back to **WebM** when MP4 recording is not available.
- Kept the existing 4W SoulShot logo header, uploadable background/layout, drag-and-drop editor, stickers, fonts, and 4x6 two-strip preset.

## Main features

- Webcam/mobile camera capture through browser permission.
- Korean Photobooth mode with:
  - 2 x 6 vertical strip
  - 4 x 6 canvas with two 2 x 6 strips
  - 4 x 6 event collage
  - 4 x 6 postcard
  - 5 x 5 square
- Custom Event Booth mode with custom paper size, rows, columns, colors, font, event title, subtitle, bottom note, and logo upload.
- Upload a full layout/background image, then drag photo slots, stickers, and text on top.
- PNG download, browser print dialog, and optional timelapse video download.

## How to run on Windows or macOS

The camera API normally requires HTTPS or localhost. Do not just double-click `index.html` for event use.

### Option 1: Python server

1. Open the project folder in Terminal or Command Prompt.
2. Run:

```bash
python -m http.server 5173
```

3. Open:

```text
http://localhost:5173
```

### Option 2: VS Code Live Server

1. Open this folder in VS Code.
2. Install the Live Server extension.
3. Right-click `index.html` and choose **Open with Live Server**.

## How to use on mobile browsers

For reliable camera access on phones, host the app on an **HTTPS** site such as Netlify, Vercel, GitHub Pages, or another secure hosting service.

1. Upload or deploy the folder to an HTTPS site.
2. Open the site on the phone.
3. Tap **Start Camera** and allow camera permission.
4. Choose **Front/selfie camera** or **Back/rear camera**.
5. Use **Capture Set** to create the final layout.
6. Use **Download PNG** or enable timelapse and use **Download video**.

Local mobile testing through your laptop IP address, such as `http://192.168.x.x:5173`, may fail on many phones because camera access is usually blocked outside HTTPS/localhost.

## How to create a timelapse video

1. Choose your layout and design first.
2. Turn on **Create timelapse video during Capture Set**.
3. Adjust FPS, hold after each photo, and final hold if needed.
4. Click **Capture Set**.
5. Wait until the set finishes.
6. Click **Download video**.

The recording only captures the output canvas. It will show the layout filling with photos one by one. The countdown overlay is not included.

## How to use your own layout/template image

1. Choose **Custom Event Booth** or a Korean preset.
2. Set the paper size. For a landscape 4x6 layout, use width `6` and height `4` in Custom mode, or choose the 4x6 event collage preset.
3. Under **Background style**, choose **Uploaded background/layout**.
4. Upload your prepared layout image using **Upload background / full layout**.
5. Choose the fit option:
   - **Cover canvas** fills the whole paper and may crop the image.
   - **Contain full image** keeps the whole image visible.
   - **Stretch to canvas** forces the image to exactly match the paper.
6. Click **Add photo slot** if you need more photo windows.
7. Drag and resize photo slots on top of the blank photo areas in your template. Use **No frame / template slot** if your uploaded design already has its own frames.
8. Select a photo slot and change **Selected photo number** to control which captured photo appears there.
9. Add stickers, text, uploaded designs, and logo if needed.

## Printing tips

- Use 300 DPI for event-quality output.
- Match your printer paper size with the selected layout size.
- For two strips on one paper, choose **4 x 6 in — two 2 x 6 strips**.
- Browser printing opens a print dialog for security. Silent/direct printing requires an Electron desktop wrapper or a printer kiosk setup.

## Recommended next upgrades

- Saved template gallery for birthdays, weddings, church events, and school events.
- QR code download/share link.
- Admin screen for multiple event templates.
- Electron package for Windows `.exe` and macOS `.dmg` builds.
- Optional online gallery for guests.


## v7 timelapse fix

The video export now builds a clean timelapse **after** the capture set instead of recording the live waiting/countdown period. The exported video uses snapshots of the selected print canvas only: Photo 1 placed, Photo 2 placed, and so on until the final layout. Countdown overlays and real-time delays are not included.

If the browser supports MP4 through MediaRecorder, the download will be MP4. Otherwise, it will fall back to WebM.


## v7 Motion Strip Video Update

This version changes the optional video output into a Korean-style motion strip:

- The countdown is only shown on the live camera preview. It is not printed into the exported video.
- After each countdown, the app records a short clean motion clip from the camera.
- The still photo is taken from the last frame of that clip.
- After the full set is captured, the app builds an MP4/WebM using the selected output canvas/layout.
- Photo boxes animate inside the final layout, including the two duplicated 2x6 strips on a 4x6 canvas.
- The last part of the video holds on the final completed layout.

Recommended settings for Korean-style output:

- Preset: 4 x 6 in — two 2 x 6 strips
- Video frame rate: 15 FPS
- Motion clip per photo: 1.2 seconds
- Output video duration: 15 seconds


## v7 Continuous Motion Recording

This version changes the video behavior to match a Korean motion photobooth style more closely:

- The recording starts as soon as you press **Capture Set**.
- The exported video records the selected output canvas/layout, not the camera preview.
- The countdown is visible only on the live camera preview and is not burned into the video.
- The current photo slot stays live while the user is posing.
- After each shot is captured, that slot freezes in place and the next slot becomes live.
- The recording continues without rebuilding separate clips or cutting between shots.
- The recording ends shortly after the final photo is captured. Use **Final freeze after last shot** to control that short ending hold.

Recommended setting for a natural output: 15 FPS and 0.8 second final freeze.
