const canvas = document.querySelector(".fireworks");
const context = canvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const celebration = document.querySelector(".celebration");
const giftScene = document.querySelector(".gift-scene");
const anniversaryDialog = document.querySelector("#anniversary-dialog");
const photoDialog = document.querySelector("#photo-dialog");
const photoDialogImage = document.querySelector("#photo-detail-image");
const photoDialogTitle = document.querySelector("#photo-dialog-title");
const photoDialogDescription = document.querySelector("#photo-dialog-description");
const yearStage = document.querySelector("#year-stage");
const yearSix = document.querySelector("#year-six");
const dialogClose = document.querySelector(".dialog-close");
const photoDialogClose = document.querySelector(".photo-detail-close");
const muralPhotos = document.querySelectorAll(".mural-photo");
const particles = [];
const colors = ["#ff9dbf", "#ffd4e2", "#f6d89b", "#d9b5ff"];

let animationFrame = null;
let celebrationTimer = null;
let celebrationStarted = false;
let width = window.innerWidth;
let height = window.innerHeight;

function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function heartPoint(angle) {
  return {
    x: Math.sin(angle) ** 3,
    y: -(13 * Math.cos(angle) - 5 * Math.cos(2 * angle)
      - 2 * Math.cos(3 * angle) - Math.cos(4 * angle)) / 17,
  };
}

function launchHeartFirework(
  originX = width * (0.18 + Math.random() * 0.64),
  originY = height * (0.15 + Math.random() * 0.44),
  particleCount = 44,
) {
  const color = colors[Math.floor(Math.random() * colors.length)];

  for (let index = 0; index < particleCount && particles.length < 220; index += 1) {
    const point = heartPoint((Math.PI * 2 * index) / particleCount);
    const speed = 1.4 + Math.random() * (particleCount > 44 ? 3 : 2);
    particles.push({
      x: originX + point.x * 4,
      y: originY + point.y * 4,
      vx: point.x * speed,
      vy: point.y * speed,
      alpha: 1,
      color,
      size: 2 + Math.random() * 1.5,
    });
  }

  if (animationFrame === null) {
    animationFrame = window.requestAnimationFrame(animateFireworks);
  }
}

function drawHeart(particle) {
  const { x, y, size } = particle;
  context.beginPath();
  context.moveTo(x, y + size * 0.35);
  context.bezierCurveTo(
    x - size * 1.2, y - size * 0.35,
    x - size * 0.55, y - size * 1.15,
    x, y - size * 0.55,
  );
  context.bezierCurveTo(
    x + size * 0.55, y - size * 1.15,
    x + size * 1.2, y - size * 0.35,
    x, y + size * 0.35,
  );
  context.fill();
}

function animateFireworks() {
  context.clearRect(0, 0, width, height);

  for (let index = particles.length - 1; index >= 0; index -= 1) {
    const particle = particles[index];
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.012;
    particle.alpha -= 0.012;

    if (particle.alpha <= 0) {
      particles.splice(index, 1);
      continue;
    }

    context.globalAlpha = particle.alpha;
    context.fillStyle = particle.color;
    drawHeart(particle);
  }

  context.globalAlpha = 1;
  animationFrame = particles.length > 0
    ? window.requestAnimationFrame(animateFireworks)
    : null;
}

function revealRemainingWidgets() {
  celebration.classList.remove("is-building");
  celebration.classList.add("is-revealed");
}

function closeOnBackdrop(dialog, event) {
  if (event.target !== dialog) {
    return;
  }

  const bounds = dialog.getBoundingClientRect();
  const clickedOutside = event.clientX < bounds.left
    || event.clientX > bounds.right
    || event.clientY < bounds.top
    || event.clientY > bounds.bottom;
  if (clickedOutside) {
    dialog.close();
  }
}

giftScene.addEventListener("click", () => anniversaryDialog.showModal());
dialogClose.addEventListener("click", () => anniversaryDialog.close());
anniversaryDialog.addEventListener("click", (event) => {
  closeOnBackdrop(anniversaryDialog, event);
});
photoDialogClose.addEventListener("click", () => photoDialog.close());
photoDialog.addEventListener("click", (event) => {
  closeOnBackdrop(photoDialog, event);
});

muralPhotos.forEach((photo) => {
  photo.addEventListener("click", () => {
    const image = photo.querySelector("img");
    photoDialogImage.src = image.currentSrc;
    photoDialogImage.alt = image.alt;
    photoDialogTitle.textContent = photo.dataset.title;
    photoDialogDescription.textContent = photo.dataset.description;
    photoDialog.showModal();
  });
});

function celebrateNewYear() {
  if (document.hidden || celebrationStarted) {
    return;
  }

  celebrationStarted = true;
  if (reducedMotion.matches) {
    yearStage.classList.add("is-2027");
    yearStage.setAttribute("aria-label", "Año 2027");
    revealRemainingWidgets();
    return;
  }

  const digit = yearSix.getBoundingClientRect();
  yearStage.classList.add("is-exploding");
  launchHeartFirework(
    digit.left + digit.width / 2,
    digit.top + digit.height / 2,
    64,
  );

  window.setTimeout(() => {
    yearStage.classList.add("is-2027");
    yearStage.setAttribute("aria-label", "Año 2027");
    window.setTimeout(revealRemainingWidgets, 1800);
  }, 420);

  window.setTimeout(() => {
    if (!document.hidden && !reducedMotion.matches) {
      launchHeartFirework(width * 0.28, height * 0.25, 52);
    }
  }, 500);
  window.setTimeout(() => {
    if (!document.hidden && !reducedMotion.matches) {
      launchHeartFirework(width * 0.72, height * 0.22, 52);
    }
  }, 850);
}

function scheduleFireworks() {
  window.clearTimeout(celebrationTimer);

  if (document.hidden || reducedMotion.matches) {
    if (animationFrame !== null) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }
    particles.length = 0;
    context.clearRect(0, 0, width, height);
    return;
  }

  celebrationTimer = window.setTimeout(() => {
    launchHeartFirework();
    if (Math.random() > 0.55) {
      window.setTimeout(() => {
        if (!document.hidden && !reducedMotion.matches) launchHeartFirework();
      }, 220);
    }
    scheduleFireworks();
  }, 1600 + Math.random() * 1400);
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    celebrateNewYear();
  }
  scheduleFireworks();
});
reducedMotion.addEventListener("change", scheduleFireworks);
window.addEventListener("resize", resizeCanvas);

resizeCanvas();
if (reducedMotion.matches) {
  celebrateNewYear();
} else {
  window.setTimeout(celebrateNewYear, 1100);
}
scheduleFireworks();
