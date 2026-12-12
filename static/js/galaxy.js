const canvas = document.querySelector("#galaxy");
const context = canvas.getContext("2d");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const universe = document.querySelector(".universe");
const homeScreen = document.querySelector(".home-screen");
const exploreGalaxyButton = document.querySelector(".home-screen__explore");
const homeButton = document.querySelector(".galaxy-home-button");
const labelsToggle = document.querySelector(".labels-toggle");
const blackHole = document.querySelector(".black-hole");
const experienceDialog = document.querySelector("#experience-dialog");
const experienceDialogClose = document.querySelector(".experience-dialog__close");
const spaceProbe = document.querySelector(".space-probe");
const contactDialog = document.querySelector("#contact-dialog");
const contactDialogClose = document.querySelector(".contact-dialog__close");
const shootingStar = document.querySelector(".shooting-star");
const futureGoalsDialog = document.querySelector("#future-goals-dialog");
const futureGoalsDialogClose = document.querySelector(".future-goals-dialog__close");
const solarSystem = document.querySelector(".solar-system");
const solarSystemFocus = document.querySelector(".solar-system-focus");
const solarSystemBackButton = document.querySelector(".solar-system-back");
const solarSystemModel = document.querySelector(".solar-system-model");
const solarShipMarker = document.querySelector(".solar-system-ship-marker");
const solarShip = document.querySelector(".solar-system-ship");
const solarShipDialog = document.querySelector("#solar-ship-dialog");
const solarShipDialogCloseButton = document.querySelector(".solar-project-panel__close");
const solarProjectTitle = document.querySelector("#solar-project-title");
const solarProjectDescription = document.querySelector("#solar-project-description");
const solarProjectImage = document.querySelector("#solar-project-image");
const solarProjectImageError = document.querySelector(".solar-project-gallery__error");
const solarProjectPreviousButton = document.querySelector(".solar-project-dialog__project-nav--previous");
const solarProjectNextButton = document.querySelector(".solar-project-dialog__project-nav--next");
const solarProjectImagePreviousButton = document.querySelector(".solar-project-gallery__nav--previous");
const solarProjectImageNextButton = document.querySelector(".solar-project-gallery__nav--next");
const solarDetailDialog = document.querySelector("#solar-detail-dialog");
const solarDetailTitle = document.querySelector("#solar-detail-title");
const solarDetailContent = document.querySelector("#solar-detail-content");
const solarDetailCloseButton = document.querySelector(".solar-detail-dialog__close");
const solarDetailTriggers = solarSystemFocus.querySelectorAll(
    ".solar-model__planet, .solar-system-model__sun",
);
const solarModelOrbits = Array.from(document.querySelectorAll(".solar-model__orbit"), (orbit, index) => ({
    element: orbit,
    planet: orbit.querySelector(".solar-model__planet"),
    period: Number(orbit.dataset.orbitPeriod),
    phase: index * Math.PI / 4,
}));
const solarProjects = [
    {
        templateId: "solar-project-1",
        images: [
            "static/images/projects/Project 1/AND gate.png",
            "static/images/projects/Project 1/OR gate.png",
            "static/images/projects/Project 1/NOT gate.png",
        ],
    },
    {
        templateId: "solar-project-2",
        images: [
            "static/images/projects/Project 2/Screenshot 2026-12-12 213254.png",
            "static/images/projects/Project 2/Screenshot 2026-12-12 213416.png",
            "static/images/projects/Project 2/Screenshot 2026-12-12 213520.png",
        ],
    },
    {
        templateId: "solar-project-3",
        images: [
            "static/images/projects/Project 3/Screenshot 2026-12-12 213625.png",
            "static/images/projects/Project 3/Screenshot 2026-12-12 213637.png",
        ],
    },
];
const skillStars = document.querySelectorAll(".skill-star");
const skillConstellations = document.querySelectorAll(".skill-constellation");
const constellationBackButton = document.querySelector(".skill-constellation-back");

const particleCount = 10000;
const armCount = 5;
const inclination = Math.PI / 3;
const foreshortening = Math.cos(inclination);
const solarShipSpeed = 60;
const solarShipInterceptWindow = 20;
const palette = [
    "#8060bb",
    "#a47bdf",
    "#c3a0f4",
    "#e1caff",
    "#f1e7ff",
    "#6c62a9",
];
const solarSystemColors = ["#ffe477", "#ff9a54", "#ff6868", "#83ee9c", "#ffbe63"];

let width = 0;
let height = 0;
let pixelRatio = 1;
let animationFrame = 0;
let solarModelAnimationFrame = 0;
let startTime = null;
let solarModelStartTime = null;
let activeConstellation = null;
let solarShipPosition = null;
let solarShipCurrentPlanet = 0;
let solarShipJourney = null;
let activeSolarProject = 0;
let activeSolarProjectImage = 0;

function setGalaxyInert(isInert) {
    for (const child of universe.children) {
        if (child !== homeScreen) {
            child.inert = isInert;
        }
    }
}

function enterGalaxy() {
    universe.classList.remove("is-home");
    homeScreen.hidden = true;
    setGalaxyInert(false);
    updateMotionPreference();
}

function returnHome() {
    if (universe.classList.contains("has-focused-solar-system")) {
        returnToGalaxy();
    }
    if (activeConstellation !== null) {
        returnToConstellations();
    }

    universe.classList.add("is-home");
    homeScreen.hidden = false;
    setGalaxyInert(true);
    updateMotionPreference();
}

function toggleLabels() {
    const labelsHidden = universe.classList.toggle("has-labels-hidden");
    labelsToggle.setAttribute("aria-pressed", String(labelsHidden));
    labelsToggle.textContent = labelsHidden ? "Show labels" : "Hide labels";
    labelsToggle.setAttribute("aria-label", labelsHidden ? "Show labels" : "Hide labels");
}

setGalaxyInert(true);

function randomGenerator(seed) {
    let value = seed;
    return () => {
        value = (value * 1664525 + 1013904223) % 4294967296;
        return value / 4294967296;
    };
}

function createParticles() {
    const random = randomGenerator(481516);
    return Array.from({ length: particleCount }, (_, index) => {
        const distance = Math.sqrt(random());
        const angle = (index % armCount) * (Math.PI * 2 / armCount)
            + distance * 6.4
            + (random() - 0.5) * (0.38 + distance * 0.72);
        const size = random() > 0.986 ? 1.35 + random() * 0.85 : 0.35 + random() * 0.85;

        return {
            distance,
            angle,
            size,
            color: Math.floor(random() * palette.length),
            speed: 0.14,
        };
    });
}

const particles = createParticles();
const solarSystemParticles = solarSystemColors.map((color, index) => ({
    distance: 0.432,
    angle: -Math.PI / 4 + (index - 2) * 0.035,
    size: 1.8 + randomGenerator(90210 + index)() * 0.6,
    color,
    speed: 0.14,
}));

function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    if (motionPreference.matches) {
        drawGalaxy(0);
    }
}

function drawGalaxy(time) {
    context.clearRect(0, 0, width, height);

    const centerX = width * 0.5;
    const centerY = height * 0.5;
    const radius = Math.min(width * 0.66, height * 0.66);
    const elapsed = time / 1000;

    for (let colorIndex = 0; colorIndex < palette.length; colorIndex += 1) {
        context.beginPath();
        context.fillStyle = palette[colorIndex];
        context.globalAlpha = 0.82;

        for (const particle of particles) {
            if (particle.color !== colorIndex) {
                continue;
            }

            const angle = particle.angle + elapsed * particle.speed;
            const distance = particle.distance * radius;
            const x = centerX + Math.cos(angle) * distance;
            const y = centerY + Math.sin(angle) * distance * foreshortening;
            context.moveTo(x + particle.size, y);
            context.arc(x, y, particle.size, 0, Math.PI * 2);
        }

        context.fill();
    }

    context.globalAlpha = 1;
    let labelX = centerX;
    let labelY = centerY;
    const labelAnchorIndex = Math.floor(solarSystemParticles.length / 2);

    solarSystemParticles.forEach((particle, index) => {
        const angle = particle.angle + elapsed * particle.speed;
        const distance = particle.distance * radius;
        const x = centerX + Math.cos(angle) * distance;
        const y = centerY + Math.sin(angle) * distance * foreshortening;

        context.beginPath();
        context.fillStyle = particle.color;
        context.globalAlpha = 0.96;
        context.arc(x, y, particle.size, 0, Math.PI * 2);
        context.fill();

        if (index === labelAnchorIndex) {
            labelX = x;
            labelY = y;
        }
    });

    context.globalAlpha = 1;
    solarSystem.style.left = `${labelX + 5}px`;
    solarSystem.style.top = `${labelY + 12}px`;
}

function calculatePlanetPosition(orbit, elapsed) {
    const angle = orbit.phase + elapsed * (Math.PI * 2 / orbit.period);
    const left = 50 + Math.cos(angle) * 50;
    const top = 50 + Math.sin(angle) * 50;

    return {
        x: solarSystemModel.clientWidth / 2 + Math.cos(angle) * orbit.element.clientWidth / 2,
        y: solarSystemModel.clientHeight / 2 + Math.sin(angle) * orbit.element.clientHeight / 2,
        left,
        top,
    };
}

function findSolarShipInterceptTime(shipPosition, targetOrbit, elapsed) {
    const remainingDistance = (flightTime) => {
        const target = calculatePlanetPosition(targetOrbit, elapsed + flightTime);
        return Math.hypot(target.x - shipPosition.x, target.y - shipPosition.y)
            - solarShipSpeed * flightTime;
    };
    const step = 0.05;
    let lowerBound = 0;

    for (let upperBound = step; upperBound <= solarShipInterceptWindow; upperBound += step) {
        if (remainingDistance(upperBound) > 0) {
            lowerBound = upperBound;
            continue;
        }

        let lower = lowerBound;
        let upper = upperBound;
        for (let iteration = 0; iteration < 24; iteration += 1) {
            const midpoint = (lower + upper) / 2;
            if (remainingDistance(midpoint) > 0) {
                lower = midpoint;
            } else {
                upper = midpoint;
            }
        }
        return upper;
    }

    throw new Error("Unable to calculate a solar-system ship intercept.");
}

function planSolarShipJourney(elapsed) {
    const targetIndex = (solarShipCurrentPlanet + 1) % solarModelOrbits.length;
    const targetOrbit = solarModelOrbits[targetIndex];
    const flightTime = findSolarShipInterceptTime(solarShipPosition, targetOrbit, elapsed);
    const interceptPosition = calculatePlanetPosition(targetOrbit, elapsed + flightTime);

    solarShipJourney = {
        start: { ...solarShipPosition },
        target: interceptPosition,
        departureTime: elapsed,
        flightTime,
        targetIndex,
    };
}

function positionSolarShip(position, directionX, directionY) {
    const rotation = Math.atan2(directionY, directionX) * 180 / Math.PI + 90;
    solarShipMarker.style.left = `${position.x}px`;
    solarShipMarker.style.top = `${position.y}px`;
    solarShip.style.setProperty("--ship-angle", `${rotation}deg`);
}

function updateSolarShip(elapsed, planetPositions) {
    if (solarShipPosition === null) {
        solarShipPosition = { ...planetPositions[solarShipCurrentPlanet] };
    }

    if (motionPreference.matches) {
        solarShipJourney = null;
        solarShipPosition = { ...planetPositions[solarShipCurrentPlanet] };
        positionSolarShip(solarShipPosition, 0, -1);
        return;
    }

    if (solarShipJourney === null) {
        planSolarShipJourney(elapsed);
    }

    let journey = solarShipJourney;
    const progress = Math.min(1, Math.max(0, (elapsed - journey.departureTime) / journey.flightTime));
    let position = {
        x: journey.start.x + (journey.target.x - journey.start.x) * progress,
        y: journey.start.y + (journey.target.y - journey.start.y) * progress,
    };

    if (progress === 1) {
        solarShipCurrentPlanet = journey.targetIndex;
        solarShipPosition = { ...planetPositions[solarShipCurrentPlanet] };
        solarShipJourney = null;
        planSolarShipJourney(elapsed);
        journey = solarShipJourney;
        position = solarShipPosition;
    } else {
        solarShipPosition = position;
    }

    positionSolarShip(
        position,
        journey.target.x - journey.start.x,
        journey.target.y - journey.start.y,
    );
}

function drawSolarSystem(elapsed) {
    const planetPositions = solarModelOrbits.map((orbit) => {
        const position = calculatePlanetPosition(orbit, elapsed);
        orbit.planet.style.left = `${position.left}%`;
        orbit.planet.style.top = `${position.top}%`;
        return position;
    });

    updateSolarShip(elapsed, planetPositions);
}

function animateSolarSystem(time) {
    if (solarModelStartTime === null) {
        solarModelStartTime = time;
    }

    drawSolarSystem((time - solarModelStartTime) / 1000);
    solarModelAnimationFrame = window.requestAnimationFrame(animateSolarSystem);
}

function animate(time) {
    if (startTime === null) {
        startTime = time;
    }
    drawGalaxy(time - startTime);
    animationFrame = window.requestAnimationFrame(animate);
}

function updateMotionPreference() {
    window.cancelAnimationFrame(animationFrame);
    window.cancelAnimationFrame(solarModelAnimationFrame);
    if (universe.classList.contains("has-focused-solar-system")) {
        if (motionPreference.matches) {
            drawGalaxy(0);
            resetSolarShip();
            drawSolarSystem(0);
            return;
        }

        solarModelStartTime = null;
        solarModelAnimationFrame = window.requestAnimationFrame(animateSolarSystem);
        return;
    }

    if (motionPreference.matches) {
        drawGalaxy(0);
        return;
    }

    startTime = null;
    animationFrame = window.requestAnimationFrame(animate);
}

window.addEventListener("resize", resizeCanvas);
motionPreference.addEventListener("change", updateMotionPreference);
resizeCanvas();
updateMotionPreference();

exploreGalaxyButton.addEventListener("click", enterGalaxy);
homeButton.addEventListener("click", returnHome);
labelsToggle.addEventListener("click", toggleLabels);
blackHole.addEventListener("click", () => experienceDialog.showModal());
experienceDialogClose.addEventListener("click", () => experienceDialog.close());
spaceProbe.addEventListener("click", () => contactDialog.showModal());
contactDialogClose.addEventListener("click", () => contactDialog.close());
shootingStar.addEventListener("click", () => futureGoalsDialog.showModal());
futureGoalsDialogClose.addEventListener("click", () => futureGoalsDialog.close());
experienceDialog.addEventListener("click", (event) => {
    if (event.target === experienceDialog) {
        experienceDialog.close();
    }
});
contactDialog.addEventListener("click", (event) => {
    if (event.target === contactDialog) {
        contactDialog.close();
    }
});
futureGoalsDialog.addEventListener("click", (event) => {
    if (event.target === futureGoalsDialog) {
        futureGoalsDialog.close();
    }
});
document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
        return;
    }

    if (solarDetailDialog.open) {
        event.preventDefault();
        solarDetailDialog.close();
    } else if (solarShipDialog.open) {
        event.preventDefault();
        solarShipDialog.close();
    } else if (futureGoalsDialog.open) {
        event.preventDefault();
        futureGoalsDialog.close();
    } else if (experienceDialog.open) {
        event.preventDefault();
        experienceDialog.close();
    } else if (contactDialog.open) {
        event.preventDefault();
        contactDialog.close();
    } else if (universe.classList.contains("has-focused-solar-system")) {
        event.preventDefault();
        returnToGalaxy();
    } else if (activeConstellation !== null) {
        event.preventDefault();
        returnToConstellations();
    }
});

function focusSolarSystem() {
    resetSolarShip();
    universe.classList.add("has-focused-solar-system");
    solarSystem.setAttribute("aria-expanded", "true");
    solarSystem.disabled = true;
    solarSystemFocus.setAttribute("aria-hidden", "false");
    solarSystemBackButton.hidden = false;
    updateMotionPreference();
}

function returnToGalaxy() {
    universe.classList.remove("has-focused-solar-system");
    solarSystem.setAttribute("aria-expanded", "false");
    solarSystem.disabled = false;
    solarSystemFocus.setAttribute("aria-hidden", "true");
    solarSystemBackButton.hidden = true;
    updateMotionPreference();
}

solarSystem.addEventListener("click", focusSolarSystem);
solarSystemBackButton.addEventListener("click", returnToGalaxy);

function resetSolarShip() {
    solarShipPosition = null;
    solarShipCurrentPlanet = 0;
    solarShipJourney = null;
}

function openSolarDetail(trigger) {
    const template = document.querySelector(`#solar-detail-${trigger.dataset.detailId}`);
    if (!(template instanceof HTMLTemplateElement)) {
        throw new Error(`Missing solar-system detail template: ${trigger.dataset.detailId}`);
    }

    solarDetailTitle.textContent = trigger.dataset.detailTitle;
    solarDetailContent.replaceChildren(template.content.cloneNode(true));
    solarDetailDialog.dataset.theme = trigger.dataset.detailTheme;
    solarDetailDialog.showModal();
}

function showSolarProjectImage(index) {
    const project = solarProjects[activeSolarProject];
    activeSolarProjectImage = (index + project.images.length) % project.images.length;
    solarProjectImageError.hidden = true;
    solarProjectImage.hidden = false;
    solarProjectImage.src = project.images[activeSolarProjectImage];
}

function renderSolarProject() {
    const project = solarProjects[activeSolarProject];
    const template = document.getElementById(project.templateId);
    if (!(template instanceof HTMLTemplateElement)) {
        throw new Error(`Missing project description template: ${project.templateId}`);
    }

    solarProjectTitle.textContent = `Project ${activeSolarProject + 1}`;
    solarProjectDescription.replaceChildren(template.content.cloneNode(true));
    showSolarProjectImage(0);
}

function changeSolarProject(offset) {
    activeSolarProject = (activeSolarProject + offset + solarProjects.length) % solarProjects.length;
    renderSolarProject();
}

function openSolarProjects() {
    activeSolarProject = 0;
    renderSolarProject();
    solarShipDialog.showModal();
}

for (const trigger of solarDetailTriggers) {
    trigger.addEventListener("click", () => openSolarDetail(trigger));
}

solarDetailCloseButton.addEventListener("click", () => solarDetailDialog.close());
solarDetailDialog.addEventListener("click", (event) => {
    if (event.target === solarDetailDialog) {
        solarDetailDialog.close();
    }
});

solarShip.addEventListener("click", openSolarProjects);
solarShipDialogCloseButton.addEventListener("click", () => solarShipDialog.close());
solarShipDialog.addEventListener("click", (event) => {
    if (event.target === solarShipDialog) {
        solarShipDialog.close();
    }
});
solarProjectPreviousButton.addEventListener("click", () => changeSolarProject(-1));
solarProjectNextButton.addEventListener("click", () => changeSolarProject(1));
solarProjectImagePreviousButton.addEventListener("click", () => {
    showSolarProjectImage(activeSolarProjectImage - 1);
});
solarProjectImageNextButton.addEventListener("click", () => {
    showSolarProjectImage(activeSolarProjectImage + 1);
});
solarProjectImage.addEventListener("error", () => {
    solarProjectImage.hidden = true;
    solarProjectImageError.hidden = false;
});
solarProjectImage.addEventListener("load", () => {
    solarProjectImage.hidden = false;
    solarProjectImageError.hidden = true;
});

function updateSkillHighlight() {
    const activeSkillStar = document.querySelector(
        ".skill-star:not(:disabled):hover, .skill-star:not(:disabled):focus",
    );
    universe.classList.toggle("has-active-skill", activeSkillStar !== null);
}

function returnToConstellations() {
    if (activeConstellation === null) {
        return;
    }

    const previousSelectButton = activeConstellation.querySelector(".skill-constellation__select");
    activeConstellation = null;
    universe.classList.remove("has-focused-constellation", "has-active-skill");
    constellationBackButton.hidden = true;

    for (const constellation of skillConstellations) {
        constellation.classList.remove("is-selected");
        constellation.setAttribute("aria-hidden", "false");
        constellation.querySelector(".skill-constellation__select").disabled = false;
        constellation.querySelector(".skill-constellation__select").setAttribute("aria-expanded", "false");
    }

    for (const skillStar of skillStars) {
        skillStar.disabled = true;
    }

    previousSelectButton.focus();
}

function focusConstellation(selectedConstellation) {
    activeConstellation = selectedConstellation;
    universe.classList.add("has-focused-constellation");
    constellationBackButton.hidden = false;

    for (const constellation of skillConstellations) {
        const isSelected = constellation === selectedConstellation;
        const selectButton = constellation.querySelector(".skill-constellation__select");
        constellation.classList.toggle("is-selected", isSelected);
        constellation.setAttribute("aria-hidden", String(!isSelected));
        selectButton.disabled = true;
        selectButton.setAttribute("aria-expanded", String(isSelected));
    }

    for (const skillStar of skillStars) {
        skillStar.disabled = !selectedConstellation.contains(skillStar);
    }

    constellationBackButton.focus();
    updateSkillHighlight();
}

for (const constellation of skillConstellations) {
    const selectButton = constellation.querySelector(".skill-constellation__select");
    selectButton.addEventListener("click", () => focusConstellation(constellation));
}

for (const skillStar of skillStars) {
    skillStar.disabled = true;
}

constellationBackButton.addEventListener("click", returnToConstellations);

for (const skillStar of skillStars) {
    skillStar.addEventListener("pointerenter", updateSkillHighlight);
    skillStar.addEventListener("pointerleave", updateSkillHighlight);
    skillStar.addEventListener("focus", updateSkillHighlight);
    skillStar.addEventListener("blur", updateSkillHighlight);
}
