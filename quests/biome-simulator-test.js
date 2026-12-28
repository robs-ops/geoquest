/* ==================================================
   GEOQUEST · BIOME SIMULATOR
   COMPLETE REPLACEMENT · VERSION 2
   PART 1 OF 3

   Includes:
   - Faster frog platformer
   - Moving desert beetles
   - Hare energy-berry power-ups
   - Screen-fitting desktop layout
   - Sequential saved rounds
   ================================================== */

(() => {
    "use strict";

    const $ = (selector) =>
        document.querySelector(selector);

    const $$ = (selector) =>
        [...document.querySelectorAll(selector)];

    const canvas = $("#gameCanvas");
    const ctx = canvas.getContext("2d");

    const WIDTH = 1200;
    const HEIGHT = 800;
    const ROUND_SECONDS = 120;

    /*
       Same save key so completed rounds from the
       previous test are retained.
    */
    const STORAGE_KEY =
    new URLSearchParams(
        window.location.search
    ).get("integration") === "quest6"
        ? "geoquest-biome-simulator-quest6-v1"
        : "geoquest-biome-simulator-test-v1";

    const ASSET_ROOT =
        "../images/biome-battles-assets/simulator/";

    const ASSET_FILES = {
        frog: "Frog-Player.png",
        fennec: "Fennec-Player.png",
        hare: "Arctic-Hare-Player.png",

        pond: "Rainforest-Pond-Background.png",
        pad: "Lily-Pad-Platform.png",
        log: "Floating-Log-Platform.png",

        desert: "Desert-Terrain-Background.png",
        shelter: "Desert-Rock-Shelter.png",
        burrow: "Fennec-Burrow.png",

        tundra: "Tundra-Terrain-Background.png",
        rock: "Tundra-Rock-Obstacle.png",
        shrub: "Tundra-Shrub-Obstacle.png"
    };

    const images = {};

    const DIFFICULTIES = {
        guided: {
            speed: 0.82,
            platformScale: 1.2,
            heatRate: 0.8,
            stormRate: 0.78
        },

        standard: {
            speed: 1,
            platformScale: 1,
            heatRate: 1,
            stormRate: 1
        },

        expert: {
            speed: 1.16,
            platformScale: 0.9,
            heatRate: 1.16,
            stormRate: 1.15
        }
    };

    const ROUND_INFO = [
        {
            label: "Environment A",
            title: "Across the flooded forest",
            objective: "Keep ahead of the rising water",

            description:
                "Aim your jumps and land on leaves or logs. " +
                "Collect insects when it is safe. The water " +
                "moves faster as the round continues.",

            controls:
                "<p><kbd>←</kbd> <kbd>→</kbd> or " +
                "<kbd>A</kbd> <kbd>D</kbd>: aim.</p>" +
                "<p>Hold <kbd>Space</kbd> to charge. " +
                "Release to jump.</p>" +
                "<p>A longer charge gives a longer leap. " +
                "The marker shows your landing point—it " +
                "does not choose a safe platform for you.</p>" +
                "<p>Later, some logs move and some leaves " +
                "sink after you land.</p>",

            resource: "Lead over water",
            biome: "Tropical rainforest"
        },

        {
            label: "Environment B",
            title: "The heat of the hunt",
            objective: "Catch food and return home",

            description:
                "Chase wandering beetles and carry them back " +
                "to your burrow. Deliver at least six before " +
                "time ends. Visit shaded shelters to cool down.",

            controls:
                "<p><kbd>↑</kbd> <kbd>←</kbd> " +
                "<kbd>↓</kbd> <kbd>→</kbd> or " +
                "<kbd>W</kbd><kbd>A</kbd>" +
                "<kbd>S</kbd><kbd>D</kbd>: move.</p>" +
                "<p>Beetles scurry away when you approach. " +
                "Move close to catch them.</p>" +
                "<p>Carry up to three. Enter your burrow " +
                "to deliver them.</p>" +
                "<p>Rest in a shelter’s shaded entrance " +
                "to lower your heat.</p>",

            resource: "Body heat",
            biome: "Hot desert"
        },

        {
            label: "Environment C",
            title: "Outrun the whiteout",
            objective: "Stay ahead of the storm",

            description:
                "Steer downhill between rocks and shrubs. " +
                "Collect golden energy berries for points, " +
                "more storm distance and temporary protection " +
                "against collision slowdown.",

            controls:
                "<p><kbd>←</kbd> <kbd>→</kbd> or " +
                "<kbd>A</kbd> <kbd>D</kbd>: steer.</p>" +
                "<p>Press <kbd>Space</kbd> to jump " +
                "over low shrubs. Dodge rocks.</p>" +
                "<p>Golden berries give +100 points, " +
                "restore your lead and protect your " +
                "momentum for four seconds.</p>" +
                "<p>Berries are an arcade power-up. " +
                "They do not instantly speed up real hares.</p>",

            resource: "Lead over storm",
            biome: "Arctic tundra"
        }
    ];

    function emptyProgress() {
        return {
            version: 1,
            difficulty: "standard",
            rounds: [null, null, null]
        };
    }

    function readProgress() {
        try {
            const saved = JSON.parse(
                localStorage.getItem(STORAGE_KEY)
            );

            if (
                !saved ||
                saved.version !== 1 ||
                !Array.isArray(saved.rounds) ||
                saved.rounds.length !== 3
            ) {
                return emptyProgress();
            }

            const clean = emptyProgress();

            if (DIFFICULTIES[saved.difficulty]) {
                clean.difficulty = saved.difficulty;
            }

            let previousComplete = true;

            clean.rounds = saved.rounds.map((round) => {
                const valid =
                    previousComplete &&
                    round &&
                    round.verified === true &&
                    Number.isFinite(round.score);

                previousComplete = Boolean(valid);

                return valid
                    ? {
                        verified: true,
                        score: Math.max(
                            0,
                            Math.floor(round.score)
                        )
                    }
                    : null;
            });

            return clean;
        } catch {
            return emptyProgress();
        }
    }

    let progress = readProgress();

    const game = {
        mode: "loading",
        round: 0,
        elapsed: 0,
        score: 0,
        observations: [],
        checkpointIndex: 0,
        engine: null,
        lastTime: 0,
        frame: 0,
        particles: [],
        sound: false
    };

    const input = {
        up: false,
        down: false,
        left: false,
        right: false,
        action: false
    };

    const heldSources = new Map();

    function clearInput() {
        heldSources.clear();

        Object.keys(input).forEach((key) => {
            input[key] = false;
        });

        $$(".is-held").forEach((button) => {
            button.classList.remove("is-held");
        });
    }

    function saveProgress() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(progress)
            );

            return true;
        } catch {
            message(
                "Progress could not be saved on this device. " +
                "Keep this tab open to continue.",
                "warning"
            );

            return false;
        }
    }

    function nextUnfinishedRound() {
        return progress.rounds.findIndex(
            (round) => !round
        );
    }

    function difficulty() {
        return DIFFICULTIES[progress.difficulty];
    }

    function clamp(value, minimum, maximum) {
        return Math.max(
            minimum,
            Math.min(maximum, value)
        );
    }

    function random(minimum, maximum) {
        return minimum +
            Math.random() * (maximum - minimum);
    }

    function distance(a, b) {
        return Math.hypot(
            a.x - b.x,
            a.y - b.y
        );
    }

    function shuffle(items) {
        const result = [...items];

        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(
                Math.random() * (i + 1)
            );

            [result[i], result[j]] =
                [result[j], result[i]];
        }

        return result;
    }

    function message(text, style = "") {
        const element = $("#gameMessage");

        element.textContent = text;
        element.className = "game-message";

        if (style) {
            element.classList.add(`is-${style}`);
        }
    }

    function addScore(amount) {
        game.score = Math.max(
            0,
            game.score + amount
        );
    }

    function drawSprite(
        name,
        x,
        y,
        width,
        height,
        rotation = 0,
        opacity = 1
    ) {
        const image = images[name];

        if (!image) return;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.globalAlpha = opacity;

        ctx.drawImage(
            image,
            -width / 2,
            -height / 2,
            width,
            height
        );

        ctx.restore();
    }

    function drawBackground(name, offset = 0) {
        const image = images[name];

        if (!image) return;

        const wrapped =
            ((offset % HEIGHT) + HEIGHT) % HEIGHT;

        ctx.drawImage(
            image,
            0,
            wrapped,
            WIDTH,
            HEIGHT
        );

        ctx.drawImage(
            image,
            0,
            wrapped - HEIGHT,
            WIDTH,
            HEIGHT
        );
    }

    function drawText(
        text,
        x,
        y,
        color = "#ffffff",
        size = 24,
        align = "center"
    ) {
        ctx.save();

        ctx.font = `bold ${size}px Arial`;
        ctx.textAlign = align;
        ctx.textBaseline = "middle";

        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(0,0,0,0.65)";
        ctx.strokeText(text, x, y);

        ctx.fillStyle = color;
        ctx.fillText(text, x, y);

        ctx.restore();
    }

    function burst(x, y, color, count = 14) {
        for (let i = 0; i < count; i++) {
            game.particles.push({
                x,
                y,
                vx: random(-110, 110),
                vy: random(-120, 70),
                life: random(0.3, 0.7),
                color
            });
        }
    }

    function updateParticles(dt) {
        game.particles.forEach((particle) => {
            particle.x += particle.vx * dt;
            particle.y += particle.vy * dt;
            particle.life -= dt;
        });

        game.particles = game.particles.filter(
            (particle) => particle.life > 0
        );
    }

    function drawParticles() {
        ctx.save();

        game.particles.forEach((particle) => {
            ctx.globalAlpha = Math.min(
                1,
                particle.life * 2
            );

            ctx.fillStyle = particle.color;
            ctx.beginPath();

            ctx.arc(
                particle.x,
                particle.y,
                4,
                0,
                Math.PI * 2
            );

            ctx.fill();
        });

        ctx.restore();
    }

    let audioContext = null;

    function playTone(
        frequency = 600,
        duration = 0.08
    ) {
        if (!game.sound) return;

        try {
            const AudioContextClass =
                window.AudioContext ||
                window.webkitAudioContext;

            if (!AudioContextClass) return;

            audioContext ??= new AudioContextClass();

            if (audioContext.state === "suspended") {
                audioContext.resume().catch(() => {});
            }

            const oscillator =
                audioContext.createOscillator();

            const gain =
                audioContext.createGain();

            const now = audioContext.currentTime;

            oscillator.type = "sine";

            oscillator.frequency.setValueAtTime(
                frequency,
                now
            );

            gain.gain.setValueAtTime(0.035, now);

            gain.gain.exponentialRampToValueAtTime(
                0.001,
                now + duration
            );

            oscillator.connect(gain);
            gain.connect(audioContext.destination);

            oscillator.start(now);
            oscillator.stop(now + duration);
        } catch {
            // Sound failure must never interrupt play.
        }
    }

    function openOverlay(
        eyebrow,
        title,
        content,
        actions
    ) {
        clearInput();

        $("#overlayEyebrow").textContent = eyebrow;
        $("#overlayTitle").textContent = title;

        $("#overlayContent").replaceChildren();
        $("#overlayActions").replaceChildren();

        if (typeof content === "string") {
            const paragraph =
                document.createElement("p");

            paragraph.textContent = content;
            $("#overlayContent").append(paragraph);
        } else if (content) {
            $("#overlayContent").append(content);
        }

        actions.forEach((action) => {
            const button =
                document.createElement("button");

            button.type = "button";
            button.textContent = action.label;

            button.className =
                "button " +
                (
                    action.primary
                        ? "button--primary"
                        : "button--quiet"
                );

            button.addEventListener(
                "click",
                action.onClick,
                { once: true }
            );

            $("#overlayActions").append(button);
        });

        $("#gameOverlay").hidden = false;
        $("#gameOverlay .overlay-card").scrollTop = 0;

        requestAnimationFrame(() => {
            const focusTarget =
                $("#overlayContent button") ||
                $("#overlayActions button");

            focusTarget?.focus({
                preventScroll: true
            });
        });
    }

    function closeOverlay() {
        $("#gameOverlay").hidden = true;
        clearInput();

        canvas.focus({
            preventScroll: true
        });
    }

    $("#gameOverlay").addEventListener(
        "keydown",
        (event) => {
            if (event.key !== "Tab") return;

            const focusable = [
                ...$("#gameOverlay").querySelectorAll(
                    "button:not(:disabled), " +
                    "input:not(:disabled), " +
                    "select:not(:disabled)"
                )
            ].filter(
                (element) =>
                    element.getClientRects().length > 0
            );

            if (!focusable.length) return;

            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (
                event.shiftKey &&
                document.activeElement === first
            ) {
                event.preventDefault();
                last.focus();
            } else if (
                !event.shiftKey &&
                document.activeElement === last
            ) {
                event.preventDefault();
                first.focus();
            }
        }
    );

    async function loadArtwork() {
        const missing = [];

        await Promise.all(
            Object.entries(ASSET_FILES).map(
                ([name, filename]) =>
                    new Promise((resolve) => {
                        const image = new Image();

                        image.onload = () => {
                            images[name] = image;
                            resolve();
                        };

                        image.onerror = () => {
                            missing.push(filename);
                            resolve();
                        };

                        image.src =
                            ASSET_ROOT + filename;
                    })
            )
        );

        if (missing.length) {
            $("#assetStatus").className =
                "asset-status is-error";

            $("#assetStatus").textContent =
                "Artwork could not load: " +
                missing.join(", ") +
                ". Check the filenames and simulator folder.";

            $("#startButton").textContent =
                "Artwork missing";

            game.mode = "asset-error";

            return false;
        }

        $("#assetStatus").className =
            "asset-status is-ready";

        $("#assetStatus").textContent =
            "All 12 artwork files loaded successfully.";

        return true;
    }

    /*
       END OF NEW PART 1.
       Paste NEW Part 2 directly underneath.
       Do not close the script yet.
    */

       /* ==================================================
   COMPLETE REPLACEMENT · VERSION 2
   PART 2 OF 3 · GAME ENGINES
   ================================================== */

    function drawInsect(x, y, time = 0) {
        ctx.save();
        ctx.translate(x, y);

        const flutter = Math.sin(time * 24) * 0.8;

        ctx.fillStyle = "rgba(220,255,249,0.88)";
        ctx.beginPath();
        ctx.ellipse(
            -8, -4, 10, 4 + flutter,
            -0.5, 0, Math.PI * 2
        );
        ctx.ellipse(
            8, -4, 10, 4 + flutter,
            0.5, 0, Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = "#e9b944";
        ctx.beginPath();
        ctx.ellipse(0, 1, 4, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#302619";
        ctx.beginPath();
        ctx.arc(0, -8, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    function drawBeetle(food, time) {
        ctx.save();
        ctx.translate(food.x, food.y);
        ctx.rotate(food.direction + Math.PI / 2);

        const legMovement =
            Math.sin(time * 22 + food.phase) * 3;

        ctx.strokeStyle = "#47301c";
        ctx.lineWidth = 3;

        for (const side of [-1, 1]) {
            for (let row = -1; row <= 1; row++) {
                ctx.beginPath();
                ctx.moveTo(side * 5, row * 6);
                ctx.lineTo(
                    side * 13,
                    row * 9 + legMovement * side
                );
                ctx.stroke();
            }
        }

        ctx.fillStyle = "#704523";
        ctx.beginPath();
        ctx.ellipse(0, 2, 8, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#c18b47";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.lineTo(0, 12);
        ctx.stroke();

        ctx.fillStyle = "#332418";
        ctx.beginPath();
        ctx.arc(0, -10, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    function drawEnergyBerry(berry, time) {
        const pulse =
            1 + Math.sin(time * 5 + berry.phase) * 0.1;

        ctx.save();
        ctx.translate(berry.x, berry.y);
        ctx.scale(pulse, pulse);

        const glow = ctx.createRadialGradient(
            0, 0, 3,
            0, 0, 40
        );

        glow.addColorStop(
            0,
            "rgba(255,207,79,0.65)"
        );
        glow.addColorStop(
            1,
            "rgba(255,207,79,0)"
        );

        ctx.fillStyle = glow;
        ctx.fillRect(-40, -40, 80, 80);

        ctx.fillStyle = "#4c7750";
        ctx.beginPath();
        ctx.ellipse(
            -6, -17, 12, 5,
            -0.5, 0, Math.PI * 2
        );
        ctx.ellipse(
            8, -18, 11, 5,
            0.5, 0, Math.PI * 2
        );
        ctx.fill();

        [
            [-10, -3],
            [10, -3],
            [0, 12]
        ].forEach(([x, y]) => {
            ctx.fillStyle = "#d58219";
            ctx.beginPath();
            ctx.arc(x, y, 11, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#ffc94f";
            ctx.beginPath();
            ctx.arc(x - 2, y - 3, 7, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#fff1b0";
            ctx.beginPath();
            ctx.arc(x - 4, y - 5, 2, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.restore();
    }

    /* ==================================================
       ENVIRONMENT A · FROG PLATFORMER
       ================================================== */

    function createFrogEngine() {
        const scale = difficulty().platformScale;

        const frog = {
            x: 600,
            y: 610
        };

        let platforms = [];
        let nextId = 0;
        let currentPlatform = null;

        let charge = 0;
        let charging = false;
        let angle = 0;
        let leap = null;

        let safety = 100;
        let misses = 0;
        let offset = 0;
        let time = 0;
        let recovery = 0;

        function makePlatform(x, y, safe = false) {
            const isLog =
                !safe && Math.random() < 0.23;

            return {
                id: nextId++,
                x,
                baseX: x,
                y,

                width: (
                    isLog ? 205 : random(115, 145)
                ) * scale,

                height: (
                    isLog ? 70 : random(105, 125)
                ) * scale,

                type: isLog ? "log" : "pad",

                moving:
                    !safe &&
                    game.elapsed > 35 &&
                    Math.random() < 0.32,

                phase: random(0, Math.PI * 2),

                insect:
                    !safe && Math.random() < 0.42,

                landed: false,
                sinking: false,
                sinkTime: 0
            };
        }

        const starting = makePlatform(
            frog.x,
            frog.y,
            true
        );

        starting.landed = true;
        platforms.push(starting);
        currentPlatform = starting.id;

        let routeX = frog.x;

        for (let y = 475; y > -400; y -= 135) {
            routeX = clamp(
                routeX + random(-95, 95),
                290,
                910
            );

            platforms.push(
                makePlatform(routeX, y)
            );
        }

        function targetPoint() {
            const length = 100 + charge * 155;

            return {
                x:
                    frog.x +
                    Math.sin(angle) * length,
                y:
                    frog.y -
                    Math.cos(angle) * length
            };
        }

        function usable(platform) {
            return (
                !platform.sinking ||
                platform.sinkTime > 0
            );
        }

        function recoverFromSplash() {
            misses++;
            safety -= 24;
            addScore(-40);

            playTone(150, 0.15);
            burst(frog.x, frog.y, "#a4eeff", 24);

            message(
                "Splash! Check the landing marker and " +
                "adjust how long you hold jump.",
                "warning"
            );

            const candidates = platforms
                .filter(
                    (platform) =>
                        platform.y > 160 &&
                        platform.y < 680 &&
                        !platform.sinking
                )
                .sort(
                    (a, b) =>
                        Math.abs(a.y - 535) -
                        Math.abs(b.y - 535)
                );

            let rescue = candidates[0];

            if (!rescue) {
                rescue = makePlatform(
                    600,
                    570,
                    true
                );

                platforms.push(rescue);
            }

            frog.x = rescue.x;
            frog.y = rescue.y;
            currentPlatform = rescue.id;

            recovery = 0.65;
            charging = false;
            charge = 0;
        }

        function land() {
            const destination = platforms.find(
                (platform) => {
                    if (!usable(platform)) return false;

                    const nx =
                        (frog.x - platform.x) /
                        (platform.width * 0.43);

                    const ny =
                        (frog.y - platform.y) /
                        (platform.height * 0.42);

                    return nx * nx + ny * ny <= 1;
                }
            );

            if (!destination) {
                recoverFromSplash();
                return;
            }

            currentPlatform = destination.id;
            frog.x = destination.x;
            frog.y = destination.y;

            if (!destination.landed) {
                destination.landed = true;

                addScore(25);
                safety = Math.min(100, safety + 5);

                if (
                    game.elapsed > 65 &&
                    destination.type === "pad"
                ) {
                    destination.sinking = true;
                    destination.sinkTime = 2.7;
                }
            }

            if (destination.insect) {
                destination.insect = false;

                addScore(75);
                playTone(850);
                burst(frog.x, frog.y, "#ffdc75");
            }
        }

        return {
            pressAction() {
                if (
                    leap ||
                    recovery > 0 ||
                    currentPlatform === null
                ) {
                    return;
                }

                charging = true;
                charge = 0;
            },

            releaseAction() {
                if (!charging || leap) return;

                const target = targetPoint();

                charging = false;
                currentPlatform = null;

                leap = {
                    startX: frog.x,
                    startY: frog.y,
                    endX: target.x,
                    endY: target.y,
                    progress: 0,
                    duration: 0.48 + charge * 0.2
                };

                playTone(440 + charge * 250);
                charge = 0;
            },

            update(dt) {
                time += dt;
                recovery = Math.max(
                    0,
                    recovery - dt
                );

                const ramp =
                    game.elapsed / ROUND_SECONDS;

                const scrollSpeed =
                    (43 + ramp * 39) *
                    difficulty().speed;

                const movement = scrollSpeed * dt;
                offset += movement;

                platforms.forEach((platform) => {
                    platform.y += movement;

                    if (platform.moving) {
                        platform.x =
                            platform.baseX +
                            Math.sin(
                                time * 1.4 +
                                platform.phase
                            ) * 42;
                    }

                    if (platform.sinking) {
                        platform.sinkTime -= dt;
                    }
                });

                const current = platforms.find(
                    (platform) =>
                        platform.id === currentPlatform
                );

                if (current && !leap) {
                    frog.x = current.x;
                    frog.y = current.y;

                    if (!usable(current)) {
                        currentPlatform = null;
                        recoverFromSplash();
                    }
                }

                if (input.left) angle -= dt * 1.6;
                if (input.right) angle += dt * 1.6;

                angle = clamp(angle, -0.95, 0.95);

                if (charging) {
                    charge = Math.min(
                        1,
                        charge + dt / 0.85
                    );
                }

                if (leap) {
                    leap.startY += movement;
                    leap.endY += movement;
                    leap.progress += dt / leap.duration;

                    const t = Math.min(
                        1,
                        leap.progress
                    );

                    frog.x =
                        leap.startX +
                        (leap.endX - leap.startX) * t;

                    frog.y =
                        leap.startY +
                        (leap.endY - leap.startY) * t;

                    if (t >= 1) {
                        leap = null;
                        land();
                    }
                }

                let highest = platforms.reduce(
                    (best, platform) =>
                        platform.y < best.y
                            ? platform
                            : best,
                    platforms[0]
                );

                while (highest.y > -250) {
                    const platform = makePlatform(
                        clamp(
                            highest.baseX +
                            random(-95, 95),
                            290,
                            910
                        ),
                        highest.y - 135
                    );

                    platforms.push(platform);
                    highest = platform;
                }

                platforms = platforms.filter(
                    (platform) => platform.y < 1000
                );

                if (frog.y > HEIGHT - 35) {
                    safety = 0;
                }

                if (safety <= 0) {
                    failRound(
                        "The rising water caught up.",
                        "Keep moving upwards. Use short and " +
                        "long charged jumps, and check your " +
                        "landing marker before releasing."
                    );
                }
            },

            draw() {
                drawBackground("pond", offset);

                platforms.forEach((platform) => {
                    const opacity = platform.sinking
                        ? clamp(
                            platform.sinkTime / 1.2,
                            0.2,
                            1
                        )
                        : 1;

                    drawSprite(
                        platform.type,
                        platform.x,
                        platform.y,
                        platform.width,
                        platform.height,
                        0,
                        opacity
                    );

                    if (
                        platform.sinking &&
                        platform.sinkTime > 0
                    ) {
                        drawText(
                            "SINKING",
                            platform.x,
                            platform.y + 45,
                            "#ffd47c",
                            16
                        );
                    }

                    if (platform.insect) {
                        drawInsect(
                            platform.x + 20,
                            platform.y - 12,
                            time
                        );
                    }
                });

                const danger =
                    ctx.createLinearGradient(
                        0, 700, 0, HEIGHT
                    );

                danger.addColorStop(
                    0,
                    "rgba(20,87,104,0)"
                );
                danger.addColorStop(
                    1,
                    "rgba(174,231,240,0.9)"
                );

                ctx.fillStyle = danger;
                ctx.fillRect(0, 700, WIDTH, 100);

                if (!leap && recovery <= 0) {
                    const target = targetPoint();

                    ctx.save();
                    ctx.setLineDash([6, 8]);
                    ctx.strokeStyle =
                        "rgba(255,245,184,0.8)";
                    ctx.lineWidth = 3;

                    ctx.beginPath();
                    ctx.moveTo(frog.x, frog.y);
                    ctx.lineTo(target.x, target.y);
                    ctx.stroke();

                    ctx.setLineDash([]);
                    ctx.beginPath();
                    ctx.arc(
                        target.x,
                        target.y,
                        13,
                        0,
                        Math.PI * 2
                    );
                    ctx.stroke();
                    ctx.restore();

                    if (charging) {
                        drawText(
                            `${Math.round(charge * 100)}%`,
                            frog.x,
                            frog.y + 65,
                            "#ffe79d",
                            22
                        );
                    }
                }

                const lift = leap
                    ? Math.sin(
                        Math.min(1, leap.progress) *
                        Math.PI
                    ) * 48
                    : 0;

                drawSprite(
                    "frog",
                    frog.x,
                    frog.y - lift,
                    72 + lift * 0.2,
                    82 + lift * 0.2,
                    angle
                );
            },

            resource() {
                return Math.round(
                    clamp(safety, 0, 100)
                );
            },

            success() {
                return {
                    ok: true,
                    detail: `${misses} missed jumps.`
                };
            }
        };
    }

    /* ==================================================
       ENVIRONMENT B · MOVING-BEETLE FORAGING
       ================================================== */

    function createDesertEngine() {
        const fox = {
            x: 600,
            y: 650,
            angle: 0
        };

        const burrow = {
            x: 600,
            y: 650
        };

        const shelters = [
            { x: 260, y: 250 },
            { x: 870, y: 260 },
            { x: 410, y: 470 },
            { x: 960, y: 565 }
        ];

        let foods = [];
        let carried = 0;
        let delivered = 0;
        let heat = 15;
        let time = 0;
        let spawnClock = 0;
        let deliveryCooldown = 0;

        function inRock(x, y) {
            return shelters.some((shelter) => {
                const nx =
                    (x - shelter.x) / 100;

                const ny =
                    (y - (shelter.y - 35)) / 65;

                return nx * nx + ny * ny < 1;
            });
        }

        function inShade(x, y) {
            return shelters.some(
                (shelter) =>
                    Math.abs(x - shelter.x) < 76 &&
                    y > shelter.y + 7 &&
                    y < shelter.y + 80
            );
        }

        function validFoodPosition(x, y) {
            return (
                x > 75 &&
                x < WIDTH - 75 &&
                y > 75 &&
                y < HEIGHT - 75 &&
                !inRock(x, y) &&
                !inShade(x, y) &&
                distance({ x, y }, burrow) > 100
            );
        }

        function spawnFood() {
            for (
                let attempt = 0;
                attempt < 80;
                attempt++
            ) {
                const food = {
                    x: random(100, 1100),
                    y: random(100, 690),
                    direction: random(0, Math.PI * 2),
                    turnTimer: random(0.4, 1.8),
                    speed: random(35, 60),
                    phase: random(0, Math.PI * 2)
                };

                if (
                    validFoodPosition(
                        food.x,
                        food.y
                    ) &&
                    foods.every(
                        (other) =>
                            distance(food, other) > 70
                    )
                ) {
                    foods.push(food);
                    return;
                }
            }
        }

        for (let i = 0; i < 10; i++) {
            spawnFood();
        }

        return {
            pressAction() {},
            releaseAction() {},

            update(dt) {
                time += dt;
                spawnClock += dt;

                deliveryCooldown = Math.max(
                    0,
                    deliveryCooldown - dt
                );

                let dx =
                    Number(input.right) -
                    Number(input.left);

                let dy =
                    Number(input.down) -
                    Number(input.up);

                const magnitude =
                    Math.hypot(dx, dy);

                if (magnitude > 0) {
                    dx /= magnitude;
                    dy /= magnitude;

                    const speed =
                        heat > 80 ? 170 : 230;

                    const nextX = clamp(
                        fox.x + dx * speed * dt,
                        65,
                        WIDTH - 65
                    );

                    const nextY = clamp(
                        fox.y + dy * speed * dt,
                        65,
                        HEIGHT - 65
                    );

                    if (!inRock(nextX, fox.y)) {
                        fox.x = nextX;
                    }

                    if (!inRock(fox.x, nextY)) {
                        fox.y = nextY;
                    }

                    fox.angle =
                        Math.atan2(dy, dx) +
                        Math.PI / 2;
                }

                const atHome =
                    distance(fox, burrow) < 65;

                const shaded =
                    atHome ||
                    inShade(fox.x, fox.y);

                const heatRate =
                    (
                        7 +
                        game.elapsed /
                        ROUND_SECONDS * 4
                    ) * difficulty().heatRate;

                heat = clamp(
                    heat +
                    (
                        shaded
                            ? -30
                            : heatRate
                    ) * dt,
                    0,
                    100
                );

                foods.forEach((food) => {
                    food.turnTimer -= dt;

                    if (food.turnTimer <= 0) {
                        food.direction +=
                            random(-1.2, 1.2);

                        food.turnTimer =
                            random(0.5, 1.5);
                    }

                    const nearby =
                        distance(fox, food) < 145;

                    if (nearby) {
                        food.direction = Math.atan2(
                            food.y - fox.y,
                            food.x - fox.x
                        );
                    }

                    const speed =
                        food.speed *
                        (nearby ? 1.65 : 1);

                    const nextX =
                        food.x +
                        Math.cos(food.direction) *
                        speed * dt;

                    const nextY =
                        food.y +
                        Math.sin(food.direction) *
                        speed * dt;

                    if (
                        validFoodPosition(
                            nextX,
                            nextY
                        )
                    ) {
                        food.x = nextX;
                        food.y = nextY;
                    } else {
                        food.direction +=
                            Math.PI +
                            random(-0.5, 0.5);
                    }
                });

                foods = foods.filter((food) => {
                    if (
                        carried < 3 &&
                        distance(fox, food) < 34
                    ) {
                        carried++;
                        addScore(25);
                        playTone(720);

                        burst(
                            food.x,
                            food.y,
                            "#ffdf84",
                            8
                        );

                        return false;
                    }

                    return true;
                });

                if (
                    atHome &&
                    carried > 0 &&
                    deliveryCooldown <= 0
                ) {
                    delivered += carried;
                    addScore(carried * 75);

                    carried = 0;
                    deliveryCooldown = 0.5;

                    playTone(950, 0.12);

                    message(
                        `${delivered} food delivered. ` +
                        "Use shade before your heat gets too high.",
                        "success"
                    );
                }

                if (
                    spawnClock > 2.5 &&
                    foods.length < 10
                ) {
                    spawnClock = 0;
                    spawnFood();
                }

                if (heat >= 100) {
                    failRound(
                        "The fennec overheated.",
                        "Plan shorter trips between shelters. " +
                        "Rest in a shaded entrance, then return " +
                        "your food to the burrow."
                    );
                }
            },

            draw() {
                drawBackground("desert");

                drawSprite(
                    "burrow",
                    burrow.x,
                    burrow.y - 20,
                    190,
                    125
                );

                drawText(
                    "HOME",
                    burrow.x,
                    burrow.y + 70,
                    "#fff0bb",
                    20
                );

                shelters.forEach((shelter) => {
                    drawSprite(
                        "shelter",
                        shelter.x,
                        shelter.y,
                        240,
                        200
                    );
                });

                foods.forEach((food) => {
                    drawBeetle(food, time);
                });

                drawSprite(
                    "fennec",
                    fox.x,
                    fox.y,
                    52,
                    100,
                    fox.angle
                );

                if (carried > 0) {
                    drawText(
                        `${carried}/3`,
                        fox.x,
                        fox.y - 65,
                        "#fff0b3",
                        22
                    );
                }

                drawText(
                    `Food delivered: ${delivered} / 6`,
                    30,
                    35,
                    "#ffffff",
                    26,
                    "left"
                );

                if (
                    inShade(fox.x, fox.y) ||
                    distance(fox, burrow) < 65
                ) {
                    drawText(
                        "COOLING IN SHADE",
                        fox.x,
                        fox.y + 75,
                        "#b8fff0",
                        20
                    );
                }

                if (heat > 75) {
                    ctx.fillStyle =
                        `rgba(245,91,35,${
                            (heat - 75) / 250
                        })`;

                    ctx.fillRect(
                        0, 0, WIDTH, HEIGHT
                    );
                }
            },

            resource() {
                return Math.round(heat);
            },

            success() {
                return {
                    ok: delivered >= 6,

                    detail:
                        `${delivered} food delivered.`,

                    reason:
                        "You survived, but the burrow needs " +
                        "at least six food items. Catch beetles " +
                        "and bring them home on your next attempt."
                };
            }
        };
    }

    /* ==================================================
       ENVIRONMENT C · HARE DOWNHILL CHASE
       ================================================== */

    function createTundraEngine() {
        const hare = {
            x: 600,
            y: 285,
            vx: 0
        };

        let obstacles = [];
        let berries = [];

        let offset = 0;
        let time = 0;
        let spawnClock = 0;
        let berryClock = 3;

        let stormLead = 100;
        let slowTime = 0;
        let boostTime = 0;
        let invulnerable = 0;

        let jump = 0;
        let jumpCooldown = 0;

        let collisions = 0;
        let dodged = 0;
        let collected = 0;

        function spawnObstacle() {
            const ramp =
                game.elapsed / ROUND_SECONDS;

            const count =
                Math.random() < 0.25 + ramp * 0.3
                    ? 2
                    : 1;

            const firstX = random(130, 1070);

            for (let i = 0; i < count; i++) {
                let x = firstX;

                if (i > 0) {
                    x = firstX < 600
                        ? clamp(
                            firstX + random(300, 470),
                            130,
                            1070
                        )
                        : clamp(
                            firstX - random(300, 470),
                            130,
                            1070
                        );
                }

                const type =
                    Math.random() < 0.52
                        ? "rock"
                        : "shrub";

                obstacles.push({
                    x,
                    y: HEIGHT + 100 + i * 55,
                    type,
                    radius:
                        type === "rock" ? 48 : 50,
                    passed: false,
                    hit: false
                });
            }
        }

        function spawnBerry() {
            /*
               Try several positions so the berry
               does not begin inside a nearby obstacle.
            */
            for (let attempt = 0; attempt < 20; attempt++) {
                const berry = {
                    x: random(120, WIDTH - 120),
                    y: HEIGHT + 80,
                    phase: random(0, Math.PI * 2)
                };

                const clear = obstacles.every(
                    (obstacle) =>
                        Math.abs(
                            obstacle.y - berry.y
                        ) > 160 ||
                        Math.abs(
                            obstacle.x - berry.x
                        ) > 140
                );

                if (clear) {
                    berries.push(berry);
                    return;
                }
            }

            // Skip this spawn if no clear spot was found.
        }

        return {
            pressAction() {
                if (
                    jump <= 0 &&
                    jumpCooldown <= 0
                ) {
                    jump = 0.75;
                    jumpCooldown = 1.15;

                    playTone(520);
                }
            },

            releaseAction() {},

            update(dt) {
                time += dt;

                jump = Math.max(0, jump - dt);

                jumpCooldown = Math.max(
                    0,
                    jumpCooldown - dt
                );

                invulnerable = Math.max(
                    0,
                    invulnerable - dt
                );

                slowTime = Math.max(
                    0,
                    slowTime - dt
                );

                boostTime = Math.max(
                    0,
                    boostTime - dt
                );

                const ramp =
                    game.elapsed / ROUND_SECONDS;

                const steering =
                    Number(input.right) -
                    Number(input.left);

                hare.vx += steering * 1050 * dt;
                hare.vx *= Math.exp(-5 * dt);

                hare.vx = clamp(
                    hare.vx,
                    -340,
                    340
                );

                hare.x = clamp(
                    hare.x + hare.vx * dt,
                    75,
                    WIDTH - 75
                );

                const speed =
                    (270 + ramp * 180) *
                    difficulty().speed *
                    (
                        boostTime > 0
                            ? 1.15
                            : slowTime > 0
                                ? 0.48
                                : 1
                    );

                offset -= speed * dt;

                stormLead += (
                    slowTime > 0
                        ? -24 * difficulty().stormRate
                        : 4.2
                ) * dt;

                stormLead = clamp(
                    stormLead,
                    0,
                    100
                );

                spawnClock -= dt;

                if (spawnClock <= 0) {
                    spawnObstacle();

                    spawnClock =
                        (1.35 - ramp * 0.55) /
                        difficulty().speed;
                }

                berryClock -= dt;

                if (berryClock <= 0) {
                    spawnBerry();
                    berryClock = random(4, 6);
                }

                berries.forEach((berry) => {
                    berry.y -= speed * dt;

                    if (
                        Math.abs(
                            berry.x - hare.x
                        ) < 45 &&
                        Math.abs(
                            berry.y - hare.y
                        ) < 55
                    ) {
                        berry.collected = true;
                        collected++;

                        boostTime = 4;
                        slowTime = 0;

                        stormLead = Math.min(
                            100,
                            stormLead + 15
                        );

                        addScore(100);
                        playTone(1050, 0.14);

                        burst(
                            hare.x,
                            hare.y,
                            "#ffe287",
                            22
                        );

                        message(
                            "Energy berries! +100 points. " +
                            "Momentum protected for four seconds.",
                            "success"
                        );
                    }
                });

                berries = berries.filter(
                    (berry) =>
                        !berry.collected &&
                        berry.y > -80
                );

                obstacles.forEach((obstacle) => {
                    obstacle.y -= speed * dt;

                    const touching =
                        Math.abs(
                            obstacle.y - hare.y
                        ) < 45 &&
                        Math.abs(
                            obstacle.x - hare.x
                        ) < obstacle.radius + 18;

                    const clearsShrub =
                        obstacle.type === "shrub" &&
                        jump > 0.12 &&
                        jump < 0.64;

                    if (
                        touching &&
                        !clearsShrub &&
                        !obstacle.hit &&
                        invulnerable <= 0
                    ) {
                        obstacle.hit = true;
                        collisions++;

                        const protectedMomentum =
                            boostTime > 0;

                        slowTime =
                            protectedMomentum ? 0 : 1.4;

                        invulnerable = 1.5;

                        stormLead -=
                            protectedMomentum ? 5 : 18;

                        addScore(
                            protectedMomentum ? -20 : -60
                        );

                        playTone(130, 0.15);

                        burst(
                            hare.x,
                            hare.y,
                            "#e8f8ff",
                            22
                        );

                        message(
                            protectedMomentum
                                ? "Collision—but your berry boost " +
                                  "protected your momentum!"
                                : obstacle.type === "rock"
                                    ? "Rock collision! Steer around " +
                                      "rocks. The storm is catching up."
                                    : "Shrub collision! Time your " +
                                      "jump or steer around it.",
                            "warning"
                        );
                    }

                    if (
                        !obstacle.passed &&
                        obstacle.y < hare.y - 65
                    ) {
                        obstacle.passed = true;

                        if (!obstacle.hit) {
                            dodged++;

                            addScore(
                                obstacle.type === "shrub"
                                    ? 30
                                    : 20
                            );
                        }
                    }
                });

                obstacles = obstacles.filter(
                    (obstacle) => obstacle.y > -130
                );

                if (stormLead <= 0) {
                    failRound(
                        "The whiteout caught up.",
                        "Dodge rocks and jump over low shrubs. " +
                        "Collect golden berries to restore your " +
                        "lead and protect your momentum."
                    );
                }
            },

            draw() {
                drawBackground("tundra", offset);

                obstacles.forEach((obstacle) => {
                    const size =
                        obstacle.type === "rock"
                            ? 125
                            : 145;

                    drawSprite(
                        obstacle.type,
                        obstacle.x,
                        obstacle.y,
                        size,
                        size * 0.8
                    );
                });

                berries.forEach((berry) => {
                    drawEnergyBerry(berry, time);
                });

                const stormEdge =
                    220 - stormLead * 1.8;

                const storm =
                    ctx.createLinearGradient(
                        0,
                        0,
                        0,
                        stormEdge + 95
                    );

                storm.addColorStop(
                    0,
                    "rgba(108,137,160,0.96)"
                );
                storm.addColorStop(
                    0.65,
                    "rgba(186,210,225,0.8)"
                );
                storm.addColorStop(
                    1,
                    "rgba(220,240,250,0)"
                );

                ctx.fillStyle = storm;
                ctx.fillRect(
                    0,
                    0,
                    WIDTH,
                    stormEdge + 95
                );

                ctx.save();
                ctx.strokeStyle =
                    "rgba(255,255,255,0.65)";
                ctx.lineWidth = 2;

                for (let i = 0; i < 28; i++) {
                    const x =
                        (i * 113 + time * 270) %
                        WIDTH;

                    const y =
                        (i * 47 + time * 35) %
                        Math.max(
                            30,
                            stormEdge + 35
                        );

                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(x + 24, y + 7);
                    ctx.stroke();
                }

                ctx.restore();

                const lift = jump > 0
                    ? Math.sin(
                        (1 - jump / 0.75) *
                        Math.PI
                    ) * 40
                    : 0;

                ctx.fillStyle =
                    "rgba(42,65,83,0.2)";

                ctx.beginPath();
                ctx.ellipse(
                    hare.x,
                    hare.y + 23,
                    24,
                    37,
                    0,
                    0,
                    Math.PI * 2
                );
                ctx.fill();

                if (boostTime > 0) {
                    ctx.save();

                    ctx.strokeStyle =
                        "rgba(255,190,45,0.9)";

                    ctx.lineWidth = 4;
                    ctx.shadowColor = "#ffd565";
                    ctx.shadowBlur = 20;

                    ctx.beginPath();
                    ctx.ellipse(
                        hare.x,
                        hare.y - lift,
                        46,
                        69,
                        0,
                        0,
                        Math.PI * 2
                    );
                    ctx.stroke();

                    ctx.restore();
                }

                const opacity =
                    invulnerable > 0 &&
                    Math.floor(time * 12) % 2 === 0
                        ? 0.45
                        : 1;

                drawSprite(
                    "hare",
                    hare.x,
                    hare.y - lift,
                    64 + lift * 0.15,
                    112 + lift * 0.2,
                    -hare.vx / 1400,
                    opacity
                );

                if (boostTime > 0) {
                    drawText(
                        "MOMENTUM BOOST " +
                        `${Math.ceil(boostTime)}s`,
                        hare.x,
                        hare.y - lift - 95,
                        "#ffe19a",
                        20
                    );
                } else if (slowTime > 0) {
                    drawText(
                        "SLOWED!",
                        hare.x,
                        hare.y + 90,
                        "#903d35",
                        24
                    );
                }

                drawText(
                    "DOWNHILL ↓",
                    WIDTH - 30,
                    HEIGHT - 35,
                    "#ffffff",
                    22,
                    "right"
                );
            },

            resource() {
                return Math.round(
                    clamp(stormLead, 0, 100)
                );
            },

            success() {
                return {
                    ok: true,

                    detail:
                        `${dodged} obstacles cleared; ` +
                        `${collisions} collisions; ` +
                        `${collected} berry boosts collected.`
                };
            }
        };
    }

    function createEngine(round) {
        if (round === 0) {
            return createFrogEngine();
        }

        if (round === 1) {
            return createDesertEngine();
        }

        return createTundraEngine();
    }

    /*
       END OF NEW PART 2.
       Paste NEW Part 3 directly underneath.
       The script is not complete yet.
    */

       /* ==================================================
   COMPLETE REPLACEMENT · VERSION 2
   PART 3 OF 3

   Questions, controls, saved progress,
   screen-fitting layout and game loop.
   ================================================== */

    const OBSERVATIONS = [
        [
            {
                title: "Warm, wet conditions",

                evidence:
                    "The sensor records warm temperatures and " +
                    "frequent heavy rainfall throughout the year.",

                question:
                    "Which description matches this climate?",

                choices: [
                    "Warm and wet throughout the year",
                    "Freezing for most of the year",
                    "Very dry with little rainfall"
                ],

                correct: 0,

                explanation:
                    "Frequent rainfall and year-round warmth " +
                    "support a tropical rainforest."
            },
            {
                title: "Layers of vegetation",

                evidence:
                    "Tall evergreen trees form a dense canopy. " +
                    "Much less sunlight reaches the forest floor.",

                question:
                    "Why is it darker beneath the trees?",

                choices: [
                    "The forest has no daytime",
                    "The canopy intercepts much of the sunlight",
                    "The soil absorbs light before it arrives"
                ],

                correct: 1,

                explanation:
                    "Leaves in the canopy intercept sunlight, " +
                    "so less reaches plants below."
            },
            {
                title: "Life beside the water",

                evidence:
                    "This frog has powerful hind legs for jumping " +
                    "and moist skin. It stays close to wet places.",

                question:
                    "Why are moist surroundings important?",

                choices: [
                    "They remove the need for food",
                    "They make its body produce sunlight",
                    "They help stop its skin from drying out"
                ],

                correct: 2,

                explanation:
                    "Frogs need moisture. Many exchange gases " +
                    "through their skin, which must remain moist."
            }
        ],

        [
            {
                title: "A dry environment",

                evidence:
                    "Very little rain falls here. Much of the " +
                    "ground is bare, and standing water is scarce.",

                question:
                    "Which clue most strongly suggests a desert?",

                choices: [
                    "Very low rainfall",
                    "Sand alone",
                    "A warm afternoon alone"
                ],

                correct: 0,

                explanation:
                    "Deserts have very low precipitation. " +
                    "Not every desert is sandy or hot."
            },
            {
                title: "Finding shelter",

                evidence:
                    "The exposed sand becomes hot. The shaded " +
                    "recess and underground burrow are cooler.",

                question:
                    "How does shelter help the fennec?",

                choices: [
                    "It turns the desert into a rainforest",
                    "It reduces exposure to heat",
                    "It removes the need to eat"
                ],

                correct: 1,

                explanation:
                    "Shade and burrows help the fennec avoid " +
                    "extreme daytime heat. Wild fennecs are " +
                    "mainly active at night."
            },
            {
                title: "Built for desert life",

                evidence:
                    "The fennec has very large ears and fur " +
                    "on the soles of its feet.",

                question:
                    "Which explanation fits these features?",

                choices: [
                    "Large ears store drinking water",
                    "Furry feet make the sand colder",
                    "Large ears help release heat; furry soles " +
                    "help protect feet from hot sand"
                ],

                correct: 2,

                explanation:
                    "The ears help with heat loss and hearing. " +
                    "Furred soles help protect the feet."
            }
        ],

        [
            {
                title: "Cold and exposed",

                evidence:
                    "The environment has long, very cold winters, " +
                    "strong winds and a short growing season.",

                question:
                    "What makes plant growth difficult?",

                choices: [
                    "A long, hot growing season",
                    "Low temperatures and a short growing season",
                    "Heavy shade from a tall forest"
                ],

                correct: 1,

                explanation:
                    "Cold conditions and a short growing season " +
                    "limit the growth of tundra plants."
            },
            {
                title: "Low-growing plants",

                evidence:
                    "There are no tall trees. Low shrubs, mosses " +
                    "and grasses grow close to the ground.",

                question:
                    "How can growing low help a plant here?",

                choices: [
                    "It reduces exposure to strong winds",
                    "It guarantees daily rainfall",
                    "It allows roots to reach the sea"
                ],

                correct: 0,

                explanation:
                    "Low growth reduces exposure to strong winds " +
                    "in the open tundra."
            },
            {
                title: "A winter coat",

                evidence:
                    "The Arctic hare has a thick winter coat. " +
                    "Its white colour blends with snowy ground.",

                question:
                    "What are the benefits of this coat?",

                choices: [
                    "It lets the hare breathe underwater",
                    "It prevents all possible injuries",
                    "Insulation and camouflage"
                ],

                correct: 2,

                explanation:
                    "Thick fur provides insulation. White fur " +
                    "also makes the hare less conspicuous on snow."
            }
        ]
    ];

    const VERIFICATION = [
        [
            {
                question:
                    "Which biome best matches Environment A?",

                choices: [
                    "Tropical rainforest",
                    "Hot desert",
                    "Arctic tundra"
                ],

                correct: 0
            },
            {
                question:
                    "Which evidence best supports your answer?",

                choices: [
                    "Warm, wet conditions and a dense canopy",
                    "Low rainfall and widely spaced plants",
                    "Long freezing winters and no tall trees"
                ],

                correct: 0
            },
            {
                question:
                    "Which feature helps the frog move " +
                    "between landing places?",

                choices: [
                    "Large ears that release heat",
                    "Powerful hind legs",
                    "Thick winter fur"
                ],

                correct: 1
            }
        ],

        [
            {
                question:
                    "Which biome best matches Environment B?",

                choices: [
                    "Arctic tundra",
                    "Tropical rainforest",
                    "Hot desert"
                ],

                correct: 2
            },
            {
                question:
                    "Which evidence best supports your answer?",

                choices: [
                    "A sandy surface alone",
                    "Very low rainfall and sparse vegetation",
                    "One sunny afternoon"
                ],

                correct: 1
            },
            {
                question:
                    "Which behaviour helps a fennec avoid " +
                    "extreme daytime heat?",

                choices: [
                    "Resting in a burrow and foraging at night",
                    "Remaining on exposed sand all day",
                    "Growing a thick white winter coat"
                ],

                correct: 0
            }
        ],

        [
            {
                question:
                    "Which biome best matches Environment C?",

                choices: [
                    "Hot desert",
                    "Arctic tundra",
                    "Tropical rainforest"
                ],

                correct: 1
            },
            {
                question:
                    "Which evidence best supports your answer?",

                choices: [
                    "Snow alone",
                    "Dense evergreen canopy and frequent rain",
                    "Long cold winters, a short growing season " +
                    "and low vegetation"
                ],

                correct: 2
            },
            {
                question:
                    "How does the hare’s thick winter coat help?",

                choices: [
                    "It stores food inside the fur",
                    "It provides insulation against the cold",
                    "It makes shelter unnecessary"
                ],

                correct: 1
            }
        ]
    ];

    let verificationIndex = 0;
    let animationStarted = false;

    /*
       This class activates the desktop CSS supplied
       with the new Part 1.
    */
    function setGameLayout(active) {
        document.body.classList.toggle(
            "simulator-active",
            active
        );

        if (active) {
            window.scrollTo({
                top: 0,
                left: 0,
                behavior: "auto"
            });
        }
    }

    function updateHUD() {
        const remaining = Math.max(
            0,
            Math.ceil(ROUND_SECONDS - game.elapsed)
        );

        $("#timerValue").textContent =
            `${Math.floor(remaining / 60)}:` +
            String(remaining % 60).padStart(2, "0");

        $("#scoreValue").textContent =
            String(game.score);

        $("#observationValue").textContent =
            `${game.observations.length} / 3`;

        if (game.engine) {
            $("#resourceValue").textContent =
                `${game.engine.resource()}%`;
        }

        $$("#roundProgress li").forEach(
            (element, index) => {
                element.classList.toggle(
                    "is-active",
                    index === game.round
                );

                element.classList.toggle(
                    "is-complete",
                    Boolean(progress.rounds[index])
                );

                if (index === game.round) {
                    element.setAttribute(
                        "aria-current",
                        "step"
                    );
                } else {
                    element.removeAttribute(
                        "aria-current"
                    );
                }
            }
        );
    }

    function refreshObservationList() {
        const list = $("#observationList");
        list.replaceChildren();

        OBSERVATIONS[game.round].forEach(
            (record, index) => {
                const item =
                    document.createElement("li");

                const complete =
                    game.observations.includes(index);

                item.textContent = complete
                    ? record.title
                    : `Observation ${index + 1} pending`;

                item.classList.toggle(
                    "is-complete",
                    complete
                );

                list.append(item);
            }
        );
    }

    /*
       Shuffle the choices while preserving their
       original IDs for answer checking.
    */
    function showQuestion({
        eyebrow,
        title,
        evidence,
        question,
        choices,
        correct,
        explanation,
        onComplete
    }) {
        const content =
            document.createElement("div");

        if (evidence) {
            const card =
                document.createElement("div");

            card.className = "evidence-card";

            const heading =
                document.createElement("h4");

            heading.textContent = "Field evidence";

            const paragraph =
                document.createElement("p");

            paragraph.textContent = evidence;

            card.append(heading, paragraph);
            content.append(card);
        }

        const prompt =
            document.createElement("p");

        const strong =
            document.createElement("strong");

        strong.textContent = question;
        prompt.append(strong);
        content.append(prompt);

        const grid =
            document.createElement("div");

        grid.className = "answer-grid";

        const feedback =
            document.createElement("p");

        feedback.className = "feedback";
        feedback.setAttribute("role", "status");
        feedback.hidden = true;

        let answered = false;

        shuffle(
            choices.map((text, id) => ({
                text,
                id
            }))
        ).forEach((choice) => {
            const button =
                document.createElement("button");

            button.type = "button";
            button.className = "answer-option";
            button.textContent = choice.text;

            button.addEventListener("click", () => {
                if (answered) return;

                feedback.hidden = false;

                if (choice.id !== correct) {
                    button.classList.add(
                        "is-incorrect"
                    );

                    button.disabled = true;

                    feedback.className =
                        "feedback is-incorrect";

                    feedback.textContent =
                        "Not quite. Re-read the evidence " +
                        "and try another answer.";

                    playTone(180);
                    return;
                }

                answered = true;

                button.classList.add(
                    "is-correct"
                );

                grid.querySelectorAll(
                    "button"
                ).forEach((option) => {
                    option.disabled = true;
                });

                feedback.className =
                    "feedback is-correct";

                feedback.textContent =
                    explanation ||
                    "Correct. Evidence verified.";

                playTone(900, 0.12);

                const next =
                    document.createElement("button");

                next.type = "button";
                next.className =
                    "button button--primary";

                next.textContent = "Continue";

                next.addEventListener(
                    "click",
                    onComplete,
                    { once: true }
                );

                $("#overlayActions")
                    .replaceChildren(next);

                next.focus({
                    preventScroll: true
                });
            });

            grid.append(button);
        });

        content.append(grid, feedback);

        openOverlay(
            eyebrow,
            title,
            content,
            []
        );
    }

    function showObservation(index) {
        game.mode = "observation";
        $("#pauseButton").disabled = true;

        /*
           Resolve a held frog charge before the
           overlay clears the input state.
        */
        if (input.action) {
            game.engine.releaseAction();
        }

        const record =
            OBSERVATIONS[game.round][index];

        showQuestion({
            eyebrow:
                "Simulation paused · Field observation",

            title: record.title,
            evidence: record.evidence,
            question: record.question,
            choices: record.choices,
            correct: record.correct,
            explanation: record.explanation,

            onComplete() {
                if (
                    !game.observations.includes(index)
                ) {
                    game.observations.push(index);
                    addScore(100);
                }

                game.checkpointIndex = index + 1;

                refreshObservationList();
                resumeGame();
            }
        });
    }

    function showVerification() {
        game.mode = "verification";
        $("#pauseButton").disabled = true;

        const record =
            VERIFICATION[game.round][verificationIndex];

        showQuestion({
            eyebrow:
                "Survival complete · Verification " +
                `${verificationIndex + 1} / 3`,

            title: "Identify the environment",

            evidence:
                OBSERVATIONS[game.round]
                    .map((item) => item.evidence)
                    .join(" "),

            question: record.question,
            choices: record.choices,
            correct: record.correct,

            explanation:
                "Correct. Your conclusion matches " +
                "the environmental evidence.",

            onComplete() {
                verificationIndex++;

                if (verificationIndex < 3) {
                    showVerification();
                } else {
                    completeRound();
                }
            }
        });
    }

    function finishSurvival() {
        const result = game.engine.success();

        if (!result.ok) {
            failRound(
                "The food target was not reached",
                result.reason
            );

            return;
        }

        game.mode = "verification";
        verificationIndex = 0;

        addScore(300);

        message(
            "Survival complete. Verify your evidence " +
            "to secure this round.",
            "success"
        );

        showVerification();
    }

    function completeRound() {
        game.mode = "round-complete";

        progress.rounds[game.round] = {
            verified: true,
            score: game.score
        };

        const saved = saveProgress();
        updateHUD();

        const lastRound = game.round === 2;

        openOverlay(
            "Environment verified",
            ROUND_INFO[game.round].biome,

            `Round score: ${game.score}. ` +
            (
                saved
                    ? "Your completed round is saved."
                    : "Your round is complete, but browser " +
                      "storage is unavailable. Keep this tab open."
            ),

            [
                {
                    label: lastRound
                        ? "Reveal security code"
                        : "Next environment",

                    primary: true,

                    onClick() {
                        if (lastRound) {
                            showCompletion();
                        } else {
                            startRound(game.round + 1);
                        }
                    }
                }
            ]
        );
    }

    function failRound(title, reason) {
        if (game.mode !== "playing") return;

        game.mode = "failed";
        $("#pauseButton").disabled = true;

        openOverlay(
            "Simulation interrupted",
            title,

            reason +
            " Only this round restarts. Earlier " +
            "completed environments stay saved.",

            [
                {
                    label: "Retry this environment",
                    primary: true,

                    onClick() {
                        startRound(game.round);
                    }
                }
            ]
        );
    }

    function resumeGame() {
        closeOverlay();

        game.mode = "playing";
        game.lastTime = performance.now();

        $("#pauseButton").disabled = false;
        $("#pauseButton").textContent = "Pause";
    }

    function pauseGame() {
        if (game.mode !== "playing") return;

        if (input.action) {
            game.engine.releaseAction();
        }

        game.mode = "paused";
        $("#pauseButton").disabled = true;

        openOverlay(
            "Simulation paused",
            "Take a moment",

            "The timer is stopped. Your current round " +
            "will continue when you are ready.",

            [
                {
                    label: "Resume round",
                    primary: true,
                    onClick: resumeGame
                }
            ]
        );
    }

    function startRound(index) {
        clearInput();

        game.round = index;
        game.elapsed = 0;
        game.score = 0;
        game.observations = [];
        game.checkpointIndex = 0;
        game.particles = [];
        game.mode = "instructions";

        game.engine = createEngine(index);

        const info = ROUND_INFO[index];

        $("#briefing").hidden = true;
        $("#completionPanel").hidden = true;
        $("#simulator").hidden = false;

        setGameLayout(true);

        $("#environmentLabel").textContent =
            info.label;

        $("#roundTitle").textContent =
            info.title;

        $("#objectiveTitle").textContent =
            info.objective;

        $("#objectiveText").textContent =
            info.description;

        /*
           Fixed application text only.
           No user-generated HTML is inserted.
        */
        $("#controlsText").innerHTML =
            info.controls;

        $("#resourceLabel").textContent =
            info.resource;

        $("#actionButton").hidden =
            index === 1;

        $("#actionButton").textContent =
            index === 0
                ? "Hold to charge · Release to jump"
                : "Jump over shrubs";

        $$("#touchControls [data-control]").forEach(
            (button) => {
                const control =
                    button.dataset.control;

                button.disabled =
                    index !== 1 &&
                    (
                        control === "up" ||
                        control === "down"
                    );
            }
        );

        $("#pauseButton").disabled = true;
        $(".mission-sidebar").scrollTop = 0;

        refreshObservationList();
        updateHUD();

        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        game.engine.draw();

        const content =
            document.createElement("div");

        const description =
            document.createElement("p");

        description.textContent =
            info.description;

        const controls =
            document.createElement("div");

        controls.innerHTML =
            info.controls;

        const reminder =
            document.createElement("p");

        reminder.textContent =
            "Survive two minutes of active play. " +
            "Three observation checkpoints pause the timer. " +
            "Then identify the environment using its evidence.";

        content.append(
            description,
            controls,
            reminder
        );

        openOverlay(
            info.label,
            info.title,
            content,

            [
                {
                    label: "Start round",
                    primary: true,

                    onClick() {
                        message(info.description);
                        resumeGame();
                    }
                }
            ]
        );

        /*
           Desktop uses the fitted layout.
           Smaller screens retain normal page scrolling.
        */
        if (
            window.matchMedia(
                "(max-width: 850px)"
            ).matches
        ) {
            $("#simulator").scrollIntoView({
                block: "start",
                behavior: "auto"
            });
        }
    }

    function showCompletion() {
        game.mode = "complete";
        clearInput();
        setGameLayout(false);

        $("#gameOverlay").hidden = true;
        $("#simulator").hidden = true;
        $("#briefing").hidden = true;
        $("#completionPanel").hidden = false;

        /*
           Standalone test code.
           This does not unlock the main quest yet.
        */
        $("#securityCode").textContent = "739";

        const summary = $("#resultsSummary");
        summary.replaceChildren();

        let total = 0;

        progress.rounds.forEach((round, index) => {
            const score = round?.score || 0;
            total += score;

            const card =
                document.createElement("div");

            card.className = "result-card";

            const title =
                document.createElement("h3");

            title.textContent =
                ROUND_INFO[index].biome;

            const text =
                document.createElement("p");

            text.textContent =
                `Verified · Score: ${score}`;

            card.append(title, text);
            summary.append(card);
        });

        const totalText =
            document.createElement("p");

        totalText.textContent =
            `Total expedition score: ${total}`;

        summary.append(totalText);

        $("#completionPanel").scrollIntoView({
            block: "start",
            behavior: "auto"
        });
    }

    function refreshStartButton() {
        const unfinished =
            nextUnfinishedRound();

        $("#startButton").disabled = false;

        $("#startButton").textContent =
            unfinished === -1
                ? "View completed expedition"
                : unfinished > 0
                    ? "Continue saved expedition"
                    : "Start simulator";

        $("#difficultySelect").value =
            progress.difficulty;

        $("#difficultySelect").disabled =
            progress.rounds.some(Boolean);
    }

    function resetSimulator() {
        const confirmed = window.confirm(
            "Reset this simulator’s saved rounds and scores? " +
            "Your main Biome Battles quest is not affected."
        );

        if (!confirmed) return;

        clearInput();

        game.mode = "ready";
        game.engine = null;
        game.particles = [];

        progress = emptyProgress();
        saveProgress();

        setGameLayout(false);

        $("#gameOverlay").hidden = true;
        $("#simulator").hidden = true;
        $("#completionPanel").hidden = true;
        $("#briefing").hidden = false;

        refreshStartButton();

        window.scrollTo({
            top: 0,
            behavior: "auto"
        });
    }

    /* ==================================================
       INPUT
       ================================================== */

    function setControl(
        control,
        pressed,
        source
    ) {
        if (!(control in input)) return;

        if (
            pressed &&
            game.mode !== "playing"
        ) {
            return;
        }

        if (pressed) {
            heldSources.set(source, control);
        } else {
            heldSources.delete(source);
        }

        const wasPressed =
            input[control];

        const nowPressed =
            [...heldSources.values()]
                .includes(control);

        input[control] = nowPressed;

        if (
            control === "action" &&
            game.mode === "playing"
        ) {
            if (!wasPressed && nowPressed) {
                game.engine.pressAction();
            }

            if (wasPressed && !nowPressed) {
                game.engine.releaseAction();
            }
        }
    }

    const keyControls = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
        KeyW: "up",
        KeyS: "down",
        KeyA: "left",
        KeyD: "right",
        Space: "action"
    };

    document.addEventListener(
        "keydown",
        (event) => {
            const isTyping =
                event.target instanceof Element &&
                event.target.matches(
                    "input, select, textarea, " +
                    "[contenteditable='true']"
                );

            if (isTyping) return;

            if (
                event.code === "Escape" ||
                event.code === "KeyP"
            ) {
                if (game.mode === "playing") {
                    event.preventDefault();
                    pauseGame();
                }

                return;
            }

            const control =
                keyControls[event.code];

            if (
                !control ||
                game.mode !== "playing"
            ) {
                return;
            }

            if (
                event.code === "Space" &&
                event.target instanceof Element &&
                event.target.closest("button")
            ) {
                return;
            }

            event.preventDefault();

            if (!event.repeat) {
                setControl(
                    control,
                    true,
                    `key:${event.code}`
                );
            }
        }
    );

    document.addEventListener(
        "keyup",
        (event) => {
            const control =
                keyControls[event.code];

            if (!control) return;

            setControl(
                control,
                false,
                `key:${event.code}`
            );
        }
    );

    $$("#touchControls [data-control]").forEach(
        (button) => {
            const control =
                button.dataset.control;

            button.addEventListener(
                "pointerdown",
                (event) => {
                    if (
                        button.disabled ||
                        game.mode !== "playing"
                    ) {
                        return;
                    }

                    event.preventDefault();

                    button.setPointerCapture(
                        event.pointerId
                    );

                    button.classList.add("is-held");

                    setControl(
                        control,
                        true,
                        `pointer:${event.pointerId}`
                    );
                }
            );

            function release(event) {
                setControl(
                    control,
                    false,
                    `pointer:${event.pointerId}`
                );

                button.classList.toggle(
                    "is-held",
                    input[control]
                );
            }

            button.addEventListener(
                "pointerup",
                release
            );

            button.addEventListener(
                "pointercancel",
                release
            );

            button.addEventListener(
                "lostpointercapture",
                release
            );

            button.addEventListener(
                "contextmenu",
                (event) => {
                    event.preventDefault();
                }
            );
        }
    );

    /*
       Accessible click/keyboard alternative for the
       on-screen action button.

       Pointer users still hold/release normally.
       Keyboard activation performs a medium frog jump.
    */
    $("#actionButton").addEventListener(
        "click",
        (event) => {
            if (
                event.detail !== 0 ||
                game.mode !== "playing"
            ) {
                return;
            }

            /*
               Focus the canvas so Space can be used
               for normal hold-and-release play.
            */
            canvas.focus({
                preventScroll: true
            });

            message(
                game.round === 0
                    ? "Game focused. Hold Space to charge, " +
                      "then release to jump."
                    : "Game focused. Press Space to jump."
            );
        }
    );

    window.addEventListener("blur", () => {
        pauseGame();
        clearInput();
    });

    document.addEventListener(
        "visibilitychange",
        () => {
            if (document.hidden) {
                pauseGame();
                clearInput();
            }
        }
    );

    $("#pauseButton").addEventListener(
        "click",
        pauseGame
    );

    $("#helpButton").addEventListener(
        "click",
        () => {
            if (game.mode !== "playing") return;

            if (input.action) {
                game.engine.releaseAction();
            }

            game.mode = "paused";
            $("#pauseButton").disabled = true;

            const content =
                document.createElement("div");

            content.innerHTML =
                ROUND_INFO[game.round].controls;

            openOverlay(
                "Timer paused",
                "Game controls",
                content,

                [
                    {
                        label: "Return to game",
                        primary: true,
                        onClick: resumeGame
                    }
                ]
            );
        }
    );

    $("#soundButton").addEventListener(
        "click",
        () => {
            game.sound = !game.sound;

            $("#soundButton").textContent =
                game.sound
                    ? "Sound on"
                    : "Sound off";

            $("#soundButton").setAttribute(
                "aria-pressed",
                String(game.sound)
            );

            if (game.sound) {
                playTone(660, 0.1);
            }
        }
    );

    $("#startButton").addEventListener(
        "click",
        () => {
            const next =
                nextUnfinishedRound();

            if (next === -1) {
                showCompletion();
                return;
            }

            if (!progress.rounds.some(Boolean)) {
                progress.difficulty =
                    $("#difficultySelect").value;

                saveProgress();
            }

            startRound(next);
        }
    );

    $("#resetProgressButton").addEventListener(
        "click",
        resetSimulator
    );

    $("#replayButton").addEventListener(
        "click",
        resetSimulator
    );

    /* ==================================================
       ANIMATION LOOP
       ================================================== */

    function frame(timestamp) {
        const dt = Math.min(
            0.04,
            Math.max(
                0,
                (timestamp - game.lastTime) / 1000
            )
        );

        game.lastTime = timestamp;

        if (
            game.mode === "playing" &&
            game.engine
        ) {
            game.elapsed = Math.min(
                ROUND_SECONDS,
                game.elapsed + dt
            );

            game.engine.update(dt);

            /*
               If the engine failed the round,
               do not also open a question.
            */
            if (game.mode === "playing") {
                updateParticles(dt);

                const checkpoints = [
                    25,
                    60,
                    95
                ];

                if (
                    game.checkpointIndex < 3 &&
                    game.elapsed >=
                        checkpoints[
                            game.checkpointIndex
                        ]
                ) {
                    showObservation(
                        game.checkpointIndex
                    );
                } else if (
                    game.elapsed >= ROUND_SECONDS
                ) {
                    finishSurvival();
                }
            }

            ctx.clearRect(
                0,
                0,
                WIDTH,
                HEIGHT
            );

            game.engine.draw();
            drawParticles();
            updateHUD();
        }

        game.frame =
            requestAnimationFrame(frame);
    }

    async function initialise() {
        setGameLayout(false);

        $("#difficultySelect").value =
            progress.difficulty;

        const ready = await loadArtwork();

        if (!ready) return;

        game.mode = "ready";
        refreshStartButton();

        if (!animationStarted) {
            animationStarted = true;

            game.lastTime =
                performance.now();

            game.frame =
                requestAnimationFrame(frame);
        }
    }

    initialise().catch((error) => {
        console.error(
            "Biome simulator could not start:",
            error
        );

        setGameLayout(false);

        $("#assetStatus").className =
            "asset-status is-error";

        $("#assetStatus").textContent =
            "The simulator could not start. " +
            "Open the browser console to see the error.";

        $("#startButton").disabled = true;

        $("#startButton").textContent =
            "Simulator unavailable";
    });

})();