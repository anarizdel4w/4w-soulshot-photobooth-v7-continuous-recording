const els = {
  workspace: document.getElementById('workspace'),
  sessionTimer: document.getElementById('sessionTimer'),
  nextStepBtn: document.getElementById('nextStepBtn'),
  startBoothBtn: document.getElementById('startBoothBtn'),
  backToCameraBtn: document.getElementById('backToCameraBtn'),
  video: document.getElementById('video'),
  cameraSelect: document.getElementById('cameraSelect'),
  facingModeSelect: document.getElementById('facingModeSelect'),
  cameraStatus: document.getElementById('cameraStatus'),
  countdown: document.getElementById('countdown'),
  mirrorToggle: document.getElementById('mirrorToggle'),
  startCameraBtn: document.getElementById('startCameraBtn'),
  captureOneBtn: document.getElementById('captureOneBtn'),
  captureSequenceBtn: document.getElementById('captureSequenceBtn'),
  clearPhotosBtn: document.getElementById('clearPhotosBtn'),
  shots: document.getElementById('shots'),
  modeTabs: document.querySelectorAll('.mode-tab'),
  presetWrap: document.getElementById('presetWrap'),
  customOnly: document.querySelectorAll('.custom-only'),
  presetSelect: document.getElementById('presetSelect'),
  paperWidth: document.getElementById('paperWidth'),
  paperHeight: document.getElementById('paperHeight'),
  layoutCols: document.getElementById('layoutCols'),
  layoutRows: document.getElementById('layoutRows'),
  dpiSelect: document.getElementById('dpiSelect'),
  fontSelect: document.getElementById('fontSelect'),
  frameStyle: document.getElementById('frameStyle'),
  bgStyle: document.getElementById('bgStyle'),
  bgColor: document.getElementById('bgColor'),
  bgImageInput: document.getElementById('bgImageInput'),
  bgImageFit: document.getElementById('bgImageFit'),
  bgImageOpacity: document.getElementById('bgImageOpacity'),
  clearBgImageBtn: document.getElementById('clearBgImageBtn'),
  accentColor: document.getElementById('accentColor'),
  textColor: document.getElementById('textColor'),
  eventTitle: document.getElementById('eventTitle'),
  eventSubtitle: document.getElementById('eventSubtitle'),
  bottomNote: document.getElementById('bottomNote'),
  logoInput: document.getElementById('logoInput'),
  stickerTray: document.getElementById('stickerTray'),
  addTextBtn: document.getElementById('addTextBtn'),
  addPhotoSlotBtn: document.getElementById('addPhotoSlotBtn'),
  stickerInput: document.getElementById('stickerInput'),
  resetLayoutBtn: document.getElementById('resetLayoutBtn'),
  duplicateElementBtn: document.getElementById('duplicateElementBtn'),
  deleteElementBtn: document.getElementById('deleteElementBtn'),
  bringForwardBtn: document.getElementById('bringForwardBtn'),
  sendBackwardBtn: document.getElementById('sendBackwardBtn'),
  selectedInfo: document.getElementById('selectedInfo'),
  selectedText: document.getElementById('selectedText'),
  selectedPhotoIndex: document.getElementById('selectedPhotoIndex'),
  renderBtn: document.getElementById('renderBtn'),
  downloadBtn: document.getElementById('downloadBtn'),
  printBtn: document.getElementById('printBtn'),
  recordTimelapseToggle: document.getElementById('recordTimelapseToggle'),
  videoFps: document.getElementById('videoFps'),
  photoHoldSeconds: document.getElementById('photoHoldSeconds'),
  finalHoldSeconds: document.getElementById('finalHoldSeconds'),
  recordingStatus: document.getElementById('recordingStatus'),
  downloadVideoBtn: document.getElementById('downloadVideoBtn'),
  outputCanvas: document.getElementById('outputCanvas'),
  outputSize: document.getElementById('outputSize'),
  installBtn: document.getElementById('installBtn'),
};

const presets = {
  sixCut4x6: {
    width: 4,
    height: 6,
    photos: 6,
    layout: 'grid',
    cols: 2,
    rows: 3,
    label: '4 x 6 in — 6-cut grid',
  },
  strip2x6: {
    width: 2,
    height: 6,
    photos: 4,
    layout: 'vertical',
    label: '2 x 6 in vertical strip',
  },
  doubleStrip4x6: {
    width: 4,
    height: 6,
    photos: 4,
    layout: 'double-strip',
    label: '4 x 6 in — two 2 x 6 strips',
  },
  eventCollage4x6: {
    width: 6,
    height: 4,
    photos: 4,
    layout: 'event-collage',
    label: '4 x 6 in event collage',
  },
  postcard4x6: {
    width: 4,
    height: 6,
    photos: 4,
    layout: 'grid',
    cols: 2,
    rows: 2,
    label: '4 x 6 in postcard',
  },
  square5x5: {
    width: 5,
    height: 5,
    photos: 4,
    layout: 'grid',
    cols: 2,
    rows: 2,
    label: '5 x 5 in square',
  },
};

const SESSION_SECONDS = 60;
const CAPTURE_COUNT = 4;

const state = {
  mode: 'korean',
  sessionTimerId: null,
  sessionSecondsLeft: SESSION_SECONDS,
  sessionEnded: false,
  captureActiveIndex: null,
  slotVideos: [],
  stream: null,
  photos: [],
  logo: null,
  logoDataUrl: null,
  backgroundImage: null,
  backgroundImageDataUrl: null,
  layoutItems: [],
  currentLayoutKey: null,
  selectedId: null,
  interaction: null,
  lastRenderedDataUrl: null,
  installPromptEvent: null,
  imageCache: new Map(),
  renderId: 0,
  videoBlob: null,
  videoBlobUrl: null,
  videoMimeType: '',
  isRecording: false,
  motionClips: [],
  recordController: null,
  liveFrameCanvas: null,
};

function uid(prefix = 'item') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function saveSettings() {
  const settings = {
    mode: state.mode,
    preset: els.presetSelect.value,
    paperWidth: els.paperWidth.value,
    paperHeight: els.paperHeight.value,
    layoutCols: els.layoutCols.value,
    layoutRows: els.layoutRows.value,
    dpi: els.dpiSelect.value,
    font: els.fontSelect.value,
    frameStyle: els.frameStyle.value,
    bgStyle: els.bgStyle.value,
    bgColor: els.bgColor.value,
    bgImageFit: els.bgImageFit.value,
    bgImageOpacity: els.bgImageOpacity.value,
    backgroundImageDataUrl: state.backgroundImageDataUrl,
    accentColor: els.accentColor.value,
    textColor: els.textColor.value,
    eventTitle: els.eventTitle.value,
    eventSubtitle: els.eventSubtitle.value,
    bottomNote: els.bottomNote.value,
    mirror: els.mirrorToggle.checked,
    facingMode: els.facingModeSelect.value,
    recordTimelapse: els.recordTimelapseToggle.checked,
    videoFps: els.videoFps.value,
    photoHoldSeconds: els.photoHoldSeconds.value,
    finalFreezeSeconds: els.finalHoldSeconds.value,
    layoutItems: state.layoutItems,
    layoutKey: state.currentLayoutKey,
    logoDataUrl: state.logoDataUrl,
  };
  try {
    localStorage.setItem('kstyle-photobooth-settings-v7', JSON.stringify(settings));
  } catch (err) {
    console.warn('Could not save all settings. Large uploaded images may exceed browser storage limits.', err);
  }
}

async function restoreSettings() {
  const rawV7 = localStorage.getItem('kstyle-photobooth-settings-v7');
  const rawV3 = localStorage.getItem('kstyle-photobooth-settings-v3');
  const rawV2 = localStorage.getItem('kstyle-photobooth-settings-v2');
  const rawV1 = localStorage.getItem('kstyle-photobooth-settings');
  const raw = rawV7 || rawV3 || rawV2 || rawV1;
  if (!raw) return;
  try {
    const s = JSON.parse(raw);
    state.mode = s.mode || 'korean';
    els.presetSelect.value = presets[s.preset] ? s.preset : 'sixCut4x6';
    els.paperWidth.value = s.paperWidth || 4;
    els.paperHeight.value = s.paperHeight || 6;
    els.layoutCols.value = s.layoutCols || 2;
    els.layoutRows.value = s.layoutRows || 2;
    els.dpiSelect.value = s.dpi || 300;
    els.fontSelect.value = s.font || 'Inter, system-ui, sans-serif';
    els.frameStyle.value = s.frameStyle || 'rounded';
    els.bgStyle.value = s.bgStyle || 'kpattern';
    els.bgColor.value = s.bgColor || '#ffe7f0';
    els.bgImageFit.value = s.bgImageFit || 'cover';
    els.bgImageOpacity.value = s.bgImageOpacity || 1;
    els.accentColor.value = s.accentColor || '#ff8fbd';
    els.textColor.value = s.textColor || '#4b2e3a';
    els.eventTitle.value = s.eventTitle || 'K-Style Memories';
    els.eventSubtitle.value = s.eventSubtitle || 'Save this moment';
    els.bottomNote.value = s.bottomNote || '♡ thank you for celebrating with us ♡';
    els.mirrorToggle.checked = s.mirror !== false;
    els.facingModeSelect.value = s.facingMode || 'user';
    els.recordTimelapseToggle.checked = !!s.recordTimelapse;
    els.videoFps.value = s.videoFps || 15;
    els.photoHoldSeconds.value = s.photoHoldSeconds || 1.2;
    els.finalHoldSeconds.value = s.finalFreezeSeconds || 0.8;
    state.layoutItems = Array.isArray(s.layoutItems) ? s.layoutItems : [];
    state.currentLayoutKey = s.layoutKey || null;
    if (state.layoutItems.length) restoreDefaultPhotoSlots(getConfig());
    state.logoDataUrl = s.logoDataUrl || null;
    if (state.logoDataUrl) state.logo = await loadImage(state.logoDataUrl);
    state.backgroundImageDataUrl = s.backgroundImageDataUrl || null;
    if (state.backgroundImageDataUrl) state.backgroundImage = await loadImage(state.backgroundImageDataUrl);
  } catch (err) {
    console.warn('Could not restore settings', err);
  }
}

function applyModeUI() {
  els.modeTabs.forEach(btn => btn.classList.toggle('active', btn.dataset.mode === state.mode));
  const custom = state.mode === 'custom';
  els.customOnly.forEach(el => { el.hidden = !custom; });
  els.presetWrap.hidden = custom;
  saveSettings();
}

function formatSessionTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function updateSessionTimerPill() {
  els.sessionTimer.hidden = false;
  els.sessionTimer.textContent = formatSessionTime(state.sessionSecondsLeft);
  els.sessionTimer.classList.toggle('urgent', state.sessionSecondsLeft <= 10);
}

function startSessionTimer() {
  if (state.sessionTimerId) return;
  state.sessionSecondsLeft = SESSION_SECONDS;
  updateSessionTimerPill();
  state.sessionTimerId = setInterval(() => {
    state.sessionSecondsLeft -= 1;
    updateSessionTimerPill();
    if (state.sessionSecondsLeft <= 0) goToStep('design');
  }, 1000);
}

function stopSessionTimer() {
  if (!state.sessionTimerId) return;
  clearInterval(state.sessionTimerId);
  state.sessionTimerId = null;
}

function goToStep(step) {
  els.workspace.dataset.step = step;
  if (step === 'design') {
    state.sessionEnded = true;
    stopSessionTimer();
    els.sessionTimer.hidden = true;
    els.countdown.hidden = true;
    renderOutput();
  } else {
    state.sessionEnded = false;
    els.sessionTimer.hidden = true;
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setCameraStatus(text) {
  els.cameraStatus.textContent = text;
}

async function startCamera(deviceId) {
  if (!navigator.mediaDevices?.getUserMedia) {
    alert('Camera access is not supported in this browser. Try Chrome, Edge, or Safari.');
    return;
  }

  if (state.stream) {
    state.stream.getTracks().forEach(track => track.stop());
  }

  const facingMode = els.facingModeSelect.value || 'user';
  const useSelectedDevice = facingMode === 'device' && deviceId;
  const videoConstraints = useSelectedDevice
    ? { deviceId: { exact: deviceId }, width: { ideal: 1920 }, height: { ideal: 1080 } }
    : { facingMode: { ideal: facingMode === 'environment' ? 'environment' : 'user' }, width: { ideal: 1920 }, height: { ideal: 1080 } };

  const constraints = {
    audio: false,
    video: videoConstraints
  };

  try {
    state.stream = await navigator.mediaDevices.getUserMedia(constraints);
    els.video.srcObject = state.stream;
    setCameraStatus('Camera ready');
    renderThumbs();
    await populateCameras();
  } catch (err) {
    console.error(err);
    setCameraStatus('Camera blocked');
    alert('Camera permission was blocked or no camera was found. Allow camera access and try again.');
  }
}

async function populateCameras() {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const cameras = devices.filter(device => device.kind === 'videoinput');
    const current = els.cameraSelect.value;
    els.cameraSelect.innerHTML = '';
    cameras.forEach((camera, index) => {
      const opt = document.createElement('option');
      opt.value = camera.deviceId;
      opt.textContent = camera.label || `Camera ${index + 1}`;
      els.cameraSelect.appendChild(opt);
    });
    if (current && cameras.some(c => c.deviceId === current)) els.cameraSelect.value = current;
  } catch (err) {
    console.warn('Could not list cameras', err);
  }
}

function updateMirrorPreview() {
  els.video.classList.toggle('not-mirrored', !els.mirrorToggle.checked);
  state.slotVideos.forEach(vid => vid.classList.toggle('not-mirrored', !els.mirrorToggle.checked));
  saveSettings();
}

function captureFrame() {
  const video = els.video;
  if (!video.videoWidth) {
    alert('Start the camera first.');
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');

  if (els.mirrorToggle.checked) {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.95);
}

function getLiveCameraFrameCanvas() {
  const video = els.video;
  if (!video.videoWidth || !video.videoHeight) return null;
  const canvas = state.liveFrameCanvas || document.createElement('canvas');
  if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
  }
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (els.mirrorToggle.checked) {
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.restore();
  } else {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  }
  state.liveFrameCanvas = canvas;
  return canvas;
}

async function captureMotionClip(seconds = 1.2, fps = 10) {
  const frames = [];
  const totalFrames = Math.max(3, Math.round(seconds * fps));
  const delay = 1000 / fps;
  for (let i = 0; i < totalFrames; i++) {
    const frame = captureFrame();
    if (frame) frames.push(frame);
    await wait(delay);
  }
  return frames;
}

function addPhotoData(dataUrl) {
  if (!dataUrl) return false;
  const maxPhotos = getRequiredPhotoCount();
  if (state.photos.length >= maxPhotos) state.photos.shift();
  state.photos.push(dataUrl);
  renderThumbs();
  saveSettings();
  return true;
}

function addPhoto() {
  const dataUrl = captureFrame();
  if (!dataUrl) return;
  addPhotoData(dataUrl);
  renderOutput();
}

function getRequiredPhotoCount() {
  return CAPTURE_COUNT;
}

function getSlotVideo(index) {
  let vid = state.slotVideos[index];
  if (!vid) {
    vid = document.createElement('video');
    vid.autoplay = true;
    vid.muted = true;
    vid.playsInline = true;
    vid.className = 'slot-video';
    state.slotVideos[index] = vid;
  }
  if (state.stream && vid.srcObject !== state.stream) vid.srcObject = state.stream;
  vid.classList.toggle('not-mirrored', !els.mirrorToggle.checked);
  return vid;
}

function renderThumbs() {
  const required = getRequiredPhotoCount();
  els.shots.style.setProperty('--shot-cols', required % 3 === 0 ? 3 : 4);
  els.shots.innerHTML = '';
  for (let i = 0; i < required; i++) {
    const card = document.createElement('div');
    const photo = state.photos[i];
    const active = state.captureActiveIndex === i && !photo;
    card.className = `shot-card${photo ? ' filled' : ' empty'}${active ? ' active' : ''}`;
    card.title = `Photo ${i + 1}`;
    if (photo) {
      card.innerHTML = `<img src="${photo}" alt="Captured photo ${i + 1}">`;
    } else if (state.stream) {
      card.appendChild(getSlotVideo(i));
      const badge = document.createElement('span');
      badge.className = 'shot-badge';
      badge.textContent = i + 1;
      card.appendChild(badge);
      if (active) {
        const count = document.createElement('span');
        count.className = 'card-count';
        card.appendChild(count);
      }
    } else {
      card.innerHTML = `<span class="shot-num">${i + 1}</span>`;
    }
    els.shots.appendChild(card);
  }
}

function wait(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

async function countdown(seconds = 7, options = {}) {
  els.countdown.hidden = false;
  const cardCount = els.shots.querySelector('.shot-card.active .card-count');
  for (let i = seconds; i >= 1; i--) {
    if (state.sessionEnded) {
      els.countdown.hidden = true;
      return;
    }
    els.countdown.textContent = i;
    if (cardCount) cardCount.textContent = i;
    if (options.onTick) await options.onTick(i);
    await wait(900);
  }
  if (!state.sessionEnded) {
    els.countdown.textContent = 'Smile!';
    if (cardCount) cardCount.textContent = '✦';
    await wait(300);
  }
  els.countdown.hidden = true;
}

async function startBoothSession() {
  if (state.sessionEnded) return;
  if (!state.stream) await startCamera(els.cameraSelect.value || undefined);
  if (!state.stream) return;
  await captureSequence();
}

async function captureSequence() {
  if (state.sessionEnded) return;
  startSessionTimer();
  els.startBoothBtn.disabled = true;
  const required = getRequiredPhotoCount();
  state.photos = [];
  state.motionClips = [];
  renderThumbs();

  const shouldRecordContinuous = els.recordTimelapseToggle.checked;
  let recorderController = null;

  if (shouldRecordContinuous) {
    clearTimelapseVideo();
    try {
      const config = getConfig();
      ensureLayout(config);
      recorderController = await createContinuousMotionRecorder(config);
      state.recordController = recorderController;
      setRecordingStatus('Recording continuous layout…');
    } catch (err) {
      console.error(err);
      setRecordingStatus('Video unsupported');
      alert('Continuous video recording is not supported in this browser. Photos will still be captured. Try Chrome, Edge, or Safari for video export.');
    }
  }

  for (let i = 0; i < required; i++) {
    if (recorderController) recorderController.setActiveIndex(i);
    state.captureActiveIndex = i;
    renderThumbs();
    await countdown(7, {
      onTick: tick => {
        if (tick === 3 && recorderController) recorderController.resumeCaptureWindow();
      }
    });

    if (state.sessionEnded) {
      if (recorderController) await recorderController.cancel();
      recorderController = null;
      state.recordController = null;
      break;
    }

    const dataUrl = captureFrame();
    if (!dataUrl) {
      if (recorderController) await recorderController.cancel();
      state.recordController = null;
      break;
    }

    addPhotoData(dataUrl);
    await renderOutput({ includeSelection: false, save: false });

    if (recorderController) setRecordingStatus(`Captured ${i + 1}/${required}`);
    await wait(300);
    if (recorderController && i < required - 1) recorderController.pauseCaptureWindow();
  }

  if (recorderController) {
    if (state.photos.length >= required) await recorderController.finish();
    else await recorderController.cancel();
    state.recordController = null;
  }

  state.captureActiveIndex = null;
  els.startBoothBtn.disabled = false;
  renderThumbs();
  renderOutput();
}

function clamp(num, min, max) {
  return Math.max(min, Math.min(max, num));
}

function clampInt(num, min, max) {
  return Math.max(min, Math.min(max, Math.round(num || min)));
}

function getConfig() {
  const dpi = Number(els.dpiSelect.value) || 300;
  if (state.mode === 'korean') {
    const preset = presets[els.presetSelect.value] || presets.strip2x6;
    return { ...preset, dpi, mode: state.mode, frameStyle: els.frameStyle.value };
  }
  const cols = clampInt(Number(els.layoutCols.value), 1, 4);
  const rows = clampInt(Number(els.layoutRows.value), 1, 6);
  const width = Math.max(1, Number(els.paperWidth.value) || 4);
  const height = Math.max(1, Number(els.paperHeight.value) || 6);
  return {
    width,
    height,
    dpi,
    photos: cols * rows,
    layout: 'custom-grid',
    cols,
    rows,
    mode: state.mode,
    frameStyle: els.frameStyle.value,
    label: `${width} x ${height} in custom`,
  };
}

function getLayoutKey(config) {
  if (config.mode === 'korean') return `korean:${els.presetSelect.value}`;
  return `custom:${config.width}x${config.height}:${config.cols}x${config.rows}`;
}

function makeTextItem(role, x, y, w, h, options = {}) {
  return {
    id: uid('text'),
    type: 'text',
    role,
    text: options.text || '',
    x,
    y,
    w,
    h,
    font: options.font || els.fontSelect.value,
    weight: options.weight || 900,
    align: options.align || 'center',
    color: options.color || null,
  };
}

function makePhotoItem(photoIndex, x, y, w, h) {
  return {
    id: uid('photo'),
    type: 'photo',
    photoIndex,
    x,
    y,
    w,
    h,
  };
}

function makeStickerItem(sticker, x, y, size) {
  return {
    id: uid('sticker'),
    type: 'sticker',
    sticker,
    x,
    y,
    w: size,
    h: size,
    font: 'Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif',
  };
}

function makeImageItem(src, x, y, w, h) {
  return {
    id: uid('image'),
    type: 'image',
    src,
    x,
    y,
    w,
    h,
  };
}

function makeLogoItem(x, y, w, h) {
  return {
    id: uid('logo'),
    type: 'logo',
    x,
    y,
    w,
    h,
  };
}

function createDefaultLayout(config) {
  const items = [];
  const font = els.fontSelect.value;

  if (config.layout === 'vertical') {
    items.push(makeTextItem('title', 0.08, 0.027, 0.84, 0.055, { font, weight: 950 }));
    items.push(makeTextItem('subtitle', 0.1, 0.082, 0.8, 0.035, { font, weight: 700 }));
    const top = 0.14;
    const gap = 0.018;
    const ph = 0.18;
    for (let i = 0; i < 4; i++) items.push(makePhotoItem(i, 0.095, top + i * (ph + gap), 0.81, ph));
    items.push(makeTextItem('note', 0.08, 0.93, 0.84, 0.04, { font, weight: 750 }));
    items.push(makeStickerItem('♡', 0.04, 0.01, 0.12));
    items.push(makeStickerItem('✦', 0.79, 0.88, 0.11));
    items.push(makeStickerItem('🎀', 0.72, 0.035, 0.13));
    items.push(makeLogoItem(0.73, 0.925, 0.13, 0.045));
    return items;
  }

  if (config.layout === 'double-strip') {
    const stripStarts = [0.03, 0.515];
    const stripW = 0.455;
    const innerX = 0.055;
    const photoW = 0.345;
    const photoH = 0.168;
    const top = 0.168;
    const gap = 0.019;
    stripStarts.forEach((sx) => {
      items.push(makeTextItem('title', sx + 0.035, 0.025, stripW - 0.07, 0.048, { font, weight: 950 }));
      items.push(makeTextItem('subtitle', sx + 0.045, 0.078, stripW - 0.09, 0.034, { font, weight: 700 }));
      for (let i = 0; i < 4; i++) items.push(makePhotoItem(i, sx + innerX, top + i * (photoH + gap), photoW, photoH));
      items.push(makeTextItem('note', sx + 0.03, 0.925, stripW - 0.06, 0.038, { font, weight: 750 }));
    });
    items.push(makeStickerItem('♡', 0.015, 0.01, 0.055));
    items.push(makeStickerItem('✨', 0.47, 0.89, 0.055));
    items.push(makeStickerItem('♡', 0.985 - 0.055, 0.01, 0.055));
    items.push(makeLogoItem(0.457, 0.925, 0.08, 0.045));
    return items;
  }

  if (config.layout === 'event-collage') {
    items.push(makePhotoItem(0, 0.07, 0.14, 0.53, 0.46));
    items.push(makePhotoItem(1, 0.07, 0.68, 0.25, 0.18));
    items.push(makePhotoItem(2, 0.37, 0.68, 0.25, 0.18));
    items.push(makePhotoItem(3, 0.67, 0.68, 0.25, 0.18));
    items.push(makeTextItem('title', 0.63, 0.18, 0.31, 0.12, { font: 'Georgia, serif', weight: 600 }));
    items.push(makeTextItem('subtitle', 0.64, 0.35, 0.29, 0.06, { font, weight: 700 }));
    items.push(makeTextItem('note', 0.64, 0.48, 0.29, 0.08, { font, weight: 650 }));
    items.push(makeStickerItem('✦', 0.88, 0.08, 0.045));
    items.push(makeStickerItem('♡', 0.03, 0.87, 0.045));
    items.push(makeLogoItem(0.81, 0.875, 0.12, 0.06));
    return items;
  }

  const cols = config.cols || 2;
  const rows = config.rows || 2;
  items.push(makeTextItem('title', 0.08, 0.035, 0.84, 0.06, { font, weight: 950 }));
  items.push(makeTextItem('subtitle', 0.1, 0.1, 0.8, 0.04, { font, weight: 700 }));
  const left = 0.075;
  const top = 0.17;
  const right = 0.075;
  const bottom = 0.105;
  const gap = 0.025;
  const photoW = (1 - left - right - gap * (cols - 1)) / cols;
  const photoH = (1 - top - bottom - gap * (rows - 1)) / rows;
  for (let i = 0; i < cols * rows; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    items.push(makePhotoItem(i, left + col * (photoW + gap), top + row * (photoH + gap), photoW, photoH));
  }
  items.push(makeTextItem('note', 0.08, 0.925, 0.84, 0.04, { font, weight: 750 }));
  items.push(makeStickerItem('✦', 0.035, 0.035, 0.075));
  items.push(makeStickerItem('♡', 0.9, 0.875, 0.07));
  items.push(makeLogoItem(0.82, 0.025, 0.11, 0.075));
  return items;
}

function ensureLayout(config) {
  const key = getLayoutKey(config);
  if (!state.layoutItems.length || state.currentLayoutKey !== key) {
    state.layoutItems = createDefaultLayout(config);
    state.currentLayoutKey = key;
    state.selectedId = null;
  }
}

function restoreDefaultPhotoSlots(config) {
  const defaults = createDefaultLayout(config);
  const defaultPhotos = defaults.filter(item => item.type === 'photo');
  const customItems = state.layoutItems.filter(item => item.type !== 'photo');
  const firstPhotoIndex = state.layoutItems.findIndex(item => item.type === 'photo');
  const insertIndex = firstPhotoIndex >= 0 ? firstPhotoIndex : customItems.length;
  state.layoutItems = [
    ...customItems.slice(0, insertIndex),
    ...defaultPhotos,
    ...customItems.slice(insertIndex),
  ];
  state.currentLayoutKey = getLayoutKey(config);
}

function resetLayoutForCurrentConfig() {
  const config = getConfig();
  state.layoutItems = createDefaultLayout(config);
  state.currentLayoutKey = getLayoutKey(config);
  state.selectedId = null;
  updateSelectedPanel();
  renderThumbs();
  renderOutput();
  saveSettings();
}

function roundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawImageCover(ctx, img, x, y, w, h) {
  const iw = img.videoWidth || img.width;
  const ih = img.videoHeight || img.height;
  if (!iw || !ih) return;
  const imgRatio = iw / ih;
  const boxRatio = w / h;
  let sx = 0, sy = 0, sw = iw, sh = ih;
  if (imgRatio > boxRatio) {
    sw = ih * boxRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / boxRatio;
    sy = (ih - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawImageContain(ctx, img, x, y, w, h) {
  const ratio = Math.min(w / img.width, h / img.height);
  const dw = img.width * ratio;
  const dh = img.height * ratio;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function loadImage(src) {
  if (state.imageCache.has(src)) return state.imageCache.get(src);
  const promise = new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
  state.imageCache.set(src, promise);
  return promise;
}

async function loadPhotoImages(required) {
  const placeholders = [];
  for (let i = 0; i < required; i++) {
    placeholders.push(state.photos[i] || makePlaceholder(i + 1));
  }
  return Promise.all(placeholders.map(loadImage));
}

function makePlaceholder(index) {
  const c = document.createElement('canvas');
  c.width = 900;
  c.height = 1200;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff5fa';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#ffd0e4';
  for (let y = 0; y < c.height; y += 80) {
    for (let x = 0; x < c.width; x += 80) {
      ctx.beginPath();
      ctx.arc(x + 20, y + 20, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#e84c93';
  ctx.font = '800 80px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Photo ${index}`, c.width / 2, c.height / 2 - 25);
  ctx.font = '500 36px system-ui, sans-serif';
  ctx.fillText('capture to replace', c.width / 2, c.height / 2 + 55);
  return c.toDataURL('image/png');
}

async function drawBackground(ctx, w, h) {
  const bg = els.bgColor.value;
  const accent = els.accentColor.value;
  const style = els.bgStyle.value || 'kpattern';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (style === 'image' && state.backgroundImage) {
    ctx.save();
    ctx.globalAlpha = clamp(Number(els.bgImageOpacity.value) || 1, 0.1, 1);
    const fit = els.bgImageFit.value || 'cover';
    if (fit === 'stretch') ctx.drawImage(state.backgroundImage, 0, 0, w, h);
    else if (fit === 'contain') drawImageContain(ctx, state.backgroundImage, 0, 0, w, h);
    else drawImageCover(ctx, state.backgroundImage, 0, 0, w, h);
    ctx.restore();
    return;
  }

  if (style === 'solid') return;

  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, bg);
  gradient.addColorStop(1, '#ffffff');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  ctx.globalAlpha = 0.18;
  ctx.fillStyle = accent;
  for (let i = 0; i < 34; i++) {
    const x = (Math.sin(i * 91.7) + 1) * 0.5 * w;
    const y = (Math.cos(i * 47.3) + 1) * 0.5 * h;
    const r = Math.max(8, Math.min(w, h) * (0.011 + (i % 4) * 0.004));
    if (i % 3 === 0) drawHeart(ctx, x, y, r);
    else if (i % 3 === 1) drawSparkle(ctx, x, y, r * 1.5);
    else {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawHeart(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size, -size * 0.25, -size * 0.55, -size, 0, -size * 0.45);
  ctx.bezierCurveTo(size * 0.55, -size, size, -size * 0.25, 0, size * 0.35);
  ctx.fill();
  ctx.restore();
}

function drawSparkle(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.25, -size * 0.25);
  ctx.lineTo(size, 0);
  ctx.lineTo(size * 0.25, size * 0.25);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.25, size * 0.25);
  ctx.lineTo(-size, 0);
  ctx.lineTo(-size * 0.25, -size * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function itemBounds(item, w, h) {
  return {
    x: item.x * w,
    y: item.y * h,
    w: item.w * w,
    h: item.h * h,
  };
}

function getRoleText(item) {
  if (item.role === 'title') return els.eventTitle.value.trim() || 'K-Style Memories';
  if (item.role === 'subtitle') return els.eventSubtitle.value.trim() || 'Save this moment';
  if (item.role === 'note') return els.bottomNote.value.trim() || '♡ thank you for celebrating with us ♡';
  return item.text || 'Text';
}

function drawTextInBox(ctx, text, x, y, w, h, item, config) {
  ctx.save();
  ctx.textAlign = item.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = item.color || (item.role === 'subtitle' ? els.accentColor.value : els.textColor.value);
  const baseSize = Math.max(11, Math.floor(h * (item.role === 'title' ? 0.72 : 0.62)));
  const font = item.font || els.fontSelect.value;
  let fontSize = baseSize;
  ctx.font = `${item.weight || 800} ${fontSize}px ${font}`;
  const maxWidth = w * 0.96;
  while (fontSize > 9 && ctx.measureText(text).width > maxWidth) {
    fontSize -= 2;
    ctx.font = `${item.weight || 800} ${fontSize}px ${font}`;
  }
  const tx = item.align === 'left' ? x : item.align === 'right' ? x + w : x + w / 2;
  ctx.fillText(text, tx, y + h / 2);
  ctx.restore();
}

function drawPhotoFrame(ctx, img, x, y, w, h, config) {
  const accent = els.accentColor.value;
  const frame = config.frameStyle || 'rounded';
  const min = Math.min(w, h);
  const radius = Math.max(6, min * 0.08);
  if (frame === 'none') {
    drawRoundedImage(ctx, img, x, y, w, h, Math.max(0, min * 0.02));
    return;
  }

  ctx.save();
  ctx.shadowColor = 'rgba(80, 35, 55, .16)';
  ctx.shadowBlur = Math.max(8, min * 0.06);
  ctx.shadowOffsetY = Math.max(4, min * 0.025);

  if (frame === 'circle') {
    const size = Math.min(w, h);
    const cx = x + w / 2;
    const cy = y + h / 2;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2 + min * 0.045, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(3, min * 0.025);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
    ctx.clip();
    drawImageCover(ctx, img, cx - size / 2, cy - size / 2, size, size);
    ctx.restore();
    return;
  }

  const pad = frame === 'polaroid' ? Math.max(10, min * 0.07) : Math.max(6, min * 0.035);
  const bottomPad = frame === 'polaroid' ? pad * 2.4 : pad;
  ctx.fillStyle = '#fff';
  roundedRect(ctx, x - pad, y - pad, w + pad * 2, h + pad + bottomPad, radius * 1.15);
  ctx.fill();
  ctx.strokeStyle = frame === 'soft' ? 'rgba(255,255,255,.85)' : accent;
  ctx.lineWidth = Math.max(3, min * 0.018);
  ctx.stroke();

  if (frame === 'soft') {
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = Math.max(8, min * 0.03);
    roundedRect(ctx, x - pad * 0.5, y - pad * 0.5, w + pad, h + pad, radius);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  drawRoundedImage(ctx, img, x, y, w, h, radius * 0.8);
  ctx.restore();
}

function drawRoundedImage(ctx, img, x, y, w, h, radius) {
  ctx.save();
  roundedRect(ctx, x, y, w, h, radius);
  ctx.clip();
  drawImageCover(ctx, img, x, y, w, h);
  ctx.restore();
}

async function drawItem(ctx, item, w, h, config, photoImages) {
  const b = itemBounds(item, w, h);

  if (item.type === 'photo') {
    const img = photoImages[item.photoIndex] || photoImages[0];
    drawPhotoFrame(ctx, img, b.x, b.y, b.w, b.h, config);
    return;
  }

  if (item.type === 'text') {
    drawTextInBox(ctx, getRoleText(item), b.x, b.y, b.w, b.h, item, config);
    return;
  }

  if (item.type === 'sticker') {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = item.color || els.accentColor.value;
    const size = Math.max(14, Math.min(b.w, b.h) * 0.88);
    ctx.font = `900 ${size}px ${item.font || 'Apple Color Emoji, Segoe UI Emoji, sans-serif'}`;
    ctx.fillText(item.sticker || '♡', b.x + b.w / 2, b.y + b.h / 2);
    ctx.restore();
    return;
  }

  if (item.type === 'image' && item.src) {
    try {
      const img = await loadImage(item.src);
      ctx.save();
      ctx.shadowColor = 'rgba(80, 35, 55, .12)';
      ctx.shadowBlur = Math.max(6, Math.min(b.w, b.h) * 0.04);
      drawImageContain(ctx, img, b.x, b.y, b.w, b.h);
      ctx.restore();
    } catch (err) {
      console.warn('Could not draw uploaded design', err);
    }
    return;
  }

  if (item.type === 'logo') {
    if (state.logo) {
      ctx.save();
      roundedRect(ctx, b.x, b.y, b.w, b.h, Math.min(b.w, b.h) * 0.18);
      ctx.clip();
      drawImageCover(ctx, state.logo, b.x, b.y, b.w, b.h);
      ctx.restore();
    } else {
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = els.accentColor.value;
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.004);
      roundedRect(ctx, b.x, b.y, b.w, b.h, Math.min(b.w, b.h) * 0.18);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawSelection(ctx, item, w, h) {
  if (!item) return;
  const b = itemBounds(item, w, h);
  const size = Math.max(18, Math.min(w, h) * 0.018);
  ctx.save();
  ctx.strokeStyle = '#222';
  ctx.fillStyle = '#fff';
  ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.003);
  ctx.setLineDash([12, 8]);
  ctx.strokeRect(b.x, b.y, b.w, b.h);
  ctx.setLineDash([]);
  ctx.fillRect(b.x + b.w - size / 2, b.y + b.h - size / 2, size, size);
  ctx.strokeRect(b.x + b.w - size / 2, b.y + b.h - size / 2, size, size);
  ctx.restore();
}

async function renderOutput(options = {}) {
  const { includeSelection = true, updateUi = true, save = true } = options;
  const renderId = ++state.renderId;
  const config = getConfig();
  ensureLayout(config);
  const canvas = els.outputCanvas;
  const ctx = canvas.getContext('2d');
  const w = Math.round(config.width * config.dpi);
  const h = Math.round(config.height * config.dpi);
  canvas.width = w;
  canvas.height = h;
  canvas.style.aspectRatio = `${w} / ${h}`;

  await drawBackground(ctx, w, h);

  const photoImages = await loadPhotoImages(config.photos);
  if (renderId !== state.renderId) return;

  for (const item of state.layoutItems) {
    await drawItem(ctx, item, w, h, config, photoImages);
    if (renderId !== state.renderId) return;
  }

  state.lastRenderedDataUrl = canvas.toDataURL('image/png');

  const selected = getSelectedItem();
  if (includeSelection && selected) drawSelection(ctx, selected, w, h);

  if (updateUi) {
    els.outputSize.textContent = `${config.label} • ${w}×${h}px • ${config.photos} photo${config.photos > 1 ? 's' : ''}`;
    els.downloadBtn.disabled = false;
    els.printBtn.disabled = false;
    updateSelectedPanel();
  }
  if (save) saveSettings();
}

async function renderLayoutToCanvas(targetCanvas, photoImages, configOverride = null) {
  const config = configOverride || getConfig();
  ensureLayout(config);
  const ctx = targetCanvas.getContext('2d', { alpha: false });
  const w = targetCanvas.width;
  const h = targetCanvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  await drawBackground(ctx, w, h);
  for (const item of state.layoutItems) {
    await drawItem(ctx, item, w, h, config, photoImages);
  }
}

function getVideoCanvasSize(config) {
  const printW = Math.round(config.width * config.dpi);
  const printH = Math.round(config.height * config.dpi);
  const maxSide = 1080;
  const scale = Math.min(1, maxSide / Math.max(printW, printH));
  const even = n => Math.max(2, Math.round(n / 2) * 2);
  return {
    width: even(printW * scale),
    height: even(printH * scale),
  };
}

function chooseVideoMimeType() {
  if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
  const candidates = [
    'video/mp4;codecs=h264',
    'video/mp4;codecs=avc1',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm'
  ];
  return candidates.find(type => MediaRecorder.isTypeSupported(type)) || '';
}

function videoExtensionFromMime(type) {
  return String(type || '').includes('mp4') ? 'mp4' : 'webm';
}

function setRecordingStatus(text) {
  els.recordingStatus.textContent = text;
}

function updateVideoDownloadButton() {
  els.downloadVideoBtn.disabled = !state.videoBlobUrl;
}

function clearTimelapseVideo() {
  if (state.videoBlobUrl) URL.revokeObjectURL(state.videoBlobUrl);
  state.videoBlob = null;
  state.videoBlobUrl = null;
  state.videoMimeType = '';
  state.isRecording = false;
  updateVideoDownloadButton();
}

async function createContinuousMotionRecorder(config) {
  if (!document.createElement('canvas').captureStream || !window.MediaRecorder) {
    throw new Error('MediaRecorder or canvas captureStream is unavailable.');
  }

  const size = getVideoCanvasSize(config);
  const videoCanvas = document.createElement('canvas');
  videoCanvas.width = size.width;
  videoCanvas.height = size.height;
  const ctx = videoCanvas.getContext('2d', { alpha: false });
  const fps = clampInt(Number(els.videoFps.value), 10, 30);
  const frameDelay = 1000 / fps;
  const mimeType = chooseVideoMimeType();
  const placeholders = [];
  for (let i = 0; i < config.photos; i++) placeholders[i] = await loadImage(makePlaceholder(i + 1));

  let activeIndex = 0;
  let stopped = false;
  let canceled = false;
  let frameNo = 0;

  async function composePhotoImages() {
    const liveCanvas = getLiveCameraFrameCanvas();
    const photoImages = [];
    for (let i = 0; i < config.photos; i++) {
      if (state.photos[i]) photoImages[i] = await loadImage(state.photos[i]);
      else if (i === activeIndex && liveCanvas) photoImages[i] = liveCanvas;
      else photoImages[i] = placeholders[i];
    }
    return photoImages;
  }

  async function renderRecordedFrame() {
    const photoImages = await composePhotoImages();
    await renderLayoutToCanvas(videoCanvas, photoImages, config);
    // A tiny nearly-invisible pixel change encourages mobile browsers to emit every frame.
    ctx.save();
    ctx.globalAlpha = 0.001;
    ctx.fillStyle = frameNo % 2 ? '#ffffff' : '#fdfdfd';
    ctx.fillRect(0, 0, 1, 1);
    ctx.restore();
    frameNo++;
  }

  await renderRecordedFrame();

  const stream = videoCanvas.captureStream(fps);
  const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
  const chunks = [];
  const stoppedEvent = new Promise(resolve => { recorder.onstop = resolve; });

  recorder.ondataavailable = event => {
    if (event.data && event.data.size > 0) chunks.push(event.data);
  };
  recorder.onerror = event => {
    console.error('Continuous video recorder error', event);
    setRecordingStatus('Video error');
  };

  recorder.start(100);
  recorder.pause();
  state.isRecording = true;
  updateVideoDownloadButton();

  const loopPromise = (async () => {
    while (!stopped) {
      await renderRecordedFrame();
      await wait(frameDelay);
    }
  })();

  async function stopAndSave() {
    stopped = true;
    await loopPromise;
    if (recorder.state !== 'inactive') {
      try { recorder.requestData(); } catch (err) { /* ignore */ }
      recorder.stop();
    }
    await stoppedEvent;
    stream.getTracks().forEach(track => track.stop());
    state.isRecording = false;

    if (canceled || !chunks.length) {
      setRecordingStatus(canceled ? 'Video canceled' : 'No video data');
      updateVideoDownloadButton();
      return;
    }

    const type = mimeType || chunks[0]?.type || 'video/webm';
    const blob = new Blob(chunks, { type });
    if (state.videoBlobUrl) URL.revokeObjectURL(state.videoBlobUrl);
    state.videoBlob = blob;
    state.videoBlobUrl = URL.createObjectURL(blob);
    state.videoMimeType = type;
    setRecordingStatus(`Ready: ${videoExtensionFromMime(type).toUpperCase()}`);
    updateVideoDownloadButton();
  }

  return {
    setActiveIndex(index) {
      activeIndex = index;
      if (index >= 0) setRecordingStatus(`Waiting for final 3s: slot ${index + 1}/${config.photos}`);
    },
    pauseCaptureWindow() {
      if (recorder.state === 'recording') recorder.pause();
    },
    resumeCaptureWindow() {
      if (recorder.state === 'paused') recorder.resume();
      if (activeIndex >= 0) setRecordingStatus(`Recording final 3s: slot ${activeIndex + 1}/${config.photos}`);
    },
    async finish() {
      activeIndex = -1;
      setRecordingStatus('Final frame captured…');
      const freezeSeconds = clamp(Number(els.finalHoldSeconds.value) || 0.8, 0, 3);
      await wait(freezeSeconds * 1000);
      await stopAndSave();
    },
    async cancel() {
      canceled = true;
      await stopAndSave();
    }
  };
}

async function buildTimelapseVideo(motionClips) {
  if (!motionClips?.length) return;
  if (!document.createElement('canvas').captureStream || !window.MediaRecorder) {
    setRecordingStatus('Unsupported browser');
    alert('Video export is not supported in this browser. Try Chrome, Edge, or Safari.');
    return;
  }

  const config = getConfig();
  ensureLayout(config);
  const size = getVideoCanvasSize(config);
  const videoCanvas = document.createElement('canvas');
  videoCanvas.width = size.width;
  videoCanvas.height = size.height;
  const ctx = videoCanvas.getContext('2d', { alpha: false });
  const fps = clampInt(Number(els.videoFps.value), 10, 30);
  const videoSeconds = clamp(Number(els.finalHoldSeconds.value) || 15, 3, 30);
  const finalStillSeconds = Math.min(1.2, Math.max(0.4, videoSeconds * 0.08));

  try {
    clearTimelapseVideo();
    state.isRecording = true;
    setRecordingStatus('Preparing motion strip…');

    const loadedClips = [];
    for (let i = 0; i < config.photos; i++) {
      const clip = motionClips[i] || [];
      const loaded = [];
      for (const dataUrl of clip) loaded.push(await loadImage(dataUrl));
      if (!loaded.length && state.photos[i]) loaded.push(await loadImage(state.photos[i]));
      if (!loaded.length) loaded.push(await loadImage(makePlaceholder(i + 1)));
      loadedClips[i] = loaded;
    }

    const finalPhotoImages = [];
    for (let i = 0; i < config.photos; i++) {
      if (state.photos[i]) finalPhotoImages[i] = await loadImage(state.photos[i]);
      else finalPhotoImages[i] = loadedClips[i][loadedClips[i].length - 1];
    }

    const stream = videoCanvas.captureStream(fps);
    const mimeType = chooseVideoMimeType();
    const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    const chunks = [];
    const stopped = new Promise(resolve => { recorder.onstop = resolve; });

    recorder.ondataavailable = event => {
      if (event.data && event.data.size > 0) chunks.push(event.data);
    };
    recorder.onerror = event => {
      console.error('Video recorder error', event);
      setRecordingStatus('Video error');
    };

    recorder.start(100);

    const totalFrames = Math.max(3, Math.round(videoSeconds * fps));
    const finalStillFrames = Math.round(finalStillSeconds * fps);
    const frameDelay = 1000 / fps;
    for (let frame = 0; frame < totalFrames; frame++) {
      setRecordingStatus(`Building ${Math.min(100, Math.round((frame + 1) / totalFrames * 100))}%`);
      const inFinalHold = frame >= totalFrames - finalStillFrames;
      const photoImages = inFinalHold
        ? finalPhotoImages
        : loadedClips.map((clip, photoIndex) => {
            if (!clip?.length) return finalPhotoImages[photoIndex];
            // Stagger each photo box slightly so the strip feels more alive, like Korean booth motion outputs.
            const offset = Math.round(photoIndex * clip.length * 0.18);
            return clip[(frame + offset) % clip.length];
          });

      await renderLayoutToCanvas(videoCanvas, photoImages, config);

      // Tiny invisible change keeps some mobile browsers emitting frames from captureStream.
      ctx.save();
      ctx.globalAlpha = 0.001;
      ctx.fillStyle = frame % 2 ? '#ffffff' : '#fdfdfd';
      ctx.fillRect(0, 0, 1, 1);
      ctx.restore();

      await wait(frameDelay);
    }

    if (recorder.state !== 'inactive') recorder.stop();
    await stopped;
    stream.getTracks().forEach(track => track.stop());

    const type = mimeType || chunks[0]?.type || 'video/webm';
    const blob = new Blob(chunks, { type });
    state.videoBlob = blob;
    state.videoBlobUrl = URL.createObjectURL(blob);
    state.videoMimeType = type;
    state.isRecording = false;
    setRecordingStatus(`Ready: ${videoExtensionFromMime(type).toUpperCase()}`);
    updateVideoDownloadButton();
  } catch (err) {
    console.error(err);
    state.isRecording = false;
    setRecordingStatus('Build failed');
    alert('The motion strip video could not be created in this browser. Try Chrome, Edge, or Safari.');
  }
}

function downloadTimelapseVideo() {
  if (!state.videoBlobUrl) return;
  const title = (els.eventTitle.value || 'soulshot-timelapse').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const ext = videoExtensionFromMime(state.videoMimeType);
  const link = document.createElement('a');
  link.href = state.videoBlobUrl;
  link.download = `${title || 'soulshot-timelapse'}-${Date.now()}.${ext}`;
  link.click();
}

function downloadPng() {
  if (!state.lastRenderedDataUrl) return;
  const title = (els.eventTitle.value || 'photobooth').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const link = document.createElement('a');
  link.href = state.lastRenderedDataUrl;
  link.download = `${title || 'photobooth'}-${Date.now()}.png`;
  link.click();
}

function printLayout() {
  if (!state.lastRenderedDataUrl) return;
  const config = getConfig();
  const win = window.open('', '_blank');
  if (!win) {
    alert('Popup was blocked. Allow popups or use Download PNG and print the file.');
    return;
  }
  const title = els.eventTitle.value || 'Photobooth Print';
  win.document.write(`<!doctype html><html><head><title>${escapeHtml(title)}</title><style>
    @page { size: ${config.width}in ${config.height}in; margin: 0; }
    html, body { margin: 0; background: #fff; }
    img { width: ${config.width}in; height: ${config.height}in; display: block; }
  </style></head><body><img src="${state.lastRenderedDataUrl}" alt="Photobooth layout"></body></html>`);
  win.document.close();
  win.focus();
  win.onload = () => win.print();
}

function escapeHtml(str) {
  return String(str).replace(/[&<>'"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[ch]));
}

function handleLogoUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      state.logoDataUrl = reader.result;
      state.logo = await loadImage(reader.result);
      renderOutput();
      saveSettings();
    } catch (err) {
      alert('Logo could not be loaded. Try a different image file.');
    }
  };
  reader.readAsDataURL(file);
}

function handleBackgroundUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      state.backgroundImageDataUrl = reader.result;
      state.backgroundImage = await loadImage(reader.result);
      els.bgStyle.value = 'image';
      renderOutput();
      saveSettings();
    } catch (err) {
      alert('Background/layout image could not be loaded. Try PNG, JPG, or SVG.');
    }
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function clearBackgroundImage() {
  state.backgroundImageDataUrl = null;
  state.backgroundImage = null;
  els.bgImageInput.value = '';
  if (els.bgStyle.value === 'image') els.bgStyle.value = 'kpattern';
  renderOutput();
  saveSettings();
}

function getSelectedItem() {
  return state.layoutItems.find(item => item.id === state.selectedId) || null;
}

function updateSelectedPanel() {
  const item = getSelectedItem();
  if (!item) {
    els.selectedInfo.textContent = 'Select an item on the preview canvas.';
    els.selectedText.disabled = true;
    els.selectedText.value = '';
    els.selectedPhotoIndex.disabled = true;
    els.selectedPhotoIndex.value = '';
    return;
  }
  const label = item.type === 'photo'
    ? `Photo slot ${item.photoIndex + 1}`
    : item.type === 'text'
      ? `Text: ${item.role || 'custom'}`
      : item.type === 'logo'
        ? 'Logo / event icon'
        : item.type === 'image'
          ? 'Uploaded design'
          : 'Sticker';
  els.selectedInfo.textContent = `Selected: ${label}`;

  if (item.type === 'text') {
    els.selectedText.disabled = false;
    els.selectedText.value = getRoleText(item);
  } else if (item.type === 'sticker') {
    els.selectedText.disabled = false;
    els.selectedText.value = item.sticker || '';
  } else {
    els.selectedText.disabled = true;
    els.selectedText.value = '';
  }

  if (item.type === 'photo') {
    els.selectedPhotoIndex.disabled = false;
    els.selectedPhotoIndex.max = getRequiredPhotoCount();
    els.selectedPhotoIndex.value = item.photoIndex + 1;
  } else {
    els.selectedPhotoIndex.disabled = true;
    els.selectedPhotoIndex.value = '';
  }
}

function addSticker(sticker) {
  state.layoutItems.push(makeStickerItem(sticker, 0.42, 0.42, state.mode === 'korean' ? 0.12 : 0.1));
  state.selectedId = state.layoutItems[state.layoutItems.length - 1].id;
  renderOutput();
  saveSettings();
}

function addPhotoSlot() {
  const config = getConfig();
  const existing = state.layoutItems.filter(item => item.type === 'photo');
  const nextIndex = existing.length % Math.max(1, config.photos);
  state.layoutItems.push(makePhotoItem(nextIndex, 0.35, 0.35, 0.28, 0.22));
  state.selectedId = state.layoutItems[state.layoutItems.length - 1].id;
  renderOutput();
  saveSettings();
}

function addCustomText() {
  state.layoutItems.push(makeTextItem(null, 0.25, 0.46, 0.5, 0.07, {
    text: 'Type here',
    font: els.fontSelect.value,
    weight: 850,
  }));
  state.selectedId = state.layoutItems[state.layoutItems.length - 1].id;
  renderOutput();
  saveSettings();
}

function handleStickerUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    const src = reader.result;
    try {
      await loadImage(src);
      state.layoutItems.push(makeImageItem(src, 0.36, 0.36, 0.25, 0.18));
      state.selectedId = state.layoutItems[state.layoutItems.length - 1].id;
      renderOutput();
      saveSettings();
    } catch (err) {
      alert('Design image could not be loaded. Try PNG, JPG, or SVG.');
    }
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function deleteSelected() {
  if (!state.selectedId) return;
  state.layoutItems = state.layoutItems.filter(item => item.id !== state.selectedId);
  state.selectedId = null;
  renderOutput();
  saveSettings();
}

function duplicateSelected() {
  const item = getSelectedItem();
  if (!item) return;
  const copy = JSON.parse(JSON.stringify(item));
  copy.id = uid(copy.type);
  copy.x = clamp(copy.x + 0.035, 0, 1 - copy.w);
  copy.y = clamp(copy.y + 0.035, 0, 1 - copy.h);
  state.layoutItems.push(copy);
  state.selectedId = copy.id;
  renderOutput();
  saveSettings();
}

function moveLayer(direction) {
  const index = state.layoutItems.findIndex(item => item.id === state.selectedId);
  if (index < 0) return;
  const newIndex = clamp(index + direction, 0, state.layoutItems.length - 1);
  if (newIndex === index) return;
  const [item] = state.layoutItems.splice(index, 1);
  state.layoutItems.splice(newIndex, 0, item);
  renderOutput();
  saveSettings();
}

function canvasPoint(event) {
  const rect = els.outputCanvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (els.outputCanvas.width / rect.width),
    y: (event.clientY - rect.top) * (els.outputCanvas.height / rect.height),
  };
}

function isInResizeHandle(point, item) {
  const b = itemBounds(item, els.outputCanvas.width, els.outputCanvas.height);
  const size = Math.max(18, Math.min(els.outputCanvas.width, els.outputCanvas.height) * 0.02);
  return point.x >= b.x + b.w - size && point.x <= b.x + b.w + size && point.y >= b.y + b.h - size && point.y <= b.y + b.h + size;
}

function isInsideItem(point, item) {
  const b = itemBounds(item, els.outputCanvas.width, els.outputCanvas.height);
  return point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h;
}

function hitTest(point) {
  for (let i = state.layoutItems.length - 1; i >= 0; i--) {
    const item = state.layoutItems[i];
    if (isInsideItem(point, item)) return item;
  }
  return null;
}

function pointerDown(event) {
  event.preventDefault();
  els.outputCanvas.focus();
  const point = canvasPoint(event);
  const hit = hitTest(point);
  if (!hit) {
    state.selectedId = null;
    state.interaction = null;
    updateSelectedPanel();
    renderOutput();
    return;
  }

  state.selectedId = hit.id;
  const b = itemBounds(hit, els.outputCanvas.width, els.outputCanvas.height);
  const mode = isInResizeHandle(point, hit) ? 'resize' : 'drag';
  state.interaction = {
    mode,
    id: hit.id,
    startPoint: point,
    start: { x: hit.x, y: hit.y, w: hit.w, h: hit.h },
    offset: { x: point.x - b.x, y: point.y - b.y },
  };
  updateSelectedPanel();
  renderOutput();
}

function pointerMove(event) {
  if (!state.interaction) return;
  event.preventDefault();
  const item = getSelectedItem();
  if (!item) return;
  const point = canvasPoint(event);
  const canvasW = els.outputCanvas.width;
  const canvasH = els.outputCanvas.height;
  const minW = item.type === 'text' ? 0.08 : 0.04;
  const minH = item.type === 'text' ? 0.025 : 0.04;

  if (state.interaction.mode === 'drag') {
    item.x = clamp((point.x - state.interaction.offset.x) / canvasW, 0, 1 - item.w);
    item.y = clamp((point.y - state.interaction.offset.y) / canvasH, 0, 1 - item.h);
  } else {
    const dx = (point.x - state.interaction.startPoint.x) / canvasW;
    const dy = (point.y - state.interaction.startPoint.y) / canvasH;
    item.w = clamp(state.interaction.start.w + dx, minW, 1 - item.x);
    item.h = clamp(state.interaction.start.h + dy, minH, 1 - item.y);
  }
  renderOutput();
}

function pointerUp() {
  if (!state.interaction) return;
  state.interaction = null;
  saveSettings();
}

function bindCanvasEditor() {
  els.outputCanvas.addEventListener('pointerdown', pointerDown);
  window.addEventListener('pointermove', pointerMove);
  window.addEventListener('pointerup', pointerUp);
  els.outputCanvas.addEventListener('keydown', (event) => {
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      deleteSelected();
    }
  });
}

function initInstallPrompt() {
  if (!els.installBtn) return;
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    state.installPromptEvent = event;
    els.installBtn.hidden = false;
  });

  els.installBtn.addEventListener('click', async () => {
    if (!state.installPromptEvent) return;
    state.installPromptEvent.prompt();
    await state.installPromptEvent.userChoice;
    state.installPromptEvent = null;
    els.installBtn.hidden = true;
  });
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js').catch(console.warn);
  }
}

function bindEvents() {
  els.startCameraBtn.addEventListener('click', () => startCamera(els.cameraSelect.value || undefined));
  els.cameraSelect.addEventListener('change', () => {
    if (els.cameraSelect.value) els.facingModeSelect.value = 'device';
    startCamera(els.cameraSelect.value);
    saveSettings();
  });
  els.facingModeSelect.addEventListener('change', () => {
    startCamera(els.cameraSelect.value || undefined);
    saveSettings();
  });
  els.mirrorToggle.addEventListener('change', updateMirrorPreview);
  els.nextStepBtn.addEventListener('click', () => goToStep('design'));
  els.startBoothBtn.addEventListener('click', startBoothSession);
  els.backToCameraBtn.addEventListener('click', () => goToStep('capture'));
  els.captureOneBtn.addEventListener('click', addPhoto);
  els.captureSequenceBtn.addEventListener('click', captureSequence);
  els.clearPhotosBtn.addEventListener('click', () => {
    state.photos = [];
    renderThumbs();
    renderOutput();
    saveSettings();
  });
  els.modeTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      applyModeUI();
      resetLayoutForCurrentConfig();
    });
  });

  [els.presetSelect, els.paperWidth, els.paperHeight, els.layoutCols, els.layoutRows].forEach(input => {
    input.addEventListener('change', resetLayoutForCurrentConfig);
  });

  [els.dpiSelect, els.frameStyle, els.bgStyle, els.bgColor, els.bgImageFit, els.bgImageOpacity, els.accentColor, els.textColor, els.eventTitle, els.eventSubtitle, els.bottomNote].forEach(input => {
    input.addEventListener('change', () => {
      renderOutput();
      saveSettings();
    });
    input.addEventListener('input', () => {
      if (['eventTitle', 'eventSubtitle', 'bottomNote'].includes(input.id)) renderOutput();
    });
  });

  els.fontSelect.addEventListener('change', () => {
    const selected = getSelectedItem();
    const targets = selected?.type === 'text' ? [selected] : state.layoutItems.filter(item => item.type === 'text');
    targets.forEach(item => { item.font = els.fontSelect.value; });
    renderOutput();
    saveSettings();
  });

  els.logoInput.addEventListener('change', handleLogoUpload);
  els.bgImageInput.addEventListener('change', handleBackgroundUpload);
  els.clearBgImageBtn.addEventListener('click', clearBackgroundImage);
  els.renderBtn.addEventListener('click', renderOutput);
  els.downloadBtn.addEventListener('click', downloadPng);
  els.printBtn.addEventListener('click', printLayout);
  els.downloadVideoBtn.addEventListener('click', downloadTimelapseVideo);
  [els.recordTimelapseToggle, els.videoFps, els.photoHoldSeconds, els.finalHoldSeconds].forEach(input => {
    input.addEventListener('change', saveSettings);
    input.addEventListener('input', saveSettings);
  });

  els.stickerTray.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-sticker]');
    if (!btn) return;
    addSticker(btn.dataset.sticker);
  });
  els.addTextBtn.addEventListener('click', addCustomText);
  els.addPhotoSlotBtn.addEventListener('click', addPhotoSlot);
  els.stickerInput.addEventListener('change', handleStickerUpload);
  els.resetLayoutBtn.addEventListener('click', resetLayoutForCurrentConfig);
  els.deleteElementBtn.addEventListener('click', deleteSelected);
  els.duplicateElementBtn.addEventListener('click', duplicateSelected);
  els.bringForwardBtn.addEventListener('click', () => moveLayer(1));
  els.sendBackwardBtn.addEventListener('click', () => moveLayer(-1));

  els.selectedText.addEventListener('input', () => {
    const item = getSelectedItem();
    if (!item) return;
    if (item.type === 'text') {
      if (item.role === 'title') els.eventTitle.value = els.selectedText.value;
      else if (item.role === 'subtitle') els.eventSubtitle.value = els.selectedText.value;
      else if (item.role === 'note') els.bottomNote.value = els.selectedText.value;
      else item.text = els.selectedText.value;
    } else if (item.type === 'sticker') {
      item.sticker = els.selectedText.value || '♡';
    }
    renderOutput();
    saveSettings();
  });

  els.selectedPhotoIndex.addEventListener('input', () => {
    const item = getSelectedItem();
    if (!item || item.type !== 'photo') return;
    const max = Math.max(1, getRequiredPhotoCount());
    item.photoIndex = clampInt(Number(els.selectedPhotoIndex.value), 1, max) - 1;
    renderOutput();
    saveSettings();
  });

  bindCanvasEditor();
}

async function init() {
  await restoreSettings();
  applyModeUI();
  renderThumbs();
  updateMirrorPreview();
  bindEvents();
  initInstallPrompt();
  registerServiceWorker();
  if (!els.outputCanvas.captureStream || !window.MediaRecorder) setRecordingStatus('Video unsupported');
  else setRecordingStatus(els.recordTimelapseToggle.checked ? 'Continuous video on' : 'Video off');
  updateVideoDownloadButton();
  renderOutput();
}

init();
