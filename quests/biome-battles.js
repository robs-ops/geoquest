/* =====================================================
   GEOQUEST 06 — BIOME BATTLES
   PART 1 OF 5
   Mission data, pathways and saved progress
   ===================================================== */

(() => {
    "use strict";

    const $ = (selector) =>
        document.querySelector(selector);

    const $$ = (selector) =>
        Array.from(document.querySelectorAll(selector));

    const ASSETS =
        "../images/biome-battles-assets/";

    const SAVE_KEY =
        "geoquest-biome-battles-v3";

    const SYSTEM_ORDER = [
        "climate",
        "adaptation",
        "simulator",
        "survival",
        "conservation"
    ];

    const PATHWAYS = {
        guided: {
            name: "Habitat Helper",

            objective:
                "Use pictures and clues to discover how living things survive in different biomes.",

            criteria: [
                "I can use weather clues to identify a biome.",
                "I can match a feature to how it helps.",
                "I can survive three biome training rounds.",
                "I can choose equipment for a reported problem.",
                "I can find a safer route using evidence."
            ],

            keywords: [
                "biome",
                "rainforest",
                "desert",
                "tundra",
                "adaptation",
                "habitat"
            ],

            evidence:
                "Restore five systems. Record your codes, drawings and short labels in your book.",

            final:
                "Draw an animal for one biome. Label two features that help it survive.",

            health: 5,
            hazardSpeed: 0.75,
            resourceDrain: 0.7
        },

        standard: {
            name: "Biome Ranger",

            objective:
                "Explain how climate, adaptations and environmental evidence influence survival and human decisions.",

            criteria: [
                "I can identify a biome using climate evidence.",
                "I can explain the function of an adaptation.",
                "I can compare challenges in three biomes.",
                "I can match equipment to specific hazards.",
                "I can justify an evacuation route."
            ],

            keywords: [
                "climate",
                "precipitation",
                "adaptation",
                "resources",
                "habitat",
                "conservation"
            ],

            evidence:
                "Complete five investigations and record short evidence-based explanations alongside your codes.",

            final:
                "Design an animal for one biome. Explain three adaptations and include its food source.",

            health: 4,
            hazardSpeed: 1,
            resourceDrain: 1
        },

        expert: {
            name: "Climate Ecologist",

            objective:
                "Analyse relationships between climate, structural adaptations, resource availability and habitat connectivity.",

            criteria: [
                "I can justify a biome identification using several records.",
                "I can connect structure, function and environmental conditions.",
                "I can compare survival strategies across biomes.",
                "I can prioritise equipment from a risk report.",
                "I can evaluate route and conservation trade-offs."
            ],

            keywords: [
                "climatic pattern",
                "structural adaptation",
                "thermoregulation",
                "energy balance",
                "fragmentation",
                "connectivity"
            ],

            evidence:
                "Restore five systems and justify your decisions using specific evidence, including limitations.",

            final:
                "Design an organism for one biome. Justify three adaptations, explain its feeding relationships and predict one effect of habitat change.",

            health: 3,
            hazardSpeed: 1.2,
            resourceDrain: 1.2
        }
    };

    /*
       Fictional station data, kept internally consistent.
       Monthly rainfall totals 2,600 mm.
    */

    const TEMPERATURES = [
        26, 27, 27, 28, 27, 26,
        25, 25, 26, 27, 27, 26
    ];

    const RAINFALL = [
        240, 210, 260, 280, 240, 180,
        150, 160, 190, 230, 240, 220
    ];

    const MONTHS = [
        "J", "F", "M", "A", "M", "J",
        "J", "A", "S", "O", "N", "D"
    ];

    const SYSTEMS = {
        climate: {
            name: "Climate terminal",
            repair: "Environmental sensors",
            image: "Climate-Terminal.png",
            task: "choice",

            purpose:
                "Restore the environmental sensors so the station can assess the conditions outside.",

            instructions:
                "Open the three sensor records. Save each observation, then identify the biome using the combined evidence.",

            question:
                "Which biome matches the station records?",

            records: [
                {
                    id: "temperature",
                    title: "Temperature record",
                    kind: "temperature",
                    text:
                        "Monthly averages remain between 25°C and 28°C. The station is warm throughout the year.",
                    simple:
                        "It is warm in every month: between 25°C and 28°C."
                },
                {
                    id: "rainfall",
                    title: "Rainfall record",
                    kind: "rainfall",
                    text:
                        "The fictional station records 2,600 mm of rain annually, with rainfall in every month and no prolonged dry season.",
                    simple:
                        "Lots of rain falls throughout the year."
                },
                {
                    id: "vegetation",
                    title: "Vegetation survey",
                    kind: "forest",
                    text:
                        "Dense evergreen trees form several layers. Broad leaves and climbing plants are common.",
                    simple:
                        "Tall green trees grow close together. Broad leaves and climbing plants are common."
                }
            ],

            options: [
                {
                    id: "rainforest",
                    label: "Tropical rainforest"
                },
                {
                    id: "desert",
                    label: "Hot desert"
                },
                {
                    id: "tundra",
                    label: "Tundra"
                },
                {
                    id: "savanna",
                    label: "Tropical savanna"
                }
            ],

            correct: "rainforest",

            hint:
                "Use all three records: warm all year, abundant rainfall and dense evergreen vegetation.",

            explanation:
                "The combined climate and vegetation evidence supports tropical rainforest conditions. Environmental sensors are restored.",

            book:
                "Record the biome and two observations that support your conclusion."
        },

        adaptation: {
            name: "Specimen cabinet",
            repair: "Biological records",
            image: "Specimen-Cabinet.png",
            task: "match",

            purpose:
                "Repair the biological survey by connecting each observed structure to its function.",

            instructions:
                "Inspect the specimens. Save your observations, then match each feature to its function.",

            question:
                "Match each structure to the function supported by your observations.",

            records: [
                {
                    id: "leaf",
                    title: "Pointed leaf tips",
                    kind: "specimen",
                    position: "10%",
                    text:
                        "Water collects on the broad leaves and drains from their elongated pointed tips.",
                    simple:
                        "Rainwater runs off the long pointed leaf tips."
                },
                {
                    id: "frog",
                    title: "Adhesive toe pads",
                    kind: "specimen",
                    position: "50%",
                    text:
                        "The tree frog's enlarged adhesive toe pads help it grip leaves and branches while climbing.",
                    simple:
                        "The frog's toe pads help it hold onto leaves and branches."
                },
                {
                    id: "orchid",
                    title: "Orchid aerial roots",
                    kind: "specimen",
                    position: "90%",
                    text:
                        "The orchid's exposed roots anchor it to bark and absorb moisture. The orchid does not take food from its supporting tree.",
                    simple:
                        "The roots hold the orchid onto the branch and absorb moisture."
                }
            ],

            targets: [
                {
                    id: "leaf",
                    label: "Pointed leaf tips",
                    answer: "drain"
                },
                {
                    id: "frog",
                    label: "Adhesive toe pads",
                    answer: "grip"
                },
                {
                    id: "orchid",
                    label: "Aerial roots",
                    answer: "anchor"
                }
            ],

            items: [
                {
                    id: "drain",
                    label: "Help rainwater drain from leaves"
                },
                {
                    id: "grip",
                    label: "Help grip climbing surfaces"
                },
                {
                    id: "anchor",
                    label: "Anchor the plant and absorb moisture"
                }
            ],

            hint:
                "Match the observed job: water drains, toe pads grip, roots anchor.",

            explanation:
                "The specimen records now connect structures to functions. The biological survey system is restored.",

            book:
                "Draw one organism and explain how one observed feature helps it survive."
        },

        simulator: {
            name: "Biome simulator",
            repair: "Emergency field training",
            image: "Food-Web-Display.png",
            task: "game",

            purpose:
                "Complete the station's three training environments to recover its simulator authorisation code.",

            instructions:
                "Survive two minutes in each simulated biome. Completed rounds are saved. Failed rounds can be retried individually.",

            records: [],

            explanation:
                "Rainforest, desert and tundra training rounds are complete. The simulator authorisation system is restored.",

            book:
                "Compare two biomes. Describe one environmental challenge and one useful adaptation for each."
        },

        survival: {
            name: "Survival locker",
            repair: "Evacuation equipment",
            image: "Survival-Locker.png",
            task: "pack",

            purpose:
                "Prepare the team for the reported conditions on the rainforest evacuation route.",

            instructions:
                "Read the field reports. Pack only the items that address the specific unmet needs described.",

            question:
                "Pack the equipment needed for the field report.",

            records: [
                {
                    id: "water",
                    title: "Drinking-water warning",
                    kind: "report",
                    icon: "💧",
                    text:
                        "Safe drinking water is running low. Nearby stream water may contain harmful microorganisms. The team needs an appropriate water-treatment system.",
                    simple:
                        "Drinking water is running low. Stream water may contain germs. The team needs its water-treatment kit."
                },
                {
                    id: "rain",
                    title: "Heavy-rain warning",
                    kind: "report",
                    icon: "🌧",
                    text:
                        "Heavy rain is expected. The team lacks waterproof outer layers.",
                    simple:
                        "Heavy rain is coming. The team needs rain jackets."
                },
                {
                    id: "medical",
                    title: "First-aid request",
                    kind: "report",
                    icon: "✚",
                    text:
                        "Minor cuts from vegetation need attention. First-aid supplies have not yet been packed.",
                    simple:
                        "The team has small cuts and needs its first-aid kit."
                },
                {
                    id: "route",
                    title: "Route conditions",
                    kind: "report",
                    icon: "☀",
                    text:
                        "The short route returns before dark. Navigation equipment is already packed. No freezing conditions or snow are forecast.",
                    simple:
                        "The route is short and finishes before dark. It is warm, with no snow. Navigation gear is already packed."
                }
            ],

            items: [
                {
                    id: "water",
                    label: "Water-treatment kit",
                    icon: "💧"
                },
                {
                    id: "jacket",
                    label: "Waterproof jacket",
                    icon: "🧥"
                },
                {
                    id: "firstaid",
                    label: "First-aid kit",
                    icon: "✚"
                },
                {
                    id: "lamp",
                    label: "Headlamp",
                    icon: "🔦"
                },
                {
                    id: "mittens",
                    label: "Heavy winter mittens",
                    icon: "🧤"
                },
                {
                    id: "snowboots",
                    label: "Insulated snow boots",
                    icon: "🥾"
                }
            ],

            required: [
                "water",
                "jacket",
                "firstaid"
            ],

            hint:
                "Address the reported unmet needs. This is not a complete packing list for a real expedition.",

            explanation:
                "The selected equipment addresses the reported water, rainfall and medical needs. Evacuation equipment is ready.",

            book:
                "Explain how one selected item addresses a specific reported hazard."
        },

        conservation: {
            name: "Research notebook",
            repair: "Extraction route",
            image: "Research-Notebook.png",
            task: "route",

            purpose:
                "Recover an evacuation route using the field team's hazard and habitat observations.",

            instructions:
                "Read the route records. Choose the route that follows the reported safety guidance while avoiding further habitat damage.",

            question:
                "Which route best matches all the field evidence?",

            records: [
                {
                    id: "bridge",
                    title: "Bridge inspection",
                    kind: "notebook",
                    text:
                        "The eastern bridge is damaged. The field team has marked it unsafe to cross.",
                    simple:
                        "The east bridge is broken. Do not cross it."
                },
                {
                    id: "ridge",
                    title: "Established ridge trail",
                    kind: "notebook",
                    text:
                        "The western marked trail is open. It follows higher ground to the extraction clearing. The team reports no current closures on this route.",
                    simple:
                        "The marked west trail is open. It leads to the rescue clearing."
                },
                {
                    id: "habitat",
                    title: "Habitat protection note",
                    kind: "habitat",
                    text:
                        "Cutting a new shortcut would damage connected vegetation and disturb wildlife. Use the established trail rather than clearing a new route.",
                    simple:
                        "Do not cut a new path through the forest. Use the trail that is already there."
                }
            ],

            options: [
                {
                    id: "west",
                    label: "Follow the open, marked western ridge trail"
                },
                {
                    id: "east",
                    label: "Cross the damaged eastern bridge"
                },
                {
                    id: "shortcut",
                    label: "Clear a new shortcut through connected forest"
                }
            ],

            correct: "west",

            hint:
                "Combine the records: avoid the closed bridge, follow the open trail and do not clear new habitat.",

            explanation:
                "The established western route matches the fictional field report and avoids new habitat clearance. Extraction-route records are restored.",

            book:
                "Justify the route using one safety clue and one habitat-protection clue."
        }
    };

    const BIOMES = [
        {
            id: "rainforest",
            name: "Frog Escape",
            biome: "Rainforest",
            animal: "Pond frog",

            description:
                "Jump between lily pads and logs. Keep ahead of the scrolling bottom edge and catch insects for bonus points.",

            controls:
                "Arrow keys or WASD: jump between nearby landing places. On-screen arrows also work.",

            objective:
                "Stay on the floating platforms and survive until 0:00.",

            resource: "Energy",

            adaptationQuestion:
                "Which feature helps a pond frog swim?",

            adaptations: [
                {
                    id: "webbed",
                    label: "Webbed hind feet",
                    correct: true
                },
                {
                    id: "fur",
                    label: "A thick furry coat"
                },
                {
                    id: "ears",
                    label: "Very large external ears"
                }
            ],

            learning:
                "Webbed feet assist swimming. The tree frog inspected in the cabinet has adhesive toe pads for climbing: different features serve different functions."
        },

        {
            id: "desert",
            name: "Fennec Dash",
            biome: "Desert",
            animal: "Fennec fox",

            description:
                "Travel through the desert near sunset. Use shaded shelters to manage heat, collect food and avoid obstacles.",

            controls:
                "Left/right arrows or A/D: steer. Space: jump. On-screen controls also work.",

            objective:
                "Manage heat, avoid hazards and survive until 0:00.",

            resource: "Heat",

            adaptationQuestion:
                "Which feature helps a fennec fox release body heat?",

            adaptations: [
                {
                    id: "ears",
                    label: "Large ears with a large surface area",
                    correct: true
                },
                {
                    id: "small",
                    label: "Very small ears that reduce heat loss"
                },
                {
                    id: "snow",
                    label: "A thick layer of snow on its fur"
                }
            ],

            learning:
                "Fennecs are mainly nocturnal. Large ears help release heat, while shelter-seeking behaviour reduces exposure."
        },

        {
            id: "tundra",
            name: "Arctic Fox Trail",
            biome: "Tundra",
            animal: "Arctic fox",

            description:
                "Steer down a snowy tundra slope towards the den. Avoid rocks, jump obstacles and use shelter during storm gusts.",

            controls:
                "Left/right arrows or A/D: steer. Space: jump. On-screen controls also work.",

            objective:
                "Protect your energy and health until you reach the den at 0:00.",

            resource: "Energy",

            adaptationQuestion:
                "Which combination helps an Arctic fox reduce heat loss?",

            adaptations: [
                {
                    id: "insulation",
                    label: "Thick fur, compact body and small ears",
                    correct: true
                },
                {
                    id: "large",
                    label: "Very large ears and little insulation"
                },
                {
                    id: "bare",
                    label: "Bare skin and long exposed limbs"
                }
            ],

            learning:
                "Insulation and a compact body reduce heat loss. Tundra also includes exposed ground, rocks and low vegetation—not only snow."
        }
    ];

    function shuffle(items) {
        const result = [...items];

        for (
            let index = result.length - 1;
            index > 0;
            index--
        ) {
            const other =
                Math.floor(
                    Math.random() * (index + 1)
                );

            [result[index], result[other]] =
                [result[other], result[index]];
        }

        return result;
    }

    function createState() {
        return {
            version: 3,
            pathway: null,
            entered: false,
            introSeen: false,
            solved: [],
            codes: shuffle(
                [1, 2, 3, 4, 5, 6, 7, 8, 9]
            ).slice(0, 5),

            records: {},
            drafts: {},
            orders: {},

            rounds: [false, false, false],
            roundScores: [0, 0, 0],
            adaptationPassed: [false, false, false],

            currentSystem: null,
            screen: "briefing",
            completed: false
        };
    }

    function plainObject(value) {
        return (
            value &&
            typeof value === "object" &&
            !Array.isArray(value)
        )
            ? value
            : {};
    }

    function loadState() {
        const fresh = createState();

        try {
            const saved = JSON.parse(
                localStorage.getItem(SAVE_KEY)
            );

            if (
                !saved ||
                saved.version !== 3 ||
                !Object.prototype.hasOwnProperty.call(
                    PATHWAYS,
                    saved.pathway
                )
            ) {
                return fresh;
            }

            const solved = [];

            for (const id of SYSTEM_ORDER) {
                if (
                    Array.isArray(saved.solved) &&
                    saved.solved.includes(id)
                ) {
                    solved.push(id);
                } else {
                    break;
                }
            }

            const codesValid =
                Array.isArray(saved.codes) &&
                saved.codes.length === 5 &&
                new Set(saved.codes).size === 5 &&
                saved.codes.every(
                    (value) =>
                        Number.isInteger(value) &&
                        value >= 1 &&
                        value <= 9
                );

            const rounds = [false, false, false];

            for (let index = 0; index < 3; index++) {
                if (
                    saved.rounds?.[index] === true &&
                    (
                        index === 0 ||
                        rounds[index - 1]
                    )
                ) {
                    rounds[index] = true;
                }
            }

            return {
                ...fresh,
                pathway: saved.pathway,
                entered: Boolean(saved.entered),
                introSeen: Boolean(saved.introSeen),
                solved,
                codes:
                    codesValid
                        ? saved.codes
                        : fresh.codes,
                records: plainObject(saved.records),
                drafts: plainObject(saved.drafts),
                orders: plainObject(saved.orders),
                rounds,
                roundScores:
                    [0, 1, 2].map(
                        (index) =>
                            Math.max(
                                0,
                                Number(
                                    saved.roundScores?.[index]
                                ) || 0
                            )
                    ),
                adaptationPassed:
                    [0, 1, 2].map(
                        (index) =>
                            saved.adaptationPassed?.[index]
                                === true
                    ),
                currentSystem:
                    SYSTEM_ORDER.includes(
                        saved.currentSystem
                    )
                        ? saved.currentSystem
                        : null,
                screen:
                    saved.screen === "station"
                        ? "station"
                        : "briefing",
                completed:
                    Boolean(saved.completed) &&
                    solved.length === 5
            };
        } catch (error) {
            console.warn(
                "Mission progress could not be restored.",
                error
            );

            return fresh;
        }
    }

    let state = loadState();

    let activeSystem = null;
    let activeRecord = null;
    let selectedItem = null;
    let draggedItem = null;
    let keypadEntry = "";
    let zoomBusy = false;

    const modalReturnFocus = new WeakMap();

    function announce(message) {
        const node = $("#announcement");

        node.textContent = "";

        window.setTimeout(() => {
            node.textContent = message;
        }, 30);
    }

    function saveState() {
        try {
            localStorage.setItem(
                SAVE_KEY,
                JSON.stringify(state)
            );
        } catch (error) {
            console.warn(
                "Mission progress could not be saved.",
                error
            );

            announce(
                "Progress could not be saved. Keep this tab open."
            );
        }
    }

    function make(tag, className, text) {
        const node =
            document.createElement(tag);

        if (className) {
            node.className = className;
        }

        if (text !== undefined) {
            node.textContent = text;
        }

        return node;
    }

    function show(node, visible) {
        if (node) {
            node.hidden = !visible;
        }
    }

    function unlocked(id) {
        const index =
            SYSTEM_ORDER.indexOf(id);

        return (
            state.entered &&
            index >= 0 &&
            index <= state.solved.length
        );
    }

    function getSystem(id) {
        const original = SYSTEMS[id];

        const data = {
            ...original,
            records: [...original.records],
            options: [...(original.options || [])],
            targets: [...(original.targets || [])],
            items: [...(original.items || [])],
            required: [...(original.required || [])]
        };

        if (state.pathway === "guided") {
            if (id === "climate") {
                data.options =
                    data.options.slice(0, 2);
            }

            if (id === "adaptation") {
                data.records =
                    data.records.slice(0, 2);

                data.targets =
                    data.targets.slice(0, 2);

                data.items =
                    data.items.slice(0, 2);
            }

            if (id === "survival") {
                data.records =
                    data.records.filter(
                        (record) =>
                            record.id !== "medical"
                    );

                data.items =
                    data.items.filter(
                        (item) =>
                            [
                                "water",
                                "jacket",
                                "mittens"
                            ].includes(item.id)
                    );

                data.required = [
                    "water",
                    "jacket"
                ];
            }

            if (id === "conservation") {
                data.options =
                    data.options.slice(0, 2);
            }
        }

        return data;
    }

    function savedRecords(id) {
        const valid =
            getSystem(id).records.map(
                (record) => record.id
            );

        return (
            Array.isArray(state.records[id])
                ? state.records[id]
                : []
        ).filter(
            (recordId) =>
                valid.includes(recordId)
        );
    }

    function evidenceComplete(id) {
        return (
            savedRecords(id).length ===
            getSystem(id).records.length
        );
    }

    function getDraft(id) {
        const draft = plainObject(
            state.drafts[id]
        );

        draft.matches =
            plainObject(draft.matches);

        if (!Array.isArray(draft.packed)) {
            draft.packed = [];
        }

        state.drafts[id] = draft;

        return draft;
    }

    function ordered(key, items) {
        const previous =
            state.orders[key];

        const valid =
            Array.isArray(previous) &&
            previous.length === items.length &&
            new Set(previous).size ===
                items.length &&
            previous.every(
                (id) =>
                    items.some(
                        (item) => item.id === id
                    )
            );

        if (!valid) {
            state.orders[key] =
                shuffle(items).map(
                    (item) => item.id
                );

            saveState();
        }

        return state.orders[key].map(
            (id) =>
                items.find(
                    (item) => item.id === id
                )
        );
    }

    function openModal(dialog) {
        if (dialog.open) {
            return;
        }

        modalReturnFocus.set(
            dialog,
            document.activeElement
        );

        dialog.showModal();
    }

    function closeModal(dialog) {
        if (!dialog.open) {
            return;
        }

        dialog.close();

        const previous =
            modalReturnFocus.get(dialog);

        if (
            previous &&
            previous.isConnected &&
            !previous.disabled
        ) {
            previous.focus({
                preventScroll: true
            });
        }
    }

    function closeAllModals() {
        $$("dialog[open]")
            .reverse()
            .forEach((dialog) => {
                dialog.close();
            });
    }

    /* PART 2 GOES DIRECTLY BELOW THIS LINE */

        /* =====================================================
       PART 2 OF 5
       Station, camera movement and visual evidence
       ===================================================== */

    function renderLearning() {
        if (!state.pathway) {
            return;
        }

        const pathway = PATHWAYS[state.pathway];

        $("#learningObjective").textContent =
            pathway.objective;

        $("#successCriteria").replaceChildren(
            ...pathway.criteria.map(
                (text) => make("li", "", text)
            )
        );

        $("#keywordList").replaceChildren(
            ...pathway.keywords.map(
                (text) => make("span", "", text)
            )
        );

        $("#learningEvidence").textContent =
            pathway.evidence;

        $("#finalBookPrompt").textContent =
            pathway.final;

        $("#pathwayMessage").textContent =
            `${pathway.name} selected. Review your mission learning below.`;

        $("#beginButton").textContent =
            state.entered
                ? "Continue mission"
                : "Begin mission";

        $("#resumeMessage").textContent =
            state.entered
                ? `${state.solved.length} of 5 systems restored. Completed simulator rounds: ${state.rounds.filter(Boolean).length} of 3.`
                : "Progress saves in this browser on this device.";
    }

    function renderStation() {
        $("#systemCount").textContent =
            String(state.solved.length);

        $$("[data-system]").forEach((button) => {
            const id = button.dataset.system;
            const complete =
                state.solved.includes(id);

            button.disabled = !unlocked(id);

            button.classList.toggle(
                "completed",
                complete
            );

            button.setAttribute(
                "aria-label",
                `${SYSTEMS[id].name}: ${
                    complete
                        ? "restored, open to review"
                        : unlocked(id)
                            ? "available"
                            : "locked"
                }`
            );
        });

        $$("[data-system-status]").forEach(
            (item) => {
                item.classList.toggle(
                    "completed",
                    state.solved.includes(
                        item.dataset.systemStatus
                    )
                );
            }
        );

        $$("[data-extraction]").forEach(
            (button) => {
                button.disabled =
                    state.solved.length !== 5;
            }
        );

        let message;

        if (state.completed) {
            message =
                "Rescue confirmed. The evacuation door is released.";
        } else if (state.solved.length === 5) {
            message =
                "All systems restored. Use the radio or exit door to transmit your five code fragments.";
        } else {
            const next =
                SYSTEM_ORDER[state.solved.length];

            message =
                `Next repair: ${SYSTEMS[next].repair}. Investigate the ${SYSTEMS[next].name.toLowerCase()}.`;
        }

        $("#stationStatus").textContent =
            message;
    }

    function renderCompletion() {
        const results =
            $("#finalGameResults");

        results.replaceChildren();

        BIOMES.forEach((biome, index) => {
            const card = make("article");

            card.append(
                make("h3", "", biome.name),
                make(
                    "p",
                    "",
                    `Score: ${state.roundScores[index]}`
                ),
                make(
                    "strong",
                    "",
                    state.rounds[index]
                        ? "Training complete"
                        : "Not completed"
                )
            );

            results.append(card);
        });
    }

    function renderShell() {
        $$("[data-pathway-card]").forEach(
            (card) => {
                const id =
                    card.dataset.pathwayCard;

                const selected =
                    state.pathway === id;

                card.classList.toggle(
                    "selected",
                    selected
                );

                const button =
                    card.querySelector(
                        "[data-pathway]"
                    );

                button.textContent =
                    selected
                        ? "Pathway selected"
                        : `Choose ${PATHWAYS[id].name}`;

                button.setAttribute(
                    "aria-pressed",
                    String(selected)
                );
            }
        );

        show(
            $("#learningPanel"),
            Boolean(state.pathway)
        );

        show(
            $("#pathwayMessage"),
            Boolean(state.pathway)
        );

        show(
            $("#lockedPanel"),
            !state.pathway
        );

        renderLearning();
        renderStation();
        renderCompletion();
    }

    function showScreen(name) {
        if (
            name !== "briefing" &&
            !state.entered
        ) {
            name = "briefing";
        }

        if (
            name === "complete" &&
            !state.completed
        ) {
            name = "station";
        }

        show(
            $("#briefingScreen"),
            name === "briefing"
        );

        show(
            $("#stationScreen"),
            name === "station"
        );

        show(
            $("#completeScreen"),
            name === "complete"
        );

        /*
           The pathway screen does not overwrite the
           investigation students should resume.
        */

        if (name !== "briefing") {
            state.screen = "station";
        }

        saveState();

        window.scrollTo({
            top: 0,
            behavior: "auto"
        });
    }

    function selectPathway(id) {
        if (!PATHWAYS[id]) {
            return;
        }

        if (
            state.pathway &&
            state.pathway !== id &&
            state.entered
        ) {
            const confirmed =
                window.confirm(
                    "Changing pathway resets Quest 6 progress and simulator rounds. Continue?"
                );

            if (!confirmed) {
                return;
            }
        }

        if (state.pathway !== id) {
            state = createState();
            state.pathway = id;
        }

        saveState();
        renderShell();

        $("#learningPanel").scrollIntoView({
            behavior: window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
                ? "auto"
                : "smooth",
            block: "start"
        });
    }

    async function zoomToObject(id) {
        const source = $("#stationImage");

        const target = $(
            `.station-object[data-system="${id}"]`
        );

        const reduced =
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

        if (
            reduced ||
            !target ||
            $("#stationScreen").hidden
        ) {
            return;
        }

        const bounds =
            source.getBoundingClientRect();

        if (
            bounds.bottom <= 0 ||
            bounds.top >= window.innerHeight
        ) {
            return;
        }

        const targetBounds =
            target.getBoundingClientRect();

        const centreX =
            targetBounds.left +
            targetBounds.width / 2;

        const centreY =
            targetBounds.top +
            targetBounds.height / 2;

        const overlay = make(
            "div",
            "zoom-layer"
        );

        overlay.setAttribute(
            "aria-hidden",
            "true"
        );

        const clone =
            source.cloneNode(false);

        clone.removeAttribute("id");
        clone.alt = "";

        Object.assign(clone.style, {
            left: `${bounds.left}px`,
            top: `${bounds.top}px`,
            width: `${bounds.width}px`,
            height: `${bounds.height}px`,
            transformOrigin:
                `${centreX - bounds.left}px ${
                    centreY - bounds.top
                }px`
        });

        overlay.append(clone);
        document.body.append(overlay);

        try {
            if (typeof clone.animate === "function") {
                await clone.animate(
                    [
                        {
                            transform:
                                "translate(0, 0) scale(1)"
                        },
                        {
                            transform:
                                `translate(${
                                    window.innerWidth / 2 -
                                    centreX
                                }px, ${
                                    window.innerHeight / 2 -
                                    centreY
                                }px) scale(3)`
                        }
                    ],
                    {
                        duration: 1600,
                        easing:
                            "cubic-bezier(.25,.65,.2,1)",
                        fill: "forwards"
                    }
                ).finished;
            }

            return overlay;
        } catch (error) {
            overlay.remove();
            return null;
        }
    }

    async function openSystem(
        id,
        animate = true
    ) {
        if (
            !unlocked(id) ||
            zoomBusy
        ) {
            return;
        }

        if (state.solved.includes(id)) {
            displayCode(id);
            return;
        }

        zoomBusy = true;

        let overlay = null;

        try {
            if (animate) {
                overlay =
                    await zoomToObject(id);
            }

            activeSystem = id;
            activeRecord = null;
            selectedItem = null;

            state.currentSystem = id;
            state.screen = "station";

            saveState();

            if (id === "simulator") {
                openSimulator();
            } else {
                renderInvestigation(id);
                openModal(
                    $("#investigationDialog")
                );
            }

            if (
                overlay &&
                typeof overlay.animate === "function"
            ) {
                await overlay.animate(
                    [
                        { opacity: 1 },
                        { opacity: 0 }
                    ],
                    {
                        duration: 400,
                        fill: "forwards"
                    }
                ).finished;
            }
        } catch (error) {
            console.error(
                "Investigation could not open.",
                error
            );

            announce(
                "The investigation could not open. Check the console for details."
            );
        } finally {
            overlay?.remove();
            zoomBusy = false;
        }
    }

    function renderInvestigation(id) {
        const data = getSystem(id);

        $("#investigationLabel").textContent =
            data.repair;

        $("#investigationTitle").textContent =
            data.name;

        $("#investigationInstructions")
            .textContent =
                data.instructions;

        $("#closeupImage").src =
            ASSETS + data.image;

        $("#closeupImage").alt =
            `Close-up of ${data.name.toLowerCase()}`;

        const layer =
            $("#closeupControls");

        const directory =
            $("#recordDirectory");

        layer.replaceChildren();
        directory.replaceChildren();

        const found = savedRecords(id);

        data.records.forEach(
            (record, index) => {
                const directoryButton =
                    make(
                        "button",
                        found.includes(record.id)
                            ? "saved"
                            : "",
                        `${
                            found.includes(record.id)
                                ? "✓ "
                                : ""
                        }${record.title}`
                    );

                directoryButton.type =
                    "button";

                directoryButton.dataset.record =
                    record.id;

                directory.append(
                    directoryButton
                );

                if (id === "adaptation") {
                    const button = make(
                        "button",
                        "record-hotspot"
                    );

                    button.type = "button";
                    button.dataset.record =
                        record.id;

                    button.append(
                        make(
                            "span",
                            "",
                            record.title
                        )
                    );

                    Object.assign(
                        button.style,
                        {
                            left:
                                `${11 + index * 27}%`,
                            top: "13%",
                            width: "24%",
                            height: "62%"
                        }
                    );

                    button.classList.toggle(
                        "saved",
                        found.includes(
                            record.id
                        )
                    );

                    layer.append(button);
                }
            }
        );

        if (id === "climate") {
            const menu = make(
                "div",
                "terminal-menu"
            );

            data.records.forEach(
                (record) => {
                    const button = make(
                        "button",
                        "",
                        record.title
                    );

                    button.type = "button";
                    button.dataset.record =
                        record.id;

                    menu.append(button);
                }
            );

            layer.append(menu);
        }

        if (
            id === "survival" ||
            id === "conservation"
        ) {
            const menu = make(
                "div",
                "terminal-menu"
            );

            Object.assign(menu.style, {
                left:
                    id === "survival"
                        ? "6%"
                        : "20%",
                top: "15%",
                width:
                    id === "survival"
                        ? "50%"
                        : "26%",
                height: "auto",
                maxHeight: "65%",
                overflowY: "auto",
                background:
                    id === "conservation"
                        ? "#e8ddbfeb"
                        : "#031626ed"
            });

            data.records.forEach(
                (record) => {
                    const button = make(
                        "button",
                        "",
                        record.title
                    );

                    button.type = "button";
                    button.dataset.record =
                        record.id;

                    menu.append(button);
                }
            );

            layer.append(menu);
        }

        updateRecordProgress();
    }

    function updateRecordProgress() {
        if (!activeSystem) {
            return;
        }

        const data =
            getSystem(activeSystem);

        const count =
            savedRecords(activeSystem).length;

        const ready =
            evidenceComplete(activeSystem);

        $("#recordProgress").textContent =
            `${count} / ${data.records.length} evidence records saved`;

        $("#openTaskButton").disabled =
            !ready;

        $("#openTaskButton").textContent =
            ready
                ? "Begin system repair"
                : "Save each evidence record first";
    }

    function climateChart(
        values,
        maximum,
        unit
    ) {
        const wrapper = make("div");

        const chart = make(
            "div",
            "climate-chart"
        );

        chart.setAttribute(
            "role",
            "img"
        );

        chart.setAttribute(
            "aria-label",
            values.map(
                (value, index) =>
                    `${[
                        "January",
                        "February",
                        "March",
                        "April",
                        "May",
                        "June",
                        "July",
                        "August",
                        "September",
                        "October",
                        "November",
                        "December"
                    ][index]}: ${value} ${unit}`
            ).join("; ")
        );

        values.forEach((value, index) => {
            const column = make(
                "div",
                "climate-column"
            );

            column.style.setProperty(
                "--bar-height",
                `${value / maximum * 85}%`
            );

            column.append(
                make(
                    "small",
                    "",
                    String(value)
                ),
                make(
                    "span",
                    "",
                    MONTHS[index]
                )
            );

            chart.append(column);
        });

        wrapper.append(
            chart,
            make(
                "p",
                "data-caption",
                `Fictional station monthly averages · ${unit}`
            )
        );

        return wrapper;
    }

    function croppedPhoto(
        filename,
        position,
        size = "cover"
    ) {
        const visual = make(
            "div",
            "evidence-visual"
        );

        Object.assign(visual.style, {
            backgroundImage:
                `url("${ASSETS + filename}")`,
            backgroundPosition: position,
            backgroundSize: size,
            backgroundRepeat: "no-repeat"
        });

        return visual;
    }

    function createHabitatVisual() {
        const visual = make(
            "div",
            "evidence-visual"
        );

        const map = make(
            "div",
            "habitat-map"
        );

        map.setAttribute(
            "role",
            "img"
        );

        map.setAttribute(
            "aria-label",
            "Illustration of forest patches divided by a road, with one protected habitat connection."
        );

        for (let index = 0; index < 25; index++) {
            const column = index % 5;
            const row =
                Math.floor(index / 5);

            const cell = make(
                "div",
                "habitat-cell"
            );

            cell.setAttribute(
                "aria-hidden",
                "true"
            );

            if (column === 2 && row !== 2) {
                cell.classList.add("road");
                cell.textContent = "│";
            } else if (
                column === 2 &&
                row === 2
            ) {
                cell.classList.add(
                    "corridor"
                );

                cell.textContent = "🌿";
            } else {
                cell.textContent = "🌳";
            }

            map.append(cell);
        }

        visual.append(map);
        return visual;
    }

    function buildEvidence(record) {
        const layout = make(
            "div",
            "evidence-layout"
        );

        let visual;

        if (record.kind === "temperature") {
            visual = make(
                "div",
                "evidence-visual"
            );

            visual.style.display = "flex";
            visual.style.flexWrap = "wrap";
            visual.style.padding = "20px";

            const thermometer = make(
                "div",
                "thermometer"
            );

            thermometer.setAttribute(
                "aria-hidden",
                "true"
            );

            thermometer.append(
                make(
                    "div",
                    "thermometer-fill"
                )
            );

            const chart = climateChart(
                TEMPERATURES,
                32,
                "°C"
            );

            chart.style.flex = "1";
            chart.style.minWidth = "220px";

            visual.append(
                thermometer,
                chart
            );
        } else if (
            record.kind === "rainfall"
        ) {
            visual = make(
                "div",
                "evidence-visual"
            );

            visual.append(
                climateChart(
                    RAINFALL,
                    300,
                    "mm"
                )
            );
        } else if (
            record.kind === "forest"
        ) {
            visual = croppedPhoto(
                "Biome-Research-Station.png",
                "45% 34%",
                "210% auto"
            );

            visual.setAttribute(
                "role",
                "img"
            );

            visual.setAttribute(
                "aria-label",
                "Dense tropical forest with layered evergreen vegetation."
            );
        } else if (
            record.kind === "specimen"
        ) {
            visual = croppedPhoto(
                "Specimen-Cabinet.png",
                `${record.position} 38%`,
                "300% auto"
            );

            visual.setAttribute(
                "role",
                "img"
            );

            visual.setAttribute(
                "aria-label",
                `Enlarged specimen: ${record.title}`
            );
        } else if (
            record.kind === "habitat"
        ) {
            visual =
                createHabitatVisual();
        } else if (
            record.kind === "notebook"
        ) {
            visual = make(
                "div",
                "evidence-visual"
            );

            const page = make(
                "div",
                "notebook-evidence"
            );

            page.append(
                make(
                    "p",
                    "",
                    "RECOVERED ROUTE NOTE"
                ),
                make(
                    "h3",
                    "",
                    record.id === "bridge"
                        ? "EAST CROSSING: CLOSED"
                        : "WEST TRAIL: OPEN"
                ),
                make(
                    "p",
                    "",
                    record.id === "bridge"
                        ? "Damaged bridge. Do not cross."
                        : "Follow the established marked trail."
                )
            );

            visual.append(page);
        } else {
            visual = make(
                "div",
                "evidence-visual"
            );

            const icon = make(
                "span",
                "visual-icon",
                record.icon || "!"
            );

            icon.setAttribute(
                "aria-hidden",
                "true"
            );

            visual.append(icon);
        }

        const copy = make(
            "div",
            "evidence-copy"
        );

        if (record.kind === "temperature") {
            copy.append(
                make(
                    "span",
                    "evidence-stat",
                    "25–28°C"
                )
            );
        }

        if (record.kind === "rainfall") {
            copy.append(
                make(
                    "span",
                    "evidence-stat",
                    "2,600 mm"
                )
            );
        }

        copy.append(
            make(
                "p",
                "",
                state.pathway === "guided"
                    ? record.simple
                    : record.text
            )
        );

        const observation = make(
            "ul",
            "observation-list"
        );

        const prompts = {
            temperature:
                "Observe: does the temperature change greatly between months?",
            rainfall:
                "Observe: are there several months with almost no rainfall?",
            forest:
                "Observe: look for dense trees, broad leaves and different vegetation layers.",
            specimen:
                "Observe the highlighted structure. What job could it help the organism perform?",
            report:
                "Identify the reported need before choosing equipment.",
            notebook:
                "Check whether this route is open or closed.",
            habitat:
                "An established route avoids clearing another path through connected habitat."
        };

        observation.append(
            make(
                "li",
                "",
                prompts[record.kind] ||
                    "Use this observation when making your decision."
            )
        );

        copy.append(observation);
        layout.append(visual, copy);

        return layout;
    }

    function openRecord(recordId) {
        if (!activeSystem) {
            return;
        }

        const data =
            getSystem(activeSystem);

        const record =
            data.records.find(
                (entry) =>
                    entry.id === recordId
            );

        if (!record) {
            return;
        }

        activeRecord = recordId;

        $("#evidenceLabel").textContent =
            `${data.name} · Field observation`;

        $("#evidenceTitle").textContent =
            record.title;

        $("#evidenceContent")
            .replaceChildren(
                buildEvidence(record)
            );

        $("#saveEvidenceButton")
            .textContent =
                savedRecords(activeSystem)
                    .includes(recordId)
                    ? "Return to investigation"
                    : "Save evidence and continue";

        openModal(
            $("#evidenceDialog")
        );

        playSound("tap");
    }

    function saveCurrentRecord() {
        if (
            !activeSystem ||
            !activeRecord
        ) {
            return;
        }

        const records =
            savedRecords(activeSystem);

        if (!records.includes(activeRecord)) {
            records.push(activeRecord);
        }

        state.records[activeSystem] =
            records;

        saveState();

        closeModal(
            $("#evidenceDialog")
        );

        renderInvestigation(
            activeSystem
        );

        announce(
            evidenceComplete(activeSystem)
                ? "All evidence saved. Begin system repair is now available."
                : "Evidence saved. Examine the remaining records."
        );
    }

    function renderInventory() {
        const container =
            $("#inventoryContent");

        container.replaceChildren();

        const grid = make(
            "div",
            "inventory-grid"
        );

        let count = 0;

        SYSTEM_ORDER.forEach((id) => {
            const data = getSystem(id);

            data.records.forEach((record) => {
                if (
                    !savedRecords(id)
                        .includes(record.id)
                ) {
                    return;
                }

                count++;

                const card = make(
                    "article",
                    "inventory-card"
                );

                card.append(
                    make(
                        "p",
                        "eyebrow",
                        data.name
                    ),
                    make(
                        "h3",
                        "",
                        record.title
                    ),
                    make(
                        "p",
                        "",
                        state.pathway === "guided"
                            ? record.simple
                            : record.text
                    )
                );

                grid.append(card);
            });
        });

        if (count === 0) {
            container.append(
                make(
                    "p",
                    "",
                    "No evidence saved yet. Start at the climate terminal."
                )
            );
        } else {
            container.append(grid);
        }
    }

    function renderBook() {
        const container =
            $("#bookContent");

        container.replaceChildren();

        SYSTEM_ORDER.forEach(
            (id, index) => {
                const data =
                    getSystem(id);

                const complete =
                    state.solved.includes(id);

                const card =
                    make("article");

                card.append(
                    make(
                        "p",
                        "eyebrow",
                        `Investigation ${
                            index + 1
                        }`
                    ),
                    make(
                        "h3",
                        "",
                        data.name
                    ),
                    make(
                        "p",
                        "",
                        complete
                            ? data.book
                            : "Complete this system to reveal its field-record task."
                    ),
                    make(
                        "strong",
                        "",
                        complete
                            ? `Code fragment: ${
                                state.codes[index]
                            }`
                            : "Code not recovered"
                    )
                );

                container.append(card);
            }
        );
    }

    function displayCode(id) {
        if (
            !state.solved.includes(id)
        ) {
            return;
        }

        closeAllModals();

        $("#codeNumber").textContent =
            String(
                state.codes[
                    SYSTEM_ORDER.indexOf(id)
                ]
            );

        $("#repairName").textContent =
            SYSTEMS[id].repair;

        $("#repairExplanation")
            .textContent =
                SYSTEMS[id].explanation;

        $("#codeBookPrompt").textContent =
            SYSTEMS[id].book;

        $("#codeContinueButton")
            .textContent =
                state.solved.length === 5
                    ? "Return to station — activate rescue"
                    : "Return to station";

        openModal(
            $("#codeDialog")
        );
    }

    function completeSystem(id) {
        if (
            state.solved.includes(id)
        ) {
            displayCode(id);
            return;
        }

        if (
            SYSTEM_ORDER[
                state.solved.length
            ] !== id
        ) {
            return;
        }

        state.solved.push(id);
        state.currentSystem = null;

        saveState();
        renderShell();

        playSound("correct");
        displayCode(id);
    }

    /* PART 3 GOES DIRECTLY BELOW THIS LINE */

        /* =====================================================
       PART 3 OF 5
       Practical puzzles and simulator controls
       ===================================================== */

    function itemButton(item) {
        const button = make(
            "button",
            "item-card"
        );

        button.type = "button";
        button.draggable = true;
        button.dataset.item = item.id;

        button.setAttribute(
            "aria-pressed",
            String(selectedItem === item.id)
        );

        button.classList.toggle(
            "selected",
            selectedItem === item.id
        );

        if (item.icon) {
            const icon = make(
                "span",
                "item-icon",
                item.icon
            );

            icon.setAttribute(
                "aria-hidden",
                "true"
            );

            button.append(icon);
        }

        button.append(
            make("span", "", item.label)
        );

        return button;
    }

    function openTask() {
        if (
            !activeSystem ||
            !evidenceComplete(activeSystem)
        ) {
            return;
        }

        /*
   Use the route-repair board for the final system.
   Other investigations keep their existing tasks.
*/
if (activeSystem === "conservation") {
    if (!window.GeoQuestRoutePuzzle) {
        announce(
            "The route puzzle could not load. " +
            "Check that biome-route-puzzle.js is " +
            "saved in the quests folder."
        );

        return;
    }

    window.GeoQuestRoutePuzzle.open({
        draft:
            state.drafts.routeRepairPuzzle || null,

        onSave(draft) {
            state.drafts.routeRepairPuzzle = draft;
            saveState();
        },

        onComplete() {
            closeModal(
                $("#investigationDialog")
            );

            completeSystem("conservation");
        }
    });

    return;
}

        const data = getSystem(activeSystem);

        $("#taskLabel").textContent =
            data.repair;

        $("#taskTitle").textContent =
            data.question;

        $("#taskInstructions").textContent =
            data.task === "match"
                ? "Select a function card, then select its matching structure. Dragging also works. Activate a filled destination without selecting a card to clear it."
                : data.task === "pack"
                    ? "Select an item, then select the backpack. Dragging also works. Remove an item using its × button."
                    : "Compare your saved observations and select the best-supported answer.";

        show(
            $("#placementInstructions"),
            data.task === "match" ||
            data.task === "pack"
        );

        $("#taskHint").textContent =
            data.hint;

        show(
            $("#taskHint"),
            state.pathway === "guided"
        );

        $("#taskFeedback").textContent = "";
        $("#taskFeedback").className =
            "feedback";

        selectedItem = null;
        draggedItem = null;

        renderTask();

        openModal($("#taskDialog"));
    }

    /* ==================================================
   EQUIPMENT WORKBENCH
   Uses the existing packing logic and item IDs.
   ================================================== */

function equipmentArtwork(id) {
    const drawings = {
        water: `
            <path d="M31 22h18v9H31z"/>
            <path d="M28 33h24v35H28z"/>
            <path d="M33 43h14v15H33z"
                fill="#9ae8ef"/>
            <path d="M59 35v24"
                stroke="#d4e8ca" stroke-width="5"/>
            <path d="M55 60h8"/>
        `,

        jacket: `
            <path d="M27 25l13 7 13-7 14 15-9 12-8-8v26H30V44l-8 8-9-12z"/>
            <path d="M31 25q9-21 18 0l-9 7z"/>
            <path d="M40 34v34"
                stroke="#f9e7b4" stroke-width="3"/>
            <path d="M33 53h4m6 0h4"
                stroke="#f9e7b4" stroke-width="3"/>
        `,

        firstaid: `
            <path d="M29 22h22v11H29z"/>
            <rect x="16" y="32" width="48"
                height="34" rx="7"/>
            <path d="M36 40h8v7h7v8h-7v7h-8v-7h-7v-8h7z"
                fill="#fff0d6" stroke="none"/>
        `,

        lamp: `
            <path d="M14 36q26-18 52 0v19q-26-12-52 0z"
                fill="#647d79"/>
            <rect x="26" y="27" width="30"
                height="29" rx="7"/>
            <circle cx="41" cy="41" r="10"
                fill="#f9e5a3"/>
            <circle cx="41" cy="41" r="5"
                fill="#fff7db"/>
        `,

        mittens: `
            <path d="M17 36q-4-13 3-15 7-1 8 11V20q0-8 7-8 6 0 6 8v20l7-7q6-4 9 2 2 4-4 11L41 60H23z"/>
            <path d="M22 58h21v12H22z"
                fill="#d5bea1"/>
        `,

        snowboots: `
            <path d="M25 15h26v33l13 7q5 3 4 12H18V53l7-8z"/>
            <path d="M23 67h45v7H18v-7z"
                fill="#344b4a"/>
            <path d="M30 26h15m-15 8h15m-15 8h15"
                stroke="#efddbc" stroke-width="3"/>
        `
    };

    const colours = {
        water: "#65b6ba",
        jacket: "#cc9c42",
        firstaid: "#b75949",
        lamp: "#a7a98c",
        mittens: "#829787",
        snowboots: "#a88359"
    };

    return `
        <svg
            viewBox="0 0 80 80"
            aria-hidden="true"
            focusable="false"
        >
            <g
                fill="${colours[id] || "#a7b6a4"}"
                stroke="#253d39"
                stroke-width="2"
                stroke-linejoin="round"
            >
                ${drawings[id] || ""}
            </g>
        </svg>
    `;
}

function renderEquipmentWorkbench(
    data,
    draft,
    bank,
    container
) {
    /*
       Replace the original emoji with consistent,
       code-drawn equipment illustrations.
    */
    bank.querySelectorAll("[data-item]").forEach(
        (button) => {
            const icon =
                button.querySelector(".item-icon");

            if (icon) {
                icon.innerHTML =
                    equipmentArtwork(
                        button.dataset.item
                    );

                icon.classList.add(
                    "equipment-art"
                );
            }
        }
    );

    const layout = make(
        "div",
        "packing-board equipment-workbench"
    );

    const inventory = make(
        "section",
        "equipment-inventory"
    );

    inventory.setAttribute(
        "aria-label",
        "Field reports and available equipment"
    );

    const report = make(
        "div",
        "equipment-field-report"
    );

    report.append(
        make(
            "p",
            "equipment-kicker",
            "INCOMING FIELD REPORT"
        ),
        make(
            "h3",
            "",
            "Prepare for the reported conditions"
        ),
        make(
            "p",
            "",
            "Pack only the unmet needs. Other expedition " +
            "equipment may already be accounted for."
        )
    );

    const reports = make(
        "div",
        "equipment-report-grid"
    );

    data.records.forEach((record) => {
        const entry = make(
            "details",
            "equipment-report"
        );

        const summary = make(
            "summary",
            "",
            record.title
        );

        entry.append(
            summary,
            make(
                "p",
                "",
                state.pathway === "guided"
                    ? record.simple || record.text
                    : record.text
            )
        );

        reports.append(entry);
    });

    report.append(reports);

    const inventoryHeading = make(
        "div",
        "equipment-section-heading"
    );

    inventoryHeading.append(
        make("h3", "", "Supply locker"),
        make(
            "span",
            "",
            `${data.items.length - draft.packed.length} available`
        )
    );

    inventory.append(
        report,
        inventoryHeading,
        bank
    );

    const column = make(
        "section",
        "equipment-loadout"
    );

    column.setAttribute(
        "aria-label",
        "Evacuation backpack and packed equipment"
    );

    const bag = make(
        "button",
        "pack-zone equipment-backpack"
    );

    bag.type = "button";
    bag.dataset.destination = "pack";

    bag.setAttribute(
        "aria-label",
        "Pack selected equipment into the evacuation backpack"
    );

    const artwork = make(
        "span",
        "equipment-bag-art"
    );

    artwork.setAttribute(
        "aria-hidden",
        "true"
    );

    artwork.innerHTML = `
        <svg viewBox="0 0 200 220" focusable="false">
            <path
                d="M64 44V28Q100 2 136 28v16"
                fill="none"
                stroke="#5a715b"
                stroke-width="12"
            />

            <path
                d="M45 76Q20 115 31 182M155 76q25 39 14 106"
                fill="none"
                stroke="#33483b"
                stroke-width="17"
            />

            <rect
                x="40" y="45"
                width="120" height="159"
                rx="29"
                fill="#73845a"
                stroke="#293f34"
                stroke-width="5"
            />

            <path
                d="M42 81Q100 108 158 81V61Q100 26 42 61z"
                fill="#a3a476"
                stroke="#293f34"
                stroke-width="4"
            />

            <rect
                x="60" y="124"
                width="80" height="62"
                rx="12"
                fill="#566d4d"
                stroke="#293f34"
                stroke-width="4"
            />

            <path
                d="M65 52v76m70-76v76"
                stroke="#d2bc83"
                stroke-width="9"
            />

            <rect
                x="57" y="91"
                width="16" height="20"
                rx="3"
                fill="#303e34"
                stroke="#e0c98b"
                stroke-width="3"
            />

            <rect
                x="127" y="91"
                width="16" height="20"
                rx="3"
                fill="#303e34"
                stroke="#e0c98b"
                stroke-width="3"
            />

            <path
                d="M71 143h58"
                stroke="#d6c48f"
                stroke-width="3"
                stroke-dasharray="3 4"
            />

            <rect
                x="81" y="156"
                width="38" height="16"
                rx="3"
                fill="#d9c591"
            />

            <text
                x="100" y="168"
                text-anchor="middle"
                font-size="10"
                font-weight="bold"
                fill="#344436"
            >GQ</text>
        </svg>
    `;

    bag.append(
        artwork,
        make(
            "strong",
            "",
            "Evacuation backpack"
        ),
        make(
            "span",
            "",
            selectedItem
                ? "Click here to pack your selected item"
                : "Select equipment, then click the backpack"
        )
    );

    const heading = make(
        "div",
        "equipment-section-heading"
    );

    heading.append(
        make("h3", "", "Packed equipment"),
        make(
            "span",
            "",
            `${draft.packed.length} packed`
        )
    );

    const packed = make(
        "div",
        "packed-list"
    );

    if (!draft.packed.length) {
        packed.append(
            make(
                "p",
                "equipment-empty",
                "Your backpack is empty. Check the reports " +
                "before choosing your supplies."
            )
        );
    }

    draft.packed.forEach((itemId) => {
        const item = data.items.find(
            (entry) => entry.id === itemId
        );

        if (!item) return;

        const row = make(
            "div",
            "packed-item"
        );

        const icon = make(
            "span",
            "equipment-packed-art"
        );

        icon.innerHTML =
            equipmentArtwork(item.id);

        const remove = make(
            "button",
            "",
            "×"
        );

        remove.type = "button";
        remove.dataset.removeItem = itemId;

        remove.setAttribute(
            "aria-label",
            `Remove ${item.label}`
        );

        row.append(
            icon,
            make("span", "", item.label),
            remove
        );

        packed.append(row);
    });

    column.append(
        bag,
        heading,
        packed,
        make(
            "p",
            "equipment-loadout-note",
            "Check the report—not every available item is needed. " +
            "Use × to return an item to the locker."
        )
    );

    layout.append(
        inventory,
        column
    );

    container.append(layout);
}

    function renderTask() {
        if (!activeSystem) {
            return;
        }

        const id = activeSystem;
        const data = getSystem(id);
        const draft = getDraft(id);

        const container =
            $("#taskContent");

        container.replaceChildren();

        if (
            data.task === "choice" ||
            data.task === "route"
        ) {
            const choices = make(
                "div",
                "choice-grid"
            );

            ordered(
                `${state.pathway}:${id}:choices`,
                data.options
            ).forEach((option) => {
                const button = make(
                    "button",
                    "choice-card",
                    option.label
                );

                button.type = "button";
                button.dataset.choice =
                    option.id;

                const selected =
                    draft.choice === option.id;

                button.classList.toggle(
                    "selected",
                    selected
                );

                button.setAttribute(
                    "aria-pressed",
                    String(selected)
                );

                choices.append(button);
            });

            container.append(choices);
            return;
        }

        const validItemIds =
            data.items.map(
                (item) => item.id
            );

        draft.packed =
            [...new Set(draft.packed)]
                .filter(
                    (id) =>
                        validItemIds.includes(id)
                );

        const used =
            data.task === "match"
                ? Object.values(
                    draft.matches
                )
                : draft.packed;

        const bank = make(
            "div",
            "item-bank"
        );

        bank.setAttribute(
            "aria-label",
            "Available items"
        );

        ordered(
            `${state.pathway}:${id}:items`,
            data.items
        ).forEach((item) => {
            if (!used.includes(item.id)) {
                bank.append(
                    itemButton(item)
                );
            }
        });

        if (!bank.children.length) {
            bank.append(
                make(
                    "p",
                    "",
                    "All items placed."
                )
            );
        }

        if (data.task === "match") {
            container.append(bank);

            data.targets.forEach(
                (target) => {
                    const row = make(
                        "div",
                        "match-row"
                    );

                    const destination = make(
                        "button",
                        "drop-slot"
                    );

                    destination.type =
                        "button";

                    destination.dataset.destination =
                        "match";

                    destination.dataset.target =
                        target.id;

                    const placed =
                        data.items.find(
                            (item) =>
                                item.id ===
                                draft.matches[
                                    target.id
                                ]
                        );

                    destination.textContent =
                        placed
                            ? placed.label
                            : "Place a function here";

                    destination.classList.toggle(
                        "filled",
                        Boolean(placed)
                    );

                    destination.setAttribute(
                        "aria-label",
                        `${target.label}: ${
                            placed
                                ? placed.label
                                : "empty"
                        }. Select a function, then activate this destination.`
                    );

                    row.append(
                        make(
                            "div",
                            "match-label",
                            target.label
                        ),
                        destination
                    );

                    container.append(row);
                }
            );
        }

        if (data.task === "pack") {
    renderEquipmentWorkbench(
        data,
        draft,
        bank,
        container
    );
}
    }

    function chooseItem(itemId) {
        if (!activeSystem) {
            return;
        }

        const item =
            getSystem(activeSystem)
                .items.find(
                    (entry) =>
                        entry.id === itemId
                );

        if (!item) {
            return;
        }

        selectedItem =
            selectedItem === itemId
                ? null
                : itemId;

        $$("#taskContent [data-item]")
            .forEach((button) => {
                const selected =
                    button.dataset.item ===
                    selectedItem;

                button.classList.toggle(
                    "selected",
                    selected
                );

                button.setAttribute(
                    "aria-pressed",
                    String(selected)
                );
            });

        announce(
            selectedItem
                ? `${item.label} selected. Choose a destination.`
                : "Selection cleared."
        );
    }

    function placeTaskItem(
        destination,
        itemId = selectedItem
    ) {
        if (!activeSystem) {
            return;
        }

        const data =
            getSystem(activeSystem);

        const draft =
            getDraft(activeSystem);

        const kind =
            destination.dataset.destination;

        if (!itemId) {
            if (kind === "match") {
                delete draft.matches[
                    destination.dataset.target
                ];

                saveState();
                renderTask();
            }

            return;
        }

        if (
            !data.items.some(
                (item) =>
                    item.id === itemId
            )
        ) {
            return;
        }

        if (kind === "match") {
            const targetId =
                destination.dataset.target;

            if (
                !data.targets.some(
                    (target) =>
                        target.id === targetId
                )
            ) {
                return;
            }

            Object.keys(
                draft.matches
            ).forEach((key) => {
                if (
                    draft.matches[key] ===
                    itemId
                ) {
                    delete draft.matches[key];
                }
            });

            draft.matches[targetId] =
                itemId;
        } else if (kind === "pack") {
            if (
                !draft.packed.includes(
                    itemId
                )
            ) {
                draft.packed.push(itemId);
            }
        }

        selectedItem = null;
        draggedItem = null;

        saveState();
        renderTask();

        playSound("tap");
        announce("Item placed.");
    }

    function checkTask() {
        if (
            !activeSystem ||
            !evidenceComplete(
                activeSystem
            )
        ) {
            return;
        }

        const data =
            getSystem(activeSystem);

        const draft =
            getDraft(activeSystem);

        let correct = false;

        if (
            data.task === "choice" ||
            data.task === "route"
        ) {
            correct =
                draft.choice ===
                data.correct;
        } else if (
            data.task === "match"
        ) {
            correct =
                data.targets.every(
                    (target) =>
                        draft.matches[
                            target.id
                        ] === target.answer
                );
        } else if (
            data.task === "pack"
        ) {
            const packed =
                [...new Set(
                    draft.packed
                )];

            correct =
                packed.length ===
                    data.required.length &&
                data.required.every(
                    (id) =>
                        packed.includes(id)
                );
        }

        if (!correct) {
            $("#taskFeedback")
                .className =
                    "feedback incorrect";

            $("#taskFeedback")
                .textContent =
                    state.pathway === "guided"
                        ? "Not quite. Use the clue and try changing your choices."
                        : "Your repair does not match all the saved evidence yet. Review the clues and adjust your choices.";

            playSound("wrong");
            return;
        }

        completeSystem(
            activeSystem
        );
    }

    function resetTask() {
        if (!activeSystem) {
            return;
        }

        state.drafts[
            activeSystem
        ] = {};

        selectedItem = null;
        draggedItem = null;

        saveState();
        renderTask();

        $("#taskFeedback").textContent =
            "";

        announce(
            "Activity reset. Saved evidence is kept."
        );
    }

    function bindTaskEvents() {
        const content =
            $("#taskContent");

        content.addEventListener(
            "click",
            (event) => {
                if (!activeSystem) {
                    return;
                }

                const remove =
                    event.target.closest(
                        "[data-remove-item]"
                    );

                if (remove) {
                    const draft =
                        getDraft(
                            activeSystem
                        );

                    draft.packed =
                        draft.packed.filter(
                            (id) =>
                                id !==
                                remove.dataset
                                    .removeItem
                        );

                    saveState();
                    renderTask();
                    return;
                }

                const choice =
                    event.target.closest(
                        "[data-choice]"
                    );

                if (choice) {
                    getDraft(
                        activeSystem
                    ).choice =
                        choice.dataset.choice;

                    saveState();
                    renderTask();
                    return;
                }

                const item =
                    event.target.closest(
                        "[data-item]"
                    );

                if (item) {
                    chooseItem(
                        item.dataset.item
                    );

                    return;
                }

                const destination =
                    event.target.closest(
                        "[data-destination]"
                    );

                if (destination) {
                    placeTaskItem(
                        destination
                    );
                }
            }
        );

        content.addEventListener(
            "dragstart",
            (event) => {
                const item =
                    event.target.closest(
                        "[data-item]"
                    );

                if (
                    !item ||
                    !event.dataTransfer
                ) {
                    return;
                }

                draggedItem =
                    item.dataset.item;

                event.dataTransfer
                    .setData(
                        "text/plain",
                        draggedItem
                    );

                event.dataTransfer
                    .effectAllowed = "move";

                item.classList.add(
                    "dragging"
                );
            }
        );

        content.addEventListener(
            "dragover",
            (event) => {
                if (!draggedItem) {
                    return;
                }

                /*
                   Scroll inside the task window,
                   not the locked page behind it.
                */

                const body =
                    $("#taskDialog .dialog-body");

                const bounds =
                    body.getBoundingClientRect();

                if (
                    event.clientY <
                    bounds.top + 70
                ) {
                    body.scrollTop -= 15;
                } else if (
                    event.clientY >
                    bounds.bottom - 70
                ) {
                    body.scrollTop += 15;
                }

                const destination =
                    event.target.closest(
                        "[data-destination]"
                    );

                if (!destination) {
                    return;
                }

                event.preventDefault();

                destination.classList.add(
                    "drag-over"
                );
            }
        );

        content.addEventListener(
            "dragleave",
            (event) => {
                const destination =
                    event.target.closest(
                        "[data-destination]"
                    );

                if (destination) {
                    destination.classList.remove(
                        "drag-over"
                    );
                }
            }
        );

        content.addEventListener(
            "drop",
            (event) => {
                const destination =
                    event.target.closest(
                        "[data-destination]"
                    );

                if (
                    !destination ||
                    !draggedItem
                ) {
                    return;
                }

                event.preventDefault();

                placeTaskItem(
                    destination,
                    draggedItem
                );
            }
        );

        document.addEventListener(
            "dragend",
            () => {
                draggedItem = null;

                $$(".dragging, .drag-over")
                    .forEach((node) => {
                        node.classList.remove(
                            "dragging",
                            "drag-over"
                        );
                    });
            }
        );

        $("#taskCheckButton")
            .addEventListener(
                "click",
                checkTask
            );

        $("#taskResetButton")
            .addEventListener(
                "click",
                resetTask
            );

        $("#taskHintButton")
            .addEventListener(
                "click",
                () => {
                    show(
                        $("#taskHint"),
                        $("#taskHint").hidden
                    );
                }
            );
    }

    /* =====================================================
       SIMULATOR STATE
       The drawing and physics engine follows in Part 4.
       ===================================================== */

    const gameCanvas =
        $("#gameCanvas");

    const gameContext =
        gameCanvas.getContext("2d");

    const GAME_WIDTH = 960;
    const GAME_HEIGHT = 600;
    const ROUND_SECONDS = 120;

    const gameKeys = new Set();

    let game = null;
    let gameFrame = null;
    let gameLastTime = null;
    let gameOverlayAction = null;

    function nextRoundIndex() {
        const incomplete =
            state.rounds.findIndex(
                (complete) =>
                    !complete
            );

        return incomplete < 0
            ? 2
            : incomplete;
    }

    function updateRoundStrip(index) {
        $$("#biomeRounds [data-round]")
            .forEach((item) => {
                const round =
                    Number(
                        item.dataset.round
                    );

                item.classList.toggle(
                    "active",
                    round === index &&
                    !state.rounds[round]
                );

                item.classList.toggle(
                    "completed",
                    state.rounds[round]
                );
            });
    }

    function formatGameTime(seconds) {
        const remaining =
            Math.max(
                0,
                Math.ceil(seconds)
            );

        return (
            `${Math.floor(
                remaining / 60
            )}:${
                String(
                    remaining % 60
                ).padStart(2, "0")
            }`
        );
    }

    function updateGameHud() {
        if (!game) {
            return;
        }

        $("#gameTime").textContent =
            formatGameTime(
                ROUND_SECONDS -
                game.elapsed
            );

        $("#gameHealth").textContent =
            `${game.health} / ${game.maxHealth}`;

        $("#gameScore").textContent =
            String(
                Math.floor(game.score)
            );

        $("#gameResourceLabel")
            .textContent =
                BIOMES[
                    game.round
                ].resource;

        $("#gameResource")
            .textContent =
                `${Math.round(
                    game.resource
                )}%`;
    }

    function clearGameInput() {
        gameKeys.clear();

        $$("[data-game-control]")
            .forEach((button) => {
                button.classList.remove(
                    "active"
                );
            });
    }

    function stopGameLoop() {
        if (gameFrame !== null) {
            cancelAnimationFrame(
                gameFrame
            );

            gameFrame = null;
        }

        gameLastTime = null;
        clearGameInput();
    }

    function setGameOverlay(
        label,
        title,
        text,
        buttonText,
        action
    ) {
        $("#gameOverlayLabel")
            .textContent = label;

        $("#gameOverlayTitle")
            .textContent = title;

        $("#gameOverlayText")
            .textContent = text;

        $("#gameOverlayFeedback")
            .textContent = "";

        $("#gameOverlayFeedback")
            .className = "feedback";

        $("#adaptationChoices")
            .replaceChildren();

        $("#gameActionButton")
            .textContent = buttonText;

        $("#gameActionButton")
            .disabled = false;

        gameOverlayAction = action;

        show(
            $("#gameOverlay"),
            true
        );
    }

    function openSimulator() {
    activeSystem = "simulator";

    /*
       Keep the quest's existing sequential lock.
    */
    if (state.solved.includes("simulator")) {
        displayCode("simulator");
        return;
    }

    if (
        SYSTEM_ORDER[state.solved.length] !==
        "simulator"
    ) {
        announce(
            "Complete the previous investigation first."
        );
        return;
    }

    const simulatorSaveKey =
        "geoquest-biome-simulator-quest6-v1";

    /*
       Quest 6 is the source of truth when opening.
       Existing completed quest rounds are retained.
       Standalone test results are not imported.
    */
    const initialProgress = {
        version: 1,

        difficulty:
            ["guided", "standard", "expert"]
                .includes(state.pathway)
                ? state.pathway
                : "standard",

        rounds: state.rounds.map(
            (complete, index) =>
                complete
                    ? {
                        verified: true,

                        score: Math.max(
                            0,
                            Number(
                                state.roundScores[index]
                            ) || 0
                        )
                    }
                    : null
        )
    };

    try {
        localStorage.setItem(
            simulatorSaveKey,
            JSON.stringify(initialProgress)
        );
    } catch (error) {
        console.error(
            "Simulator progress could not be prepared:",
            error
        );

        announce(
            "The simulator needs browser storage to " +
            "connect its results to Quest 6. Please " +
            "allow site storage and try again."
        );

        return;
    }

    /*
       Create an isolated game window.
       Its stylesheet cannot alter the research station.
    */
    const dialog =
        document.createElement("dialog");

    dialog.setAttribute(
        "aria-label",
        "Biome survival simulator"
    );

    Object.assign(dialog.style, {
        width: "100vw",
        maxWidth: "100vw",
        height: "100dvh",
        maxHeight: "100dvh",
        margin: "0",
        padding: "0",
        border: "0",
        borderRadius: "0",
        background: "#041016",
        color: "#f0f7f8",
        overflow: "hidden",
        boxSizing: "border-box"
    });

    const toolbar =
        document.createElement("div");

    Object.assign(toolbar.style, {
        height: "42px",
        padding: "5px 14px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        borderBottom: "1px solid #294c59",
        boxSizing: "border-box"
    });

    const status =
        document.createElement("span");

    status.textContent =
        "Quest 6 · Completed environments save automatically";

    Object.assign(status.style, {
        fontSize: "12px",
        color: "#b0c5ce"
    });

    const exit =
        document.createElement("button");

    exit.type = "button";
    exit.textContent = "Return to station";

    Object.assign(exit.style, {
        padding: "5px 12px",
        border: "1px solid #416472",
        borderRadius: "6px",
        background: "#102e3a",
        color: "#f0f7f8",
        cursor: "pointer",
        font: "bold 12px Arial"
    });

    const frame =
        document.createElement("iframe");

    frame.title = "Biome survival games";

    frame.src =
        "biome-simulator-test.html?integration=quest6";

    Object.assign(frame.style, {
        display: "block",
        width: "100%",
        height: "calc(100% - 42px)",
        border: "0",
        background: "#041016"
    });

    toolbar.append(status, exit);
    dialog.append(toolbar, frame);
    document.body.append(dialog);

    let pollTimer = null;
    let finishing = false;

    const previousOverflow =
        document.body.style.overflow;

    /*
       Copy only sequential, verified rounds.
       Incorrect answers and unfinished rounds
       cannot unlock the next investigation.
    */
    function synchroniseResults() {
        let saved;

        try {
            saved = JSON.parse(
                localStorage.getItem(
                    simulatorSaveKey
                )
            );
        } catch {
            return false;
        }

        if (
            !saved ||
            saved.version !== 1 ||
            !Array.isArray(saved.rounds) ||
            saved.rounds.length !== 3
        ) {
            return false;
        }

        let changed = false;
        let sequential = true;

        saved.rounds.forEach((round, index) => {
            const verified =
                sequential &&
                round?.verified === true &&
                Number.isFinite(round.score);

            sequential = Boolean(verified);

            if (!verified) return;

            const score = Math.max(
                0,
                Math.floor(round.score)
            );

            if (
                !state.rounds[index] ||
                state.roundScores[index] !== score
            ) {
                state.rounds[index] = true;
                state.roundScores[index] = score;
                state.adaptationPassed[index] = true;
                changed = true;
            }
        });

        if (changed) {
            saveState();
            renderShell();
        }

        return state.rounds.every(Boolean);
    }

    function finishSimulator() {
        if (finishing || !dialog.open) return;

        const complete = synchroniseResults();

        if (!complete) return;

        finishing = true;

        /*
           Remove the games before showing the real
           quest code. The test code is not used.
        */
        dialog.close();

        completeSystem("simulator");
    }

    exit.addEventListener("click", () => {
        if (synchroniseResults()) {
            finishSimulator();
        } else {
            dialog.close();
        }
    });

    dialog.addEventListener("cancel", (event) => {
        event.preventDefault();

        if (synchroniseResults()) {
            finishSimulator();
        } else {
            dialog.close();
        }
    });

    dialog.addEventListener(
        "close",
        () => {
            if (pollTimer !== null) {
                window.clearInterval(pollTimer);
            }

            synchroniseResults();

            /*
               Unload the frame to stop its animation
               and sound when returning to the station.
            */
            frame.src = "about:blank";
            dialog.remove();

            document.body.style.overflow =
                previousOverflow;

            if (!finishing) {
                const stationButton =
                    document.querySelector(
                        ".station-object" +
                        '[data-system="simulator"]'
                    );

                stationButton?.focus({
                    preventScroll: true
                });
            }
        },
        { once: true }
    );

    document.body.style.overflow = "hidden";
    dialog.showModal();

    pollTimer = window.setInterval(() => {
        if (synchroniseResults()) {
            finishSimulator();
        }
    }, 300);
}

    function prepareRound(index) {
        stopGameLoop();

        const biome = BIOMES[index];

        $("#gameTitle").textContent =
            `${biome.biome} · ${biome.name}`;

        $("#gameObjective")
            .textContent =
                biome.objective;

        $("#gameControlsHelp")
            .textContent =
                biome.controls;

        $("#pauseGameButton")
            .disabled = true;

        updateRoundStrip(index);

        /*
           Part 4 creates the complete world state.
        */

        game = createGameWorld(index);
        drawGame();
        updateGameHud();

        setGameOverlay(
            `Round ${index + 1} of 3 · Two minutes`,
            biome.name,
            `${biome.description} ${biome.adaptationQuestion}`,
            "Start two-minute round",
            () => {
                startGameRound();
            }
        );

        let selected = null;

        const choices =
            $("#adaptationChoices");

        const options =
            state.pathway === "guided"
                ? biome.adaptations.slice(
                    0,
                    2
                )
                : biome.adaptations;

        ordered(
            `${state.pathway}:game:${index}`,
            options
        ).forEach((option) => {
            const button = make(
                "button",
                "",
                option.label
            );

            button.type = "button";

            button.setAttribute(
                "aria-pressed",
                "false"
            );

            button.addEventListener(
                "click",
                () => {
                    selected = option;

                    Array.from(
                        choices.children
                    ).forEach(
                        (entry) => {
                            const active =
                                entry === button;

                            entry.classList.toggle(
                                "selected",
                                active
                            );

                            entry.setAttribute(
                                "aria-pressed",
                                String(active)
                            );
                        }
                    );

                    $("#gameActionButton")
                        .disabled = false;

                    $("#gameOverlayFeedback")
                        .textContent = "";
                }
            );

            choices.append(button);
        });

        $("#gameActionButton")
            .disabled = true;

        gameOverlayAction = () => {
            if (!selected) {
                return;
            }

            if (!selected.correct) {
                $("#gameOverlayFeedback")
                    .className =
                        "feedback incorrect";

                $("#gameOverlayFeedback")
                    .textContent =
                        "That feature does not match this challenge. Read the choices and try again.";

                playSound("wrong");
                return;
            }

            state.adaptationPassed[
                index
            ] = true;

            saveState();
            startGameRound();
        };
    }

    function startGameRound() {
        if (!game) {
            return;
        }

        stopGameLoop();

        game.mode = "playing";

        show(
            $("#gameOverlay"),
            false
        );

        $("#pauseGameButton")
            .disabled = false;

        $("#pauseGameButton")
            .textContent = "Pause";

        gameCanvas.focus({
            preventScroll: true
        });

        gameLastTime = null;

        gameFrame =
            requestAnimationFrame(
                gameTick
            );
    }

    function showPausedGame() {
        if (!game) {
            return;
        }

        setGameOverlay(
            "Simulation paused",
            "Take a moment",
            "The timer is stopped. Resume when you are ready.",
            "Resume round",
            startGameRound
        );

        $("#pauseGameButton")
            .textContent = "Resume";
    }

    function pauseGame() {
        if (
            !game ||
            game.mode !== "playing"
        ) {
            return;
        }

        game.mode = "paused";
        stopGameLoop();
        showPausedGame();
    }

    function failGameRound(reason) {
        if (
            !game ||
            game.mode !== "playing"
        ) {
            return;
        }

        game.mode = "failed";
        stopGameLoop();

        const round = game.round;

        $("#pauseGameButton")
            .disabled = true;

        playSound("wrong");

        setGameOverlay(
            "Training attempt ended",
            "Try this biome again",
            `${reason} Your score was ${Math.floor(
                game.score
            )}. Previously completed rounds are still saved.`,
            "Retry this round",
            () => {
                prepareRound(round);
            }
        );
    }

    function passGameRound() {
        if (
            !game ||
            game.mode !== "playing"
        ) {
            return;
        }

        game.mode = "passed";
        stopGameLoop();

        const index = game.round;

        state.rounds[index] = true;

        state.roundScores[index] =
            Math.max(
                state.roundScores[index],
                Math.floor(game.score)
            );

        saveState();

        updateRoundStrip(index);
        updateGameHud();

        $("#pauseGameButton")
            .disabled = true;

        playSound("correct");

        const finalRound =
            index === BIOMES.length - 1;

        setGameOverlay(
            "Two-minute round survived",
            `${BIOMES[index].biome} complete`,
            `Score: ${Math.floor(
                game.score
            )}. ${BIOMES[index].learning}`,
            finalRound
                ? "Recover simulator code"
                : "Continue to next biome",
            () => {
                if (finalRound) {
                    completeSystem(
                        "simulator"
                    );
                } else {
                    prepareRound(
                        index + 1
                    );
                }
            }
        );
    }

    function exitSimulator() {
        if (
            game &&
            game.mode === "playing"
        ) {
            pauseGame();
        }

        stopGameLoop();

        closeModal(
            $("#gameDialog")
        );

        saveState();
        renderShell();
    }

    function bindGameControls() {
        $("#gameActionButton")
            .addEventListener(
                "click",
                () => {
                    if (
                        !$("#gameActionButton")
                            .disabled &&
                        gameOverlayAction
                    ) {
                        gameOverlayAction();
                    }
                }
            );

        $("#pauseGameButton")
            .addEventListener(
                "click",
                () => {
                    if (
                        game?.mode ===
                        "playing"
                    ) {
                        pauseGame();
                    } else if (
                        game?.mode ===
                        "paused"
                    ) {
                        startGameRound();
                    }
                }
            );

        $("#exitGameButton")
            .addEventListener(
                "click",
                exitSimulator
            );

        $("#gameDialog")
            .addEventListener(
                "cancel",
                (event) => {
                    event.preventDefault();
                    exitSimulator();
                }
            );

        const keyMap = {
            ArrowLeft: "left",
            ArrowRight: "right",
            ArrowUp: "up",
            ArrowDown: "down",
            a: "left",
            d: "right",
            w: "up",
            s: "down",
            " ": "jump"
        };

        document.addEventListener(
            "keydown",
            (event) => {
                if (
                    !$("#gameDialog").open ||
                    game?.mode !== "playing"
                ) {
                    return;
                }

                if (
                    event.target.matches(
                        "input, textarea, select"
                    )
                ) {
                    return;
                }

                const control =
                    keyMap[event.key] ||
                    keyMap[
                        event.key.toLowerCase()
                    ];

                if (!control) {
                    return;
                }

                event.preventDefault();
                gameKeys.add(control);
            }
        );

        document.addEventListener(
            "keyup",
            (event) => {
                const control =
                    keyMap[event.key] ||
                    keyMap[
                        event.key.toLowerCase()
                    ];

                if (control) {
                    gameKeys.delete(control);
                }
            }
        );

        $$("[data-game-control]")
            .forEach((button) => {
                const control =
                    button.dataset.gameControl;

                const release = () => {
                    gameKeys.delete(control);

                    button.classList.remove(
                        "active"
                    );
                };

                button.addEventListener(
                    "pointerdown",
                    (event) => {
                        if (
                            game?.mode !==
                            "playing"
                        ) {
                            return;
                        }

                        event.preventDefault();

                        button.setPointerCapture(
                            event.pointerId
                        );

                        gameKeys.add(control);

                        button.classList.add(
                            "active"
                        );
                    }
                );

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
            });

        window.addEventListener(
            "blur",
            () => {
                clearGameInput();
                pauseGame();
            }
        );

        document.addEventListener(
            "visibilitychange",
            () => {
                if (document.hidden) {
                    pauseGame();
                }
            }
        );
    }

    /* PART 4 GOES DIRECTLY BELOW THIS LINE */

        /* =====================================================
       PART 4 OF 5
       GAME WORLDS, MOVEMENT, DRAWING AND COLLISIONS
       ===================================================== */

    function randomBetween(min, max) {
        return min + Math.random() * (max - min);
    }

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    function createGameWorld(round) {
        const settings = PATHWAYS[state.pathway];

        const world = {
            round,
            mode: "ready",
            elapsed: 0,
            score: 0,
            health: settings.health,
            maxHealth: settings.health,
            resource: round === 1 ? 15 : 100,
            invulnerable: 0,
            jump: 0,
            jumpCooldown: 0,
            movementCooldown: 0,
            spawnTimer: 0,
            scroll: 0,
            objects: [],
            particles: [],
            shelters: [],
            platforms: [],
            frogRow: 0,
            player: {
                x: GAME_WIDTH / 2,
                y: 420,
                fromX: GAME_WIDTH / 2,
                fromY: 420,
                targetX: GAME_WIDTH / 2,
                targetY: 420
            }
        };

        if (round === 0) {
            for (let index = 0; index < 12; index++) {
                world.platforms.push({
                    row: index,
                    x: GAME_WIDTH / 2 +
                        Math.sin(index * 1.2) * 135,
                    y: 420 - index * 85,
                    radius:
                        state.pathway === "guided"
                            ? 76
                            : 65,
                    insect: index > 0 && index % 2 === 0,
                    visited: index === 0
                });
            }
        }

        return world;
    }

    function addParticles(x, y, colour, count = 10) {
        for (let index = 0; index < count; index++) {
            game.particles.push({
                x,
                y,
                vx: randomBetween(-90, 90),
                vy: randomBetween(-100, 30),
                life: randomBetween(.3, .7),
                colour
            });
        }
    }

    function damagePlayer(reason) {
        if (
            game.invulnerable > 0 ||
            game.mode !== "playing"
        ) {
            return;
        }

        game.health--;
        game.score = Math.max(0, game.score - 40);
        game.invulnerable = 1.6;

        addParticles(
            game.player.x,
            game.player.y,
            "#ffb55e",
            16
        );

        playSound("wrong");

        if (game.health <= 0) {
            failGameRound(reason);
        }
    }

    function updateFrog(dt) {
        const settings = PATHWAYS[state.pathway];

        const speed =
            (24 + game.elapsed * .07) *
            settings.hazardSpeed;

        game.scroll += speed * dt;

        game.platforms.forEach((pad) => {
            pad.y += speed * dt;
        });

        game.player.y += speed * dt;
        game.player.targetY += speed * dt;
        game.player.fromY += speed * dt;

        const last =
            game.platforms[game.platforms.length - 1];

        if (last.y > -180) {
            const previous = last;

            game.platforms.push({
                row: previous.row + 1,
                x: clamp(
                    previous.x +
                        randomBetween(-145, 145),
                    180,
                    780
                ),
                y: previous.y - 85,
                radius:
                    state.pathway === "guided"
                        ? 76
                        : 65,
                insect: Math.random() < .55,
                visited: false
            });
        }

        game.platforms =
            game.platforms.filter(
                (pad) =>
                    pad.y < GAME_HEIGHT + 130
            );

        game.movementCooldown -= dt;

        if (
            game.jump <= 0 &&
            game.movementCooldown <= 0
        ) {
            const forward =
                gameKeys.has("up") ||
                gameKeys.has("jump");

            const backward =
                gameKeys.has("down");

            const directional =
                forward ||
                backward ||
                gameKeys.has("left") ||
                gameKeys.has("right");

            if (directional) {
                const wantedRow =
                    game.frogRow +
                    (backward ? -1 : 1);

                const next =
                    game.platforms.find(
                        (pad) =>
                            pad.row === wantedRow
                    );

                if (next) {
                    /*
                       Safe, visible jumping route:
                       all movement buttons advance to the
                       next pad unless down is pressed.
                    */

                    game.player.fromX =
                        game.player.x;

                    game.player.fromY =
                        game.player.y;

                    game.player.targetX =
                        next.x;

                    game.player.targetY =
                        next.y;

                    game.jump = .38;
                    game.frogRow = next.row;
                    game.movementCooldown = .42;

                    if (!next.visited) {
                        next.visited = true;
                        game.score += 10;

                        if (next.insect) {
                            next.insect = false;
                            game.score += 35;
                            game.resource = Math.min(
                                100,
                                game.resource + 12
                            );

                            addParticles(
                                next.x,
                                next.y,
                                "#ffe36c"
                            );

                            playSound("tap");
                        }
                    }
                }
            }
        }

        if (game.jump > 0) {
            game.jump =
                Math.max(0, game.jump - dt);

            const progress =
                1 - game.jump / .38;

            game.player.x =
                game.player.fromX +
                (
                    game.player.targetX -
                    game.player.fromX
                ) * progress;

            game.player.y =
                game.player.fromY +
                (
                    game.player.targetY -
                    game.player.fromY
                ) * progress;
        } else {
            const pad =
                game.platforms.find(
                    (entry) =>
                        entry.row ===
                        game.frogRow
                );

            if (pad) {
                game.player.x = pad.x;
                game.player.y = pad.y;
            }
        }

        game.resource = Math.max(
            0,
            game.resource -
                dt * .35 *
                settings.resourceDrain
        );

        if (game.player.y > 555) {
            damagePlayer(
                "The frog fell behind the scrolling pond."
            );

            const safe =
                game.platforms.find(
                    (pad) =>
                        pad.y > 250 &&
                        pad.y < 390
                );

            if (
                safe &&
                game.mode === "playing"
            ) {
                game.frogRow = safe.row;
                game.player.x = safe.x;
                game.player.y = safe.y;
                game.player.targetX = safe.x;
                game.player.targetY = safe.y;
                game.jump = 0;
            }
        }
    }

    function spawnRunnerObjects() {
        const round = game.round;

        const x = randomBetween(100, 860);

        const types =
            round === 1
                ? ["rock", "thorn", "food", "shade"]
                : ["rock", "branch", "food", "shelter"];

        const type =
            types[
                Math.floor(
                    Math.random() * types.length
                )
            ];

        const object = {
            x,
            y: -65,
            type,
            radius:
                type === "shade" ||
                type === "shelter"
                    ? 80
                    : type === "food"
                        ? 18
                        : 30,
            collected: false
        };

        /*
           Keep shelters frequent enough to support
           the resource-management objective.
        */

        if (
            game.objects.filter(
                (entry) =>
                    entry.type === "shade" ||
                    entry.type === "shelter"
            ).length === 0 &&
            Math.random() < .65
        ) {
            object.type =
                round === 1
                    ? "shade"
                    : "shelter";

            object.radius = 90;
        }

        game.objects.push(object);
    }

    function updateRunner(dt) {
        const settings =
            PATHWAYS[state.pathway];

        const speed =
            (
                135 +
                Math.min(
                    game.elapsed,
                    100
                ) * .9
            ) * settings.hazardSpeed;

        game.scroll += speed * dt;

        const direction =
            (gameKeys.has("right") ? 1 : 0) -
            (gameKeys.has("left") ? 1 : 0);

        game.player.x = clamp(
            game.player.x +
                direction * 330 * dt,
            65,
            GAME_WIDTH - 65
        );

        if (
            gameKeys.has("jump") &&
            game.jump <= 0 &&
            game.jumpCooldown <= 0
        ) {
            game.jump = .7;
            game.jumpCooldown = 1;
            playSound("tap");
        }

        game.jump =
            Math.max(0, game.jump - dt);

        game.jumpCooldown =
            Math.max(
                0,
                game.jumpCooldown - dt
            );

        game.spawnTimer -= dt;

        if (game.spawnTimer <= 0) {
            spawnRunnerObjects();

            game.spawnTimer =
                state.pathway === "guided"
                    ? .95
                    : .72;
        }

        let sheltered = false;

        game.objects.forEach((object) => {
            object.y += speed * dt;

            const dx =
                object.x - game.player.x;

            const dy =
                object.y - game.player.y;

            const distance =
                Math.hypot(dx, dy);

            if (
                object.type === "shade" ||
                object.type === "shelter"
            ) {
                if (
                    distance <
                    object.radius + 20
                ) {
                    sheltered = true;

                    if (!object.collected) {
                        object.collected = true;
                        game.score += 20;

                        addParticles(
                            game.player.x,
                            game.player.y,
                            "#a7f2cf"
                        );
                    }
                }

                return;
            }

            if (
                object.collected ||
                distance >
                    object.radius + 24
            ) {
                return;
            }

            if (object.type === "food") {
                object.collected = true;
                game.score += 50;

                if (game.round === 2) {
                    game.resource = Math.min(
                        100,
                        game.resource + 18
                    );
                }

                addParticles(
                    object.x,
                    object.y,
                    "#ffe38a"
                );

                playSound("tap");
            } else if (game.jump <= 0) {
                object.collected = true;

                damagePlayer(
                    "The fox collided with too many obstacles."
                );
            }
        });

        const gust =
            game.round === 2 &&
            game.elapsed % 25 > 18;

        if (game.round === 1) {
            game.resource = clamp(
                game.resource +
                    (
                        sheltered
                            ? -24
                            : 1.5 *
                              settings.resourceDrain
                    ) * dt,
                0,
                100
            );

            if (game.resource >= 100) {
                damagePlayer(
                    "The fox became too exposed to heat."
                );

                game.resource = 65;
            }
        } else {
            game.resource = clamp(
                game.resource +
                    (
                        sheltered
                            ? 16
                            : -(
                                gust ? 3 : .55
                            ) *
                              settings.resourceDrain
                    ) * dt,
                0,
                100
            );

            if (game.resource <= 0) {
                damagePlayer(
                    "The fox ran out of energy in the storm."
                );

                game.resource = 35;
            }

            $("#gameObjective")
                .textContent =
                    gust
                        ? "Storm gust! Reach a sheltered area to protect energy."
                        : BIOMES[2].objective;
        }

        game.objects =
            game.objects.filter(
                (object) =>
                    object.y <
                    GAME_HEIGHT + 140 &&
                    !(
                        object.collected &&
                        object.type !== "shade" &&
                        object.type !== "shelter"
                    )
            );
    }

    function updateParticles(dt) {
        game.particles.forEach(
            (particle) => {
                particle.x +=
                    particle.vx * dt;

                particle.y +=
                    particle.vy * dt;

                particle.vy += 130 * dt;
                particle.life -= dt;
            }
        );

        game.particles =
            game.particles.filter(
                (particle) =>
                    particle.life > 0
            );
    }

    function gameTick(timestamp) {
        if (
            !game ||
            game.mode !== "playing"
        ) {
            return;
        }

        /*
           A hidden tab pauses instead of allowing
           background survival or a large time jump.
        */

        if (document.hidden) {
            pauseGame();
            return;
        }

        if (gameLastTime === null) {
            gameLastTime = timestamp;
        }

        const dt = Math.min(
            .05,
            Math.max(
                0,
                (timestamp -
                    gameLastTime) / 1000
            )
        );

        gameLastTime = timestamp;

        game.elapsed += dt;
        game.score += dt * 2;

        game.invulnerable =
            Math.max(
                0,
                game.invulnerable - dt
            );

        if (game.round === 0) {
            updateFrog(dt);
        } else {
            updateRunner(dt);
        }

        updateParticles(dt);
        updateGameHud();
        drawGame();

        if (game.mode !== "playing") {
            return;
        }

        if (
            game.elapsed >=
            ROUND_SECONDS
        ) {
            game.elapsed =
                ROUND_SECONDS;

            passGameRound();
            return;
        }

        gameFrame =
            requestAnimationFrame(
                gameTick
            );
    }

    function ellipse(
        x,
        y,
        radiusX,
        radiusY,
        colour
    ) {
        gameContext.fillStyle =
            colour;

        gameContext.beginPath();

        gameContext.ellipse(
            x,
            y,
            radiusX,
            radiusY,
            0,
            0,
            Math.PI * 2
        );

        gameContext.fill();
    }

    function drawRock(x, y, size, snow = false) {
        const context = gameContext;

        context.fillStyle =
            snow ? "#647b8c" : "#8c6246";

        context.beginPath();
        context.moveTo(x - size, y + size * .5);
        context.lineTo(x - size * .7, y - size * .6);
        context.lineTo(x + size * .2, y - size);
        context.lineTo(x + size, y - size * .1);
        context.lineTo(x + size * .7, y + size * .7);
        context.closePath();
        context.fill();

        if (snow) {
            ellipse(
                x - 3,
                y - size * .45,
                size * .7,
                size * .3,
                "#f0fbff"
            );
        }
    }

    function drawFrog(x, y) {
        const lift =
            game.jump > 0
                ? Math.sin(
                    (
                        1 -
                        game.jump / .38
                    ) * Math.PI
                ) * 28
                : 0;

        ellipse(
            x,
            y + 18,
            27,
            11,
            "#001d2b55"
        );

        y -= lift;

        ellipse(x - 23, y + 11, 15, 9, "#57a938");
        ellipse(x + 23, y + 11, 15, 9, "#57a938");
        ellipse(x, y, 27, 31, "#71cc48");
        ellipse(x, y + 7, 17, 20, "#c1ed79");
        ellipse(x - 15, y - 22, 12, 13, "#8ade55");
        ellipse(x + 15, y - 22, 12, 13, "#8ade55");
        ellipse(x - 15, y - 25, 6, 7, "#f5eebb");
        ellipse(x + 15, y - 25, 6, 7, "#f5eebb");
        ellipse(x - 15, y - 26, 3, 5, "#102519");
        ellipse(x + 15, y - 26, 3, 5, "#102519");
    }

    function drawFox(x, y, arctic) {
        const context = gameContext;

        const lift =
            game.jump > 0
                ? Math.sin(
                    (
                        1 -
                        game.jump / .7
                    ) * Math.PI
                ) * 42
                : 0;

        ellipse(
            x,
            y + 25,
            30,
            11,
            "#16334833"
        );

        y -= lift;

        const fur =
            arctic ? "#edf7fc" : "#dfaf6f";

        const dark =
            arctic ? "#9fb7c9" : "#a87342";

        context.save();
        context.translate(x, y);

        context.rotate(
            (
                (gameKeys.has("right") ? 1 : 0) -
                (gameKeys.has("left") ? 1 : 0)
            ) * .12
        );

        ellipse(0, 27, 15, 28, dark);
        ellipse(0, 35, 11, 15, "#fbf4df");
        ellipse(0, 0, 24, 34, fur);
        ellipse(-18, 13, 8, 15, dark);
        ellipse(18, 13, 8, 15, dark);

        const earHeight =
            arctic ? 19 : 36;

        context.fillStyle = fur;

        [
            -16,
            16
        ].forEach((earX) => {
            context.beginPath();
            context.moveTo(earX - 10, -23);
            context.lineTo(
                earX,
                -23 - earHeight
            );
            context.lineTo(earX + 10, -23);
            context.closePath();
            context.fill();
        });

        ellipse(0, -22, 25, 21, fur);
        ellipse(0, -13, 16, 12, "#fff5e4");
        ellipse(-9, -26, 3, 4, "#142b39");
        ellipse(9, -26, 3, 4, "#142b39");
        ellipse(0, -14, 4, 3, "#142b39");

        context.restore();
    }

    function drawPond() {
        const context = gameContext;

        const gradient =
            context.createLinearGradient(
                0,
                0,
                0,
                GAME_HEIGHT
            );

        gradient.addColorStop(
            0,
            "#145f61"
        );

        gradient.addColorStop(
            1,
            "#073c4b"
        );

        context.fillStyle = gradient;

        context.fillRect(
            0,
            0,
            GAME_WIDTH,
            GAME_HEIGHT
        );

        for (let index = 0; index < 16; index++) {
            const y =
                (
                    index * 47 +
                    game.scroll * .6
                ) % 660 - 30;

            context.strokeStyle =
                "#70d1c51c";

            context.lineWidth = 2;
            context.beginPath();

            context.ellipse(
                140 +
                    (
                        index * 173
                    ) % 700,
                y,
                55,
                9,
                0,
                0,
                Math.PI * 2
            );

            context.stroke();
        }

        [
            35,
            GAME_WIDTH - 35
        ].forEach((x) => {
            for (let index = 0; index < 9; index++) {
                ellipse(
                    x +
                        Math.sin(index) * 20,
                    index * 90 +
                        game.scroll % 90,
                    54,
                    45,
                    index % 2
                        ? "#174c35"
                        : "#226b3f"
                );
            }
        });

        game.platforms.forEach((pad) => {
            ellipse(
                pad.x,
                pad.y + 8,
                pad.radius,
                30,
                "#001b2755"
            );

            ellipse(
                pad.x,
                pad.y,
                pad.radius,
                32,
                "#4e9c42"
            );

            ellipse(
                pad.x - 7,
                pad.y - 4,
                pad.radius - 10,
                22,
                "#78bb50"
            );

            if (pad.insect) {
                ellipse(
                    pad.x - 8,
                    pad.y - 25,
                    9,
                    5,
                    "#e0f9ffbb"
                );

                ellipse(
                    pad.x + 8,
                    pad.y - 25,
                    9,
                    5,
                    "#e0f9ffbb"
                );

                ellipse(
                    pad.x,
                    pad.y - 23,
                    5,
                    8,
                    "#ffdc5a"
                );
            }
        });

        context.fillStyle =
            "#e8924c33";

        context.fillRect(
            0,
            555,
            GAME_WIDTH,
            45
        );

        context.fillStyle =
            "#ffe0ad";

        context.font =
            "bold 13px sans-serif";

        context.fillText(
            "KEEP AHEAD OF THIS EDGE",
            20,
            583
        );
    }

    function drawRunnerWorld() {
        const context = gameContext;
        const arctic = game.round === 2;

        const gradient =
            context.createLinearGradient(
                0,
                0,
                GAME_WIDTH,
                GAME_HEIGHT
            );

        gradient.addColorStop(
            0,
            arctic ? "#c3dfeb" : "#e8bc77"
        );

        gradient.addColorStop(
            1,
            arctic ? "#eff9ff" : "#b97c49"
        );

        context.fillStyle = gradient;

        context.fillRect(
            0,
            0,
            GAME_WIDTH,
            GAME_HEIGHT
        );

        for (let index = 0; index < 13; index++) {
            const y =
                (
                    index * 65 +
                    game.scroll * .6
                ) % 850 - 100;

            context.strokeStyle =
                arctic
                    ? "#9bbdcc55"
                    : "#f6d69c66";

            context.lineWidth =
                arctic ? 3 : 5;

            context.beginPath();

            context.moveTo(-30, y);

            context.bezierCurveTo(
                250,
                y - 60,
                600,
                y + 65,
                1000,
                y - 10
            );

            context.stroke();
        }

        game.objects.forEach((object) => {
            const {
                x,
                y,
                type
            } = object;

            if (
                type === "shade" ||
                type === "shelter"
            ) {
                ellipse(
                    x,
                    y + 20,
                    object.radius,
                    55,
                    arctic
                        ? "#47748a33"
                        : "#79534755"
                );

                drawRock(
                    x,
                    y - 35,
                    48,
                    arctic
                );

                context.fillStyle =
                    arctic
                        ? "#24465a"
                        : "#513a2d";

                context.font =
                    "bold 12px sans-serif";

                context.textAlign = "center";

                context.fillText(
                    arctic
                        ? "SHELTER"
                        : "SHADE",
                    x,
                    y + 30
                );

                context.textAlign = "left";
            } else if (
                type === "food"
            ) {
                ellipse(
                    x,
                    y,
                    17,
                    17,
                    "#ffdf7644"
                );

                ellipse(
                    x,
                    y,
                    10,
                    13,
                    arctic
                        ? "#8c5963"
                        : "#95662f"
                );

                ellipse(
                    x - 5,
                    y - 10,
                    5,
                    5,
                    "#e9ba8b"
                );
            } else if (
                type === "branch"
            ) {
                context.save();
                context.translate(x, y);
                context.rotate(.3);
                context.fillStyle =
                    "#715c50";

                context.fillRect(
                    -43,
                    -8,
                    86,
                    16
                );

                context.fillStyle =
                    "#f3fbff";

                context.fillRect(
                    -40,
                    -10,
                    80,
                    5
                );

                context.restore();
            } else if (
                type === "thorn"
            ) {
                context.strokeStyle =
                    "#596a39";

                context.lineWidth = 7;

                context.beginPath();
                context.moveTo(x, y + 25);
                context.lineTo(x, y - 25);
                context.moveTo(x, y);
                context.lineTo(x - 24, y - 15);
                context.moveTo(x, y + 8);
                context.lineTo(x + 23, y - 10);
                context.stroke();
            } else {
                drawRock(
                    x,
                    y,
                    object.radius,
                    arctic
                );
            }
        });

        if (
            arctic &&
            game.elapsed % 25 > 18
        ) {
            context.strokeStyle =
                "#ffffff99";

            context.lineWidth = 2;

            for (
                let index = 0;
                index < 65;
                index++
            ) {
                const x =
                    (
                        index * 137 +
                        game.scroll * 2
                    ) % GAME_WIDTH;

                const y =
                    (
                        index * 71 +
                        game.scroll
                    ) % GAME_HEIGHT;

                context.beginPath();
                context.moveTo(x, y);
                context.lineTo(x - 25, y + 10);
                context.stroke();
            }
        }

        if (
            arctic &&
            game.elapsed > 112
        ) {
            const y =
                -100 +
                (
                    game.elapsed - 112
                ) * 35;

            ellipse(
                GAME_WIDTH / 2,
                y,
                110,
                65,
                "#d5e9f1"
            );

            ellipse(
                GAME_WIDTH / 2,
                y + 15,
                45,
                38,
                "#243f52"
            );
        }
    }

    function drawGame() {
        if (!game || !gameContext) {
            return;
        }

        gameContext.clearRect(
            0,
            0,
            GAME_WIDTH,
            GAME_HEIGHT
        );

        if (game.round === 0) {
            drawPond();
        } else {
            drawRunnerWorld();
        }

        const blink =
            game.invulnerable > 0 &&
            Math.floor(
                game.invulnerable * 10
            ) % 2 === 0;

        if (!blink) {
            if (game.round === 0) {
                drawFrog(
                    game.player.x,
                    game.player.y
                );
            } else {
                drawFox(
                    game.player.x,
                    game.player.y,
                    game.round === 2
                );
            }
        }

        game.particles.forEach(
            (particle) => {
                gameContext.globalAlpha =
                    clamp(
                        particle.life * 2,
                        0,
                        1
                    );

                ellipse(
                    particle.x,
                    particle.y,
                    4,
                    4,
                    particle.colour
                );
            }
        );

        gameContext.globalAlpha = 1;
    }

    /* PART 5 GOES DIRECTLY BELOW THIS LINE */

        /* =====================================================
       PART 5 OF 5
       Audio, cinematic, extraction and event connections
       ===================================================== */

    let audio = null;
    let master = null;
    let rain = null;
    let soundOn = false;
    let birdTimer = null;
    let introTimer = null;
    let introInterval = null;
    let replayingIntro = false;

    function prepareAudio() {
        if (!audio) {
            const AudioClass =
                window.AudioContext ||
                window.webkitAudioContext;

            if (!AudioClass) {
                return null;
            }

            audio = new AudioClass();
            master = audio.createGain();

            master.gain.value =
                Number(
                    $("#volumeControl").value
                ) / 100;

            master.connect(
                audio.destination
            );
        }

        return audio;
    }

    function soundTone(
        frequency,
        start,
        duration,
        volume,
        endFrequency = frequency
    ) {
        if (!audio || !master) {
            return;
        }

        const oscillator =
            audio.createOscillator();

        const gain =
            audio.createGain();

        oscillator.frequency.setValueAtTime(
            frequency,
            start
        );

        oscillator.frequency
            .linearRampToValueAtTime(
                endFrequency,
                start + duration
            );

        gain.gain.setValueAtTime(
            0,
            start
        );

        gain.gain.linearRampToValueAtTime(
            volume,
            start + .02
        );

        gain.gain.exponentialRampToValueAtTime(
            .001,
            start + duration
        );

        oscillator.connect(gain);
        gain.connect(master);

        oscillator.start(start);
        oscillator.stop(
            start + duration + .02
        );

        oscillator.onended = () => {
            oscillator.disconnect();
            gain.disconnect();
        };
    }

    function playSound(type) {
        if (
            !soundOn ||
            !audio ||
            audio.state !== "running" ||
            document.hidden
        ) {
            return;
        }

        try {
            const patterns = {
                tap: [700],
                wrong: [220, 160],
                correct: [440, 660, 880],
                complete: [
                    440,
                    554,
                    659,
                    880
                ]
            };

            const notes =
                patterns[type] ||
                patterns.tap;

            notes.forEach(
                (frequency, index) => {
                    soundTone(
                        frequency,
                        audio.currentTime +
                            index * .14,
                        .22,
                        .12
                    );
                }
            );
        } catch (error) {
            // Audio never blocks mission progress.
        }
    }

    function stopAmbience() {
        window.clearTimeout(
            birdTimer
        );

        birdTimer = null;

        if (rain) {
            try {
                rain.stop();
                rain.disconnect();
            } catch (error) {
                // Already stopped.
            }

            rain = null;
        }
    }

    async function startAmbience() {
        try {
            const context =
                prepareAudio();

            if (!context) {
                return;
            }

            await context.resume();

            if (
                !soundOn ||
                document.hidden ||
                rain
            ) {
                return;
            }

            const length =
                context.sampleRate * 4;

            const buffer =
                context.createBuffer(
                    1,
                    length,
                    context.sampleRate
                );

            const samples =
                buffer.getChannelData(0);

            let previous = 0;

            for (
                let index = 0;
                index < length;
                index++
            ) {
                previous =
                    (
                        previous +
                        (
                            Math.random() * 2 - 1
                        ) * .08
                    ) / 1.08;

                samples[index] =
                    previous * 3;
            }

            const source =
                context.createBufferSource();

            source.buffer = buffer;
            source.loop = true;

            const filter =
                context.createBiquadFilter();

            filter.type = "lowpass";
            filter.frequency.value = 2000;

            const gain =
                context.createGain();

            gain.gain.value = .19;

            source.connect(filter);
            filter.connect(gain);
            gain.connect(master);

            source.start();
            rain = source;

            source.onended = () => {
                filter.disconnect();
                gain.disconnect();
            };

            function birdCall() {
                if (
                    !soundOn ||
                    !rain ||
                    document.hidden
                ) {
                    return;
                }

                /*
                   Forest calls play only in the station,
                   not over desert or tundra simulations.
                */

                if (
                    !$("#gameDialog").open
                ) {
                    const pitch =
                        1400 +
                        Math.random() * 800;

                    soundTone(
                        pitch,
                        context.currentTime,
                        .18,
                        .035,
                        pitch + 350
                    );
                }

                birdTimer =
                    window.setTimeout(
                        birdCall,
                        6000 +
                        Math.random() * 6000
                    );
            }

            birdTimer =
                window.setTimeout(
                    birdCall,
                    3500
                );
        } catch (error) {
            console.warn(
                "Optional audio unavailable.",
                error
            );
        }
    }

    function setSound(enabled) {
        soundOn = Boolean(enabled);

        $("#soundButton").textContent =
            soundOn
                ? "Sound on"
                : "Sound off";

        $("#soundButton").setAttribute(
            "aria-pressed",
            String(soundOn)
        );

        if (soundOn) {
            startAmbience();
        } else {
            stopAmbience();
        }
    }

    const INTRO_SHOTS = [
        {
            title: "Station connection lost",
            text:
                "The storm has damaged the research station. Communications are down and the evacuation door is sealed.",
            image:
                "Biome-Research-Station.png"
        },
        {
            title: "Five systems offline",
            text:
                "Restore the sensors, biological records, training simulator, equipment and extraction route.",
            image:
                "Climate-Terminal.png"
        },
        {
            title: "Investigate the evidence",
            text:
                "Examine visual records and living specimens. Save useful clues before repairing each system.",
            image:
                "Specimen-Cabinet.png"
        },
        {
            title: "Survive three biomes",
            text:
                "Complete two-minute training rounds in rainforest, desert and tundra environments.",
            image:
                "Food-Web-Display.png"
        },
        {
            title: "Prepare to evacuate",
            text:
                "Pack for the reported hazards and recover the open route to the extraction point.",
            image:
                "Survival-Locker.png"
        },
        {
            title: "Record the five fragments",
            text:
                "Keep the recovered codes in your book, in investigation order. The radio needs all five.",
            image:
                "Research-Notebook.png"
        },
        {
            title: "Release the lockdown",
            text:
                "Transmit the rescue code to unlock the evacuation door. Begin at the climate terminal.",
            image:
                "Biome-Research-Station.png"
        }
    ];

    function clearIntroTimers() {
        window.clearTimeout(
            introTimer
        );

        window.clearInterval(
            introInterval
        );

        introTimer = null;
        introInterval = null;
    }

    function finishIntro() {
        clearIntroTimers();

        closeModal(
            $("#introDialog")
        );

        state.introSeen = true;
        saveState();

        if (!replayingIntro) {
            showScreen("station");
        }

        replayingIntro = false;
    }

    function startIntro(replay = false) {
        clearIntroTimers();

        replayingIntro = replay;

        if (
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) {
            state.introSeen = true;
            saveState();

            if (!replay) {
                showScreen("station");
            }

            return;
        }

        let index = 0;

        const duration = 6500;
        const started =
            performance.now();

        function showShot() {
            const shot =
                INTRO_SHOTS[index];

            const background =
                $("#introBackground");

            const copy =
                $(".intro-copy");

            background.style.backgroundImage =
                `url("${
                    ASSETS + shot.image
                }")`;

            $("#introTitle").textContent =
                shot.title;

            $("#introText").textContent =
                shot.text;

            background.classList.remove(
                "shot-active"
            );

            copy.classList.remove(
                "caption-active"
            );

            void background.offsetWidth;

            background.classList.add(
                "shot-active"
            );

            copy.classList.add(
                "caption-active"
            );

            index++;

            introTimer =
                window.setTimeout(
                    () => {
                        if (
                            index <
                            INTRO_SHOTS.length
                        ) {
                            showShot();
                        } else {
                            finishIntro();
                        }
                    },
                    duration
                );
        }

        $("#introProgressFill")
            .style.width = "0%";

        openModal(
            $("#introDialog")
        );

        showShot();

        introInterval =
            window.setInterval(
                () => {
                    const progress =
                        Math.min(
                            100,
                            (
                                performance.now() -
                                started
                            ) /
                            (
                                duration *
                                INTRO_SHOTS.length
                            ) * 100
                        );

                    $("#introProgressFill")
                        .style.width =
                            `${progress}%`;

                    $("#introProgress")
                        .setAttribute(
                            "aria-valuenow",
                            String(
                                Math.round(
                                    progress
                                )
                            )
                        );
                },
                100
            );
    }

    function enterMission(
        withSound
    ) {
        setSound(withSound);

        closeModal(
            $("#startDialog")
        );

        state.entered = true;
        state.screen = "station";

        saveState();
        renderShell();
        showScreen("station");

        if (!state.introSeen) {
            startIntro();
        }
    }

    function continueMission() {
        if (!state.pathway) {
            return;
        }

        if (!state.entered) {
            openModal(
                $("#startDialog")
            );

            return;
        }

        if (state.completed) {
            showScreen("complete");
            return;
        }

        showScreen("station");

        if (
            state.currentSystem &&
            unlocked(
                state.currentSystem
            ) &&
            !state.solved.includes(
                state.currentSystem
            )
        ) {
            openSystem(
                state.currentSystem,
                false
            );
        }
    }

    function updateKeypadDisplay() {
        const characters =
            keypadEntry.split("");

        while (
            characters.length < 5
        ) {
            characters.push("_");
        }

        $("#keypadDisplay")
            .textContent =
                characters.join(" ");
    }

    function openExtraction() {
        if (
            state.solved.length !== 5
        ) {
            return;
        }

        if (state.completed) {
            closeAllModals();
            showScreen("complete");
            return;
        }

        keypadEntry = "";
        updateKeypadDisplay();

        $("#keypadFeedback")
            .textContent = "";

        openModal(
            $("#extractionDialog")
        );
    }

    function handleKeypad(key) {
        if (
            !$("#extractionDialog").open
        ) {
            return;
        }

        if (key === "clear") {
            keypadEntry = "";

            $("#keypadFeedback")
                .textContent = "";

            updateKeypadDisplay();
            return;
        }

        if (key === "backspace") {
            keypadEntry =
                keypadEntry.slice(0, -1);

            updateKeypadDisplay();
            return;
        }

        if (key === "enter") {
            if (
                keypadEntry.length !== 5
            ) {
                $("#keypadFeedback")
                    .textContent =
                        "Enter all five fragments first.";

                return;
            }

            if (
                keypadEntry !==
                state.codes.join("")
            ) {
                $("#keypadFeedback")
                    .className =
                        "feedback incorrect";

                $("#keypadFeedback")
                    .textContent =
                        "Code not recognised. Check the order in your field file.";

                playSound("wrong");
                return;
            }

            state.completed = true;
            state.currentSystem = null;

            saveState();
            closeAllModals();
            renderShell();

            playSound("complete");
            showScreen("complete");

            announce(
                "Rescue confirmed. The evacuation door is unlocked."
            );

            return;
        }

        if (
            /^\d$/.test(key) &&
            keypadEntry.length < 5
        ) {
            keypadEntry += key;

            updateKeypadDisplay();
            playSound("tap");
        }
    }

    function restartQuest() {
        if (
            !window.confirm(
                "Restart Quest 6? This clears its pathway, evidence, codes and completed simulator rounds."
            )
        ) {
            return;
        }

        clearIntroTimers();
        stopGameLoop();

        if (game) {
            game.mode = "stopped";
        }

        closeAllModals();

        state = createState();
        activeSystem = null;
        activeRecord = null;
        selectedItem = null;
        draggedItem = null;
        keypadEntry = "";
        game = null;

        saveState();
        renderShell();
        showScreen("briefing");
    }

    function dismissDialog(dialog) {
        if (
            dialog.id ===
            "gameDialog"
        ) {
            exitSimulator();
            return;
        }

        if (
            dialog.id ===
            "introDialog"
        ) {
            finishIntro();
            return;
        }

        if (
            dialog.id ===
            "codeDialog"
        ) {
            closeModal(dialog);
            renderShell();
            showScreen("station");
            return;
        }

        closeModal(dialog);
    }

    function bindMissionEvents() {
        bindTaskEvents();
        bindGameControls();

        $$("[data-pathway]")
            .forEach((button) => {
                button.addEventListener(
                    "click",
                    () => {
                        selectPathway(
                            button.dataset.pathway
                        );
                    }
                );
            });

        $("#beginButton")
            .addEventListener(
                "click",
                continueMission
            );

        $("#soundStartButton")
            .addEventListener(
                "click",
                () => {
                    enterMission(true);
                }
            );

        $("#silentStartButton")
            .addEventListener(
                "click",
                () => {
                    enterMission(false);
                }
            );

        $("#soundButton")
            .addEventListener(
                "click",
                () => {
                    setSound(!soundOn);
                }
            );

        $("#volumeControl")
            .addEventListener(
                "input",
                () => {
                    if (audio && master) {
                        master.gain
                            .setTargetAtTime(
                                Number(
                                    $("#volumeControl")
                                        .value
                                ) / 100,
                                audio.currentTime,
                                .05
                            );
                    }
                }
            );

        $("#replayButton")
            .addEventListener(
                "click",
                () => {
                    if (!state.entered) {
                        announce(
                            "Choose a pathway and begin the mission first."
                        );

                        return;
                    }

                    startIntro(true);
                }
            );

        $("#skipIntroButton")
            .addEventListener(
                "click",
                finishIntro
            );

        $("#restartButton")
            .addEventListener(
                "click",
                restartQuest
            );

        $("#briefingButton")
            .addEventListener(
                "click",
                () => {
                    showScreen("briefing");
                }
            );

        $("#showObjectsButton")
            .addEventListener(
                "click",
                () => {
                    const enabled =
                        $("#stationScene")
                            .classList.toggle(
                                "show-objects"
                            );

                    $("#showObjectsButton")
                        .setAttribute(
                            "aria-pressed",
                            String(enabled)
                        );

                    $("#showObjectsButton")
                        .textContent =
                            enabled
                                ? "Hide object clues"
                                : "Show object clues";
                }
            );

        $$("[data-system]")
            .forEach((button) => {
                button.addEventListener(
                    "click",
                    () => {
                        if (
                            !button.disabled
                        ) {
                            openSystem(
                                button.dataset.system
                            );
                        }
                    }
                );
            });

        $$("[data-extraction]")
            .forEach((button) => {
                button.addEventListener(
                    "click",
                    openExtraction
                );
            });

        [
            $("#closeupControls"),
            $("#recordDirectory")
        ].forEach((container) => {
            container.addEventListener(
                "click",
                (event) => {
                    const button =
                        event.target.closest(
                            "[data-record]"
                        );

                    if (button) {
                        openRecord(
                            button.dataset.record
                        );
                    }
                }
            );
        });

        $("#saveEvidenceButton")
            .addEventListener(
                "click",
                saveCurrentRecord
            );

        $("#openTaskButton")
            .addEventListener(
                "click",
                openTask
            );

        $("#openEvidenceButton")
            .addEventListener(
                "click",
                () => {
                    renderInventory();

                    openModal(
                        $("#inventoryDialog")
                    );
                }
            );

        $("#openBookButton")
            .addEventListener(
                "click",
                () => {
                    renderBook();

                    openModal(
                        $("#bookDialog")
                    );
                }
            );

        $("#codeContinueButton")
            .addEventListener(
                "click",
                () => {
                    closeModal(
                        $("#codeDialog")
                    );

                    activeSystem = null;
                    state.currentSystem = null;

                    saveState();
                    renderShell();
                    showScreen("station");
                }
            );

        $("#reviewButton")
            .addEventListener(
                "click",
                () => {
                    showScreen("station");
                }
            );

        $$("[data-close-dialog]")
            .forEach((button) => {
                button.addEventListener(
                    "click",
                    () => {
                        const dialog =
                            button.closest(
                                "dialog"
                            );

                        if (dialog) {
                            dismissDialog(
                                dialog
                            );
                        }
                    }
                );
            });

        $$("dialog").forEach(
            (dialog) => {
                if (
                    dialog.id ===
                    "gameDialog"
                ) {
                    return;
                }

                dialog.addEventListener(
                    "cancel",
                    (event) => {
                        event.preventDefault();
                        dismissDialog(dialog);
                    }
                );
            }
        );

        $("#keypad")
            .addEventListener(
                "click",
                (event) => {
                    const button =
                        event.target.closest(
                            "[data-key]"
                        );

                    if (button) {
                        handleKeypad(
                            button.dataset.key
                        );
                    }
                }
            );

        document.addEventListener(
            "keydown",
            (event) => {
                if (
                    !$("#extractionDialog")
                        .open
                ) {
                    return;
                }

                if (
                    event.target.matches(
                        "input, textarea, select"
                    )
                ) {
                    return;
                }

                if (
                    /^\d$/.test(
                        event.key
                    )
                ) {
                    event.preventDefault();

                    handleKeypad(
                        event.key
                    );
                } else if (
                    event.key ===
                    "Backspace"
                ) {
                    event.preventDefault();

                    handleKeypad(
                        "backspace"
                    );
                } else if (
                    event.key === "Enter" &&
                    !event.target.closest(
                        "button"
                    )
                ) {
                    event.preventDefault();

                    handleKeypad("enter");
                }
            }
        );

        document.addEventListener(
            "visibilitychange",
            () => {
                if (document.hidden) {
                    stopAmbience();
                } else if (soundOn) {
                    startAmbience();
                }
            }
        );

        window.addEventListener(
            "pagehide",
            () => {
                saveState();
                stopGameLoop();
                stopAmbience();
            }
        );

        window.addEventListener(
            "pageshow",
            (event) => {
                if (
                    event.persisted &&
                    game?.mode ===
                        "playing"
                ) {
                    game.mode = "paused";
                    showPausedGame();
                }
            }
        );
    }

    function initialiseQuest() {
    bindMissionEvents();
    renderShell();
    updateKeypadDisplay();

    [
        "Biome-Research-Station.png",
        "Climate-Terminal.png",
        "Specimen-Cabinet.png",
        "Food-Web-Display.png",
        "Survival-Locker.png",
        "Research-Notebook.png"
    ].forEach((filename) => {
        const image = new Image();

        image.src = ASSETS + filename;
    });

    /*
       Always open on the quest's introduction.

       Keep the selected pathway, completed tasks,
       recovered codes and simulator progress.

       Only reopen an investigation when the student
       chooses to continue or clicks its station object.
    */
    showScreen("briefing");
}

    if (
        document.readyState ===
        "loading"
    ) {
        document.addEventListener(
            "DOMContentLoaded",
            initialiseQuest,
            { once: true }
        );
    } else {
        initialiseQuest();
    }

})();