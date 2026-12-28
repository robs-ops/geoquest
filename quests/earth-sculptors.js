"use strict";

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

const REWARD_STORAGE_KEY = "geoQuestRewards";
const COMPLETION_STORAGE_KEY = "geoQuestCompletedQuests";
const REWARD_ID = "landform-guardian";
const QUEST_ID = "quest-04";

const curriculum = {
    guided: {
        title: "Landscape Scout",
        years: "Working around Years 4 to 5",
        objective: "Use pictures and simple clues to explain how water, ice and gravity change land.",
        criteria: [
            "I can tell when rock is breaking or moving.",
            "I can put a piece of rock's journey in order.",
            "I can choose a safer place and give one reason."
        ],
        keywords: ["rock", "break", "move", "river", "ice", "safe"],
        evidence: "Solve three weathering pictures, collect three landscape clues and complete three sentence starters.",
        teacher: "Years 4 to 5: describe natural features and observable changes in places. Students use visual evidence, simple process vocabulary and a supported safety decision. The task also supports kaitiakitanga through care for waterways and habitats.",
        confirmation: "Picture clues, shorter instructions and immediate hints are active.",
        weathering: ["freeze", "roots", "chemical"],
        evidenceSites: ["glacier", "river", "landslide"],
        sculptorFiles: ["vvalley", "uvalley", "landslide"],
        stationSites: ["A", "B", "C"],
        quizCount: 2,
        evidenceReasons: 1,
        writingMinimum: 8
    },

    standard: {
        title: "Landform Investigator",
        years: "Working around Years 6 to 7",
        objective: "Explain how weathering, erosion, transportation and deposition shape a connected landscape.",
        criteria: [
            "I can distinguish weathering from erosion.",
            "I can connect landform evidence to a natural process.",
            "I can justify a safe field-station site using two pieces of evidence."
        ],
        keywords: [
            "weathering",
            "erosion",
            "transportation",
            "deposition",
            "sediment",
            "landform"
        ],
        evidence: "Complete the full investigation, collect five evidence records and write an evidence-based field report.",
        teacher: "Years 6 to 7: explain interactions between natural processes and environments, interpret visual evidence and make a justified decision. Students connect processes across a catchment from mountain source to coast.",
        confirmation: "The complete evidence case and standard writing challenge are active.",
        weathering: ["freeze", "roots", "chemical", "heat"],
        evidenceSites: [
            "glacier",
            "waterfall",
            "river",
            "landslide",
            "deposition"
        ],
        sculptorFiles: ["vvalley", "uvalley", "arch", "landslide"],
        stationSites: ["A", "B", "C", "D", "E"],
        quizCount: 3,
        evidenceReasons: 2,
        writingMinimum: 45
    },

    advanced: {
        title: "Master Geomorphologist",
        years: "Working around Years 8 to 9",
        objective: "Analyse geomorphic evidence and evaluate how interacting processes create hazards and influence land-use decisions.",
        criteria: [
            "I can apply technical process vocabulary accurately.",
            "I can analyse evidence from an upland-to-coast system.",
            "I can calculate comparative risk and justify a responsible management decision."
        ],
        keywords: [
            "geomorphology",
            "freeze-thaw",
            "hydraulic action",
            "mass movement",
            "sediment load",
            "kaitiakitanga"
        ],
        evidence: "Analyse all evidence, calculate site risk and produce a developed geographical justification using several connected factors.",
        teacher: "Years 8 to 9: analyse spatial patterns and interacting geomorphic processes, evaluate hazard exposure and justify a land-use response. The advanced pathway adds comparative risk scoring and expects developed use of evidence and technical vocabulary.",
        confirmation: "All evidence, risk calculations, decoys and advanced writing requirements are active.",
        weathering: ["freeze", "roots", "chemical", "heat"],
        evidenceSites: [
            "glacier",
            "waterfall",
            "river",
            "landslide",
            "deposition"
        ],
        sculptorFiles: ["vvalley", "uvalley", "arch", "landslide"],
        stationSites: ["A", "B", "C", "D", "E"],
        quizCount: 4,
        evidenceReasons: 3,
        writingMinimum: 90
    }
};

const weatheringData = {
    freeze: {
        answer: "freeze-thaw",
        success: "Correct. Freezing water expands inside the crack and forces the rock apart.",
        retry: "Look closely at what happens to water when it freezes inside a crack.",
        hint: "Think about water becoming ice and taking up more space."
    },

    roots: {
        answer: "biological",
        success: "Correct. Growing roots push into cracks and slowly widen them.",
        retry: "Look for the living thing growing through the rock.",
        hint: "The tree is alive, so this is biological weathering."
    },

    chemical: {
        answer: "chemical",
        success: "Correct. Water and weak acids react with minerals and change the rock.",
        retry: "This process changes the minerals rather than pushing the rock apart.",
        hint: "Rainwater can react with minerals. The clue is the word changes."
    },

    heat: {
        answer: "thermal",
        success: "Correct. Repeated heating and cooling makes the rock expand and contract.",
        retry: "Compare the hot daytime rock with the cooler rock at night.",
        hint: "Temperature changes make the outside of the rock expand and contract."
    }
};

const weatheringOptions = [
    ["freeze-thaw", "Freeze-thaw weathering"],
    ["biological", "Biological weathering"],
    ["chemical", "Chemical weathering"],
    ["thermal", "Heating and cooling"],
    ["erosion", "River erosion"]
];

const sequenceData = [
    {
        id: "weathering",
        name: "Weathering",
        guided: "Rock breaks into a smaller piece.",
        full: "Rock is broken down in place into smaller fragments."
    },
    {
        id: "erosion",
        name: "Erosion",
        guided: "Moving water picks the piece up.",
        full: "A moving force removes the fragment from its original location."
    },
    {
        id: "transportation",
        name: "Transportation",
        guided: "The river carries the piece.",
        full: "The sediment is carried downstream within the river's load."
    },
    {
        id: "deposition",
        name: "Deposition",
        guided: "Slower water drops the piece.",
        full: "The river loses energy and deposits the sediment."
    }
];

const evidenceData = {
    glacier: {
        code: "REPORT 01",
        label: "Upper valley",
        title: "Moving glacier",
        observation: "A thick mass of ice moves slowly downhill. Rock fragments frozen into its base scrape and widen the valley.",
        guidedObservation: "Ice moves down the valley and scrapes the ground.",
        answer: "ice",
        success: "Evidence collected. Moving ice can erode rock and widen a valley.",
        note: "Moving ice scrapes rock and widens the upper valley."
    },

    waterfall: {
        code: "REPORT 02",
        label: "Mountain step",
        title: "Waterfall plunge pool",
        observation: "Fast falling water and rock fragments strike the base of the waterfall, deepening the plunge pool.",
        guidedObservation: "Fast water hits the rock at the bottom of the fall.",
        answer: "water",
        success: "Evidence collected. Fast water erodes the rock beneath the waterfall.",
        note: "Fast water erodes rock at the base of the waterfall."
    },

    river: {
        code: "REPORT 03",
        label: "Outer river bend",
        title: "Undercut bank",
        observation: "The fastest current strikes the outside of the bend. The bank is steep, exposed and being cut backwards.",
        guidedObservation: "Fast water hits the outside bank and carries soil away.",
        answer: "erosion",
        success: "Evidence collected. The faster outer current erodes the river bank.",
        note: "Fast water erodes the outside of the river bend."
    },

    landslide: {
        code: "REPORT 04",
        label: "Eastern slope",
        title: "Fresh slope failure",
        observation: "A scar of bare ground lies above a pile of angular debris. Saturated material has moved rapidly downhill.",
        guidedObservation: "Loose rock and soil have fallen down the steep slope.",
        answer: "gravity",
        success: "Evidence collected. Gravity caused loose material to move downhill.",
        note: "Gravity moved loose rock and soil down the steep slope."
    },

    deposition: {
        code: "REPORT 05",
        label: "Lower river mouth",
        title: "Growing sediment bar",
        observation: "The river becomes wider and slower near the coast. Sand and gravel accumulate in a pale bar beside the channel.",
        guidedObservation: "The river slows and drops sand and small stones.",
        answer: "deposition",
        success: "Evidence collected. Slower water loses energy and deposits sediment.",
        note: "Slower water deposits sand and gravel near the river mouth."
    }
};

const evidenceOptions = [
    ["ice", "Glacial erosion"],
    ["water", "Waterfall erosion"],
    ["erosion", "River-bank erosion"],
    ["gravity", "Gravity and mass movement"],
    ["deposition", "Deposition"],
    ["weathering", "Weathering only"]
];

const forces = {
    river: {
        name: "Flowing water",
        icon: "≈",
        colour: "#43d9bd"
    },
    ice: {
        name: "Moving ice",
        icon: "◆",
        colour: "#8edbff"
    },
    waves: {
        name: "Ocean waves",
        icon: "≋",
        colour: "#38bce8"
    },
    gravity: {
        name: "Gravity",
        icon: "↓",
        colour: "#efc766"
    }
};

const landformData = {
    vvalley: {
        code: "FORM 01",
        title: "V-shaped valley",
        description: "A narrow valley with steep sides cut around a river channel.",
        answer: "river"
    },

    uvalley: {
        code: "FORM 02",
        title: "U-shaped valley",
        description: "A wide valley with a broad floor and steep sides.",
        answer: "ice"
    },

    arch: {
        code: "FORM 03",
        title: "Coastal arch",
        description: "A hole has been cut through a rocky headland beside the sea.",
        answer: "waves"
    },

    landslide: {
        code: "FORM 04",
        title: "Landslide deposit",
        description: "Angular rock and soil form a pile beneath a fresh slope scar.",
        answer: "gravity"
    }
};

const siteData = {
    A: {
        title: "Outer river bend",
        description: "Flat and easy to reach, but the fastest current is cutting the nearby bank. Flood risk 3, slope risk 1, access difficulty 1.",
        flood: 3,
        slope: 1,
        access: 1
    },

    B: {
        title: "Elevated grassy terrace",
        description: "Gently sloping stable ground above the floodplain, away from the cliff and with an existing access route. Flood risk 1, slope risk 1, access difficulty 1.",
        flood: 1,
        slope: 1,
        access: 1
    },

    C: {
        title: "Foot of the eastern cliff",
        description: "Close to the investigation area, but fresh debris and exposed rock show recent slope failure. Flood risk 1, slope risk 3, access difficulty 2.",
        flood: 1,
        slope: 3,
        access: 2
    },

    D: {
        title: "River-mouth sediment bar",
        description: "Low, open land made from recently deposited sand and gravel. The channel can move during floods. Flood risk 3, slope risk 1, access difficulty 1.",
        flood: 3,
        slope: 1,
        access: 1
    },

    E: {
        title: "Upper glacial valley",
        description: "Near important ice evidence, but remote, steep and exposed to moving ice and falling rock. Flood risk 2, slope risk 3, access difficulty 3.",
        flood: 2,
        slope: 3,
        access: 3
    }
};

const state = {
    level: null,
    weatheringSolved: new Set(),
    sequence: [],
    sequenceComplete: false,
    evidenceSolved: new Set(),
    selectedEvidence: null,
    selectedForce: null,
    sculptorMatches: {},
    sculptorsComplete: false,
    viewedSites: new Set(),
    decisionComplete: false,
    questComplete: false
};

function shuffle(items) {
    const copy = [...items];

    for (let index = copy.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));

        [copy[index], copy[randomIndex]] = [
            copy[randomIndex],
            copy[index]
        ];
    }

    return copy;
}

function setFeedback(element, message, type = "") {
    if (!element) {
        return;
    }

    element.textContent = message;

    element.classList.remove(
        "is-correct",
        "is-incorrect",
        "is-hint"
    );

    if (type) {
        element.classList.add(`is-${type}`);
    }
}

function populateSelect(
    select,
    options,
    placeholder = "Choose an answer"
) {
    if (!select) {
        return;
    }

    select.innerHTML =
        `<option value="">${placeholder}</option>`;

    options.forEach(([value, label]) => {
        const option =
            document.createElement("option");

        option.value = value;
        option.textContent = label;

        select.append(option);
    });
}

function updateLearningMission(level) {
    const data = curriculum[level];

    $("#learningMission").classList.remove("hidden");

    $("#learningYearBand").textContent =
        data.years;

    $("#learningObjective").textContent =
        data.objective;

    $("#learningEvidence").textContent =
        data.evidence;

    $("#teacherCurriculumNotes").textContent =
        data.teacher;

    $("#successCriteria").innerHTML =
        data.criteria
            .map(item => `<li>${item}</li>`)
            .join("");

    $("#learningKeywords").innerHTML =
        data.keywords
            .map(item => `<span>${item}</span>`)
            .join("");
}

function selectPathway(level) {
    state.level = level;
    document.body.dataset.level = level;

    const data = curriculum[level];

    $$("[data-level-card]").forEach(card => {
        card.classList.toggle(
            "is-selected",
            card.dataset.levelCard === level
        );
    });

    $("#pathwayConfirmationTitle").textContent =
        data.title;

    $("#pathwayConfirmationCopy").textContent =
        data.confirmation;

    $("#pathwayConfirmation").classList.remove(
        "hidden"
    );

    updateLearningMission(level);

    $("#questContent").classList.remove("locked");
    $("#lockedOverlay").classList.add("hidden");

    configureWeathering();
    renderSequence();
    configureEvidence();
    renderSculptorActivity();
    configureDecision();
    configureJournal();
    configureQuiz();
}

$$("[data-level-choice]").forEach(button => {
    button.addEventListener("click", () => {
        selectPathway(
            button.dataset.levelChoice
        );
    });
});

function configureWeathering() {
    const activeIds =
        curriculum[state.level].weathering;

    $$("[data-weathering-card]").forEach(card => {
        const id =
            card.dataset.weatheringCard;

        const active =
            activeIds.includes(id);

        card.classList.toggle(
            "is-inactive",
            !active
        );

        const select =
            $(`[data-weathering-answer="${id}"]`);

        let options = weatheringOptions;

        if (state.level === "guided") {
            const guidedOptions = {
                freeze: [
                    [
                        "freeze-thaw",
                        "Freeze-thaw weathering"
                    ],
                    [
                        "biological",
                        "Biological weathering"
                    ],
                    [
                        "chemical",
                        "Chemical weathering"
                    ]
                ],

                roots: [
                    [
                        "biological",
                        "Biological weathering"
                    ],
                    [
                        "freeze-thaw",
                        "Freeze-thaw weathering"
                    ],
                    [
                        "chemical",
                        "Chemical weathering"
                    ]
                ],

                chemical: [
                    [
                        "chemical",
                        "Chemical weathering"
                    ],
                    [
                        "biological",
                        "Biological weathering"
                    ],
                    [
                        "freeze-thaw",
                        "Freeze-thaw weathering"
                    ]
                ],

                heat: [
                    [
                        "thermal",
                        "Heating and cooling"
                    ],
                    [
                        "chemical",
                        "Chemical weathering"
                    ],
                    [
                        "freeze-thaw",
                        "Freeze-thaw weathering"
                    ]
                ]
            };

            options = guidedOptions[id];
        }

        populateSelect(
            select,
            options
        );

        select.disabled =
            state.weatheringSolved.has(id);
    });

    updateWeatheringProgress();
}

function updateWeatheringProgress() {
    if (!state.level) {
        return;
    }

    const required =
        curriculum[state.level].weathering;

    const solved =
        required.filter(id =>
            state.weatheringSolved.has(id)
        ).length;

    $("#weatheringProgress").textContent =
        `${solved} of ${required.length} solved`;

    if (solved === required.length) {
        setFeedback(
            $("#weatheringSectionFeedback"),
            "Laboratory complete. You have identified how rock can be broken down in place.",
            "correct"
        );
    }
}

$$("[data-weathering-answer]").forEach(select => {
    select.addEventListener("change", () => {
        if (!state.level) {
            return;
        }

        const id =
            select.dataset.weatheringAnswer;

        const feedback =
            $(`[data-feedback-for="${id}"]`);

        if (!select.value) {
            setFeedback(
                feedback,
                "Choose an answer to test the sample."
            );

            return;
        }

        if (
            select.value ===
            weatheringData[id].answer
        ) {
            state.weatheringSolved.add(id);

            select.disabled = true;

            $(`[data-weathering-card="${id}"]`)
                .classList.add("is-solved");

            setFeedback(
                feedback,
                weatheringData[id].success,
                "correct"
            );

            updateWeatheringProgress();
        } else {
            setFeedback(
                feedback,
                weatheringData[id].retry,
                "incorrect"
            );
        }
    });
});

$("#weatheringHintButton").addEventListener(
    "click",
    () => {
        if (!state.level) {
            return;
        }

        const unsolved =
            curriculum[state.level].weathering
                .find(id =>
                    !state.weatheringSolved.has(id)
                );

        if (!unsolved) {
            setFeedback(
                $("#weatheringSectionFeedback"),
                "All active samples are already solved.",
                "correct"
            );

            return;
        }

        const feedback =
            $(`[data-feedback-for="${unsolved}"]`);

        const message =
            state.level === "advanced"
                ? "Compare the visible change with physical, biological and chemical mechanisms."
                : weatheringData[unsolved].hint;

        setFeedback(
            feedback,
            message,
            "hint"
        );

        $(`[data-weathering-card="${unsolved}"]`)
            .scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
    }
);

function renderSequence() {
    const bank = $("#processBank");

    bank.innerHTML = "";

    shuffle(sequenceData).forEach(process => {
        const button =
            document.createElement("button");

        button.type = "button";
        button.className = "process-card";
        button.dataset.process = process.id;

        button.innerHTML = `
            <strong>${process.name}</strong>
            <span>
                ${
                    state.level === "guided"
                        ? process.guided
                        : process.full
                }
            </span>
        `;

        button.addEventListener(
            "click",
            () => toggleSequenceItem(process.id)
        );

        bank.append(button);
    });

    updateSequenceDisplay();
}

function toggleSequenceItem(id) {
    if (state.sequenceComplete) {
        return;
    }

    const index =
        state.sequence.indexOf(id);

    if (index >= 0) {
        state.sequence.splice(index, 1);
    } else if (state.sequence.length < 4) {
        state.sequence.push(id);
    }

    updateSequenceDisplay();
}

function updateSequenceDisplay() {
    $$("[data-sequence-slot]").forEach(
        (slot, index) => {
            const id =
                state.sequence[index];

            const parent =
                slot.parentElement;

            slot.textContent =
                id
                    ? sequenceData.find(
                        item => item.id === id
                    ).name
                    : "Empty";

            parent.classList.toggle(
                "is-filled",
                Boolean(id)
            );
        }
    );

    $$("[data-process]").forEach(button => {
        button.classList.toggle(
            "is-selected",
            state.sequence.includes(
                button.dataset.process
            )
        );
    });
}

$("#resetSequenceButton").addEventListener(
    "click",
    () => {
        if (state.sequenceComplete) {
            return;
        }

        state.sequence = [];

        updateSequenceDisplay();

        setFeedback(
            $("#sequenceFeedback"),
            "Sequence cleared."
        );
    }
);

$("#checkSequenceButton").addEventListener(
    "click",
    () => {
        if (state.sequence.length < 4) {
            setFeedback(
                $("#sequenceFeedback"),
                "Choose all four process cards before checking.",
                "incorrect"
            );

            return;
        }

        const correct =
            sequenceData.map(item => item.id);

        const sequenceIsCorrect =
            state.sequence.every(
                (id, index) =>
                    id === correct[index]
            );

        if (sequenceIsCorrect) {
            state.sequenceComplete = true;

            $$("[data-process]").forEach(button => {
                button.disabled = true;
            });

            $("#checkSequenceButton").disabled =
                true;

            setFeedback(
                $("#sequenceFeedback"),
                "Correct. Rock is broken, removed, carried and finally deposited.",
                "correct"
            );
        } else {
            const firstError =
                state.sequence.findIndex(
                    (id, index) =>
                        id !== correct[index]
                );

            const message =
                state.level === "guided"
                    ? `Step ${firstError + 1} needs another look. The rock must break before it can be moved.`
                    : `Step ${firstError + 1} interrupts the geographical sequence. Reconsider what must happen before material can be carried.`;

            setFeedback(
                $("#sequenceFeedback"),
                message,
                "incorrect"
            );
        }
    }
);

function configureEvidence() {
    const active =
        curriculum[state.level].evidenceSites;

    $$("[data-hotspot]").forEach(button => {
        button.classList.toggle(
            "is-inactive",
            !active.includes(
                button.dataset.hotspot
            )
        );

        button.classList.toggle(
            "is-collected",
            state.evidenceSolved.has(
                button.dataset.hotspot
            )
        );
    });

    updateEvidenceProgress();
}

$$("[data-hotspot]").forEach(button => {
    button.addEventListener("click", () => {
        openEvidence(
            button.dataset.hotspot
        );
    });
});

function openEvidence(id) {
    state.selectedEvidence = id;

    const data = evidenceData[id];

    $("#terminalEmpty").classList.add("hidden");

    $("#terminalAnalysis").classList.remove(
        "hidden"
    );

    $("#terminalCode").textContent =
        data.code;

    $("#terminalLabel").textContent =
        data.label;

    $("#terminalTitle").textContent =
        data.title;

    $("#terminalObservation").textContent =
        state.level === "guided"
            ? data.guidedObservation
            : data.observation;

    const select =
        $("#evidenceAnswer");

    let options = evidenceOptions;

    if (state.level === "guided") {
        const decoy =
            data.answer === "gravity"
                ? "erosion"
                : data.answer === "ice"
                    ? "water"
                    : "deposition";

        options = evidenceOptions.filter(
            ([value]) =>
                value === data.answer ||
                value === decoy
        );
    }

    populateSelect(
        select,
        options,
        "Choose the best explanation"
    );

    const solved =
        state.evidenceSolved.has(id);

    select.disabled = solved;

    $("#checkEvidenceButton").disabled =
        solved;

    setFeedback(
        $("#evidenceFeedback"),
        solved ? data.success : ""
    );

    if (solved) {
        $("#evidenceFeedback")
            .classList.add("is-correct");
    }
}

$("#checkEvidenceButton").addEventListener(
    "click",
    () => {
        const id =
            state.selectedEvidence;

        if (!id) {
            return;
        }

        const value =
            $("#evidenceAnswer").value;

        if (!value) {
            setFeedback(
                $("#evidenceFeedback"),
                "Choose an explanation first.",
                "incorrect"
            );

            return;
        }

        if (
            value ===
            evidenceData[id].answer
        ) {
            state.evidenceSolved.add(id);

            $(`[data-hotspot="${id}"]`)
                .classList.add("is-collected");

            $("#evidenceAnswer").disabled =
                true;

            $("#checkEvidenceButton").disabled =
                true;

            setFeedback(
                $("#evidenceFeedback"),
                evidenceData[id].success,
                "correct"
            );

            updateEvidenceProgress();
            updateEvidenceNotes();
        } else {
            const retry =
                state.level === "guided"
                    ? "Not yet. Use the picture clue and look at what is moving."
                    : "That process does not best explain the visible evidence. Compare the force, material and location.";

            setFeedback(
                $("#evidenceFeedback"),
                retry,
                "incorrect"
            );
        }
    }
);

function updateEvidenceProgress() {
    if (!state.level) {
        return;
    }

    const active =
        curriculum[state.level].evidenceSites;

    const count =
        active.filter(id =>
            state.evidenceSolved.has(id)
        ).length;

    $("#evidenceProgress").textContent =
        `${count} of ${active.length}`;

    $("#evidenceProgressBar").style.width =
        `${(count / active.length) * 100}%`;
}

function updateEvidenceNotes() {
    const container =
        $("#collectedEvidenceSummary");

    if (!state.evidenceSolved.size) {
        container.innerHTML = `
            <p class="empty-notes">
                Collected clues will appear here
                as you investigate the numbered sites.
            </p>
        `;

        return;
    }

    container.innerHTML =
        [...state.evidenceSolved]
            .map(id => `
                <p class="evidence-note">
                    <strong>
                        ${evidenceData[id].code}:
                    </strong>
                    ${evidenceData[id].note}
                </p>
            `)
            .join("");
}

function renderSculptorActivity() {
    const bank = $("#forceBank");
    const files = $("#landformFiles");

    bank.innerHTML = "";
    files.innerHTML = "";

    const activeFileIds =
        curriculum[state.level].sculptorFiles;

    const activeForces = [
        ...new Set(
            activeFileIds.map(
                id => landformData[id].answer
            )
        )
    ];

    activeForces.forEach(id => {
        const force = forces[id];

        const button =
            document.createElement("button");

        button.type = "button";
        button.className = "force-chip";
        button.dataset.force = id;

        button.innerHTML = `
            <i style="--chip-color:${force.colour}">
                ${force.icon}
            </i>
            <strong>${force.name}</strong>
        `;

        button.addEventListener(
            "click",
            () => {
                state.selectedForce = id;

                $$("[data-force]").forEach(
                    item => {
                        item.classList.toggle(
                            "is-active",
                            item.dataset.force === id
                        );
                    }
                );
            }
        );

        bank.append(button);
    });

    activeFileIds.forEach(id => {
        const data =
            landformData[id];

        const button =
            document.createElement("button");

        button.type = "button";
        button.className = "landform-file";
        button.dataset.landform = id;

        const assignedForce =
            state.sculptorMatches[id];

        button.innerHTML = `
            <span>${data.code}</span>
            <h3>${data.title}</h3>
            <p>${data.description}</p>
            <strong data-match-label>
                ${
                    assignedForce
                        ? forces[assignedForce].name
                        : "No force assigned"
                }
            </strong>
        `;

        button.addEventListener(
            "click",
            () => assignForce(id)
        );

        files.append(button);
    });
}

function assignForce(fileId) {
    if (state.sculptorsComplete) {
        return;
    }

    if (!state.selectedForce) {
        setFeedback(
            $("#sculptorFeedback"),
            "Select a natural force first, then choose a landform file.",
            "hint"
        );

        return;
    }

    state.sculptorMatches[fileId] =
        state.selectedForce;

    $(
        `[data-landform="${fileId}"] ` +
        "[data-match-label]"
    ).textContent =
        forces[state.selectedForce].name;

    setFeedback(
        $("#sculptorFeedback"),
        `${forces[state.selectedForce].name} assigned to ${landformData[fileId].title}.`
    );
}

$("#checkSculptorsButton").addEventListener(
    "click",
    () => {
        const activeIds =
            curriculum[state.level]
                .sculptorFiles;

        const hasMissingMatch =
            activeIds.some(
                id =>
                    !state.sculptorMatches[id]
            );

        if (hasMissingMatch) {
            setFeedback(
                $("#sculptorFeedback"),
                "Assign a natural force to every active landform file.",
                "incorrect"
            );

            return;
        }

        const wrong =
            activeIds.filter(
                id =>
                    state.sculptorMatches[id] !==
                    landformData[id].answer
            );

        if (wrong.length) {
            wrong.forEach(id => {
                $(`[data-landform="${id}"]`)
                    .classList.remove(
                        "is-correct"
                    );
            });

            const message =
                state.level === "guided"
                    ? "Some matches need another look. Think about the shape each moving force makes."
                    : `${wrong.length} match${wrong.length === 1 ? "" : "es"} need further analysis.`;

            setFeedback(
                $("#sculptorFeedback"),
                message,
                "incorrect"
            );

            return;
        }

        state.sculptorsComplete = true;

        activeIds.forEach(id => {
            $(`[data-landform="${id}"]`)
                .classList.add("is-correct");
        });

        $$(
            "[data-force], [data-landform]"
        ).forEach(button => {
            button.disabled = true;
        });

        $("#checkSculptorsButton").disabled =
            true;

        setFeedback(
            $("#sculptorFeedback"),
            "All sculptors identified. Different forces leave recognisable landform evidence.",
            "correct"
        );
    }
);

function configureDecision() {
    const activeSites =
        curriculum[state.level].stationSites;

    $$("[data-site]").forEach(button => {
        button.classList.toggle(
            "is-inactive",
            !activeSites.includes(
                button.dataset.site
            )
        );
    });

    populateSelect(
        $("#stationChoice"),
        activeSites.map(id => [
            id,
            `Site ${id}: ${siteData[id].title}`
        ]),
        "Choose a field-station site"
    );

    $("#siteCountLabel").textContent =
        `Choose from ${activeSites.length} sites`;

    $("#advancedRiskTable").classList.toggle(
        "hidden",
        state.level !== "advanced"
    );

    $$(".advanced-only").forEach(element => {
        element.classList.toggle(
            "hidden",
            state.level !== "advanced"
        );
    });

    $$(".decoy-evidence").forEach(element => {
        element.classList.toggle(
            "hidden",
            state.level === "guided"
        );
    });

    const support =
        state.level === "guided"
            ? "Sentence starter: Site ___ is safer because ___."
            : state.level === "standard"
                ? "Use at least two pieces of landscape evidence."
                : "Compare hazard exposure, total risk score, access and kaitiakitanga.";

    $("#decisionWritingSupport").textContent =
        support;
}

$$("[data-site]").forEach(button => {
    button.addEventListener("click", () => {
        inspectSite(
            button.dataset.site
        );
    });
});

function inspectSite(id) {
    const data = siteData[id];

    state.viewedSites.add(id);

    $$("[data-site]").forEach(button => {
        button.classList.remove(
            "is-recommended"
        );
    });

    $(`[data-site="${id}"]`)
        .classList.add("is-viewed");

    $("#siteInformation").innerHTML = `
        <span>Site ${id}</span>
        <h3>${data.title}</h3>
        <p>${data.description}</p>
    `;

    if (state.level === "advanced") {
        const total =
            data.flood +
            data.slope +
            data.access;

        $("#riskCalculation").textContent =
            `Site ${id}: ${data.flood} + ${data.slope} + ${data.access} = total risk ${total}`;
    }
}

$("#stationChoice").addEventListener(
    "change",
    event => {
        if (event.target.value) {
            inspectSite(
                event.target.value
            );
        }
    }
);

$("#submitDecisionButton").addEventListener(
    "click",
    () => {
        const choice =
            $("#stationChoice").value;

        const activeSites =
            curriculum[state.level]
                .stationSites;

        if (!choice) {
            setFeedback(
                $("#decisionFeedback"),
                "Choose a field-station site first.",
                "incorrect"
            );

            return;
        }

        const unviewed =
            activeSites.filter(
                id =>
                    !state.viewedSites.has(id)
            );

        if (
            unviewed.length &&
            state.level !== "guided"
        ) {
            setFeedback(
                $("#decisionFeedback"),
                `Inspect every available site before deciding. ${unviewed.length} remain.`,
                "incorrect"
            );

            return;
        }

        const checked =
            $$(
                ".evidence-checkboxes " +
                "input:checked"
            ).map(input => input.value);

        const correctReasons = [
            "elevated",
            "stable",
            "access",
            "distance",
            "kaitiakitanga"
        ];

        const correctCount =
            checked.filter(value =>
                correctReasons.includes(value)
            ).length;

        if (checked.includes("view")) {
            setFeedback(
                $("#decisionFeedback"),
                "A dramatic view does not show that a site is safe or responsible. Replace that reason with geographical evidence.",
                "incorrect"
            );

            return;
        }

        const requiredReasons =
            curriculum[state.level]
                .evidenceReasons;

        if (correctCount < requiredReasons) {
            setFeedback(
                $("#decisionFeedback"),
                `Select at least ${requiredReasons} useful piece${requiredReasons === 1 ? "" : "s"} of evidence.`,
                "incorrect"
            );

            return;
        }

        const explanation =
            $("#decisionExplanation")
                .value
                .trim();

        const minimumLength =
            curriculum[state.level]
                .writingMinimum;

        if (
            explanation.length <
            minimumLength
        ) {
            const message =
                state.level === "guided"
                    ? "Finish the short sentence starter before submitting."
                    : `Develop your explanation a little further. Aim for at least ${minimumLength} characters.`;

            setFeedback(
                $("#decisionFeedback"),
                message,
                "incorrect"
            );

            return;
        }

        if (choice !== "B") {
            setFeedback(
                $("#decisionFeedback"),
                "That site remains exposed to an active hazard. Compare it with the elevated, gently sloping site away from unstable cliffs and channels.",
                "incorrect"
            );

            return;
        }

        state.decisionComplete = true;

        $(`[data-site="${choice}"]`)
            .classList.add(
                "is-recommended"
            );

        setFeedback(
            $("#decisionFeedback"),
            "Proposal accepted. Site B has the lowest combined hazard exposure and provides safer access with less disturbance to active landforms.",
            "correct"
        );
    }
);

function configureJournal() {
    const prompts = {
        guided: [
            "Weathering breaks rock when...",
            "The river moves small pieces of rock by...",
            "I chose Site ___ because it is..."
        ],

        standard: [
            "Explain the difference between weathering and erosion.",
            "Describe the journey of sediment from the mountain towards the coast.",
            "Use two collected clues to explain how Te Awa Kōhatu is changing.",
            "Justify the best field-station site using evidence about hazards and access."
        ],

        advanced: [
            "Explain how weathering supplies sediment to erosion and transportation processes.",
            "Analyse how energy changes from the upper valley to the river mouth affect erosion and deposition.",
            "Evaluate at least three pieces of geomorphic evidence and connect them to specific processes.",
            "Justify the field-station location using calculated risk, access, environmental impact and kaitiakitanga."
        ]
    };

    $("#journalLevelLabel").textContent =
        curriculum[state.level].years;

    $("#journalPrompts").innerHTML =
        prompts[state.level]
            .map(prompt => `<li>${prompt}</li>`)
            .join("");

    const wordBank =
        $("#journalWordBank");

    wordBank.classList.toggle(
        "hidden",
        state.level !== "guided"
    );

    $("div", wordBank).innerHTML = [
        "breaks",
        "ice",
        "roots",
        "water",
        "moves",
        "drops",
        "raised",
        "stable",
        "safe"
    ]
        .map(word => `<span>${word}</span>`)
        .join("");

    updateEvidenceNotes();
}

function configureQuiz() {
    const count =
        curriculum[state.level].quizCount;

    $$("[data-quiz-question]").forEach(
        (fieldset, index) => {
            const active =
                index < count;

            fieldset.classList.toggle(
                "is-inactive",
                !active
            );

            $$("input", fieldset)
                .forEach(input => {
                    input.disabled = !active;
                });
        }
    );

    $("#quizQuestionCount").textContent =
        `Answer ${
            count === 2
                ? "two"
                : count === 3
                    ? "three"
                    : "four"
        } questions`;
}

$("#openExampleButton").addEventListener(
    "click",
    () => {
        $("#practiceDialog").showModal();
    }
);

$("#closePracticeButton").addEventListener(
    "click",
    () => {
        $("#practiceDialog").close();
    }
);

$("#practiceDialog").addEventListener(
    "click",
    event => {
        if (
            event.target ===
            $("#practiceDialog")
        ) {
            $("#practiceDialog").close();
        }
    }
);

function getMissingActivities() {
    const config =
        curriculum[state.level];

    const missing = [];

    if (
        config.weathering.some(
            id =>
                !state.weatheringSolved.has(id)
        )
    ) {
        missing.push(
            "finish the active weathering tests"
        );
    }

    if (!state.sequenceComplete) {
        missing.push(
            "complete the Sediment Run"
        );
    }

    if (
        config.evidenceSites.some(
            id =>
                !state.evidenceSolved.has(id)
        )
    ) {
        missing.push(
            "collect all active landscape evidence"
        );
    }

    if (!state.sculptorsComplete) {
        missing.push(
            "identify the natural sculptors"
        );
    }

    if (!state.decisionComplete) {
        missing.push(
            "submit the correct field-station proposal"
        );
    }

    if (
        !$("#journalCompleteCheckbox").checked
    ) {
        missing.push(
            "confirm your bookwork is complete"
        );
    }

    return missing;
}

$("#finalQuiz").addEventListener(
    "submit",
    event => {
        event.preventDefault();

        if (!state.level) {
            return;
        }

        const missing =
            getMissingActivities();

        if (missing.length) {
            setFeedback(
                $("#quizFeedback"),
                `Before closing the case, ${missing[0]}.`,
                "incorrect"
            );

            return;
        }

        const count =
            curriculum[state.level]
                .quizCount;

        const correctAnswers = [
            "breaks",
            "slows",
            "hazard",
            "deposit"
        ];

        const answers = [];

        for (
            let index = 1;
            index <= count;
            index += 1
        ) {
            const selected =
                $(
                    `input[name="quiz${index}"]:checked`
                );

            if (!selected) {
                setFeedback(
                    $("#quizFeedback"),
                    `Answer question ${index} before completing the quest.`,
                    "incorrect"
                );

                return;
            }

            answers.push(selected.value);
        }

        const wrongIndex =
            answers.findIndex(
                (answer, index) =>
                    answer !==
                    correctAnswers[index]
            );

        if (wrongIndex >= 0) {
            setFeedback(
                $("#quizFeedback"),
                `Question ${wrongIndex + 1} needs another look. Use the evidence from your investigation.`,
                "incorrect"
            );

            return;
        }

        state.questComplete = true;

        setFeedback(
            $("#quizFeedback"),
            "All answers correct. The landscape case is complete.",
            "correct"
        );

        showResults();
    }
);

function getSavedStringArray(key) {
    try {
        const parsed =
            JSON.parse(
                localStorage.getItem(key) ||
                "[]"
            );

        return Array.isArray(parsed)
            ? parsed
            : [];
    } catch (error) {
        console.warn(
            `Could not read ${key}.`,
            error
        );

        return [];
    }
}

function saveStringToCollection(
    key,
    value
) {
    const items =
        getSavedStringArray(key);

    if (!items.includes(value)) {
        items.push(value);
    }

    try {
        localStorage.setItem(
            key,
            JSON.stringify(items)
        );

        return true;
    } catch (error) {
        console.warn(
            `Could not save ${key}.`,
            error
        );

        return false;
    }
}

function ownsReward() {
    return getSavedStringArray(
        REWARD_STORAGE_KEY
    ).includes(REWARD_ID);
}

function showRewardCharacter() {
    $("#rewardPack").classList.add("hidden");

    $("#rewardReveal").classList.remove(
        "hidden",
        "is-revealing"
    );

    requestAnimationFrame(() => {
        $("#rewardReveal").classList.add(
            "is-revealing"
        );
    });
}

function prepareReward() {
    $("#rewardPack").classList.remove(
        "hidden",
        "is-opening"
    );

    $("#rewardReveal").classList.add(
        "hidden"
    );

    $("#rewardReveal").classList.remove(
        "is-revealing"
    );

    $("#rewardOwnedMessage").classList.add(
        "hidden"
    );

    $("#viewCollectionButton").classList.add(
        "hidden"
    );

    $("#claimGeoGogoButton").classList.remove(
        "hidden"
    );

    $("#claimGeoGogoButton").disabled =
        false;

    $("#claimGeoGogoButton").textContent =
        "Add to my collection";

    if (ownsReward()) {
        showRewardCharacter();

        $("#claimGeoGogoButton")
            .classList.add("hidden");

        $("#rewardOwnedMessage")
            .classList.remove("hidden");

        $("#viewCollectionButton")
            .classList.remove("hidden");
    }
}

function showResults() {
    $("#resultPathway").textContent =
        curriculum[state.level].title;

    $("#resultEvidence").textContent =
        `${
            curriculum[state.level]
                .evidenceSites.length
        } collected`;

    prepareReward();

    $("#resultsDialog").showModal();
}

let rewardOpening = false;

$("#rewardCrateButton").addEventListener(
    "click",
    () => {
        if (
            rewardOpening ||
            ownsReward()
        ) {
            return;
        }

        rewardOpening = true;

        $("#rewardPack").classList.add(
            "is-opening"
        );

        $("#rewardCrateButton").disabled =
            true;

        window.setTimeout(() => {
            showRewardCharacter();

            rewardOpening = false;

            $("#rewardCrateButton").disabled =
                false;
        }, 1700);
    }
);

$("#claimGeoGogoButton").addEventListener(
    "click",
    () => {
        if (ownsReward()) {
            return;
        }

        const rewardSaved =
            saveStringToCollection(
                REWARD_STORAGE_KEY,
                REWARD_ID
            );

        const completionSaved =
            saveStringToCollection(
                COMPLETION_STORAGE_KEY,
                QUEST_ID
            );

        if (
            !rewardSaved ||
            !completionSaved
        ) {
            $("#claimGeoGogoButton")
                .textContent =
                "Unable to save reward";

            return;
        }

        $("#claimGeoGogoButton").disabled =
            true;

        $("#claimGeoGogoButton").textContent =
            "GeoGogo collected";

        $("#rewardOwnedMessage")
            .classList.remove("hidden");

        $("#viewCollectionButton")
            .classList.remove("hidden");

        window.setTimeout(() => {
            $("#claimGeoGogoButton")
                .classList.add("hidden");
        }, 650);
    }
);

$("#closeResultsButton").addEventListener(
    "click",
    () => {
        $("#resultsDialog").close();
    }
);

$("#reviewQuestButton").addEventListener(
    "click",
    () => {
        $("#resultsDialog").close();

        $("#weathering").scrollIntoView({
            behavior: "smooth"
        });
    }
);

$("#restartQuestButton").addEventListener(
    "click",
    () => {
        const shouldRestart =
            window.confirm(
                "Restart this investigation? Your collected GeoGogo will remain saved."
            );

        if (shouldRestart) {
            window.location.reload();
        }
    }
);

const stageSections =
    $$("[data-stage]");

const navLinks =
    $$("[data-stage-link]");

if ("IntersectionObserver" in window) {
    const observer =
        new IntersectionObserver(
            entries => {
                const visible =
                    entries
                        .filter(
                            entry =>
                                entry.isIntersecting
                        )
                        .sort(
                            (first, second) =>
                                second.intersectionRatio -
                                first.intersectionRatio
                        )[0];

                if (!visible) {
                    return;
                }

                const stage =
                    visible.target.dataset.stage;

                navLinks.forEach(link => {
                    link.classList.toggle(
                        "is-active",
                        link.dataset.stageLink ===
                            stage
                    );
                });
            },
            {
                rootMargin:
                    "-35% 0px -55%",

                threshold: [
                    0,
                    0.15,
                    0.4
                ]
            }
        );

    stageSections.forEach(section => {
        observer.observe(section);
    });
}

updateEvidenceNotes();

/* Guided Sediment Run with immediate feedback */

toggleSequenceItem = function (id) {
    if (state.sequenceComplete) {
        return;
    }

    if (state.level === "guided") {
        const expectedOrder = [
            "weathering",
            "erosion",
            "transportation",
            "deposition"
        ];

        const expectedId =
            expectedOrder[state.sequence.length];

        const guidedHints = {
            weathering:
                "Start with the rock breaking in the same place. Choose Weathering.",

            erosion:
                "Now moving water picks up the loose piece. Choose Erosion.",

            transportation:
                "Next the river carries the piece downstream. Choose Transportation.",

            deposition:
                "Finally, slower water drops the piece. Choose Deposition."
        };

        const guidedSuccess = {
            weathering:
                "Correct. First, weathering breaks the rock into a smaller piece.",

            erosion:
                "Correct. Next, erosion removes the loose piece.",

            transportation:
                "Correct. The river now transports the piece downstream.",

            deposition:
                "Correct. Slower water deposits the piece. Journey complete."
        };

        if (id !== expectedId) {
            const button =
                $(`[data-process="${id}"]`);

            button.classList.add("is-wrong");

            window.setTimeout(() => {
                button.classList.remove("is-wrong");
            }, 420);

            setFeedback(
                $("#sequenceFeedback"),
                guidedHints[expectedId],
                "hint"
            );

            return;
        }

        state.sequence.push(id);

        updateSequenceDisplay();

        setFeedback(
            $("#sequenceFeedback"),
            guidedSuccess[id],
            "correct"
        );

        if (
            state.sequence.length ===
            expectedOrder.length
        ) {
            state.sequenceComplete = true;

            $$("[data-process]").forEach(button => {
                button.disabled = true;
            });

            $("#checkSequenceButton").disabled =
                true;
        }

        return;
    }

    const index =
        state.sequence.indexOf(id);

    if (index >= 0) {
        state.sequence.splice(index, 1);
    } else if (state.sequence.length < 4) {
        state.sequence.push(id);
    }

    updateSequenceDisplay();
};

updateSequenceDisplay = function () {
    $$("[data-sequence-slot]").forEach(
        (slot, index) => {
            const id =
                state.sequence[index];

            const parent =
                slot.parentElement;

            slot.textContent =
                id
                    ? sequenceData.find(
                        item => item.id === id
                    ).name
                    : "Empty";

            parent.classList.toggle(
                "is-filled",
                Boolean(id)
            );

            if (id) {
                parent.dataset.process = id;
            } else {
                delete parent.dataset.process;
            }
        }
    );

    $$("[data-process]").forEach(button => {
        button.classList.toggle(
            "is-selected",
            state.sequence.includes(
                button.dataset.process
            )
        );
    });
};
/* GUIDED EVIDENCE FIX
   Shows Reports 01, 02 and 03.
   Gives every report three answer choices.
*/

curriculum.guided.evidenceSites = [
    "glacier",
    "waterfall",
    "river"
];

openEvidence = function (id) {
    state.selectedEvidence = id;

    const data = evidenceData[id];

    $("#terminalEmpty").classList.add("hidden");
    $("#terminalAnalysis").classList.remove("hidden");

    $("#terminalCode").textContent = data.code;
    $("#terminalLabel").textContent = data.label;
    $("#terminalTitle").textContent = data.title;

    $("#terminalObservation").textContent =
        state.level === "guided"
            ? data.guidedObservation
            : data.observation;

    const select = $("#evidenceAnswer");
    let options = evidenceOptions;

    if (state.level === "guided") {
        const guidedChoices = {
            ice: ["ice", "water", "gravity"],
            water: ["water", "ice", "deposition"],
            erosion: ["erosion", "deposition", "weathering"],
            gravity: ["gravity", "erosion", "deposition"],
            deposition: ["deposition", "erosion", "weathering"]
        };

        options = evidenceOptions.filter(([value]) =>
            guidedChoices[data.answer].includes(value)
        );
    }

    populateSelect(
        select,
        options,
        "Choose the best explanation"
    );

    const solved = state.evidenceSolved.has(id);

    select.disabled = solved;
    $("#checkEvidenceButton").disabled = solved;

    setFeedback(
        $("#evidenceFeedback"),
        solved ? data.success : ""
    );

    if (solved) {
        $("#evidenceFeedback").classList.add("is-correct");
    }
};

/* RANDOMISE EVERY DROPDOWN ANSWER */
function shuffleAnswerOptions(options) {
    const shuffled = [...options];

    for (let index = shuffled.length - 1; index > 0; index--) {
        const randomIndex = Math.floor(
            Math.random() * (index + 1)
        );

        [
            shuffled[index],
            shuffled[randomIndex]
        ] = [
            shuffled[randomIndex],
            shuffled[index]
        ];
    }

    return shuffled;
}

function populateSelect(
    select,
    options,
    placeholder = "Choose an answer"
) {
    if (!select || !Array.isArray(options)) {
        return;
    }

    select.innerHTML = "";

    const placeholderOption =
        document.createElement("option");

    placeholderOption.value = "";
    placeholderOption.textContent = placeholder;
    placeholderOption.selected = true;
    placeholderOption.disabled = true;

    select.append(placeholderOption);

    shuffleAnswerOptions(options).forEach(
        ([value, label]) => {
            const option =
                document.createElement("option");

            option.value = value;
            option.textContent = label;

            select.append(option);
        }
    );
}

/* =====================================================
   QUEST 4 — PROGRESSION, RANDOMISATION AND GUIDANCE
   ===================================================== */

const geoQuestStageOrder = [
    "briefing",
    "weathering",
    "sediment",
    "evidence",
    "sculptors",
    "field-station",
    "journal"
];

function geoQuestShuffle(items) {
    const shuffled = [...items];

    for (
        let index = shuffled.length - 1;
        index > 0;
        index -= 1
    ) {
        const randomIndex = Math.floor(
            Math.random() * (index + 1)
        );

        [
            shuffled[index],
            shuffled[randomIndex]
        ] = [
            shuffled[randomIndex],
            shuffled[index]
        ];
    }

    return shuffled;
}

/* -----------------------------------------------------
   LOCK EACH STAGE UNTIL THE PREVIOUS TASK IS COMPLETE
   ----------------------------------------------------- */

function refreshQuestStageLocks() {
    const levelSelected = Boolean(state.level);

    let weatheringComplete = false;
    let evidenceComplete = false;

    if (levelSelected) {
        weatheringComplete =
            curriculum[state.level].weathering.every(
                id => state.weatheringSolved.has(id)
            );

        evidenceComplete =
            curriculum[state.level].evidenceSites.every(
                id => state.evidenceSolved.has(id)
            );
    }

    const stageUnlocked = {
        briefing: true,

        weathering:
            levelSelected,

        sediment:
            levelSelected &&
            weatheringComplete,

        evidence:
            levelSelected &&
            weatheringComplete &&
            state.sequenceComplete,

        sculptors:
            levelSelected &&
            weatheringComplete &&
            state.sequenceComplete &&
            evidenceComplete,

        "field-station":
            levelSelected &&
            weatheringComplete &&
            state.sequenceComplete &&
            evidenceComplete &&
            state.sculptorsComplete,

        journal:
            levelSelected &&
            weatheringComplete &&
            state.sequenceComplete &&
            evidenceComplete &&
            state.sculptorsComplete &&
            state.decisionComplete
    };

    document
        .querySelectorAll("[data-stage]")
        .forEach(section => {
            const stage = section.dataset.stage;
            const unlocked =
                stageUnlocked[stage] !== false;

            section.classList.toggle(
                "quest-stage-locked",
                !unlocked
            );

            section.setAttribute(
                "aria-hidden",
                unlocked ? "false" : "true"
            );
        });

    document
        .querySelectorAll("[data-stage-link]")
        .forEach(link => {
            const stage =
                link.dataset.stageLink;

            const unlocked =
                stageUnlocked[stage] !== false;

            link.classList.toggle(
                "quest-nav-locked",
                !unlocked
            );

            link.setAttribute(
                "aria-disabled",
                unlocked ? "false" : "true"
            );

            if (!unlocked) {
                link.setAttribute(
                    "tabindex",
                    "-1"
                );
            } else {
                link.removeAttribute("tabindex");
            }
        });
}

/* Stop direct clicks on locked navigation stages. */
document.addEventListener(
    "click",
    event => {
        const lockedLink =
            event.target.closest(
                ".mission-nav-link.quest-nav-locked"
            );

        if (lockedLink) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }

        window.setTimeout(
            refreshQuestStageLocks,
            0
        );
    },
    true
);

/* Check progression after dropdown answers. */
document.addEventListener(
    "change",
    () => {
        window.setTimeout(
            refreshQuestStageLocks,
            0
        );
    }
);

/* Check again after text or checkbox interactions. */
document.addEventListener(
    "input",
    () => {
        window.setTimeout(
            refreshQuestStageLocks,
            0
        );
    }
);

/* -----------------------------------------------------
   RANDOMISED NATURAL-FORCE MATCHING ACTIVITY
   ----------------------------------------------------- */

const forceTeachingClues = {
    river:
        "Flowing water cuts downward and usually creates narrow V-shaped valleys.",

    ice:
        "Moving ice scrapes across a wide area and creates broad U-shaped valleys.",

    waves:
        "Waves repeatedly strike coastal rock and can cut caves, arches and stacks.",

    gravity:
        "Gravity pulls loose rock and soil downhill, creating landslides and debris piles."
};

renderSculptorActivity = function () {
    const bank =
        document.querySelector("#forceBank");

    const files =
        document.querySelector("#landformFiles");

    if (!bank || !files || !state.level) {
        return;
    }

    bank.innerHTML = "";
    files.innerHTML = "";

    const activeFileIds =
        curriculum[state.level].sculptorFiles;

    const activeForces = [
        ...new Set(
            activeFileIds.map(
                id => landformData[id].answer
            )
        )
    ];

    /*
       The two sides are shuffled separately so
       position one never automatically matches
       position one.
    */

    const randomForces =
        geoQuestShuffle(activeForces);

    const randomFiles =
        geoQuestShuffle(activeFileIds);

    randomForces.forEach(id => {
        const force = forces[id];

        const button =
            document.createElement("button");

        button.type = "button";
        button.className = "force-chip";
        button.dataset.force = id;

        button.innerHTML = `
            <i style="--chip-color:${force.colour}">
                ${force.icon}
            </i>

            <span>
                <strong>${force.name}</strong>

                <small class="force-clue">
                    ${forceTeachingClues[id]}
                </small>
            </span>
        `;

        button.addEventListener(
            "click",
            () => {
                if (state.sculptorsComplete) {
                    return;
                }

                state.selectedForce = id;

                document
                    .querySelectorAll("[data-force]")
                    .forEach(item => {
                        item.classList.toggle(
                            "is-active",
                            item.dataset.force === id
                        );
                    });

                setFeedback(
                    document.querySelector(
                        "#sculptorFeedback"
                    ),
                    `${force.name} selected. Now choose the landform that this force would create.`,
                    "hint"
                );
            }
        );

        bank.append(button);
    });

    randomFiles.forEach(id => {
        const data = landformData[id];

        const button =
            document.createElement("button");

        button.type = "button";
        button.className = "landform-file";
        button.dataset.landform = id;

        const assignedForce =
            state.sculptorMatches[id];

        button.innerHTML = `
            <span>${data.code}</span>

            <h3>${data.title}</h3>

            <p>${data.description}</p>

            <strong data-match-label>
                ${
                    assignedForce
                        ? forces[assignedForce].name
                        : "Choose a natural force"
                }
            </strong>
        `;

        button.addEventListener(
            "click",
            () => assignForce(id)
        );

        files.append(button);
    });
};

/* -----------------------------------------------------
   CLEARER FIELD-STATION INSTRUCTIONS
   ----------------------------------------------------- */

function addFieldStationGuidance() {
    const stationMap =
        document.querySelector(".station-map");

    if (
        !stationMap ||
        document.querySelector("#stationGuide")
    ) {
        return;
    }

    const guide =
        document.createElement("div");

    guide.id = "stationGuide";
    guide.className = "station-guide";

    guide.innerHTML = `
        <strong>How to investigate the sites</strong>

        <p>
            Do not choose from the picture alone.
            Click each available letter on the map
            to reveal information about that location.
        </p>

        <ol>
            <li>
                Check whether the site could flood.
            </li>

            <li>
                Look for steep slopes, falling rock
                or moving ice.
            </li>

            <li>
                Check whether researchers can reach
                the site safely.
            </li>

            <li>
                Choose stable, raised ground away
                from active hazards.
            </li>
        </ol>
    `;

    stationMap.parentElement.insertBefore(
        guide,
        stationMap
    );

    document
        .querySelectorAll("[data-site]")
        .forEach(marker => {
            marker.title =
                `Investigate Site ${marker.dataset.site}`;
        });
}

addFieldStationGuidance();
refreshQuestStageLocks();

/* =====================================================
   STRONG QUEST 4 SEQUENTIAL STAGE LOCK
   ===================================================== */

(() => {
    const stageOrder = [
        "weathering",
        "sediment",
        "evidence",
        "sculptors",
        "field-station",
        "journal"
    ];

    function stageHasBeenCompleted(stage) {
        if (!state.level) {
            return false;
        }

        if (stage === "weathering") {
            return curriculum[state.level].weathering.every(
                id => state.weatheringSolved.has(id)
            );
        }

        if (stage === "sediment") {
            return state.sequenceComplete;
        }

        if (stage === "evidence") {
            return curriculum[state.level].evidenceSites.every(
                id => state.evidenceSolved.has(id)
            );
        }

        if (stage === "sculptors") {
            return state.sculptorsComplete;
        }

        if (stage === "field-station") {
            return state.decisionComplete;
        }

        if (stage === "journal") {
            return state.questComplete;
        }

        return false;
    }

    function stageIsUnlocked(stage) {
        if (!state.level) {
            return false;
        }

        const stageIndex =
            stageOrder.indexOf(stage);

        if (stageIndex === 0) {
            return true;
        }

        const previousStage =
            stageOrder[stageIndex - 1];

        return stageHasBeenCompleted(
            previousStage
        );
    }

    function updateSequentialStageLock() {
        stageOrder.forEach(stage => {
            const unlocked =
                stageIsUnlocked(stage);

            document
                .querySelectorAll(
                    `[data-stage="${stage}"]`
                )
                .forEach(section => {
                    section.hidden = !unlocked;

                    if (unlocked) {
                        section.style.removeProperty(
                            "display"
                        );

                        section.removeAttribute(
                            "aria-hidden"
                        );
                    } else {
                        section.style.setProperty(
                            "display",
                            "none",
                            "important"
                        );

                        section.setAttribute(
                            "aria-hidden",
                            "true"
                        );
                    }
                });

            document
                .querySelectorAll(
                    `[data-stage-link="${stage}"]`
                )
                .forEach(link => {
                    link.classList.toggle(
                        "quest-nav-locked",
                        !unlocked
                    );

                    link.setAttribute(
                        "aria-disabled",
                        unlocked
                            ? "false"
                            : "true"
                    );

                    if (unlocked) {
                        link.style.removeProperty(
                            "pointer-events"
                        );

                        link.style.removeProperty(
                            "opacity"
                        );

                        link.removeAttribute(
                            "tabindex"
                        );
                    } else {
                        link.style.setProperty(
                            "pointer-events",
                            "none"
                        );

                        link.style.setProperty(
                            "opacity",
                            "0.25"
                        );

                        link.setAttribute(
                            "tabindex",
                            "-1"
                        );
                    }
                });
        });
    }

    /*
       Recheck regularly because each activity updates
       its completion state at a different time.
    */

    updateSequentialStageLock();

    window.setInterval(
        updateSequentialStageLock,
        200
    );
})();

/* FORCE LANDFORM IMAGES INTO THE CARDS */

(() => {
    const landformImageFiles = {
        vvalley:
            "../images/earth-sculptors-assets/landform-v-shaped-valley.png",

        uvalley:
            "../images/earth-sculptors-assets/landform-u-shaped-valley.png",

        arch:
            "../images/earth-sculptors-assets/landform-coastal-arch.png",

        landslide:
            "../images/earth-sculptors-assets/landform-landslide-deposit.png"
    };

    const landformImageNames = {
        vvalley: "V-shaped river valley",
        uvalley: "U-shaped glacial valley",
        arch: "Coastal arch",
        landslide: "Landslide deposit"
    };

    function insertLandformImages() {
        document
            .querySelectorAll(
                "#landformFiles [data-landform]"
            )
            .forEach(card => {
                const id =
                    card.dataset.landform;

                if (
                    !landformImageFiles[id] ||
                    card.querySelector(
                        ".landform-image"
                    )
                ) {
                    return;
                }

                card.classList.add(
                    "landform-image-card"
                );

                const imageContainer =
                    document.createElement("div");

                imageContainer.className =
                    "landform-image";

                const image =
                    document.createElement("img");

                image.src =
                    landformImageFiles[id];

                image.alt =
                    landformImageNames[id];

                image.draggable = false;

                image.addEventListener(
                    "error",
                    () => {
                        console.error(
                            "Could not load:",
                            image.src
                        );
                    }
                );

                imageContainer.append(image);

                card.prepend(imageContainer);

                const existingContent = [
                    ...card.children
                ].filter(
                    child =>
                        child !== imageContainer
                );

                const copyContainer =
                    document.createElement("div");

                copyContainer.className =
                    "landform-card-copy";

                existingContent.forEach(
                    child => {
                        copyContainer.append(child);
                    }
                );

                card.append(copyContainer);
            });
    }

    insertLandformImages();

    const landformArea =
        document.querySelector(
            "#landformFiles"
        );

    if (landformArea) {
        const observer =
            new MutationObserver(() => {
                insertLandformImages();
            });

        observer.observe(
            landformArea,
            {
                childList: true,
                subtree: true
            }
        );
    }

    window.setInterval(
        insertLandformImages,
        500
    );
})();