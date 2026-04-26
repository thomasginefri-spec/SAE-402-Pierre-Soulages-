(function () {
  const mobileToggle = document.querySelector("[data-mobile-toggle]");
  const mobileNav = document.querySelector("[data-mobile-nav]");
  const scrollPlayVideo = document.querySelector("[data-scroll-play]");

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener("click", function () {
      const expanded = mobileToggle.getAttribute("aria-expanded") === "true";
      mobileToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.classList.toggle("is-open", !expanded);
    });
  }

  if (scrollPlayVideo) {
    scrollPlayVideo.muted = true;

    const playWhenVisible = function () {
      const playPromise = scrollPlayVideo.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          return undefined;
        });
      }
    };

    if ("IntersectionObserver" in window) {
      const videoObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
            playWhenVisible();
            return;
          }

          scrollPlayVideo.pause();
        });
      }, {
        threshold: [0, 0.45, 0.7]
      });

      videoObserver.observe(scrollPlayVideo);
    } else {
      playWhenVisible();
    }
  }

  const customizer = document.querySelector("[data-customizer]");

  if (!customizer) {
    return;
  }

  const modelButtons = Array.from(document.querySelectorAll("[data-model]"));
  const materialButtons = Array.from(document.querySelectorAll("[data-material]"));
  const sizeButtons = Array.from(document.querySelectorAll("[data-size]"));
  const stage = document.querySelector("[data-stage]");
  const baseImage = document.querySelector("[data-base-image]");
  const revealImage = document.querySelector("[data-reveal-image]");
  const revealLayer = document.querySelector("[data-reveal-layer]");
  const logoStage = document.querySelector("[data-logo-stage]");
  const logoSource = document.querySelector("[data-logo-source]");
  const logoCanvas = document.querySelector("[data-logo-canvas]");
  const lightAura = document.querySelector("[data-light-aura]");
  const lightHandle = document.querySelector("[data-light-handle]");
  const hint = document.querySelector("[data-hint]");
  const toggleLight = document.querySelector("[data-toggle-light]");
  const beamSize = document.querySelector("[data-beam-size]");
  const beamPower = document.querySelector("[data-beam-power]");
  const beamSizeValue = document.querySelector("[data-beam-size-value]");
  const beamPowerValue = document.querySelector("[data-beam-power-value]");
  const modelName = document.querySelector("[data-model-name]");
  const modelDescription = document.querySelector("[data-model-description]");
  const selectedMaterialName = document.querySelector("[data-selected-material-name]");
  const controlsToggle = document.querySelector("[data-controls-toggle]");
  const controlsPanel = document.querySelector("[data-controls-panel]");
  const logoControls = document.querySelector("[data-logo-controls]");
  const materialSection = document.querySelector("[data-material-section]");
  const sizeSection = document.querySelector("[data-size-section]");
  const summarySection = document.querySelector("[data-summary-section]");
  const logoColorButtons = Array.from(document.querySelectorAll("[data-logo-color]"));
  const logoBrightness = document.querySelector("[data-logo-brightness]");
  const logoOpacity = document.querySelector("[data-logo-opacity]");
  const logoBrightnessValue = document.querySelector("[data-logo-brightness-value]");
  const logoOpacityValue = document.querySelector("[data-logo-opacity-value]");
  const envelopeMessageInput = document.querySelector("[data-envelope-message-input]");
  const envelopeMessagePreview = document.querySelector("[data-envelope-message-preview]");
  const envelopeMessageCount = document.querySelector("[data-envelope-message-count]");
  const envelopeSheet = document.querySelector("[data-envelope-sheet]");

  const models = {
    "outrenoir-texture": {
      type: "light",
      name: "Sweat Texture",
      baseImage: "images/vide.png",
      revealImage: "images/dos.png",
      price: 180,
      description: "Motif texture inspire des reliefs de Soulages. Les stries revelent un jeu d'ombre et de lumiere unique."
    },
    signature: {
      type: "light",
      name: "Sweat Signature",
      baseImage: "images/vide.png",
      revealImage: "images/hoodie-signature-back.png",
      price: 220,
      description: "La signature apparait sous la lumiere pour une piece collector plus expressive."
    },
    "script-logo": {
      type: "logo",
      name: "Enveloppe Signature",
      baseImage: "images/custom-logo-script.png",
      revealImage: "images/custom-logo-script.png",
      price: 240,
      description: "Enveloppe signature personnalisable. Choisissez la teinte du logo et ecrivez le texte a l'interieur."
    }
  };

  const materials = {
    coton: { name: "Coton bio", price: 0 },
    soie: { name: "Soie", price: 80 },
    cachemire: { name: "Cachemire", price: 150 },
    laine: { name: "Laine merinos", price: 60 },
    lin: { name: "Lin", price: 40 }
  };

  let currentModel = "outrenoir-texture";
  let currentMaterial = "coton";
  let currentSize = "M";
  let lightEnabled = true;
  let radius = Number(beamSize ? beamSize.value : 150);
  let intensity = Number(beamPower ? beamPower.value : 1);
  let lightX = 50;
  let lightY = 50;
  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;
  let activePointerId = null;
  let currentLogoColor = logoColorButtons[0] ? logoColorButtons[0].getAttribute("data-logo-color") : "#592315";
  let logoBrightnessLevel = Number(logoBrightness ? logoBrightness.value : 100);
  let logoOpacityLevel = Number(logoOpacity ? logoOpacity.value : 100);
  let envelopeMessage = envelopeMessageInput ? envelopeMessageInput.value.trim() : "Pour toi";
  let displayedLogoColor = currentLogoColor;
  let displayedBrightnessLevel = logoBrightnessLevel;
  let displayedOpacityLevel = logoOpacityLevel;
  let colorAnimationFrame = null;
  const logoBufferCanvas = document.createElement("canvas");
  const logoBufferContext = logoBufferCanvas.getContext("2d");

  function modelUsesLight() {
    return models[currentModel] && models[currentModel].type === "light";
  }

  function modelUsesLogoCustomizer() {
    return models[currentModel] && models[currentModel].type === "logo";
  }

  function setActive(buttons, key, attr) {
    buttons.forEach(function (button) {
      button.classList.toggle("is-active", button.getAttribute(attr) === key);
    });
  }

  function hexToRgb(hex) {
    const value = hex.replace("#", "");
    const normalized = value.length === 3
      ? value.split("").map(function (char) { return char + char; }).join("")
      : value;

    return {
      r: Number.parseInt(normalized.slice(0, 2), 16),
      g: Number.parseInt(normalized.slice(2, 4), 16),
      b: Number.parseInt(normalized.slice(4, 6), 16)
    };
  }

  function rgbToHex(color) {
    function toHex(channel) {
      return Math.max(0, Math.min(255, Math.round(channel))).toString(16).padStart(2, "0");
    }

    return "#" + toHex(color.r) + toHex(color.g) + toHex(color.b);
  }

  function interpolateNumber(from, to, progress) {
    return from + ((to - from) * progress);
  }

  function interpolateHexColor(fromHex, toHex, progress) {
    const from = hexToRgb(fromHex);
    const to = hexToRgb(toHex);

    return rgbToHex({
      r: interpolateNumber(from.r, to.r, progress),
      g: interpolateNumber(from.g, to.g, progress),
      b: interpolateNumber(from.b, to.b, progress)
    });
  }

  function updatePrice() {
    if (selectedMaterialName && modelUsesLogoCustomizer()) {
      selectedMaterialName.textContent = 'Message interieur : "' + (envelopeMessage || "Votre texte") + '"';
      return;
    }

    if (selectedMaterialName) {
      selectedMaterialName.textContent = materials[currentMaterial].name + " - Taille " + currentSize;
    }
  }

  function updateEnvelopeMessage() {
    const safeMessage = envelopeMessage && envelopeMessage.trim() ? envelopeMessage.trim() : "Votre texte";

    if (envelopeMessagePreview) {
      envelopeMessagePreview.textContent = safeMessage;
    }
    if (envelopeSheet) {
      envelopeSheet.classList.toggle("is-empty", !envelopeMessage || !envelopeMessage.trim());
    }
    if (envelopeMessageCount && envelopeMessageInput) {
      envelopeMessageCount.textContent = envelopeMessageInput.value.length + " / " + envelopeMessageInput.maxLength;
    }
    updatePrice();
  }

  function updateLogoValueLabels() {
    if (logoBrightnessValue) {
      logoBrightnessValue.textContent = logoBrightnessLevel + " %";
    }
    if (logoOpacityValue) {
      logoOpacityValue.textContent = logoOpacityLevel + " %";
    }
  }

  function renderLogoCustomizer() {
    if (!logoCanvas || !logoStage || !logoSource || !logoBufferContext || !modelUsesLogoCustomizer()) {
      return;
    }

    const stageRect = logoStage.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height || !logoSource.naturalWidth || !logoSource.naturalHeight) {
      return;
    }

    const devicePixelRatioValue = window.devicePixelRatio || 1;
    const canvasWidth = Math.max(1, Math.round(stageRect.width * devicePixelRatioValue));
    const canvasHeight = Math.max(1, Math.round(stageRect.height * devicePixelRatioValue));

    if (logoCanvas.width !== canvasWidth || logoCanvas.height !== canvasHeight) {
      logoCanvas.width = canvasWidth;
      logoCanvas.height = canvasHeight;
    }

    const context = logoCanvas.getContext("2d");
    if (!context) {
      return;
    }

    logoBufferCanvas.width = logoSource.naturalWidth;
    logoBufferCanvas.height = logoSource.naturalHeight;
    logoBufferContext.clearRect(0, 0, logoBufferCanvas.width, logoBufferCanvas.height);
    logoBufferContext.drawImage(logoSource, 0, 0);

    const imageData = logoBufferContext.getImageData(0, 0, logoBufferCanvas.width, logoBufferCanvas.height);
    const pixels = imageData.data;
    const color = hexToRgb(displayedLogoColor);
    const brightnessFactor = displayedBrightnessLevel / 100;
    const opacityFactor = displayedOpacityLevel / 100;
    const tinted = {
      r: Math.min(255, Math.round(color.r * brightnessFactor)),
      g: Math.min(255, Math.round(color.g * brightnessFactor)),
      b: Math.min(255, Math.round(color.b * brightnessFactor))
    };

    for (let index = 0; index < pixels.length; index += 4) {
      const alpha = pixels[index + 3] / 255;
      if (alpha === 0) {
        continue;
      }

      const luminance = (pixels[index] + pixels[index + 1] + pixels[index + 2]) / (255 * 3);
      const mask = Math.max(0, Math.min(1, (luminance - 0.12) / 0.88));
      if (mask <= 0) {
        continue;
      }

      const blend = mask * opacityFactor;
      pixels[index] = Math.round((pixels[index] * (1 - blend)) + (tinted.r * blend));
      pixels[index + 1] = Math.round((pixels[index + 1] * (1 - blend)) + (tinted.g * blend));
      pixels[index + 2] = Math.round((pixels[index + 2] * (1 - blend)) + (tinted.b * blend));
    }

    logoBufferContext.putImageData(imageData, 0, 0);

    const imageRatio = logoBufferCanvas.width / logoBufferCanvas.height;
    const stageRatio = stageRect.width / stageRect.height;
    let drawWidth = stageRect.width;
    let drawHeight = stageRect.height;

    if (imageRatio > stageRatio) {
      drawHeight = drawWidth / imageRatio;
    } else {
      drawWidth = drawHeight * imageRatio;
    }

    const drawX = (stageRect.width - drawWidth) / 2;
    const drawY = (stageRect.height - drawHeight) / 2;

    context.setTransform(devicePixelRatioValue, 0, 0, devicePixelRatioValue, 0, 0);
    context.clearRect(0, 0, stageRect.width, stageRect.height);
    context.drawImage(logoBufferCanvas, drawX, drawY, drawWidth, drawHeight);
    updateLogoValueLabels();
  }

  function animateLogoAppearance() {
    if (!modelUsesLogoCustomizer()) {
      displayedLogoColor = currentLogoColor;
      displayedBrightnessLevel = logoBrightnessLevel;
      displayedOpacityLevel = logoOpacityLevel;
      renderLogoCustomizer();
      return;
    }

    if (colorAnimationFrame) {
      window.cancelAnimationFrame(colorAnimationFrame);
    }

    const startColor = displayedLogoColor;
    const startBrightness = displayedBrightnessLevel;
    const startOpacity = displayedOpacityLevel;
    const targetColor = currentLogoColor;
    const targetBrightness = logoBrightnessLevel;
    const targetOpacity = logoOpacityLevel;
    const duration = 320;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const linearProgress = Math.min(1, elapsed / duration);
      const easedProgress = 1 - Math.pow(1 - linearProgress, 3);

      displayedLogoColor = interpolateHexColor(startColor, targetColor, easedProgress);
      displayedBrightnessLevel = interpolateNumber(startBrightness, targetBrightness, easedProgress);
      displayedOpacityLevel = interpolateNumber(startOpacity, targetOpacity, easedProgress);
      renderLogoCustomizer();

      if (linearProgress < 1) {
        colorAnimationFrame = window.requestAnimationFrame(step);
      } else {
        displayedLogoColor = targetColor;
        displayedBrightnessLevel = targetBrightness;
        displayedOpacityLevel = targetOpacity;
        colorAnimationFrame = null;
        renderLogoCustomizer();
      }
    }

    colorAnimationFrame = window.requestAnimationFrame(step);
  }

  function syncCustomizerMode() {
    const usesLogoCustomizer = modelUsesLogoCustomizer();
    const usesLight = modelUsesLight();

    if (logoStage) {
      logoStage.hidden = !usesLogoCustomizer;
    }
    if (baseImage) {
      baseImage.style.display = usesLogoCustomizer ? "none" : "block";
    }
    if (revealLayer) {
      revealLayer.style.display = usesLogoCustomizer ? "none" : "block";
    }
    if (controlsToggle) {
      controlsToggle.hidden = usesLogoCustomizer;
    }
    if (controlsPanel) {
      controlsPanel.hidden = usesLogoCustomizer;
      controlsPanel.classList.toggle("is-open", usesLight && !controlsPanel.hidden && controlsPanel.classList.contains("is-open"));
    }
    if (logoControls) {
      logoControls.hidden = !usesLogoCustomizer;
    }
    if (materialSection) {
      materialSection.hidden = usesLogoCustomizer;
    }
    if (sizeSection) {
      sizeSection.hidden = usesLogoCustomizer;
    }
    if (summarySection) {
      summarySection.hidden = false;
    }
    if (toggleLight) {
      toggleLight.disabled = !usesLight;
    }
    if (hint) {
      hint.textContent = usesLogoCustomizer ? "Ajustez la couleur du logo" : (dragging ? "Deplacez la lumiere" : "Glissez la lumiere");
      hint.style.opacity = usesLogoCustomizer || lightEnabled ? "1" : "0";
    }
    if (usesLogoCustomizer) {
      displayedLogoColor = currentLogoColor;
      displayedBrightnessLevel = logoBrightnessLevel;
      displayedOpacityLevel = logoOpacityLevel;
      renderLogoCustomizer();
    }
  }

  function applyLight() {
    if (!revealLayer || !lightAura || !lightHandle || !baseImage || !revealImage) {
      return;
    }

    if (!modelUsesLight()) {
      lightHandle.style.display = "none";
      revealLayer.style.opacity = "0";
      lightAura.style.opacity = "0";
      syncCustomizerMode();
      return;
    }

    lightHandle.style.display = lightEnabled ? "block" : "none";
    if (hint) {
      hint.textContent = dragging ? "Deplacez la lumiere" : "Glissez la lumiere";
      hint.style.opacity = lightEnabled ? "1" : "0";
    }

    baseImage.setAttribute("src", lightEnabled ? models[currentModel].baseImage : models[currentModel].revealImage);
    revealImage.setAttribute("src", models[currentModel].revealImage);

    if (!lightEnabled) {
      revealLayer.style.opacity = "0";
      lightAura.style.opacity = "0";
      return;
    }

    revealLayer.style.opacity = String(intensity);
    const mask = "radial-gradient(ellipse " + radius + "px " + Math.round(radius * 1.2) + "px at " + lightX + "% " + lightY + "%, black 0%, rgba(0,0,0," + Math.max(0.25, intensity * 0.82) + ") 42%, rgba(0,0,0," + Math.max(0.1, intensity * 0.3) + ") 72%, transparent 100%)";
    revealLayer.style.webkitMaskImage = mask;
    revealLayer.style.maskImage = mask;
    lightAura.style.opacity = "1";
    lightAura.style.background = "radial-gradient(ellipse " + Math.round(radius * 1.5) + "px " + Math.round(radius * 1.85) + "px at " + lightX + "% " + lightY + "%, rgba(255,255,255," + (0.07 * intensity) + ") 0%, transparent 100%)";
    lightHandle.style.left = lightX + "%";
    lightHandle.style.top = lightY + "%";

    const glow = lightHandle.querySelector(".light-glow");
    const ring = lightHandle.querySelector(".light-ring");

    if (glow) {
      glow.style.width = Math.round(radius * 2.8) + "px";
      glow.style.height = Math.round(radius * 2.8) + "px";
      glow.style.background = "radial-gradient(circle, rgba(255,255,255," + (0.05 * intensity) + "), transparent 70%)";
    }

    if (ring) {
      ring.style.width = Math.round(radius * 2) + "px";
      ring.style.height = Math.round(radius * 2) + "px";
      ring.style.boxShadow = "0 0 " + Math.round(80 * intensity) + "px " + Math.round(30 * intensity) + "px rgba(255,255,255," + (0.12 * intensity) + ")";
    }

    if (beamSizeValue) {
      beamSizeValue.textContent = radius + " px";
    }
    if (beamPowerValue) {
      beamPowerValue.textContent = Math.round(intensity * 100) + " %";
    }
  }

  function updateModel() {
    if (modelName) {
      modelName.textContent = models[currentModel].name;
    }
    if (modelDescription) {
      modelDescription.textContent = models[currentModel].description;
    }
    updatePrice();
    syncCustomizerMode();
    applyLight();
  }

  function calculatePosition(clientX, clientY) {
    if (!stage) {
      return;
    }
    const rect = stage.getBoundingClientRect();
    lightX = Math.max(0, Math.min(100, ((clientX - rect.left - offsetX) / rect.width) * 100));
    lightY = Math.max(0, Math.min(100, ((clientY - rect.top - offsetY) / rect.height) * 100));
    applyLight();
  }

  if (lightHandle && stage) {
    function startDrag(clientX, clientY, pointerId) {
      const handleRect = lightHandle.getBoundingClientRect();
      offsetX = clientX - handleRect.left - handleRect.width / 2;
      offsetY = clientY - handleRect.top - handleRect.height / 2;
      dragging = true;
      activePointerId = pointerId;
      applyLight();
    }

    function moveDrag(clientX, clientY) {
      if (!dragging || !lightEnabled) {
        return;
      }
      calculatePosition(clientX, clientY);
    }

    function stopDrag() {
      if (!dragging) {
        return;
      }
      dragging = false;
      activePointerId = null;
      applyLight();
    }

    lightHandle.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      lightHandle.setPointerCapture(event.pointerId);
      startDrag(event.clientX, event.clientY, event.pointerId);
    });

    lightHandle.addEventListener("pointermove", function (event) {
      if (activePointerId !== event.pointerId) {
        return;
      }
      moveDrag(event.clientX, event.clientY);
    });

    lightHandle.addEventListener("pointerup", function (event) {
      if (activePointerId === event.pointerId) {
        stopDrag();
      }
    });

    lightHandle.addEventListener("pointercancel", function (event) {
      if (activePointerId === event.pointerId) {
        stopDrag();
      }
    });

    stage.addEventListener("pointerdown", function (event) {
      if (!lightEnabled) {
        return;
      }
      const rect = stage.getBoundingClientRect();
      lightX = ((event.clientX - rect.left) / rect.width) * 100;
      lightY = ((event.clientY - rect.top) / rect.height) * 100;
      offsetX = 0;
      offsetY = 0;
      dragging = true;
      activePointerId = event.pointerId;
      applyLight();
      stage.setPointerCapture(event.pointerId);
    });

    stage.addEventListener("pointermove", function (event) {
      if (activePointerId !== event.pointerId) {
        return;
      }
      moveDrag(event.clientX, event.clientY);
    });

    stage.addEventListener("pointerup", function (event) {
      if (activePointerId === event.pointerId) {
        stopDrag();
      }
    });

    stage.addEventListener("pointercancel", function (event) {
      if (activePointerId === event.pointerId) {
        stopDrag();
      }
    });
  }

  modelButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      currentModel = button.getAttribute("data-model");
      setActive(modelButtons, currentModel, "data-model");
      updateModel();
    });
  });

  materialButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      currentMaterial = button.getAttribute("data-material");
      setActive(materialButtons, currentMaterial, "data-material");
      updatePrice();
    });
  });

  sizeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      currentSize = button.getAttribute("data-size");
      setActive(sizeButtons, currentSize, "data-size");
      updatePrice();
    });
  });

  if (toggleLight) {
    toggleLight.addEventListener("click", function () {
      lightEnabled = !lightEnabled;
      toggleLight.textContent = lightEnabled ? "Eclairage actif" : "Activer l'eclairage";
      toggleLight.classList.toggle("is-active", lightEnabled);
      applyLight();
    });
  }

  if (beamSize) {
    beamSize.addEventListener("input", function () {
      radius = Number(beamSize.value);
      applyLight();
    });
  }

  if (beamPower) {
    beamPower.addEventListener("input", function () {
      intensity = Number(beamPower.value);
      applyLight();
    });
  }

  if (controlsToggle && controlsPanel) {
    controlsToggle.addEventListener("click", function () {
      const isOpen = controlsPanel.classList.toggle("is-open");
      controlsToggle.setAttribute("aria-expanded", String(isOpen));
      controlsToggle.textContent = isOpen ? "Masquer reglages" : "Reglages lumiere";
    });
  }

  logoColorButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      currentLogoColor = button.getAttribute("data-logo-color");
      setActive(logoColorButtons, currentLogoColor, "data-logo-color");
      animateLogoAppearance();
    });
  });

  if (logoBrightness) {
    logoBrightness.addEventListener("input", function () {
      logoBrightnessLevel = Number(logoBrightness.value);
      animateLogoAppearance();
    });
  }

  if (logoOpacity) {
    logoOpacity.addEventListener("input", function () {
      logoOpacityLevel = Number(logoOpacity.value);
      animateLogoAppearance();
    });
  }

  if (envelopeMessageInput) {
    envelopeMessageInput.addEventListener("input", function () {
      envelopeMessage = envelopeMessageInput.value;
      updateEnvelopeMessage();
    });
  }

  if (logoSource) {
    if (logoSource.complete) {
      renderLogoCustomizer();
    } else {
      logoSource.addEventListener("load", renderLogoCustomizer);
    }
  }

  window.addEventListener("resize", function () {
    if (modelUsesLogoCustomizer()) {
      renderLogoCustomizer();
    }
  });

  setActive(modelButtons, currentModel, "data-model");
  setActive(materialButtons, currentMaterial, "data-material");
  setActive(sizeButtons, currentSize, "data-size");
  setActive(logoColorButtons, currentLogoColor, "data-logo-color");
  updateLogoValueLabels();
  updateEnvelopeMessage();
  updateModel();
})();
