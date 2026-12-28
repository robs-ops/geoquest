/* =========================================================
   GEOQUEST 07 — CITY BUILDERS
   COMPLETE JAVASCRIPT
   ========================================================= */

(() => {
"use strict";

/* ASSETS */

const ART = {
    terrain: "../images/city-builders/terrain.webp",
    house: "../images/city-builders/house.webp",
    field: "../images/city-builders/field.webp",
    soil: "../images/city-builders/soil.webp",
    seedlings: "../images/city-builders/seedlings.webp",
    fieldDamage: "../images/city-builders/fieldDamage.webp",
    houseDamage: "../images/city-builders/houseDamage.webp",
    market: "../images/city-builders/market.webp",
    store: "../images/city-builders/store.webp",
    path: "../images/city-builders/path.webp",
    marae: "../images/city-builders/marae.webp",
    workerFemale: "../images/city-builders/workerFemale.webp",
    workerMale: "../images/city-builders/workerMale.webp",
    coop: "../images/city-builders/coop.webp",
    hen: "../images/city-builders/hen.webp",
    locations: "../images/city-builders/settlement-locations.webp",
    oasis: "../images/city-builders/oasis-example.webp"
};

const VOICE = {
    female: {
        hello: "../audio/city-builders/kiaora-female.mp3",
        yes: "../audio/city-builders/ae-female.mp3"
    },
    male: {
        hello: "../audio/city-builders/kiaora-male.mp3",
        yes: "../audio/city-builders/ae-male.mp3"
    }
};

const $ = id => document.getElementById(id);
const canvas = $("map");
const ctx = canvas.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

const imgs = {};

for (const [key, source] of Object.entries(ART)) {
    const img = new Image();
    img.src = source;
    imgs[key] = img;
}

const SAVE = "geoquest7-kainga-2026-11-19-v3";
const names = ["Mere", "Wiremu", "Hēmi"];

/* CATALOGUE */

const catalog = {
    house: {
        name: "Wharepuni / Sleeping house",
        art: "house", cost: 10,
        w: 102, h: 82, r: 32, limit: 3,
        brief: "He whare moe mō te tokorua. / Sleeping house for two."
    },
    field: {
        name: "Māra kūmara / Kūmara garden",
        art: "field", cost: 4,
        w: 116, h: 58, r: 40, limit: 2,
        brief: "Place a garden. Crops grow on their own; send a villager when Harvest ready appears."
    },
    store: {
        name: "Pātaka kai / Food store",
        art: "store", cost: 12,
        w: 94, h: 94, r: 32, limit: 1,
        brief: "He wāhi rokiroki kai. / Food storage."
    },
    market: {
        name: "Wharekai / Dining hall",
        art: "market", cost: 8,
        w: 110, h: 88, r: 35, limit: 1,
        brief: "He wāhi kai mā te hapori. / Community dining and food sharing."
    },
    marae: {
        name: "Marae / Meeting place",
        art: "marae", cost: 10,
        w: 156, h: 123, r: 52, limit: 1,
        brief: "Te wharenui me te marae ātea. / Meeting house and its clear forecourt; not a market."
    },
    coop: {
        name: "Heihei / Chicken run",
        art: "coop", cost: 8,
        w: 162, h: 115, r: 56, limit: 1,
        brief: "Three hens wander in their run. Each batch needs 2 water, then 45 seconds. Deliver eggs to a pātaka."
    },
    person: {
        name: "Tangata mahi / Villager",
        art: "workerFemale", cost: 0,
        w: 32, h: 48, r: 12, limit: 3,
        brief: "Tīpakohia, kātahi ka tuku mahi. / Select, then give a job."
    },
    path: {
        name: "Ara / Path",
        art: "path", cost: 1,
        w: 40, h: 20, r: 8, limit: 30,
        brief: "Place touching path segments to speed travel."
    }
};

const shortNames = {
    house: "House",
    field: "Kūmara",
    store: "Pātaka",
    market: "Wharekai",
    marae: "Marae",
    coop: "Chicken run",
    path: "Path",
    person: "Villager"
};

const resources = [
    {
        id: "woods",
        name: "Ngahere / Woodland",
        x: 975, y: 148, job: "wood"
    },
    {
        id: "river",
        name: "Wai o te awa / River water",
        x: 246, y: 606, job: "water"
    },
    {
        id: "gate",
        name: "Te kāinga tata / Neighbouring village",
        x: 1085, y: 704, job: "trade"
    }
];

/* STATE */

let s;
let selected = null;
let tool = null;
let moveId = null;
let ghost = null;
let drag = null;
let focusPoint = { x: 660, y: 410 };
let paused = false;
let last = 0;
let stormTime = 0;
let dialog = false;
let modalFocus = null;
let suppressClick = 0;
let toolFacing = 0;
let audioCtx;
let soundOn = true;
let saveTime = 0;
let selectedUI = "";
let workersUI = "";
let floaters = [];
let playingVoice;
let pendingVillagerIndex = null;
let statusTimer;
let guideUI = "";
let toastQueue = [];
let toastRemaining = 0;
let hudAt = 0;

function defaults() {
    return {
        items: [],
        people: [],
        wood: 60,
        food: 0,
        water: 0,
        trade: 0,
        time: 0,
        tests: [],
        mode: "build",
        flood: 0,
        success: false,
        quizDone: false,
        journal: [],
        id: 1
    };
}

/* MESSAGES, AUDIO AND SAVING */

function respond(person, key) {
    person.words = key === "hello"
        ? "Kia ora! / Hello!"
        : "Āe! / Yes!";

    person.wordsUntil = s.time + 3.5;

    if (!soundOn) return;

    try {
        if (playingVoice) playingVoice.pause();

        const gender = person.art === "workerFemale"
            ? "female"
            : "male";

        playingVoice = new Audio(VOICE[gender][key]);
        playingVoice.volume = 0.7;
        playingVoice.play().catch(() => {});
    } catch {}
}

function selectWorker(person) {
    selected = person.id;
    tool = null;
    moveId = null;
    ghost = null;
    respond(person, "hello");
    render();
}

function log(text) {
    s.journal.unshift(text);
    s.journal = s.journal.slice(0, 15);
    renderLog();
    say(text);
}

function say(text) {
    const el = $("status");
    el.title = text;
    el.textContent = text.includes(" / ")
        ? text.slice(text.lastIndexOf(" / ") + 3)
        : text;

    el.removeAttribute("data-idle");
    clearTimeout(statusTimer);

    statusTimer = setTimeout(() => {
        el.setAttribute("data-idle", "");
    }, 5000);
}

function tone(frequency = 430, duration = 0.1) {
    if (!soundOn) return;

    try {
        audioCtx ??= new (
            window.AudioContext || window.webkitAudioContext
        )();

        audioCtx.resume();

        const oscillator = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        oscillator.connect(gain);
        gain.connect(audioCtx.destination);

        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            audioCtx.currentTime + duration
        );

        oscillator.start();
        oscillator.stop(audioCtx.currentTime + duration);
    } catch {}
}

function save() {
    try {
        localStorage.setItem(SAVE, JSON.stringify(s));
        return true;
    } catch {
        return false;
    }
}

function restore() {
    try {
        const saved = JSON.parse(localStorage.getItem(SAVE));

        if (
            saved &&
            Array.isArray(saved.items) &&
            Array.isArray(saved.people) &&
            saved.people.length <= 3 &&
            saved.items.length <= 40 &&
            Number.isFinite(saved.wood) &&
            saved.items.every(item =>
                catalog[item.type] &&
                Number.isFinite(item.x) &&
                Number.isFinite(item.y)
            )
        ) {
            s = saved;

            if (s.mode === "storm") {
                s.mode = "build";
                s.flood = 0;
                for (const person of s.people) person.job = null;
            }

            return true;
        }
    } catch {}

    return false;
}

/* DIALOGS */

function open(tag, title, body, buttons) {
    $("overlay").classList.toggle("bookWorkspace", false);
    $("overlay").classList.toggle(
        "quizDock",
        /class="quizSteps"/.test(body)
    );

    clearDrag();
    modalFocus = document.activeElement;
    dialog = true;

    $("modalTag").textContent = tag;
    $("modalTitle").textContent = title;
    $("modalBody").innerHTML = body;
    $("modalActions").replaceChildren();

    for (const [label, action, className] of buttons) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.className = className || "";
        button.onclick = action;
        $("modalActions").append(button);
    }

    $("overlay").hidden = false;

    setTimeout(() => {
        $("modalActions").querySelector("button")?.focus();
    }, 0);
}

function close() {
    dialog = false;
    $("overlay").hidden = true;
    last = 0;

    if (modalFocus?.isConnected) modalFocus.focus();
}

function controls() {
    open(
        "Ngā tohutohu / Controls",
        "The Village and the River",
        `
        <p><strong>Place:</strong> drag Mere, Wiremu and Hēmi
        from the side panel onto the land. Drag buildings onto
        your chosen locations.</p>

        <p><strong>Gather:</strong> select a villager, then click
        Woodland or River water. Each order makes one return trip.</p>

        <p><strong>Harvest:</strong> gardens grow automatically.
        When Harvest ready appears, select a villager and click
        the garden. A finished pātaka is required. Food counts
        after delivery, and crops then regrow.</p>

        <p><strong>Eggs:</strong> each batch uses 2 water and
        takes 45 seconds. Send a villager when eggs are ready.
        Deliver them to a working pātaka.</p>

        <p><strong>Food sharing:</strong> finish a wharekai and
        collect four stored food units. Select a villager,
        then the wharekai or neighbouring village.</p>

        <p><strong>Cancel:</strong> press Escape, right-click
        the map, or click your selected build tile again.
        Press R or Rotate to change an object's facing.</p>

        <p><strong>Flood:</strong> completing all nine targets
        starts a flood warning. You can also test early.
        Repair or move damaged items, replenish supplies,
        then try again.</p>

        <p><strong>Setting:</strong> this is a fictional
        post-contact nineteenth-century kāinga, not a
        reconstruction of a specific iwi or named marae.
        Hens are introduced animals. Building forms and
        tikanga vary. Have your school Māori lead review
        language and context before classroom use.</p>

        <p class="hint">Voices are pitch-processed pronunciation
        clips, not separate actor recordings. Artwork has two
        facing directions, not full 3D rotation. Progress saves
        in this browser. Restart asks for confirmation.</p>
        `,
        [["Return to village", close, "gold"]]
    );
}

/* MAP RULES */

const activeItems = type => s.items.filter(item =>
    item.type === type &&
    !item.damaged &&
    item.progress >= 1
);

const get = id =>
    s.items.find(item => item.id === id) ||
    s.people.find(person => person.id === id);

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const bank = y =>
    215 + Math.sin(y / 800 * Math.PI * 2) * 13;

const shore = (y, level = 1) =>
    bank(y) +
    level * (
        480 +
        220 * Math.pow(y / 800, 1.6) -
        45 -
        bank(y)
    );

const risk = item =>
    item.x - (catalog[item.type]?.r || 10) * 0.6 <
    shore(item.y, 1);

const land = point =>
    point.x > bank(point.y) + 25 &&
    point.x < 1160 &&
    point.y > 64 &&
    point.y < 756;

const fertile = item => item.x < shore(item.y) + 40;
const yieldFor = item => fertile(item) ? 14 : 10;

function valid(type, point, exclude) {
    if (!land(point)) return "Place on land, inside the map.";

    if (type === "person" || type === "path") return "";

    if (resources.some(resource => dist(resource, point) < 65)) {
        return "Leave space around this resource access point.";
    }

    if (
        s.items.some(item =>
            item.id !== exclude &&
            item.type !== "path" &&
            dist(item, point) <
                catalog[item.type].r + catalog[type].r + 6
        )
    ) {
        return "Buildings need their own space.";
    }

    return "";
}

function canEdit() {
    if (s.mode === "storm" || s.warningRemaining > 0) {
        say("The river is rising. Wait until the flood ends.");
        return false;
    }

    if (paused) {
        say("Game paused. Press Resume before collecting.");
        return false;
    }

    return !dialog;
}

/* PLACEMENT */

function clearDrag() {
    drag = null;
    ghost = null;
}

function cancelPlacement() {
    tool = null;
    moveId = null;
    clearDrag();
    say("Placement cancelled. Select a villager to give a job.");
    render();
}

function setTool(type) {
    if (!canEdit()) return;

    if (tool === type) {
        cancelPlacement();
        return;
    }

    selected = null;
    moveId = null;
    tool = type;
    toolFacing = 0;
    ghost = { ...focusPoint };

    say("Place " + catalog[type].name.toLowerCase() + " on the map.");
    render();
}

function rotate() {
    if (!canEdit()) return;

    if (tool) {
        toolFacing = 1 - toolFacing;
        say("Facing changed.");
        return;
    }

    const item = get(selected);

    if (!item || item.type === "person") {
        say("Select an item to turn.");
        return;
    }

    item.facing = item.facing ? 0 : 1;
    render();
    save();
    say("Facing changed.");
}

function place(type, point) {
    if (!canEdit()) return false;

    const failure = valid(type, point, moveId);

    if (failure) {
        say(failure);
        tone(160);
        return false;
    }

    if (moveId) {
        const item = get(moveId);
        if (!item) return false;

        for (const worker of s.people) {
            if (worker.job?.target === item.id) refundJob(worker);
            if (worker.farmId === item.id) worker.farmId = null;
        }

        item.x = point.x;
        item.y = point.y;
        item.facing = toolFacing;

        if (item.type !== "path") {
            item.progress = 0;
            item.damaged = false;

            if (item.type === "field") {
                item.stage = "empty";
                item.growth = 0;
            }
        }

        moveId = null;
        tool = null;
        selected = item.id;

        log(
            "Relocated " +
            catalog[item.type].name.toLowerCase() +
            ". Construction started."
        );

        render();
        save();
        return true;
    }

    const existing = type === "person"
        ? s.people
        : s.items.filter(item => item.type === type);

    if (existing.length >= catalog[type].limit) {
        say(
            "All available " +
            catalog[type].name.toLowerCase() +
            "s have been placed. Move an existing one instead."
        );
        return false;
    }

    const cfg = catalog[type];

    if (s.wood < cfg.cost) {
        cancelPlacement();
        say(
            "Not enough timber. Placement cancelled. " +
            "Select a villager, then Woodland."
        );
        return false;
    }

    s.wood -= cfg.cost;

    const item = {
        id: s.id++,
        type,
        x: point.x,
        y: point.y,
        facing: toolFacing,
        progress: type === "path" ? 1 : 0,
        damaged: false,
        stage: "empty",
        growth: 0,
        eggs: 0,
        eggTime: 0
    };

    if (type === "person") {
        let index = pendingVillagerIndex;

        if (
            index === null ||
            s.people.some(person => person.name === names[index])
        ) {
            index = names.findIndex(name =>
                !s.people.some(person => person.name === name)
            );
        }

        if (index < 0) return false;

        item.name = names[index];
        item.art = index === 0 ? "workerFemale" : "workerMale";
        item.job = null;
        item.home = { ...point };

        s.people.push(item);
        pendingVillagerIndex = null;
        respond(item, "hello");
    } else {
        s.items.push(item);
    }

    selected = item.id;

    if (type !== "path") tool = null;

    log(
        type === "person"
            ? item.name + " is ready for a job."
            : cfg.name + " placed. " +
              (type === "path" ? "Path ready." : "Construction started.")
    );

    tone(520);
    render();
    save();
    return true;
}

/* POINTER COORDINATES */

function mapBounds() {
    const rectangle = canvas.getBoundingClientRect();

    const scale = Math.min(
        rectangle.width / 1200,
        rectangle.height / 800
    );

    const width = 1200 * scale;
    const height = 800 * scale;
    const left = rectangle.left + (rectangle.width - width) / 2;
    const top = rectangle.top;

    return {
        left, top, width, height,
        right: left + width,
        bottom: top + height
    };
}

function point(event) {
    const bounds = mapBounds();

    return {
        x: (event.clientX - bounds.left) / bounds.width * 1200,
        y: (event.clientY - bounds.top) / bounds.height * 800
    };
}

function inside(event) {
    const bounds = mapBounds();

    return (
        event.clientX >= bounds.left &&
        event.clientX <= bounds.right &&
        event.clientY >= bounds.top &&
        event.clientY <= bounds.bottom
    );
}

function hit(position) {
    const person = [...s.people].reverse().find(item =>
        position.x > item.x - 20 &&
        position.x < item.x + 20 &&
        position.y > item.y - 48 &&
        position.y < item.y + 10
    );

    if (person) return person;

    return [...s.items]
        .sort((a, b) => b.y - a.y)
        .find(item => {
            const cfg = catalog[item.type];

            return (
                position.x > item.x - cfg.w / 2 &&
                position.x < item.x + cfg.w / 2 &&
                position.y > item.y - cfg.h &&
                position.y < item.y + 8
            );
        });
}

function mapClick(position) {
    if (!canEdit()) return;

    if (tool) {
        place(tool, position);
        return;
    }

    const worker = s.people.find(person => person.id === selected);

    const collectible = s.items.filter(item =>
        !item.damaged &&
        item.progress >= 1 &&
        (
            (item.type === "field" && item.stage === "ripe") ||
            (item.type === "coop" && item.eggs > 0)
        )
    ).find(item => {
        const cfg = catalog[item.type];

        const badge =
            position.x >= item.x - 95 &&
            position.x <= item.x + 95 &&
            position.y >= item.y - cfg.h - 36 &&
            position.y <= item.y - cfg.h - 3;

        const body =
            position.x >= item.x - cfg.w / 2 &&
            position.x <= item.x + cfg.w / 2 &&
            position.y >= item.y - cfg.h &&
            position.y <= item.y + 8;

        return badge || body;
    });

    if (collectible) {
        const collector = worker && !worker.job
            ? worker
            : fieldWorker(collectible);

        if (!collector) {
            say(
                "All villagers are busy. Finish a job " +
                "or select Stop assignment first."
            );
            return;
        }

        selected = collector.id;
        order(collector, collectible);
        return;
    }

    const resource = resources.find(item => dist(item, position) < 48);
    const item = hit(position);

    const targetField = s.items.find(object =>
        object.type === "field" &&
        position.x > object.x - 58 &&
        position.x < object.x + 58 &&
        position.y > object.y - 58 &&
        position.y < object.y + 8
    );

    if (worker && targetField) {
        assignField(worker, targetField);
        return;
    }

    if (item?.type === "field") {
        selected = item.id;
        tool = null;
        renderSelected();
        renderWorkers();
        return;
    }

    if (
        worker &&
        (
            resource ||
            (item && ["well", "market", "coop"].includes(item.type))
        )
    ) {
        order(worker, resource || item);
        return;
    }

    if (item) {
        if (item.type === "person") {
            selectWorker(item);
        } else {
            selected = item.id;
            renderSelected();
            renderWorkers();
        }
        return;
    }

    if (resource) {
        say(resource.name + ": select a villager first.");
        return;
    }

    selected = null;
    renderSelected();
    renderWorkers();
}

/* BUILD TRAY */

for (const [type, cfg] of Object.entries(catalog)) {
    if (type === "person") continue;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "tile";
    button.dataset.type = type;
    button.title = cfg.name + " · " + cfg.brief;
    button.setAttribute("aria-label", cfg.name);

    button.innerHTML =
        '<img src="' + ART[cfg.art] + '" alt="">' +
        "<strong>" + shortNames[type] + "</strong>" +
        "<small>" + cfg.cost + " wood</small>";

    button.onclick = () => {
        if (performance.now() > suppressClick) setTool(type);
    };

    button.onpointerdown = event => {
        if (!canEdit()) return;

        drag = {
            type,
            startX: event.clientX,
            startY: event.clientY,
            moved: false
        };

        button.setPointerCapture(event.pointerId);
    };

    $("tray").append(button);
}

/* INPUT */

document.addEventListener("pointermove", event => {
    if (drag) {
        if (
            Math.hypot(
                event.clientX - drag.startX,
                event.clientY - drag.startY
            ) > 7
        ) {
            drag.moved = true;
        }

        ghost = inside(event) ? point(event) : null;
    } else if (inside(event) && tool) {
        ghost = point(event);
    }
});

document.addEventListener("pointerup", event => {
    if (!drag) return;

    const currentDrag = drag;
    drag = null;

    if (currentDrag.moved) {
        suppressClick = performance.now() + 400;

        if (inside(event)) {
            tool = currentDrag.type;
            moveId = null;

            if (currentDrag.type === "person") {
                pendingVillagerIndex = currentDrag.villagerIndex ?? null;
            }

            place(currentDrag.type, point(event));
        }

        ghost = null;

        setTimeout(() => {
            document.querySelector(
                '[data-type="' + currentDrag.type + '"]'
            )?.blur();
        }, 0);
    }
});

document.addEventListener("pointercancel", clearDrag);

canvas.onclick = event => mapClick(point(event));

canvas.oncontextmenu = event => {
    event.preventDefault();
    cancelPlacement();
};

canvas.onpointerleave = () => {
    if (!drag) ghost = null;
};

canvas.onkeydown = event => {
    if (
        !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter"]
            .includes(event.key)
    ) return;

    event.preventDefault();

    focusPoint.x = Math.max(
        240,
        Math.min(
            1150,
            focusPoint.x +
            (event.key === "ArrowRight" ? 12 :
             event.key === "ArrowLeft" ? -12 : 0)
        )
    );

    focusPoint.y = Math.max(
        70,
        Math.min(
            740,
            focusPoint.y +
            (event.key === "ArrowDown" ? 12 :
             event.key === "ArrowUp" ? -12 : 0)
        )
    );

    ghost = { ...focusPoint };

    if (event.key === "Enter") mapClick(focusPoint);
};

document.addEventListener("keydown", event => {
    if (!dialog && event.code === "KeyR" && !event.repeat) {
        event.preventDefault();
        rotate();
    }

    if (dialog && event.key === "Tab") {
        const buttons = [
            ...$("overlay").querySelectorAll("button,a,input,textarea")
        ].filter(element => !element.disabled);

        if (!buttons.length) return;

        const current = buttons.indexOf(document.activeElement);
        const next = (
            current +
            (event.shiftKey ? -1 : 1) +
            buttons.length
        ) % buttons.length;

        event.preventDefault();
        buttons[next].focus();
    }

    if (event.key === "Escape" && !dialog) cancelPlacement();
});

/* WORK ORDERS */

function nearest(type, position) {
    return activeItems(type)
        .sort((a, b) => dist(a, position) - dist(b, position))[0];
}

function approach(target) {
    return { x: target.x, y: Math.min(750, target.y + 14) };
}

function order(worker, target, automatic = false) {
    if (!canEdit()) return;

    if (worker.job) {
        say(worker.name + " is busy. Cancel their job first to change it.");
        return;
    }

    let action = target.job || target.type;

    if (target.damaged || target.progress < 1) {
        say("This building is not ready.");
        return;
    }

    if (
        (action === "field" || action === "coop") &&
        !nearest("store", target)
    ) {
        say("Build a pātaka first to store your harvest and eggs.");
        selected = target.id;
        renderSelected();
        return;
    }

    if (action === "field") {
        if (s.people.some(person => person.job?.target === target.id)) {
            say("Another villager is already tending this field.");
            return;
        }

        if (target.stage === "growing") {
            say("The crops are growing. Give this villager another job.");
            return;
        }

        if (target.stage === "sown" && s.water < 2) {
            say("Collect two water units before watering this field.");
            return;
        }

        action = target.stage === "empty"
            ? "sow"
            : target.stage === "sown" ? "irrigate" : "harvest";
    }

    if (action === "well") action = "water";

    if (action === "coop") {
        if (!target.eggs) {
            say(
                "Eggs are not ready. Hens need 2 water " +
                "for each 6-egg batch, then 45 seconds."
            );
            return;
        }

        if (s.people.some(person => person.job?.target === target.id)) {
            say("Another worker is collecting these eggs.");
            return;
        }

        action = "eggs";
    }

    if (action === "market" || action === "trade") {
        if (!nearest("market", worker)) {
            say("Finish a wharekai before sharing food.");
            return;
        }

        if (s.food < 4) {
            say("A food-sharing trip needs four stored food units.");
            return;
        }

        action = "trade";
        s.food -= 4;
        target = nearest("market", worker);
    }

    if (action === "irrigate") s.water -= 2;

    if (!automatic) {
        worker.farmId = null;
        respond(worker, "yes");
    }

    worker.wait = "";

    worker.job = {
        action,
        target: target.id,
        dest: approach(target),
        home: { x: worker.x, y: worker.y },
        phase: "out",
        work: 0,
        carry: 0
    };

    if (action === "harvest" || action === "eggs") {
        say(
            worker.name + " is collecting " +
            (action === "eggs" ? "eggs" : "the harvest") + "."
        );
    }

    const descriptions = {
        wood: "collecting timber",
        water: "collecting water",
        sow: "sowing crops",
        irrigate: "watering crops",
        harvest: "harvesting crops",
        trade: "preparing a food-sharing delivery",
        eggs: "collecting eggs"
    };

    log(worker.name + ": " + (descriptions[action] || action) + ".");
    renderSelected();
    renderWorkers();
    save();
}

function refundJob(worker) {
    if (!worker.job) return;

    if (worker.job.action === "trade") s.food += 4;
    if (worker.job.action === "irrigate") s.water += 2;

    if (worker.job.action === "harvest") {
        const field = get(worker.job.target);
        if (field) field.harvestProgress = 0;
    }

    worker.job = null;
}

function stopWork(worker) {
    if (!canEdit()) return;

    worker.farmId = null;
    worker.wait = "";

    if (
        ["harvest", "eggs"].includes(worker.job?.action) &&
        worker.job.carry > 0
    ) {
        log(worker.name + " will finish delivering the food, then stop.");
    } else {
        refundJob(worker);
    }

    render();
    save();
}

function fieldWorker(item) {
    return s.people
        .filter(worker =>
            !worker.job &&
            (!worker.farmId || worker.farmId === item.id)
        )
        .sort((a, b) => dist(a, item) - dist(b, item))[0];
}

function assignField(worker, field) {
    if (!canEdit()) return;

    worker.farmId = null;

    if (field.stage !== "ripe") {
        say("The garden grows on its own. Come back when Harvest ready appears.");
        return;
    }

    order(worker, field);
}

function fieldAction(field, automatic = false) {
    if (!canEdit()) return;

    if (field.damaged || field.progress < 1) {
        say("Finish or repair this field first.");
        return;
    }

    const existing = s.people.find(worker =>
        worker.farmId === field.id ||
        worker.job?.target === field.id
    );

    if (existing?.job) {
        say(existing.name + " is already " + jobText(existing).toLowerCase() + ".");
        return;
    }

    const worker = existing || fieldWorker(field);

    if (!worker) {
        say("No available villager. Place one, or finish/cancel a current job.");
        return;
    }

    if (automatic) {
        assignField(worker, field);
        return;
    }

    worker.farmId = null;
    order(worker, field);
}

function farmTick(worker) {
    worker.farmId = null;
}

/* SELECTION PANELS */

function actionButton(label, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.title = label;
    button.textContent = label.includes(" / ")
        ? label.slice(label.lastIndexOf(" / ") + 3)
        : label;
    button.onclick = action;
    $("actions").append(button);
}

function positionSelection() {
    const panel = $("selectedPanel");
    const item = get(selected);

    if (!item || typeof canvas.getBoundingClientRect !== "function") return;

    if (item.type !== "person") {
        panel.style.left = "12px";
        panel.style.bottom = "12px";
        panel.style.top = "auto";
        return;
    }

    const bounds = mapBounds();
    const frame = canvas.parentElement.getBoundingClientRect();
    const width = panel.offsetWidth || 220;
    const height = panel.offsetHeight || 80;

    panel.style.bottom = "auto";

    panel.style.left = Math.max(
        8,
        Math.min(
            frame.width - width - 8,
            bounds.left - frame.left +
            item.x / 1200 * bounds.width - width / 2
        )
    ) + "px";

    panel.style.top = Math.max(
        bounds.top - frame.top + 4,
        bounds.top - frame.top +
        (item.y - 55) / 800 * bounds.height - height - 9
    ) + "px";
}

function syncSidebar() {
    if (typeof canvas.getBoundingClientRect !== "function") return;

    const frame = canvas.parentElement;
    const layout = document.querySelector(".layout");
    const first = layout.firstElementChild;

    layout.style.setProperty(
        "--map-height",
        frame.getBoundingClientRect().height + "px"
    );

    layout.style.setProperty(
        "--map-offset",
        (
            frame.getBoundingClientRect().top -
            first.getBoundingClientRect().top
        ) + "px"
    );

    const head = canvas.getBoundingClientRect().top -
        frame.getBoundingClientRect().top;

    frame.style.setProperty("--map-head-height", head + "px");
    frame.style.setProperty("--map-head-half", head / 2 + "px");

    positionSelection();
}

function renderSelected() {
    const item = get(selected);

    const signature = JSON.stringify([
        item?.id, tool, s.mode,
        item?.damaged, item?.progress >= 1,
        item?.stage, item?.eggs,
        item?.job?.phase, item?.job?.action,
        item?.farmId, s.water >= 2,
        activeItems("store").length,
        s.people.map(worker => [
            worker.id, !!worker.job, worker.farmId
        ])
    ]);

    const same = signature === selectedUI;
    selectedUI = signature;

    if (!same) $("actions").replaceChildren();

    $("selectedPanel").hidden =
        !item || s.mode === "storm" || !!tool;

    if (!item) {
        $("selection").textContent = tool
            ? "Placing " + catalog[tool].name
            : "No item selected";

        $("detail").textContent =
            "Select a villager, then a resource or working building.";
        return;
    }

    const cfg = catalog[item.type];

    $("selection").textContent = item.type === "person"
        ? item.name
        : cfg.name;

    $("selectedPanel").classList.toggle(
        "workerMenu",
        item.type === "person"
    );

    positionSelection();

    if (item.type === "person") {
        $("detail").textContent = item.job
            ? jobText(item)
            : "Ready: choose woodland, river, garden or wharekai.";

        if (same) return;

        if (item.job || item.farmId) {
            actionButton("Stop assignment", () => stopWork(item));
        } else {
            for (const resource of resources.filter(r => r.job !== "trade")) {
                actionButton(
                    resource.job === "water"
                        ? "Wai / Water"
                        : "Rākau / Wood",
                    () => order(item, resource)
                );
            }
        }

        return;
    }

    const farmer = item.type === "field"
        ? s.people.find(worker =>
            worker.farmId === item.id ||
            worker.job?.target === item.id
        )
        : null;

    if (item.damaged) {
        $("detail").textContent =
            (item.damageReason || "Floodwater reached this site.") +
            " Repair here or relocate and rebuild.";
    } else if (item.progress < 1) {
        $("detail").textContent =
            "Building · " + Math.round(item.progress * 100) + "%";
    } else if (item.type === "field") {
        const stages = {
            empty: "Bare soil · ready to grow.",
            sown: "Seeds sown.",
            growing: "Crops growing · " + Math.round(item.growth) + "%.",
            ripe: "Ready to harvest · " + yieldFor(item) + " food when delivered."
        };

        $("detail").textContent =
            stages[item.stage] + " " +
            (farmer ? farmer.name + ": " + jobText(farmer) + ". " : "") +
            (
                fertile(item)
                    ? "Alluvial soil · larger, quicker harvest."
                    : "Terrace soil · smaller, slower harvest."
            );
    } else {
        $("detail").textContent = cfg.brief;
    }

    if (item.type === "coop" && !item.damaged && item.progress >= 1) {
        $("detail").textContent =
            (item.eggs || 0) +
            " eggs ready. Each batch needs 2 water and 45 seconds. " +
            (item.eggs
                ? "Send a villager to collect them."
                : s.water < 2 && !item.eggCycle
                    ? "Collect river water first."
                    : "Eggs are developing.");
    }

    const needsStore =
        ["field", "coop"].includes(item.type) &&
        !item.damaged &&
        item.progress >= 1 &&
        !nearest("store", item);

    if (needsStore) {
        $("detail").textContent =
            "Build a pātaka first to store your harvest and eggs.";
    }

    if (same) return;

    if (
        item.type === "field" &&
        !item.damaged &&
        item.progress >= 1 &&
        item.stage === "ripe" &&
        !farmer?.job
    ) {
        actionButton("Hauhake / Collect harvest", () => fieldAction(item));
    }

    if (item.type === "coop" && !item.damaged && item.progress >= 1) {
        actionButton("Kohia ngā hēki / Collect eggs", () => {
            const worker = fieldWorker(item);
            if (!worker) return say("No available villager.");
            order(worker, item);
        });
    }

    if (needsStore) {
        $("actions").replaceChildren();
        actionButton("Build pātaka", () => setTool("store"));
    }

    actionButton("Hurihia te ahunga / Turn", rotate);

    actionButton("Move / rebuild", () => {
        if (!canEdit()) return;

        moveId = item.id;
        tool = item.type;
        toolFacing = item.facing || 0;
        ghost = { x: item.x, y: item.y };

        say("Click a new location. The old building stays until you place it.");
        renderSelected();
    });

    if (item.damaged) {
        actionButton("Repair · 3 timber", () => {
            if (!canEdit()) return;
            if (s.wood < 3) return say("Collect more timber first.");

            s.wood -= 3;
            item.damaged = false;
            item.progress = 0;

            if (item.type === "field") {
                item.stage = "empty";
                item.growth = 0;
            }

            log("Repair started.");
            render();
            save();
        });
    }

    actionButton("Remove / salvage", () => {
        if (!canEdit()) return;

        for (const person of s.people) {
            if (person.job?.target === item.id) refundJob(person);
            if (person.farmId === item.id) person.farmId = null;
        }

        s.items = s.items.filter(object => object.id !== item.id);
        s.wood += Math.floor(cfg.cost / 2);
        selected = null;

        log("Removed " + cfg.name.toLowerCase() + ". Some timber recovered.");
        render();
        save();
    });
}

function jobText(person) {
    if (person.job?.action === "eggs") {
        return person.job.phase === "out"
            ? "Walking to the hens"
            : person.job.phase === "work"
                ? "Collecting eggs"
                : person.job.phase === "waitStore"
                    ? "Holding eggs; needs a working pātaka"
                    : "Carrying eggs to the pātaka";
    }

    if (!person.job) {
        return person.farmId
            ? person.wait || "Assigned to field"
            : "Ready for a job";
    }

    if (person.job.phase === "waitStore") {
        return "Holding harvest · needs a finished store";
    }

    const job = person.job;

    if (job.phase === "out") {
        return {
            wood: "Walking to woodland",
            water: "Walking to water",
            sow: "Walking to field",
            irrigate: "Walking to field",
            harvest: "Walking to field",
            trade: "Walking to dining hall"
        }[job.action];
    }

    if (job.phase === "work") {
        return {
            wood: "Gathering timber",
            water: "Collecting water",
            sow: "Sowing seeds",
            irrigate: "Watering crops",
            harvest: "Harvesting crops",
            trade: "Preparing food to share"
        }[job.action];
    }

    return {
        wood: "Carrying timber back",
        water: "Carrying water back",
        harvest: "Delivering harvest to store",
        trade: "Delivering shared food"
    }[job.action] || "Returning";
}

/* VILLAGERS AND HUD */

function renderWorkers() {
    const signature = JSON.stringify([
        selected,
        ...s.people.map(person => [
            person.id, jobText(person)
        ])
    ]);

    if (workersUI === signature) return;
    workersUI = signature;

    $("workers").replaceChildren();

    for (let i = 0; i < 3; i++) {
        const person = s.people.find(p => p.name === names[i]);
        const button = document.createElement("button");

        button.type = "button";
        button.style.cssText =
            "width:100%;text-align:left;margin:4px 0;" +
            "touch-action:none;min-height:65px";

        button.className = person?.id === selected ? "selected" : "";

        if (person) {
            button.className += " placed";
            button.textContent = person.name;
            button.title = jobText(person);
        } else {
            button.innerHTML =
                '<img alt="" src="' +
                ART[i === 0 ? "workerFemale" : "workerMale"] +
                '" style="height:52px;width:40px;object-fit:contain;' +
                'float:left;margin-right:10px">' +
                "<strong>" + names[i] + "</strong>";

            button.onpointerdown = event => {
                if (!canEdit()) return;

                pendingVillagerIndex = i;

                drag = {
                    type: "person",
                    villagerIndex: i,
                    startX: event.clientX,
                    startY: event.clientY,
                    moved: false
                };

                button.setPointerCapture(event.pointerId);
            };
        }

        button.onclick = () => {
            if (!canEdit() || performance.now() <= suppressClick) return;

            if (person) {
                selectWorker(person);
            } else {
                pendingVillagerIndex = i;
                setTool("person");
            }
        };

        $("workers").append(button);
    }
}

function requirements() {
    return [
        [activeItems("house").length >= 3, "3 finished houses / shelter for six"],
        [s.people.length === 3, "3 villagers placed"],
        [activeItems("field").length >= 2, "2 working crop fields"],
        [activeItems("store").length >= 1, "A finished food store"],
        [activeItems("marae").length >= 1, "A finished marae"],
        [activeItems("market").length >= 1, "A finished dining hall"],
        [s.food >= 18, "18 stored food"],
        [s.water >= 8, "8 collected water"],
        [s.trade >= 1, "1 completed food-sharing trip"]
    ];
}

function renderLog() {
    $("log").replaceChildren();

    for (const line of s.journal) {
        const li = document.createElement("li");
        li.textContent = line;
        $("log").append(li);
    }
}

function renderHud() {
    for (const [index, button] of Array.from($("workers").children).entries()) {
        if (button.classList.contains("placed") && !button.querySelector("img")) {
            const img = document.createElement("img");
            img.src = ART[index === 0 ? "workerFemale" : "workerMale"];
            img.alt = "";
            button.prepend(img);
        }
    }

    $("stageBuild").classList.toggle(
        "active",
        s.mode === "build" && !s.success && !s.warningRemaining
    );

    $("stageFlood").classList.toggle(
        "active",
        s.mode === "storm" || s.warningRemaining > 0
    );

    $("stageReview").classList.toggle("active", !!s.success);

    for (const key of ["wood", "food", "water", "trade"]) {
        $(key).textContent = Math.floor(s[key]);
    }

    const goals = requirements();
    const shortGoals = [
        "3 houses", "3 villagers", "2 gardens",
        "Food store", "Marae", "Dining hall",
        "18 stored food", "8 water", "1 food-sharing trip"
    ];

    $("checks").innerHTML = goals.map(([ok, text], index) =>
        '<div title="' + text + '" class="' + (ok ? "yes" : "no") + '">' +
        '<span class="checkMark">' + (ok ? "✓" : "") + "</span>" +
        shortGoals[index] + "</div>"
    ).join("");

    const completed = goals.filter(goal => goal[0]).length;

    $("targetCount").textContent = completed + " / 9";
    $("progress").style.width = completed / goals.length * 100 + "%";

    $("clock").textContent =
        Math.floor(s.time / 60).toString().padStart(2, "0") +
        ":" +
        Math.floor(s.time % 60).toString().padStart(2, "0");

    $("clock").title = "No time limit";

    $("phase").textContent =
        s.mode === "storm"
            ? "Storm test " + (s.tests.length + 1)
            : s.success
                ? "Village passed · settlement review unlocked"
                : s.tests.length
                    ? "Adapt and retest"
                    : "Establish your village";

    $("review").hidden = !s.success;
    $("review").textContent = s.quizDone ? "Book task" : "Open quiz";

    $("storm").disabled = s.mode === "storm" || paused;
    $("storm").textContent = s.tests.length ? "Retest flood" : "Test flood";

    $("stormTop").disabled =
        s.mode === "storm" || paused || s.warningRemaining > 0;
}

const goalNames = [
    "Homes built",
    "Three villagers placed",
    "Two gardens ready",
    "Food store built",
    "Marae built",
    "Dining hall built",
    "18 food stored",
    "8 water collected",
    "Food shared with your neighbour"
];

function showNextToast() {
    const toast = toastQueue.shift();
    if (!toast) return;

    $("goalToast").innerHTML =
        "<strong>✓ Target achieved · " +
        toast.number + " / 9</strong>" + toast.name;

    $("goalToast").hidden = false;
    toastRemaining = 3;
    tone(780, 0.15);
}

function checkMilestones(dt) {
    s.goalEarned ??= [];

    const goals = requirements();
    let added = false;

    goals.forEach(([ok], index) => {
        if (ok && !s.goalEarned.includes(index)) {
            s.goalEarned.push(index);

            toastQueue.push({
                number: s.goalEarned.length,
                name: goalNames[index]
            });

            added = true;
        }
    });

    if (added) save();

    if (toastRemaining > 0) {
        toastRemaining -= dt;

        if (toastRemaining <= 0) $("goalToast").hidden = true;
    } else if (toastQueue.length) {
        showNextToast();
    }

    if (
        !s.success &&
        !s.autoFloodDone &&
        !s.warningRemaining &&
        goals.every(goal => goal[0])
    ) {
        s.autoFloodDone = true;
        s.warningRemaining = 5;
        tool = moveId = selected = null;

        clearDrag();

        $("floodWarning").hidden = false;
        $("goalToast").hidden = true;

        toastQueue = [];
        toastRemaining = 0;

        tone(170, 0.4);
        save();
        render();
    }
}

function render() {
    renderHud();
    renderSelected();
    renderWorkers();
    renderLog();
    renderGuide();

    $("cancelPlacement").hidden = !tool;

    document.querySelectorAll(".tile").forEach(button => {
        const type = button.dataset.type;
        button.classList.toggle("selected", type === tool);
        button.querySelector("small").textContent =
            catalog[type].cost + " wood";
    });

    $("tool").textContent = tool
        ? "Placing " + catalog[tool].name + " · Esc cancels"
        : "Free placement · Esc cancels";
}

function renderGuide() {
    const idle = s.people.find(person => !person.job && !person.farmId);
    const worker = s.people.find(person => person.id === selected);
    const busy = s.people.some(person => person.job);

    let text;
    let kind;
    let target;

    if (tool) {
        text = "Place " + (
            tool === "person"
                ? names[pendingVillagerIndex ??
                    names.findIndex(name =>
                        !s.people.some(person => person.name === name)
                    )]
                : catalog[tool].name
        ) + ". Press Escape to cancel.";
        kind = "cancel";
    } else if (s.people.length < 3) {
        text = "Drag your three villagers onto the land.";
        kind = "villagers";
    } else if (worker) {
        text = worker.name + ": " + (
            worker.job
                ? jobText(worker)
                : "Choose woodland, river, a ready garden or the chicken run."
        );

        if (!worker.job) {
            kind = "resources";
            target = worker.id;
        }
    } else if (!s.journal.some(t => /timber delivered|rākau 10/.test(t))) {
        text = "Choose a villager, then click the woodland.";
        kind = "wood";
    } else if (!s.journal.some(t => /water collected|wai 4/.test(t))) {
        text = "Choose a villager, then click the river.";
        kind = "water";
    } else if (!activeItems("store").length) {
        text = "Build a pātaka to store your food.";
        kind = "store";
    } else if (!activeItems("field").length) {
        text = "Place a garden. It grows by itself.";
        kind = "field";
    } else if (s.food < 18) {
        text = "Wait for Harvest ready, then send a villager.";
        kind = "farm";
    } else {
        text = "Finish your village targets. A flood will test your choices.";
        kind = "prepare";
    }

    $("nextStep").title = text;

    $("nextStep").textContent =
        s.success
            ? s.quizDone
                ? "Open Book task to create your settlement advertisement."
                : "Flood survived. Open the quiz to finish."
            : tool
                ? "Place " + shortNames[tool] + ". Esc cancels."
                : worker?.job
                    ? worker.name + ": " + jobText(worker).split(" / ").pop()
                    : kind === "resources"
                        ? "Click woodland, river or a ready garden."
                        : text;

    const signature = [kind, target, idle?.id, !!busy, tool].join(":");
    if (signature === guideUI) return;
    guideUI = signature;

    $("guideActions").replaceChildren();

    const add = (label, action) => {
        const button = document.createElement("button");
        button.textContent = label;
        button.onclick = action;
        $("guideActions").append(button);
    };

    if (kind === "resources") {
        for (const resource of resources.filter(r => r.job !== "trade")) {
            add(resource.name, () => order(get(target), resource));
        }
        return;
    }

    if (kind === "wood" || kind === "water") {
        if (idle) {
            add("Select " + idle.name, () => selectWorker(idle));
        } else {
            add("Check workers", () => {
                if (s.people[0]) selectWorker(s.people[0]);
            });
        }
    }

    if (kind === "store" || kind === "field") {
        add("Build " + catalog[kind].name, () => setTool(kind));
    }

    if (kind === "farm" && idle) {
        add("Select " + idle.name, () => selectWorker(idle));
    }
}

function resetVillage() {
    s = defaults();
    selected = tool = moveId = null;
    clearDrag();

    selectedUI = workersUI = guideUI = "";
    toastQueue = [];
    toastRemaining = 0;

    $("goalToast").hidden = true;
    $("floodWarning").hidden = true;

    paused = false;
    $("pause").textContent = "Pause";

    close();
    render();
    save();
}

/* WALKING AND OBSTACLE ROUTING */

function move(worker, destination, dt) {
    const key = [
        Math.round(destination.x),
        Math.round(destination.y),
        s.items.map(item =>
            item.id + ":" + item.x + ":" + item.y
        ).join("|")
    ].join("/");

    if (worker.routeKey !== key) {
        worker.routeKey = key;
        worker.route = planRoute(worker, destination);
    }

    if (!worker.route.length) return dist(worker, destination) < 4;

    const aim = worker.route[0];
    const length = dist(worker, aim);
    let speed = 58;

    if (
        s.items.some(item =>
            item.type === "path" &&
            !item.damaged &&
            dist(item, worker) < 33
        )
    ) {
        speed = 68;
    }

    const amount = Math.min(length, speed * dt);

    if (length) {
        worker.x += (aim.x - worker.x) / length * amount;
        worker.y += (aim.y - worker.y) / length * amount;
    }

    if (length < 3) worker.route.shift();

    return !worker.route.length && dist(worker, destination) < 4;
}

function planRoute(start, end) {
    const boxes = s.items
        .filter(item => item.type !== "path")
        .map(item => {
            const cfg = catalog[item.type];

            return {
                l: item.x - cfg.w * 0.49 - 8,
                r: item.x + cfg.w * 0.49 + 8,
                t: item.y - (
                    item.type === "field"
                        ? cfg.h
                        : Math.min(42, cfg.h * 0.45)
                ) - 8,
                b: item.y + 8
            };
        });

    const inBox = (point, box) =>
        point.x > box.l && point.x < box.r &&
        point.y > box.t && point.y < box.b;

    const blockers = boxes.filter(box =>
        !inBox(start, box) && !inBox(end, box)
    );

    const clear = (a, b) => {
        const steps = Math.max(1, Math.ceil(dist(a, b) / 4));

        for (let i = 0; i <= steps; i++) {
            const point = {
                x: a.x + (b.x - a.x) * i / steps,
                y: a.y + (b.y - a.y) * i / steps
            };

            if (blockers.some(box => inBox(point, box))) return false;
        }

        return true;
    };

    if (clear(start, end)) return [{ ...end }];

    const nodes = [{ ...start }, { ...end }];

    for (const box of blockers) {
        for (const point of [
            { x: box.l - 2, y: box.t - 2 },
            { x: box.r + 2, y: box.t - 2 },
            { x: box.l - 2, y: box.b + 2 },
            { x: box.r + 2, y: box.b + 2 }
        ]) {
            if (
                point.x > 5 && point.x < 1195 &&
                point.y > 5 && point.y < 795 &&
                !blockers.some(other => inBox(point, other))
            ) nodes.push(point);
        }
    }

    const costs = nodes.map(() => Infinity);
    const previous = [];
    const used = new Set();
    costs[0] = 0;

    for (let count = 0; count < nodes.length; count++) {
        let current = -1;

        for (let i = 0; i < nodes.length; i++) {
            if (
                !used.has(i) &&
                (current < 0 || costs[i] < costs[current])
            ) current = i;
        }

        if (current < 0 || !Number.isFinite(costs[current])) break;

        if (current === 1) {
            const route = [];

            for (let node = 1; node !== 0; node = previous[node]) {
                route.unshift(nodes[node]);
            }

            return route;
        }

        used.add(current);

        for (let next = 1; next < nodes.length; next++) {
            if (!used.has(next) && clear(nodes[current], nodes[next])) {
                const cost = costs[current] + dist(nodes[current], nodes[next]);

                if (cost < costs[next]) {
                    costs[next] = cost;
                    previous[next] = current;
                }
            }
        }
    }

    return [];
}

/* JOB PROGRESS */

function workTick(worker, dt) {
    const job = worker.job;
    if (!job) return;

    const target = get(job.target) ||
        resources.find(resource => resource.id === job.target);

    if (
        (job.phase === "out" || job.phase === "work") &&
        (!target || target.damaged)
    ) {
        refundJob(worker);
        return;
    }

    if (
        ["harvest", "eggs"].includes(job.action) &&
        (job.phase === "back" || job.phase === "waitStore")
    ) {
        const store = nearest("store", worker);

        if (!store) {
            job.phase = "waitStore";
            worker.wait = "Holding food · waiting for a finished store";
            return;
        }

        job.phase = "back";
        job.dest = approach(store);
    }

    if (job.phase === "out") {
        if (move(worker, job.dest, dt)) job.phase = "work";
        return;
    }

    if (job.phase === "work") {
        job.work += dt;

        const length = {
            wood: 6, water: 5, sow: 8,
            irrigate: 6, harvest: 7, trade: 6
        }[job.action] || 5;

        if (job.action === "harvest" && target) {
            target.harvestProgress = Math.min(1, job.work / length);
        }

        if (job.work < length) return;

        if (job.action === "eggs") {
            job.carry = target.eggs || 0;
            target.eggs = 0;

            const store = nearest("store", worker);

            if (!store) {
                job.phase = "waitStore";
                return;
            }

            job.dest = approach(store);
            job.phase = "back";
            render();
            return;
        }

        if (job.action === "sow") {
            target.stage = "sown";
            worker.job = null;
            log(worker.name + " sowed a field.");
            render();
            return;
        }

        if (job.action === "irrigate") {
            target.stage = "growing";
            target.growth = 0;
            worker.job = null;
            log(worker.name + " watered a field.");
            render();
            return;
        }

        if (job.action === "harvest") {
            target.stage = "growing";
            target.growth = 0;
            target.harvestProgress = 0;
            job.carry = yieldFor(target);

            const store = nearest("store", worker);

            if (!store) {
                job.phase = "waitStore";
                worker.wait = "Holding harvest · waiting for a finished store";
                return;
            }

            job.dest = approach(store);
        } else {
            job.carry = job.action === "wood"
                ? 10
                : job.action === "water" ? 4 : 1;

            job.dest = job.action === "trade"
                ? approach(resources[2])
                : job.home;
        }

        job.phase = "back";
        return;
    }

    if (move(worker, job.dest, dt)) {
        if (job.action === "wood") s.wood += job.carry;
        if (job.action === "water") s.water += job.carry;

        if (["harvest", "eggs"].includes(job.action)) {
            s.food += job.carry;

            floaters.push({
                x: worker.x,
                y: worker.y - 60,
                t: 3,
                text: "+" + job.carry + " food stored"
            });
        }

        if (job.action === "trade") s.trade += 1;

        const messages = {
            wood: "10 timber delivered.",
            water: "4 water collected.",
            harvest: job.carry + " food delivered to the store.",
            eggs: job.carry + " eggs delivered to the pātaka.",
            trade: "Food-sharing delivery complete."
        };

        const message = messages[job.action];
        worker.job = null;

        log(worker.name + ": " + message);
        tone(650);
        render();
        save();
    }
}

/* FLOOD TEST */

function stormPrompt() {
    if (!canEdit()) return;
    if (!s.items.length) return say("Build a village before testing.");

    const ready = requirements().every(goal => goal[0]);

    open(
        "A repeatable test",
        "Ready to test your decisions?",
        "<p>The storm is identical each time. Villagers take shelter. " +
        "Exposed buildings and crops can be damaged. Surviving items stay " +
        "in place. You can repair or relocate afterwards.</p><p>" +
        (ready
            ? "Your village has everything in the brief."
            : "Your village is not fully prepared yet. You can still test, " +
              "but passing needs all the village targets.") +
        "</p>",
        [
            ["Run the storm", () => { close(); startStorm(); }, "gold"],
            ["Keep preparing", close]
        ]
    );
}

function startStorm() {
    s.warningRemaining = 0;
    $("floodWarning").hidden = true;

    for (const worker of s.people) refundJob(worker);

    tool = null;
    moveId = null;
    selected = null;
    clearDrag();

    s.mode = "storm";
    s.flood = 0;
    stormTime = 0;

    for (const worker of s.people) {
        const safe = activeItems("house")
            .filter(item => !risk(item))
            .sort((a, b) => dist(a, worker) - dist(b, worker))[0];

        worker.shelter = safe
            ? approach(safe)
            : { x: 1120, y: 650 };
    }

    s.before = {
        food: s.food,
        water: s.water,
        ready: requirements().every(goal => goal[0])
    };

    s.testSnapshot = s.items.map(item => ({
        id: item.id,
        type: item.type,
        x: item.x,
        y: item.y,
        facing: item.facing,
        damaged: item.damaged,
        stage: item.stage,
        progress: item.progress
    }));

    log("Rain is moving up the valley. The river is rising.");
    render();
    save();
}

function endStorm() {
    const losses = [];

    for (const item of s.items) {
        if (!item.damaged && risk(item)) {
            item.damaged = true;

            item.damageReason =
                item.type === "field"
                    ? "Floodwater washed over this low-lying field and ruined its crops."
                    : item.type === "path"
                        ? "The river washed over this path."
                        : "The river reached the base of this " +
                          catalog[item.type].name.toLowerCase() + ".";

            losses.push(item);

            if (item.type === "field") {
                item.stage = "empty";
                item.growth = 0;
                item.harvestProgress = 0;
            }
        }
    }

    if (s.items.some(item => item.type === "store" && item.damaged)) {
        s.food = 0;
    }

    for (const item of losses) {
        if (item.type === "coop") {
            item.eggs = 0;
            item.eggTime = 0;
            item.eggCycle = false;
        }
    }

    const passed = requirements().every(goal => goal[0]);

    const report = {
        n: s.tests.length + 1,
        losses: losses
            .filter(item => item.type !== "path")
            .map(item => catalog[item.type].name),
        food: s.food,
        water: s.water,
        pass: passed,
        house: activeItems("house").length,
        layout: s.items.map(item => ({
            id: item.id,
            type: item.type,
            x: item.x,
            y: item.y,
            facing: item.facing,
            damaged: item.damaged,
            stage: item.stage,
            progress: item.progress
        }))
    };

    s.tests.push(report);
    s.mode = "build";
    s.success = passed;
    s.lastReport = report;

    log(
        "Storm " + report.n + ": " +
        report.losses.length + " buildings/fields damaged; " +
        s.food + " food remains."
    );

    render();
    save();

    const older = s.tests.length > 1
        ? s.tests[s.tests.length - 2]
        : null;

    const list = report.losses.length
        ? report.losses.join(", ")
        : "None";

    open(
        "Storm " + report.n + " / Field report",
        passed ? "The village endured" : "What will you change?",
        "<p><strong>New damage:</strong> " + list + ".</p>" +
        "<p><strong>Shelter:</strong> " + report.house + " / 3 houses · " +
        "<strong>Food:</strong> " + report.food + " / 18 · " +
        "<strong>Water:</strong> " + report.water + " / 8.</p>" +
        (older
            ? "<p>Previous test: " + older.losses.length +
              " new losses, " + older.food + " food. This test: " +
              report.losses.length + " new losses, " +
              report.food + " food.</p>"
            : "") +
        comparisonHTML() +
        "<p>" +
        (passed
            ? "Your village met all the targets after this flood."
            : "Survivors remain. Repair or move damaged items, " +
              "replenish supplies, then test again. Everyone is safe.") +
        "</p>",
        passed
            ? [
                ["Open settlement review", () => {
                    close();
                    quizStart();
                }, "gold"],
                ["Return to village", close]
            ]
            : [["Return and adapt", close, "gold"]]
    );

    drawComparisons();
}

function comparisonHTML() {
    const mapped = s.tests.filter(test => Array.isArray(test.layout));
    const first = mapped[0];
    const latest = mapped.at(-1);

    if (!first) return "";

    return (
        '<div class="comparison">' +
        "<figure><figcaption>First test (#" + first.n + ") · " +
        first.house + " houses · " + first.food + " food</figcaption>" +
        '<canvas id="firstLayout" width="480" height="320" ' +
        'aria-label="First flood test; damaged items marked red"></canvas>' +
        "</figure>" +
        "<figure><figcaption>Latest test (#" + latest.n + ") · " +
        latest.house + " houses · " + latest.food + " food</figcaption>" +
        '<canvas id="latestLayout" width="480" height="320" ' +
        'aria-label="Latest flood test; damaged items marked red"></canvas>' +
        "</figure></div>" +
        '<p class="hint">Red crosses mark damaged items. ' +
        "Same storm, different placement decisions.</p>"
    );
}

function drawComparisons() {
    const mapped = s.tests.filter(test => Array.isArray(test.layout));

    for (const [id, report] of [
        ["firstLayout", mapped[0]],
        ["latestLayout", mapped.at(-1)]
    ]) {
        const element = $(id);
        if (!element || !report?.layout) continue;

        const cx = element.getContext("2d");
        cx.clearRect(0, 0, 480, 320);
        cx.save();
        cx.scale(0.4, 0.4);

        if (imgs.terrain?.complete && imgs.terrain.naturalWidth) {
            cx.drawImage(imgs.terrain, 0, 0, 1200, 800);
        }

        cx.fillStyle = "#6aabc089";
        cx.beginPath();
        cx.moveTo(0, 0);

        for (let y = 0; y <= 800; y += 10) {
            cx.lineTo(shore(y), y);
        }

        cx.lineTo(0, 800);
        cx.fill();

        for (const item of [...report.layout].sort((a, b) => a.y - b.y)) {
            const cfg = catalog[item.type];

            const key = item.type === "field"
                ? item.damaged
                    ? "fieldDamage"
                    : item.stage === "empty"
                        ? "soil"
                        : item.stage === "sown" || item.stage === "growing"
                            ? "seedlings"
                            : "field"
                : item.damaged && item.type === "house"
                    ? "houseDamage"
                    : cfg.art;

            const img = imgs[key];

            if (img?.complete && img.naturalWidth) {
                cx.save();
                cx.translate(item.x, item.y);
                cx.scale(item.facing ? -1 : 1, 1);
                cx.drawImage(img, -cfg.w / 2, -cfg.h, cfg.w, cfg.h);
                cx.restore();
            }

            if (item.damaged) {
                cx.strokeStyle = "#ff8966";
                cx.lineWidth = 7;
                cx.beginPath();
                cx.moveTo(item.x - 12, item.y - 25);
                cx.lineTo(item.x + 12, item.y - 1);
                cx.moveTo(item.x + 12, item.y - 25);
                cx.lineTo(item.x - 12, item.y - 1);
                cx.stroke();
            }
        }

        cx.restore();
    }
}

/* SETTLEMENT ADVERTISEMENT ACTIVITY */

const adPlaces = [
    {
        id: "river",
        name: "River valley",
        tag: "Water + fertile soil",
        risk: "Low ground can flood",
        facts: [
            "A freshwater river and nearby woodland.",
            "Rich, flat soil on the valley floor.",
            "Higher terraces above the riverbank.",
            "Heavy rain can flood the low ground.",
            "Water must be carried farther to uphill homes."
        ]
    },
    {
        id: "volcano",
        name: "Volcanic foothills",
        tag: "Rich soil + spring water",
        risk: "Eruptions + steep slopes",
        facts: [
            "Rich soil on some lower slopes.",
            "A freshwater spring within walking distance.",
            "Some flat land, but many steep slopes.",
            "The nearby volcano could erupt.",
            "An escape route away from the volcano must stay clear."
        ]
    },
    {
        id: "coast",
        name: "Sheltered coast",
        tag: "Fishing + boat travel",
        risk: "Storm waves + dry summers",
        facts: [
            "A bay with fishing grounds and boat access.",
            "A small stream supplies fresh water.",
            "An inland ridge overlooks the coast.",
            "Storm waves can reach low coastal land.",
            "The stream can run low in dry summers."
        ]
    }
];

function adMap(id) {
    return (
        '<div class="epicLandscape ' + id + '" role="img" ' +
        'aria-label="Illustrated fictional ' + id + ' landscape" ' +
        'style="background-image:url(' + ART.locations + ')"></div>'
    );
}

function adSide(chosenArea) {
    return `
        <aside class="pitchSide">
            <small>IN YOUR BOOK · 15–20 minutes</small>
            <h3>Your advert</h3>
            <p>Make people want to move here.</p>
            <button data-ad-go="locations">
                ${chosenArea ? chosenArea.name + " · Change area" : "Pick your area"}
            </button>
            <ol>
                <li>Pick your place.</li>
                <li>Give three reasons.</li>
                <li>Explain one risk + your plan.</li>
            </ol>
            <h4>Include these</h4>
            <ul class="pitchChecklist">
                <li>Your own name + slogan</li>
                <li>A location picture</li>
                <li>Three explained benefits</li>
                <li>One hazard + preparation</li>
                <li>An invitation to join</li>
            </ul>
            <div class="originalNotice">
                The example is a desert oasis. You cannot choose it.
                Use your own area’s facts — not the example’s words.
            </div>
            <button class="gold" data-ad-go="mission">Plan my advert</button>
        </aside>
    `;
}

function advertisementExample() {
    return `
        <article class="oasisPoster" aria-label="Worked settlement advertisement">
            <div class="oasisHero" style="background-image:url(${ART.oasis})">
                <span class="posterEyebrow">
                    FICTIONAL DESERT OASIS · EXAMPLE ONLY
                </span>
                <h3><span>Move to</span> SUNSPRING</h3>
                <p>Grow together.<br>Thrive in the shade.</p>
            </div>

            <div class="posterBenefits">
                <section>
                    <b>SPRING WATER</b>
                    <p>A nearby spring supplies our daily water.</p>
                </section>
                <section>
                    <b>DATE GARDENS</b>
                    <p>Watered garden plots help families grow food.</p>
                </section>
                <section>
                    <b>TRADING TRAIL</b>
                    <p>Passing traders let us exchange goods.</p>
                </section>
            </div>

            <div class="posterRisk">
                <b>HOT DAYS. LIMITED WATER.</b>
                <p>We will store water, share it carefully and build
                shaded spaces. A long dry spell could still reduce
                our supply.</p>
            </div>

            <p class="posterInvite">
                Growers, makers and families — bring your skills!
            </p>

            <footer>
                Imagined location, not a guarantee of safety.
                Example only: choose a different setting for your own advert.
            </footer>
        </article>
    `;
}

function openAdvertisement(tab) {
    tab = tab || (s.adLocation ? "mission" : "locations");

    const chosenArea = adPlaces.find(place => place.id === s.adLocation);

    if (!chosenArea && tab === "mission") tab = "locations";

    const nav =
        '<nav class="adTabs" aria-label="Book activity">' +
        [
            ["locations", "Choose area"],
            ["mission", "Your mission"],
            ["example", "Example advert"]
        ].map(([id, label]) =>
            '<button data-ad-tab="' + id + '" class="' +
            (id === tab ? "selected" : "") +
            '" aria-pressed="' + (id === tab) + '">' +
            label + "</button>"
        ).join("") +
        "</nav>";

    let content;

    if (tab === "locations") {
        content = `
            <header class="expeditionTitle">
                <small>YOUR NEXT CHAPTER</small>
                <h3>Choose your<br><em>new home.</em></h3>
                <p>Every place has promise. Every place has a challenge.</p>
            </header>

            <div class="epicLocations">
                ${adPlaces.map(place => `
                    <article class="epicCard ${place.id === s.adLocation ? "selected" : ""}">
                        ${adMap(place.id)}
                        <div class="epicCardCopy">
                            <h4>${place.name}</h4>
                            <p class="opportunity">${place.tag}</p>
                            <p class="hazard">${place.risk}</p>
                            <button class="gold" data-ad-explore="${place.id}">
                                Explore this area
                            </button>
                        </div>
                    </article>
                `).join("")}
            </div>

            <p class="expeditionFoot">
                Choose an area · Weigh up the facts · Create your advert
                <br>
                <small>Fictional locations for your book task.
                This does not move your game village.</small>
            </p>
        `;
    } else if (tab === "example") {
        content =
            '<div class="pitchLayout">' +
            advertisementExample() +
            adSide(chosenArea) +
            '</div><details class="exampleNotes">' +
            "<summary>Why does this example work?</summary>" +
            "<p><b>Headline:</b> grabs attention. " +
            "<b>Slogan:</b> makes it memorable. " +
            "<b>Benefits:</b> explain how local resources help. " +
            "<b>Warning:</b> admits a problem and gives a plan. " +
            "<b>Invitation:</b> asks people to join.</p>" +
            "<p>Borrow these features, not the wording. " +
            "Sunspring is not one of your choices.</p></details>";
    } else {
        content = `
            <div class="pitchLayout">
                <section class="planningCanvas">
                    <div class="planHero">
                        ${adMap(chosenArea.id)}
                        <div>
                            <small>YOUR CHOSEN AREA</small>
                            <h3>${chosenArea.name}</h3>
                            <p>Your settlement. Your name. Your pitch.</p>
                        </div>
                    </div>

                    <div class="planBody">
                        <h4>Make a poster: “Come and live here!”</h4>
                        <p>Invite new families to your settlement.
                        Use the facts below to explain why they should join.</p>

                        <details open>
                            <summary>Your area’s facts</summary>
                            <ul>
                                ${chosenArea.facts.map(fact => "<li>" + fact + "</li>").join("")}
                            </ul>
                        </details>

                        <div class="bookPlan">
                            <section>
                                <small>3–5 MINUTES</small>
                                <h4>Weigh up your choice</h4>
                                <p>Make three columns in your book:</p>
                                <table class="adSortTable">
                                    <tr>
                                        <th>Benefits</th>
                                        <th>Hazards or problems</th>
                                        <th>How we could manage it</th>
                                    </tr>
                                    <tr>
                                        <td>At least two</td>
                                        <td>At least one</td>
                                        <td>One sensible plan</td>
                                    </tr>
                                </table>
                            </section>

                            <section>
                                <small>ABOUT 10 MINUTES</small>
                                <h4>Make your advert</h4>
                                <p>Use half a page or one page.
                                Make your own name, slogan and picture.
                                Explain three benefits, one danger and your plan.
                                Finish with an invitation.</p>
                                <button data-ad-go="example">
                                    See the finished example
                                </button>
                            </section>

                            <section>
                                <small>2 MINUTES</small>
                                <h4>Would you move there?</h4>
                                <p>A partner adds:
                                “I would / wouldn’t settle here because…”</p>
                                <p>Working alone? Write what a new family might think.</p>
                            </section>
                        </div>

                        <details>
                            <summary>Need a sentence starter?</summary>
                            <p>“Nearby ___ helps families to ___.”</p>
                            <p>“One danger is ___. Our plan is ___.”</p>
                        </details>

                        <div class="originalNotice">
                            Originality check: underline three facts from YOUR
                            chosen area. Your name, slogan and warning must
                            fit this place, not Sunspring.
                        </div>
                    </div>
                </section>

                ${adSide(chosenArea)}
            </div>
        `;
    }

    open(
        "GEOQUEST · QUEST 07",
        "Build a place. Tell its story.",
        nav + '<div class="adContent">' + content + "</div>",
        [["Return to village", close, "gold"]]
    );

    $("overlay").classList.toggle("bookWorkspace", true);

    document.querySelectorAll("[data-ad-tab]").forEach(button => {
        button.onclick = () => openAdvertisement(button.dataset.adTab);
    });

    document.querySelectorAll("[data-ad-go]").forEach(button => {
        button.onclick = () => openAdvertisement(button.dataset.adGo);
    });

    document.querySelectorAll("[data-ad-explore]").forEach(button => {
        button.onclick = () => exploreArea(button.dataset.adExplore);
    });

    setTimeout(() => {
        $("modalBody").querySelector(".adTabs .selected")
            ?.focus({ preventScroll: true });

        const box = $("overlay").querySelector(".dialog");
        if (box) box.scrollTop = 0;
    }, 0);
}

function exploreArea(id) {
    const place = adPlaces.find(area => area.id === id);
    if (!place) return;

    open(
        "EXPLORE YOUR OPTIONS",
        place.name,
        '<div class="areaExplore">' + adMap(id) +
        "<div><small>READ THE LAND</small><h3>" + place.name +
        "</h3><ul>" +
        place.facts.map(fact => "<li>" + fact + "</li>").join("") +
        "</ul><p>Can you explain three benefits and prepare for one hazard here?</p>" +
        '<button class="gold" id="confirmAdArea">Choose this area</button>' +
        '<button id="backAdAreas">Compare other areas</button>' +
        "</div></div>",
        [["Return to village", close, ""]]
    );

    $("overlay").classList.toggle("bookWorkspace", true);

    $("confirmAdArea").onclick = () => {
        s.adLocation = id;
        save();
        openAdvertisement("mission");
    };

    $("backAdAreas").onclick = () => openAdvertisement("locations");

    setTimeout(() => {
        $("confirmAdArea")?.focus({ preventScroll: true });
        const box = $("overlay").querySelector(".dialog");
        if (box) box.scrollTop = 0;
    }, 0);
}

/* =====================================================
   QUEST 7 — SETTLEMENT SENTINEL REWARD
   ===================================================== */

const SETTLEMENT_REWARD_ID = "settlement-sentinel";
const COLLECTION_KEY = "geoQuestRewards";

function settlementRewardCollected() {
    try {
        const rewards = JSON.parse(
            localStorage.getItem(COLLECTION_KEY) || "[]"
        );

        return Array.isArray(rewards) &&
            rewards.includes(SETTLEMENT_REWARD_ID);
    } catch {
        return false;
    }
}

function saveSettlementReward() {
    try {
        const rewards = JSON.parse(
            localStorage.getItem(COLLECTION_KEY) || "[]"
        );

        if (!Array.isArray(rewards)) {
            throw new Error("The collection could not be read.");
        }

        if (!rewards.includes(SETTLEMENT_REWARD_ID)) {
            rewards.push(SETTLEMENT_REWARD_ID);
        }

        localStorage.setItem(
            COLLECTION_KEY,
            JSON.stringify(rewards)
        );

        return true;
    } catch (error) {
        console.warn("Reward could not be saved.", error);
        return false;
    }
}

function openSettlementReward() {
    if (!s.success || !s.quizDone) return;

    if (settlementRewardCollected()) {
        openAdvertisement();
        return;
    }

    open(
        "Quest 07 complete",
        "Something is waking inside…",
        `
        <style>
            .sentinelStage {
                text-align: center;
                padding: 12px 0;
            }

            .sentinelStage img {
                display: block;
                width: min(100%, 340px);
                height: 280px;
                object-fit: contain;
                margin: 0 auto 16px;
                filter: drop-shadow(
                    0 0 22px rgba(255, 125, 20, .35)
                );
            }

            .sentinelStage p {
                max-width: 420px;
                margin: 10px auto;
                line-height: 1.5;
            }

            .sentinelOpening {
                animation: sentinelShake .18s
                    ease-in-out infinite alternate;
            }

            .sentinelReveal {
                animation: sentinelAppear .65s ease-out both;
            }

            @keyframes sentinelShake {
                from {
                    transform: translateX(-4px) rotate(-2deg);
                }
                to {
                    transform: translateX(4px) rotate(2deg);
                }
            }

            @keyframes sentinelAppear {
                from {
                    opacity: 0;
                    transform: translateY(24px) scale(.75);
                }
                to {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }

            @media (prefers-reduced-motion: reduce) {
                .sentinelOpening,
                .sentinelReveal {
                    animation: none;
                }
            }
        </style>

        <div class="sentinelStage" id="sentinelStage">
            <img
                id="sentinelBox"
                src="../images/rewards/settlement-reward-box.png"
                alt="A volcanic stone reward box with glowing cracks"
            >

            <p>
                You built your settlement, passed the flood
                challenge and completed the quiz.
            </p>

            <p><strong>Your GeoGogo is ready to awaken.</strong></p>
        </div>
        `,
        [
            ["Open your reward", () => {
                const button =
                    $("modalActions").querySelector("button");

                button.disabled = true;
                button.textContent = "Opening…";

                $("sentinelBox").classList.add(
                    "sentinelOpening"
                );

                tone(180, 0.2);

                window.setTimeout(() => {
                    const saved = saveSettlementReward();

                    $("modalTag").textContent =
                        "GeoGogo unlocked";

                    $("modalTitle").textContent =
                        "Settlement Sentinel";

                    $("sentinelStage").innerHTML = `
                        <img
                            class="sentinelReveal"
                            src="../images/rewards/reward-settlement-sentinel.png"
                            alt="Settlement Sentinel, a volcanic monster protecting a tiny village"
                        >

                        <p>
                            <strong>
                                Strong foundations. A thriving village.
                            </strong>
                        </p>

                        <p>
                            This mighty guardian has joined
                            your expedition team.
                        </p>

                        <p id="sentinelSaveMessage"
                           role="status"></p>
                    `;

                    const message = $("sentinelSaveMessage");

                    message.textContent = saved
                        ? "Saved to your GeoGogo collection on this browser."
                        : "Your reward is unlocked, but this browser could not save it.";

                    $("modalActions").replaceChildren();

                    if (!saved) {
                        const retry =
                            document.createElement("button");

                        retry.type = "button";
                        retry.textContent = "Try saving again";

                        retry.onclick = () => {
                            if (saveSettlementReward()) {
                                message.textContent =
                                    "Saved to your GeoGogo collection on this browser.";

                                retry.remove();
                            } else {
                                message.textContent =
                                    "Still unable to save. Check that browser storage is allowed.";
                            }
                        };

                        $("modalActions").append(retry);
                    }

                    const next =
                        document.createElement("button");

                    next.type = "button";
                    next.className = "primary";
                    next.textContent =
                        "Continue to book challenge";

                    next.onclick = () => {
                        openAdvertisement();
                    };

                    $("modalActions").append(next);
                    next.focus();

                    tone(660, 0.2);
                    renderHud();
                }, 1200);
            }, "primary"]
        ]
    );
}

/* QUIZ */

let qi = 0;
let chosen = null;
let matches = {};
let leftPick = null;
let quizErrors = 0;

function quizStart() {
    if (!s.success) return;
    qi = 0;
    quizErrors = 0;
    quizRender();
}

function quizRender() {
    if (qi === 0) {
        const old = s.tests.find(test => test.losses.length);

        const context = old
            ? "You changed your village after the first flood. It passed this time."
            : "Your village passed the flood test.";

        mc(
            "Why did your village pass?",
            context + " What helped keep the buildings safe?",
            [
                [
                    "I put the buildings out of the floodwater’s reach.",
                    true,
                    "Correct! Where you build matters. The water did not reach these buildings."
                ],
                [
                    "No flood could ever reach my village now.",
                    false,
                    "Try again. This village passed one flood. A bigger flood could still reach it."
                ],
                [
                    "The dining hall stopped the river.",
                    false,
                    "Try again. The dining hall is for sharing food. It cannot stop the river."
                ]
            ]
        );
        return;
    }

    if (qi === 1) {
        mc(
            "Building on higher ground",
            "What is one downside of putting homes farther uphill?",
            [
                [
                    "People may have a longer walk to get water.",
                    true,
                    "Correct! Higher ground can be safer from floods, but the river may be farther away."
                ],
                [
                    "People will never need food again.",
                    false,
                    "Try again. People still need food wherever they live."
                ],
                [
                    "The river will stop flowing.",
                    false,
                    "Try again. Moving homes does not stop the river."
                ]
            ]
        );
        return;
    }

    if (qi === 2) {
        matches = {};
        leftPick = null;
        matchRender();
        return;
    }

    if (qi === 3) {
        mc(
            "A fair test",
            "Why do we use the same flood each time?",
            [
                [
                    "So we can see if moving the buildings helped.",
                    true,
                    "Correct! We change the village but keep the flood the same. That makes the test fair."
                ],
                [
                    "Because every real flood is the same.",
                    false,
                    "Try again. Real floods can be different sizes."
                ],
                [
                    "So the water cannot damage anything.",
                    false,
                    "Try again. The same flood can still damage buildings near the river."
                ]
            ]
        );
        return;
    }

        s.quizDone = true;
    save();
    openSettlementReward();
}

function mc(title, question, options) {
    options = qi === 1
        ? [options[2], options[1], options[0]]
        : [options[1], options[0], options[2]];

    open(
        "Settlement review / " + (qi + 1) + " of 4",
        title,
        quizSteps() +
        "<p>" + question + "</p>" +
        '<div class="reviewOptions" id="quizOptions"></div>' +
        '<div class="feedback" id="feedback" role="status">Choose one answer.</div>',
        [[
            "Check answer",
            () => {
                if (chosen === null) {
                    $("feedback").textContent = "Select an answer first.";
                    return;
                }

                const answer = options[chosen];

                $("feedback").textContent = answer[2];
                $("feedback").className = "feedback " +
                    (answer[1] ? "feedback-correct" : "feedback-wrong");

                $("quizOptions").querySelectorAll("button")
                    .forEach((button, index) => {
                        if (index === chosen) {
                            button.classList.toggle("correct", !!answer[1]);
                            button.classList.toggle("incorrect", !answer[1]);
                            button.setAttribute("aria-invalid", String(!answer[1]));
                        }

                        if (answer[1]) button.disabled = true;
                    });

                if (answer[1]) {
                    tone(720, 0.15);

                    const button = $("modalActions").firstElementChild;
                    button.textContent = "Continue";

                    button.onclick = () => {
                        qi++;
                        chosen = null;
                        quizRender();
                    };
                } else {
                    quizErrors++;
                    tone(180, 0.12);
                }
            },
            "gold"
        ]]
    );

    chosen = null;

    options.forEach(([label], index) => {
        const button = document.createElement("button");
        button.textContent = label;

        button.onclick = () => {
            chosen = index;

            document.querySelectorAll("#quizOptions button")
                .forEach((other, otherIndex) => {
                    other.classList.toggle("selected", index === otherIndex);
                    other.classList.toggle("incorrect", false);
                    other.removeAttribute("aria-invalid");
                });

            $("feedback").className = "feedback";
            $("feedback").textContent = "Now select Check answer.";
        };

        $("quizOptions").append(button);
    });
}

function quizSteps() {
    return (
        '<div class="quizSteps" aria-label="Question ' + (qi + 1) + ' of 4">' +
        [0, 1, 2, 3].map(index =>
            '<span class="' +
            (index < qi ? "done" : index === qi ? "current" : "") +
            '"></span>'
        ).join("") +
        "</div>"
    );
}

const matchLeft = [
    "Awa / Near the river",
    "Oneone / Good soil",
    "Food store",
    "Higher ground"
];

const matchRight = [
    ["Keeps food for later", 2],
    ["Safer from this flood", 3],
    ["Gives people and plants water", 0],
    ["Helps plants grow", 1]
];

function matchRender() {
    const index = matchLeft.findIndex((_, number) => !(number in matches));

    if (index < 0) {
        qi++;
        quizRender();
        return;
    }

    leftPick = index;

    const explanations = [
        "The river supplies water, but nearby land can flood.",
        "Good soil helps crops grow.",
        "A pātaka keeps food for later.",
        "Higher ground was beyond the reach of this flood."
    ];

    open(
        "Settlement review / 3 of 4",
        "Match the place to its job",
        quizSteps() +
        '<p class="matchCount">Match ' + (index + 1) + " of 4</p>" +
        '<div class="matchPrompt" id="matchPrompt">' +
        matchLeft[index] + "</div>" +
        "<p>What does this help people do?</p>" +
        '<div id="rightMatches" class="reviewOptions"></div>' +
        '<div class="feedback" id="feedback" role="status">' +
        "Choose a matching answer below.</div>",
        [[
            "Next match",
            () => {
                if (!(index in matches)) {
                    $("feedback").textContent = "Choose the matching answer first.";
                    return;
                }
                matchRender();
            },
            "gold"
        ]]
    );

    $("rightMatches").replaceChildren();

    matchRight.forEach(([text, correctIndex]) => {
        const button = document.createElement("button");
        button.textContent = text;

        button.onclick = () => {
            if (index in matches) return;

            document.querySelectorAll("#rightMatches button")
                .forEach(other => other.classList.toggle("incorrect", false));

            if (correctIndex === index) {
                matches[index] = true;
                button.classList.toggle("correct", true);

                document.querySelectorAll("#rightMatches button")
                    .forEach(other => other.disabled = true);

                $("feedback").className = "feedback feedback-correct";
                $("feedback").textContent = "Correct! " + explanations[index];

                $("modalActions").firstElementChild.textContent =
                    index === 3 ? "Continue" : "Next match";

                tone(650);
            } else {
                quizErrors++;
                button.classList.toggle("incorrect", true);
                $("feedback").className = "feedback feedback-wrong";

                $("feedback").textContent =
                    "Try again. Think about " +
                    matchLeft[index].split(" / ").pop().toLowerCase() + ".";

                tone(180, 0.12);
            }
        };

        $("rightMatches").append(button);
    });
}

/* GAME SIMULATION */

function tick(dt) {
    if (paused || dialog) return;

    if (s.warningRemaining > 0) {
        $("floodWarning").hidden = false;
        s.warningRemaining = Math.max(0, s.warningRemaining - dt);
        $("floodCountdown").textContent = Math.ceil(s.warningRemaining);

        if (!s.warningRemaining) {
            $("floodWarning").hidden = true;
            startStorm();
        }

        return;
    }

    s.time += dt;

    for (const floater of floaters) floater.t -= dt;
    floaters = floaters.filter(floater => floater.t > 0);

    if (s.mode === "storm") {
        for (const worker of s.people) {
            if (worker.shelter) move(worker, worker.shelter, dt * 1.5);
        }

        stormTime += dt;
        s.flood = stormTime < 12 ? Math.min(1, stormTime / 12) : 1;

        if (stormTime >= 17) endStorm();
        return;
    }

    s.flood = Math.max(0, s.flood - dt * 0.11);

    for (const coop of activeItems("coop")) {
        if ((coop.eggs || 0) >= 6) continue;

        if (!coop.eggCycle) {
            if (s.water < 2) continue;

            s.water -= 2;
            coop.eggCycle = true;
            coop.eggTime = 0;
        }

        coop.eggTime = (coop.eggTime || 0) + dt;

        if (coop.eggTime >= 45) {
            coop.eggs = 6;
            coop.eggCycle = false;
            coop.eggTime = 0;

            log("Six eggs are ready at the chicken run.");
            render();
        }
    }

    for (const item of s.items) {
        if (item.damaged) continue;

        item.progress = Math.min(1, item.progress + dt / 8);

        if (item.type === "field" && item.progress >= 1) {
            if (item.stage === "empty" || item.stage === "sown") {
                item.stage = "growing";
            }

            if (item.stage === "growing") {
                item.growth = Math.min(
                    100,
                    item.growth +
                    dt * 100 / (item.x < shore(item.y) + 40 ? 28 : 42)
                );

                if (item.growth >= 100) {
                    item.stage = "ripe";
                    log("Harvest ready. Select a villager, then the garden.");
                    renderSelected();
                }
            }
        }
    }

    for (const person of s.people) {
        workTick(person, dt);
        farmTick(person);
    }

    checkMilestones(dt);

    saveTime += dt;

    if (saveTime > 4) {
        saveTime = 0;
        save();
        render();
    }
}

/* DRAWING */

function image(key, x, y, width, height, alpha = 1, flip = false) {
    const img = imgs[key];
    if (!img?.complete || !img.naturalWidth) return;

    ctx.save();
    ctx.globalAlpha = alpha;

    if (flip) {
        ctx.translate(x + width / 2, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, -width / 2, y, width, height);
    } else {
        ctx.drawImage(img, x, y, width, height);
    }

    ctx.restore();
}

function label(text, x, y, color = "#fff1ce", size = 15) {
    ctx.font = "700 " + size + "px system-ui";
    ctx.textAlign = "center";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#14251ce0";
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
}

function pathLine(a, b, color = "#efd091aa") {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
}

function itemDraw(item, preview = false) {
    const cfg = catalog[item.type];
    const progress = item.progress ?? 1;
    const x = item.x;
    const y = item.y;

    ctx.save();

    if (preview) ctx.globalAlpha = 0.65;

    if (item.type === "path") {
        image("path", x - 20, y - 12, 40, 20, 1, !!item.facing);
        ctx.restore();
        return;
    }

    if (item.id === selected) {
        ctx.beginPath();
        ctx.ellipse(x, y, Math.max(22, cfg.w * 0.48), cfg.w * 0.13, 0, 0, 7);
        ctx.strokeStyle = "#ffe0a0";
        ctx.lineWidth = 3;
        ctx.stroke();
    }

    if (progress < 1 && !preview) {
        ctx.fillStyle = "#382b1b99";
        ctx.beginPath();
        ctx.ellipse(x, y - 2, cfg.w * 0.45, cfg.w * 0.15, 0, 0, 7);
        ctx.fill();

        ctx.strokeStyle = "#cbb18b";
        ctx.lineWidth = 3;
        ctx.strokeRect(
            x - cfg.w * 0.36,
            y - cfg.h * 0.72,
            cfg.w * 0.72,
            cfg.h * 0.7
        );

        pathLine(
            { x: x - cfg.w * 0.36, y: y - cfg.h * 0.72 },
            { x: x + cfg.w * 0.36, y }
        );
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(
        x - cfg.w / 2 - 5,
        y - cfg.h * progress,
        cfg.w + 10,
        cfg.h + 8
    );
    ctx.clip();

    if (item.type === "field") {
        image(
            item.damaged ? "fieldDamage" : "soil",
            x - cfg.w / 2, y - cfg.h, cfg.w, cfg.h,
            1, !!item.facing
        );

        if (!item.damaged) {
            if (item.stage === "sown") {
                image("seedlings", x - cfg.w / 2, y - cfg.h,
                    cfg.w, cfg.h, 0.48, !!item.facing);
            }

            if (item.stage === "growing") {
                image("seedlings", x - cfg.w / 2, y - cfg.h,
                    cfg.w, cfg.h, 1, !!item.facing);

                image("field", x - cfg.w / 2, y - cfg.h,
                    cfg.w, cfg.h,
                    Math.max(0, (item.growth - 25) / 75),
                    !!item.facing);
            }

            if (item.stage === "ripe") {
                ctx.save();
                ctx.beginPath();
                ctx.rect(
                    x - cfg.w / 2,
                    y - cfg.h,
                    cfg.w,
                    cfg.h * (1 - (item.harvestProgress || 0))
                );
                ctx.clip();

                image("field", x - cfg.w / 2, y - cfg.h,
                    cfg.w, cfg.h, 1, !!item.facing);

                ctx.restore();
            }
        }
    } else {
        if (item.type === "store") ctx.filter = "saturate(.65)";

        image(
            item.type === "house" && item.damaged
                ? "houseDamage"
                : cfg.art,
            x - cfg.w / 2, y - cfg.h,
            cfg.w, cfg.h, 1, !!item.facing
        );
    }

    ctx.restore();

    if (
        item.type === "coop" &&
        !item.damaged &&
        progress >= 1 &&
        !preview
    ) {
        for (let i = 0; i < 3; i++) {
            const time = s.time * 0.32 + i * 2.1;
            const dx = Math.sin(time) * 37;
            const dy = -32 + Math.cos(time * 0.81 + i) * 12;

            image(
                "hen",
                x + (item.facing ? -dx : dx) - 10,
                y + dy - 15 + Math.sin(s.time * 7 + i) * 0.6,
                20, 19, 1, Math.cos(time) < 0
            );
        }

        label((item.eggs || 0) + " eggs", x, y + 18, "#fff0ce", 13);
    }

    if (item.damaged) {
        ctx.fillStyle = "#463b2f44";
        ctx.beginPath();
        ctx.ellipse(x, y - 10, cfg.w * 0.43, 8, 0, 0, 7);
        ctx.fill();

        for (let i = 0; i < 4; i++) {
            ctx.save();
            ctx.translate(x - 30 + i * 17, y + 2 + i % 2 * 7);
            ctx.rotate((i - 2) * 0.3);
            ctx.fillStyle = i % 2 ? "#79634c" : "#ac8c5e";
            ctx.fillRect(-9, -2, 18, 4);
            ctx.restore();
        }

        label("REPAIR", x, y + 25, "#ffd08d", 13);
    } else if (progress < 1 && !preview) {
        ctx.fillStyle = "#172d22";
        ctx.fillRect(x - 27, y + 5, 54, 6);
        ctx.fillStyle = "#edc785";
        ctx.fillRect(x - 27, y + 5, 54 * progress, 6);
    } else if (
        item.type !== "coop" &&
        (item.id === selected || item.type === "store" || item.type === "field")
    ) {
        const text = item.type === "field"
            ? {
                empty: "Ready to grow",
                sown: "Seeds sown",
                growing: Math.round(item.growth) + "% grown",
                ripe: "Harvest ready"
            }[item.stage]
            : cfg.name;

        label(text, x, y + 18, "#fff0ce", 13);
    }

    ctx.restore();
}

function readyBadge(text, x, y) {
    ctx.save();
    ctx.font = "bold 15px system-ui";

    const width = ctx.measureText(text).width + 30;

    ctx.globalAlpha = reduced ? 1 : 0.85 + 0.15 * Math.sin(s.time * 3);
    ctx.fillStyle = "#164629";
    ctx.strokeStyle = "#c7f47b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - width / 2, y - 23, width, 30, 15);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f4ffdc";
    ctx.textAlign = "center";
    ctx.fillText(text, x, y - 3);
    ctx.restore();
}

function personDraw(person) {
    const busy = person.job;
    const walking = busy && busy.phase !== "work";
    const wobble = walking ? Math.sin(s.time * 14) * 1.5 : 0;

    if (
        s.mode === "storm" &&
        person.shelter &&
        dist(person, person.shelter) < 10
    ) return;

    ctx.save();

    if (s.mode === "storm") ctx.globalAlpha = 0.6;

    if (selected === person.id) {
        ctx.strokeStyle = "#ffe0a0";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(person.x, person.y, 17, 8, 0, 0, 7);
        ctx.stroke();
    }

    image(
        person.art || "workerFemale",
        person.x - 16, person.y - 47 + wobble,
        32, 48
    );

    label(person.name, person.x, person.y + 16, "#fff2ce", 13);

    if (person.wordsUntil > s.time) {
        label(person.words, person.x, person.y - 79, "#fff0b9", 18);
    }

    if (person.id === selected && (busy || person.farmId)) {
        label(jobText(person), person.x, person.y - 63, "#ffe6a3", 12);
    }

    if (busy?.action === "harvest" && busy.carry > 0) {
        ctx.fillStyle = "#a46e35";
        ctx.beginPath();
        ctx.ellipse(person.x + 14, person.y - 23, 9, 6, 0, 0, 7);
        ctx.fill();

        ctx.strokeStyle = "#e4bf78";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(person.x + 14, person.y - 26, 7, Math.PI, 0);
        ctx.stroke();

        for (let i = 0; i < 3; i++) {
            ctx.fillStyle = i % 2 ? "#92a74f" : "#b8c76b";
            ctx.beginPath();
            ctx.ellipse(
                person.x + 9 + i * 5,
                person.y - 28 - i % 2 * 3,
                4, 3, 0, 0, 7
            );
            ctx.fill();
        }
    }

    if (busy?.phase === "back") {
        label(
            {
                wood: "Timber",
                water: "Water",
                harvest: "Harvest",
                trade: "Shared food",
                eggs: "Eggs"
            }[busy.action] || "",
            person.x, person.y - 51, "#ffe6a3", 12
        );
    }

    if (busy?.phase === "work") {
        ctx.fillStyle = "#e9c984";
        ctx.fillRect(
            person.x + 18,
            person.y - 20,
            3,
            3 + 7 * (s.time % 1)
        );
    }

    ctx.restore();
}

function draw(time) {
    ctx.clearRect(0, 0, 1200, 800);
    image("terrain", 0, 0, 1200, 800);

    if (!imgs.terrain?.complete) {
        ctx.fillStyle = "#48633f";
        ctx.fillRect(0, 0, 1200, 800);
    }

    if (selected) {
        const worker = s.people.find(person => person.id === selected);

        if (worker?.job) {
            let previous = worker;

            for (const position of worker.route || [worker.job.dest]) {
                pathLine(previous, position);
                previous = position;
            }
        }
    }

    for (const item of s.items.filter(object => object.type === "path")) {
        itemDraw(item);
    }

    const objects = [
        ...s.items.filter(item => item.type !== "path"),
        ...s.people
    ].sort((a, b) => a.y - b.y);

    for (const object of objects) {
        if (object.type === "person") personDraw(object);
        else itemDraw(object);
    }

    for (const item of s.items) {
        if (item.damaged || item.progress < 1) continue;

        if (item.type === "field" && item.stage === "ripe") {
            readyBadge(
                nearest("store", item) ? "✓ Harvest ready" : "Build pātaka first",
                item.x, item.y - catalog.field.h - 12
            );
        }

        if (item.type === "coop" && item.eggs > 0) {
            readyBadge(
                nearest("store", item) ? "● Eggs ready" : "Build pātaka first",
                item.x, item.y - catalog.coop.h - 12
            );
        }
    }

    for (const floater of floaters) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, floater.t);

        label(
            floater.text,
            floater.x,
            floater.y - (3 - floater.t) * 15,
            "#d1ffb0",
            18
        );

        ctx.restore();
    }

    for (const resource of resources) {
        ctx.beginPath();
        ctx.ellipse(resource.x, resource.y + 3, 18, 7, 0, 0, 7);
        ctx.strokeStyle = "#f2d39399";
        ctx.lineWidth = 2;
        ctx.stroke();

        label(resource.name, resource.x, resource.y - 17, "#ffe1a2", 14);
    }

    if (s.flood > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0);

        for (let y = 0; y <= 800; y += 8) {
            ctx.lineTo(shore(y, s.flood), y);
        }

        ctx.lineTo(0, 800);
        ctx.closePath();

        const gradient = ctx.createLinearGradient(0, 0, 560, 0);
        gradient.addColorStop(0, "#174653a0");
        gradient.addColorStop(1, "#6cacc0b8");

        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.clip();

        for (let i = 0; i < 70; i++) {
            const x = (i * 97 + time * 0.05) % 700;
            const y = i * 83 % 800;

            ctx.fillStyle = i % 8 ? "#d6f1e45c" : "#876b47";
            ctx.fillRect(x, y, 12 + i % 15, i % 8 ? 1.6 : 4);
        }

        ctx.restore();

        ctx.strokeStyle = "#d0e9deaa";
        ctx.lineWidth = 2;
        ctx.beginPath();

        for (let y = 0; y <= 800; y += 8) {
            if (y) ctx.lineTo(shore(y, s.flood), y);
            else ctx.moveTo(shore(y, s.flood), y);
        }

        ctx.stroke();
    }

    if (s.mode === "storm") {
        ctx.fillStyle = "#10253655";
        ctx.fillRect(0, 0, 1200, 800);

        if (!reduced) {
            ctx.strokeStyle = "#e6f0e76b";
            ctx.lineWidth = 1;
            ctx.beginPath();

            for (let i = 0; i < 160; i++) {
                const x = (i * 137 + time * 0.18) % 1250;
                const y = (i * 97 + time * 0.6) % 830;

                ctx.moveTo(x, y);
                ctx.lineTo(x - 7, y + 17);
            }

            ctx.stroke();
        }

        label(
            stormTime < 12 ? "THE RIVER IS RISING" : "FLOOD PEAK",
            600, 55, "#ffebb8", 23
        );
    }

    if (ghost && tool) {
        itemDraw({
            type: tool,
            x: ghost.x,
            y: ghost.y,
            progress: 1,
            stage: "ripe",
            facing: toolFacing
        }, true);

        ctx.strokeStyle = valid(tool, ghost, moveId)
            ? "#eea58b"
            : "#ffe2a1";

        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(ghost.x, ghost.y, catalog[tool].r, 12, 0, 0, 7);
        ctx.stroke();
    }
}

/* ANIMATION LOOP */

function frame(time) {
    const dt = Math.min(2, (time - (last || time)) / 1000);
    last = time;

    for (let remaining = dt; remaining > 0; remaining -= 0.05) {
        tick(Math.min(0.05, remaining));
    }

    draw(time);

    if (get(selected)?.type === "person") positionSelection();

    if (time - hudAt > 500) {
        renderHud();
        if (get(selected)) renderSelected();
        renderWorkers();
        hudAt = time;
    }

    requestAnimationFrame(frame);
}

/* BUTTON EVENTS */

$("storm").onclick = $("stormTop").onclick = stormPrompt;

$("review").onclick = () => {
    if (s.quizDone) openSettlementReward();
    else quizStart();
};

$("help").onclick = controls;
$("rotatePlacement").onclick = rotate;
$("cancelPlacement").onclick = cancelPlacement;

$("closeSelection").onclick = () => {
    selected = null;
    render();
};

$("showBuild").onclick = () => {
    $("briefPanel").hidden = true;
    document.querySelector(".catalog").hidden = false;
    $("showBuild").classList.toggle("selected", true);
    $("showBrief").classList.toggle("selected", false);
};

$("showBrief").onclick = () => {
    $("briefPanel").hidden = false;
    document.querySelector(".catalog").hidden = true;
    $("showBuild").classList.toggle("selected", false);
    $("showBrief").classList.toggle("selected", true);
};

$("pause").onclick = () => {
    paused = !paused;
    $("pause").textContent = paused ? "Resume" : "Pause";
    say(paused ? "Village paused." : "Village resumed.");
    renderHud();
};

$("sound").onclick = () => {
    soundOn = !soundOn;
    $("sound").textContent = soundOn ? "Sound on" : "Sound off";
    tone();
};

$("restart").onclick = () => {
    open(
        "New village",
        "Start a new settlement?",
        "<p>This clears this edition’s saved village only. " +
        "Your other GeoQuest progress is untouched. Mere, Wiremu " +
        "and Hēmi will return to the side panel. The map starts empty.</p>",
        [
            ["Restart", resetVillage, "gold"],
            ["Keep this village", close]
        ]
    );
};

document.addEventListener("visibilitychange", () => {
    last = 0;

    if (document.hidden) {
        save();
        paused = true;
        $("pause").textContent = "Resume";
        say("Paused while you were away.");
        renderHud();
    }
});

window.addEventListener("beforeunload", save);

/* ARRANGE THE GAME CONSOLE */

const consoleLayout = document.querySelector(".layout");
const mainColumn = consoleLayout.querySelector("section");
const rail = $("sidebar");

consoleLayout.prepend(document.querySelector(".peoplePanel"));
mainColumn.append(document.querySelector(".catalog"));

document.querySelector(".maphead")
    .prepend(document.querySelector(".stats"));

rail.insertBefore($("nextStep").parentElement, $("briefPanel"));

canvas.parentElement.append($("status"));
$("status").setAttribute("data-idle", "");

$("briefPanel").hidden = false;
document.querySelector(".sideTabs").hidden = true;
$("briefPanel").append($("review"));

const labels = {
    stormTop: "Test flood",
    pause: "Pause",
    sound: "Sound on",
    help: "Help",
    restart: "Restart",
    rotatePlacement: "Rotate",
    cancelPlacement: "Cancel",
    review: "Open quiz"
};

for (const [id, text] of Object.entries(labels)) {
    $(id).title = $(id).textContent;
    $(id).textContent = text;
}

document.querySelector(".brand").textContent = "GEOQUEST · QUEST 07";
document.querySelector(".peoplePanel > small").textContent = "Villagers";
document.querySelector(".catalog > small").textContent = "Build";
$("nextStep").parentElement.querySelector("strong").textContent = "Next move";
$("briefPanel").querySelector("small").textContent = "Your mission";

$("briefPanel").querySelector("h2").innerHTML =
    'Village targets <span id="targetCount" ' +
    'style="float:right;color:var(--gold)">0 / 9</span>';

const iconPaths = {
    wood: "M3 8 12 3l9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5",
    water: "M12 3C9 8 5 12 5 16a7 7 0 0 0 14 0c0-4-4-8-7-13Z",
    food: "M3 12h18a9 9 0 0 1-18 0Z M9 9c-3-3 0-4 0-6 M15 9c-3-3 0-4 0-6",
    trade: "M4 8h16v12H4z M8 8V4h8v4"
};

for (const key of ["wood", "water", "food", "trade"]) {
    const number = $(key);
    const node = number.parentElement;

    node.title = {
        wood: "Rākau / Wood",
        water: "Wai / Water",
        food: "Kai / Stored food",
        trade: "Food-sharing trips"
    }[key];

    node.setAttribute("aria-label", node.title);

    node.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true">' +
        '<path d="' + iconPaths[key] + '"/></svg>';

    const resourceLabel = document.createElement("span");
    resourceLabel.className = "resourceLabel";

    resourceLabel.textContent = {
        wood: "Wood",
        food: "Food",
        water: "Water",
        trade: "Trips"
    }[key];

    node.append(resourceLabel);
    node.append(number);
}

const menu = document.createElement("details");
menu.className = "consoleMenu";

menu.innerHTML =
    "<summary>Menu</summary>" +
    '<div id="menuItems" class="menuItems"></div>';

document.querySelector(".headerActions").append(menu);

for (const id of ["sound", "help", "restart"]) {
    $("menuItems").append($(id));
}

function arrangeHeaderControls() {
    const actions = document.querySelector(".headerActions");

    if (window.innerWidth > 760) {
        document.querySelector(".maphead").append(actions);
    } else {
        document.querySelector("body > header").append(actions);
    }
}

arrangeHeaderControls();
window.addEventListener("resize", arrangeHeaderControls);

const dockToggle = document.createElement("button");
dockToggle.type = "button";
dockToggle.id = "dockToggle";
dockToggle.textContent = "Hide build";
dockToggle.title = "Hide or show the build dock";
dockToggle.setAttribute("aria-expanded", "true");

dockToggle.onclick = () => {
    const closed = document.querySelector(".catalog")
        .classList.toggle("dockClosed");

    dockToggle.textContent = closed ? "Show build" : "Hide build";
    dockToggle.setAttribute("aria-expanded", String(!closed));
};

document.querySelector(".catalog").prepend(dockToggle);

/* START GAME */

const resumed = restore();
s ??= defaults();

render();
requestAnimationFrame(frame);

canvas.parentElement.append($("goalToast"));
canvas.parentElement.append($("floodWarning"));

syncSidebar();
window.addEventListener("resize", syncSidebar);

if (typeof ResizeObserver !== "undefined") {
    const sizeWatcher = new ResizeObserver(syncSidebar);
    sizeWatcher.observe(canvas.parentElement);
    sizeWatcher.observe(document.querySelector(".layout").firstElementChild);
}

const introduction = `
    <div class="onboardSteps">
        <p><strong>Place.</strong>
        Drag your villagers and buildings onto the land.</p>

        <p><strong>Gather.</strong>
        Choose a villager, then click woodland,
        river or ready crops.</p>

        <p><strong>Prepare.</strong>
        Meet the village targets. Survive the flood,
        then explain your choices.</p>
    </div>

    <p class="hint">
        Esc cancels placement · R rotates ·
        Progress saves on this device.
    </p>

    <details>
        <summary>About this learning setting</summary>
        <p>A fictional post-contact nineteenth-century kāinga,
        not a reconstruction of any specific iwi or marae.
        Hens are introduced animals. Have your school Māori
        lead review language and context before classroom use.</p>

        <p>Voices are pitch-processed pronunciation clips,
        not separate actors. Māori names and bilingual
        labels are available in tooltips and Help.</p>
    </details>
`;

if (resumed) {
    open(
        "Te Kāinga me te Awa / The Village and the River",
        "Fresh start or continue?",
        introduction,
        [
            ["Fresh village", resetVillage, "gold"],
            ["Continue", close],
            ["Controls", controls]
        ]
    );
} else {
    open(
        "Te Kāinga me te Awa / The Village and the River",
        "Nau mai / Welcome!",
        introduction,
        [
            ["Begin", close, "gold"],
            ["Controls", controls]
        ]
    );
}

})();