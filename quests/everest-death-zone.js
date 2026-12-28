"use strict";

/* =========================================================
   GEOQUEST 02: EVEREST, DEATH ZONE
   Complete interactive JavaScript
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    /* =====================================================
       HELPERS
       ===================================================== */

    const $ = (selector, parent = document) =>
        parent.querySelector(selector);

    const $$ = (selector, parent = document) =>
        [...parent.querySelectorAll(selector)];

    function shuffle(array) {
        const copy = [...array];

        for (let index = copy.length - 1; index > 0; index -= 1) {
            const randomIndex = Math.floor(Math.random() * (index + 1));

            [copy[index], copy[randomIndex]] = [
                copy[randomIndex],
                copy[index]
            ];
        }

        return copy;
    }

    function shuffleChildren(container) {
        if (!container) {
            return;
        }

        shuffle([...container.children]).forEach((child) => {
            container.appendChild(child);
        });
    }

    function shuffleMedicalActions() {
    if (!matchCardList) {
        return;
    }

    const visibleCards = [
        ...matchCardList.children
    ].filter((card) => {
        return !card.classList.contains("hidden");
    });

    const hiddenCards = [
        ...matchCardList.children
    ].filter((card) => {
        return card.classList.contains("hidden");
    });

    const visibleDropzones = matchDropzones.filter((zone) => {
        return !zone.classList.contains("hidden");
    });

    if (
        visibleCards.length < 2 ||
        visibleCards.length !== visibleDropzones.length
    ) {
        shuffle(visibleCards).forEach((card) => {
            matchCardList.appendChild(card);
        });

        hiddenCards.forEach((card) => {
            matchCardList.appendChild(card);
        });

        return;
    }

    let shuffledCards = [];
    let safeOrderFound = false;
    let attempts = 0;

    while (!safeOrderFound && attempts < 100) {
        shuffledCards = shuffle(visibleCards);

        safeOrderFound = shuffledCards.every(
            (card, index) => {
                const matchingClimber =
                    card.dataset.matchCard;

                const climberOnSameRow =
                    visibleDropzones[index]
                        .dataset.matchDropzone;

                return matchingClimber !== climberOnSameRow;
            }
        );

        attempts += 1;
    }

    if (!safeOrderFound) {
        shuffledCards = [
            ...visibleCards.slice(1),
            visibleCards[0]
        ];
    }

    shuffledCards.forEach((card) => {
        matchCardList.appendChild(card);
    });

    hiddenCards.forEach((card) => {
        matchCardList.appendChild(card);
    });
}

    function setFeedback(element, message, type = "info") {
        if (!element) {
            return;
        }

        element.textContent = message;
        element.classList.remove(
            "is-info",
            "is-success",
            "is-error"
        );

        element.classList.add(`is-${type}`);
    }

    function unlock(lockElement) {
        lockElement?.classList.add("hidden");
    }

    function scrollToSection(id) {
        document.getElementById(id)?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    function setProgress(element, current, total) {
        if (!element || !total) {
            return;
        }

        element.style.width = `${Math.min(
            100,
            (current / total) * 100
        )}%`;
    }

    function shuffleSelectOptions(select) {
        if (!select) {
            return;
        }

        const placeholder = select.querySelector(
            'option[value=""]'
        );

        const options = shuffle(
            [...select.querySelectorAll('option:not([value=""])')]
        );

        select.innerHTML = "";

        if (placeholder) {
            select.appendChild(placeholder);
        }

        options.forEach((option) => {
            select.appendChild(option);
        });
    }

    function requireChangedAnswer(
        currentSignature,
        previousSignature,
        feedback
    ) {
        if (
            previousSignature &&
            currentSignature === previousSignature
        ) {
            setFeedback(
                feedback,
                "Change at least one answer before checking again.",
                "error"
            );

            return false;
        }

        return true;
    }

    /* =====================================================
       LEVEL CONFIGURATION
       ===================================================== */

    const levelConfig = {
        guided: {
            name: "Guided Climber",
            badge: "Guided route",
            equipment: [
                "oxygen",
                "radio",
                "first-aid",
                "crampons",
                "warm-layer",
                "water",
                "flag"
            ],
            requiredEquipment: [
                "oxygen",
                "radio",
                "first-aid",
                "crampons",
                "warm-layer",
                "water"
            ],
            maximumWeight: 14,
            hotspotRequirement: 3,
            climbers: ["maya", "wiremu", "sophie"],
            routes: ["A", "B", "D"],
            routeComparisons: 1,
            stormActions: [
                "oxygen-descend",
                "stay-together",
                "wait"
            ],
            oxygenTarget: {
                maya: 2,
                wiremu: 1,
                sophie: 2,
                daniel: 0
            },
            journalCopy:
                "Use the word bank and sentence starters to write three short sentences.",
            journalTitle:
                "Guided Everest rescue report",
            journalInstructions: `
                <div class="guided-word-bank"><strong>Word bank:</strong> 8,300 · Route B · gentle · oxygen · storm</div>
                <p class="sentence-frame">The team started at ______ metres.</p>
                <p class="sentence-frame">I chose ______ because the slope is ______.</p>
                <p class="sentence-frame">Two dangers are low ______ and the ______.</p>
            `,
            bookExample: `
                <div class="practice-warning">
                    Practice example only. This uses a different imaginary
                    mountain and does not reveal the Everest answers.
                </div>

                <p>
                    <span class="example-label">Location:</span>
                    The practice expedition began at 3,600 metres and
                    needed to reach the safe camp at 3,100 metres.
                </p>

                <p>
                    <span class="example-label">Evidence:</span>
                    I selected the Valley Track because its contour lines
                    are widely spaced. This shows that the slope is
                    relatively gentle.
                </p>

                <p>
                    <span class="example-label">Decision:</span>
                    The Valley Track is longer than the Cliff Track, but it
                    avoids the steep cliff and provides better visibility.
                </p>
            `
        },

        explorer: {
            name: "Mountain Explorer",
            badge: "Standard expedition",
            equipment: [
                "oxygen",
                "radio",
                "first-aid",
                "crampons",
                "warm-layer",
                "water",
                "rope",
                "camera",
                "flag",
                "stove"
            ],
            requiredEquipment: [
                "oxygen",
                "radio",
                "first-aid",
                "crampons",
                "warm-layer",
                "water"
            ],
            maximumWeight: 14,
            hotspotRequirement: 5,
            climbers: [
                "maya",
                "wiremu",
                "sophie",
                "daniel"
            ],
            routes: ["A", "B", "C", "D"],
            routeComparisons: 2,
            stormActions: [
                "oxygen-descend",
                "stay-together",
                "shortest-route",
                "wait"
            ],
            oxygenTarget: {
                maya: 2,
                wiremu: 1,
                sophie: 2,
                daniel: 0
            },
            journalCopy:
                "Write one detailed paragraph using contour, elevation and hazard evidence.",
            journalTitle:
                "Everest expedition report",
            journalInstructions: `
                <ol>
                    <li>
                        Record the starting elevation and calculate the
                        descent required to reach safety.
                    </li>

                    <li>
                        Identify your selected route and describe its
                        contour-line pattern.
                    </li>

                    <li>
                        Explain two geographical hazards.
                    </li>

                    <li>
                        Explain how the storm affected your decision.
                    </li>

                    <li>
                        Compare your route with one rejected route.
                    </li>
                </ol>
            `,
            bookExample: `
                <div class="practice-warning">
                    Practice example only. This report uses a different
                    imaginary mountain and contains no Everest answers.
                </div>

                <p>
                    The practice expedition needed to descend from
                    <strong>3,600 metres to 3,100 metres</strong>, an
                    elevation change of 500 metres. I selected the Valley
                    Track because its widely spaced contour lines show a
                    gentler slope. The main hazards were falling rocks and
                    worsening cloud. Although the Cliff Track was shorter,
                    its closely spaced contours showed extremely steep
                    ground. The Valley Track was therefore the safer choice
                    because it provided better visibility and reduced the
                    risk of falling.
                </p>
            `
        },

        navigator: {
            name: "Master Mountaineer",
            badge: "Advanced expedition",
            equipment: [
                "oxygen",
                "radio",
                "first-aid",
                "crampons",
                "warm-layer",
                "water",
                "rope",
                "camera",
                "flag",
                "stove",
                "souvenir"
            ],
            requiredEquipment: [
                "oxygen",
                "radio",
                "first-aid",
                "crampons",
                "warm-layer",
                "water"
            ],
            maximumWeight: 13,
            hotspotRequirement: 5,
            climbers: [
                "maya",
                "wiremu",
                "sophie",
                "daniel"
            ],
            routes: ["A", "B", "C", "D", "E"],
            routeComparisons: 3,
            stormActions: [
                "oxygen-descend",
                "stay-together",
                "shortest-route",
                "split-team",
                "wait"
            ],
            oxygenTarget: {
                maya: 1,
                wiremu: 1,
                sophie: 3,
                daniel: 0
            },
            journalCopy:
                "Write a developed geographical justification evaluating elevation, terrain, visibility and risk.",
            journalTitle:
                "Master Mountaineer field report",
            journalInstructions: `
                <ol>
                    <li>
                        Calculate the total elevation change required to
                        leave the Death Zone.
                    </li>

                    <li>
                        Use contour evidence to evaluate the steepest and
                        gentlest sections of your route.
                    </li>

                    <li>
                        Explain how oxygen, visibility and weather affected
                        the rescue.
                    </li>

                    <li>
                        Justify the final route using at least three pieces
                        of evidence.
                    </li>

                    <li>
                        Explain why two alternative routes were less safe.
                    </li>
                </ol>
            `,
            bookExample: `
                <div class="practice-warning">
                    Practice example only. This uses a different imaginary
                    mountain, elevations and route system.
                </div>

                <p>
                    The practice team needed to descend 500 metres from
                    3,600 metres to 3,100 metres. The Valley Track offered
                    the strongest balance of safety and access. Its widely
                    spaced contour lines indicated a gentle slope, while
                    the route also remained below the exposed ridgeline.
                </p>

                <p>
                    The Cliff Track was shorter, but its tightly packed
                    contour lines showed a dangerous gradient. The Forest
                    Track provided shelter but had poor visibility and no
                    marked trail. Although the Valley Track required more
                    travelling time, its gentle terrain and clearer
                    navigation reduced the risk of falls and route-finding
                    errors.
                </p>
            `
        }
    };

    const curriculumConfig = {
        guided: {
            years: "Working around Years 4–5",
            objective: "Use pictures and simple map clues to help a climbing team reach safety.",
            success: [
                "I can tell the difference between a gentle and steep slope.",
                "I can spot dangers such as cold, storms and low oxygen.",
                "I can choose a safe route and give one reason."
            ],
            keywords: ["height", "slope", "oxygen", "storm", "safe"],
            evidence: "Complete picture-matching activities, visit three mountain clues and finish three sentence starters."
        },
        explorer: {
            years: "Working around Years 6–7",
            objective: "Interpret elevation, contour patterns and hazard evidence to plan a safe descent.",
            success: [
                "I can explain what contour spacing shows.",
                "I can connect symptoms with suitable rescue actions.",
                "I can compare routes using evidence."
            ],
            keywords: ["elevation", "contour", "terrain", "hazard", "visibility", "evidence"],
            evidence: "Complete the full expedition, compare two routes and write an evidence-based report."
        },
        navigator: {
            years: "Working around Years 8–9",
            objective: "Evaluate elevation, terrain, weather, oxygen and risk to justify a rescue strategy.",
            success: [
                "I can calculate elevation change and interpret contour evidence.",
                "I can prioritise emergency actions using several sources.",
                "I can justify a route and reject less suitable alternatives."
            ],
            keywords: ["gradient", "elevation", "exposure", "hypoxia", "visibility", "justify"],
            evidence: "Evaluate all evidence, compare three routes and produce a developed geographical justification."
        }
    };

    const state = {
        level: "",
        packedItems: [],
        selectedEquipment: "",
        packComplete: false,

        visitedHotspots: new Set(),
        hotspotsComplete: false,

        selectedMatchCard: "",
        medicalAssignments: {},
        medicalComplete: false,

        contourComplete: false,
        permitComplete: false,

        selectedRoute: "",
        analysedRoutes: new Set(),
        successfulRoutes: new Set(),
        routeComplete: false,

        selectedRankCard: "",
        stormAssignments: {},
        stormComplete: false,

        oxygenAllocation: {
            maya: 0,
            wiremu: 0,
            sophie: 0,
            daniel: 0
        },
        oxygenComplete: false,

        journalComplete: false,
        questComplete: false,

        attempts: {
            equipment: 0,
            medical: 0,
            contour: 0,
            permit: 0,
            route: 0,
            storm: 0,
            oxygen: 0,
            quiz: 0
        },

        previousAnswers: {
            medical: "",
            contour: "",
            permit: "",
            route: "",
            storm: "",
            oxygen: ""
        }
    };

    function getLevel() {
        return levelConfig[state.level] || null;
    }

    /* =====================================================
       DOM REFERENCES
       ===================================================== */

    const body = document.body;

    const levelCards = $$("[data-level-card]");
    const levelButtons = $$("[data-level-choice]");
    const levelConfirmation = $("#levelConfirmation");
    const levelConfirmationTitle = $("#levelConfirmationTitle");
    const levelConfirmationCopy = $("#levelConfirmationCopy");

    const equipmentGrid = $("#equipmentGrid");
    const equipmentCards = $$("[data-equipment]");
    const backpackDropzone = $("#backpackDropzone");
    const packedItems = $("#packedItems");
    const packedWeight = $("#packedWeight");
    const weightMeter = $("#weightMeter");
    const removeLastItemButton = $("#removeLastItemButton");
    const confirmEquipmentButton = $("#confirmEquipmentButton");
    const equipmentFeedback = $("#equipmentFeedback");
    const equipmentAttempt = $("#equipmentAttempt");

    const hotspotLock = $("#hotspotLock");
    const hotspotButtons = $$("[data-hotspot]");
    const hotspotTitle = $("#hotspotTitle");
    const hotspotText = $("#hotspotText");
    const hotspotFact = $("#hotspotFact");
    const hotspotCount = $("#hotspotCount");
    const hotspotBar = $("#hotspotBar");
    const hotspotContinueButton = $("#hotspotContinueButton");

    const medicalLock = $("#medicalLock");
    const climberCards = $$("[data-climber-card]");
    const matchCardList = $("#matchCardList");
    const matchCards = $$("[data-match-card]");
    const matchDropzones = $$("[data-match-dropzone]");
    const checkMedicalButton = $("#checkMedicalButton");
    const resetMedicalButton = $("#resetMedicalButton");
    const medicalFeedback = $("#medicalFeedback");
    const medicalAttempt = $("#medicalAttempt");

    const contourLock = $("#contourLock");
    const slopeOptions = $$("[data-slope-answer]");
    const checkContourButton = $("#checkContourButton");
    const contourFeedback = $("#contourFeedback");
    const contourAttempt = $("#contourAttempt");

    const permitForm = $("#permitForm");
    const permitSelects = $$(".permit-select");
    const permitFeedback = $("#permitFeedback");
    const permitStamp = $("#permitStamp");
    const permitAttempt = $("#permitAttempt");

    const routeLock = $("#routeLock");
    const routeMarkers = $$("[data-route]");
    const routePaths = $$("[data-route-path]");
    const routeSummary = $("#routeSummary");
    const routeSlope = $("#routeSlope");
    const routeHazard = $("#routeHazard");
    const routeAdvantage = $("#routeAdvantage");
    const analyseRouteButton = $("#analyseRouteButton");
    const lockRouteButton = $("#lockRouteButton");
    const routeFeedback = $("#routeFeedback");
    const routeComparisonCount = $("#routeComparisonCount");
    const routeComparisonBar = $("#routeComparisonBar");
    const routeAttempt = $("#routeAttempt");

    const stormLock = $("#stormLock");
    const decisionBank = $("#decisionBank");
    const rankCards = $$("[data-rank-card]");
    const rankSlots = $$("[data-rank-slot]");
    const checkStormButton = $("#checkStormButton");
    const resetStormButton = $("#resetStormButton");
    const stormFeedback = $("#stormFeedback");
    const stormAttempt = $("#stormAttempt");

    const oxygenLock = $("#oxygenLock");
    const oxygenCards = $$("[data-oxygen-climber]");
    const oxygenRemaining = $("#oxygenRemaining");
    const oxygenCylinders = $("#oxygenCylinders");
    const checkOxygenButton = $("#checkOxygenButton");
    const resetOxygenButton = $("#resetOxygenButton");
    const oxygenFeedback = $("#oxygenFeedback");
    const oxygenAttempt = $("#oxygenAttempt");

    const journalLock = $("#journalLock");
    const journalLevelCopy = $("#journalLevelCopy");
    const journalTaskTitle = $("#journalTaskTitle");
    const journalInstructions = $("#journalInstructions");
    const journalChecks = $$(".journal-check");
    const journalProgress = $("#journalProgress");
    const journalCompleteButton = $("#journalCompleteButton");
    const openExampleButton = $("#openExampleButton");

    const finalQuiz = $("#finalQuiz");
    const quizFeedback = $("#quizFeedback");
    const learningMission = $("#learningMission");
    const learningYearBand = $("#learningYearBand");
    const learningObjective = $("#learningObjective");
    const successCriteria = $("#successCriteria");
    const learningKeywords = $("#learningKeywords");
    const learningEvidence = $("#learningEvidence");
    const finalQuizInstructions = $("#finalQuizInstructions");
    const quizFieldsets = $$('[data-quiz-question]', finalQuiz);

    const exampleDialog = $("#exampleDialog");
    const exampleDialogTitle = $("#exampleDialogTitle");
    const exampleContent = $("#exampleContent");
    const closeExampleButton = $("#closeExampleButton");

    const resultsDialog = $("#resultsDialog");
    const resultRank = $("#resultRank");
    const resultAttempts = $("#resultAttempts");
    const resultRoute = $("#resultRoute");
    const resultLevel = $("#resultLevel");
    const closeResultsButton = $("#closeResultsButton");
    const restartQuestButton = $("#restartQuestButton");
    const reviewQuestButton = $("#reviewQuestButton");

    /* =====================================================
       LEVEL SELECTION
       ===================================================== */

    function selectLevel(levelName) {
        if (
            state.packComplete ||
            !levelConfig[levelName]
        ) {
            return;
        }

        state.level = levelName;
        body.dataset.level = levelName;

        levelCards.forEach((card) => {
            const selected =
                card.dataset.levelCard === levelName;

            card.classList.toggle(
                "is-selected",
                selected
            );

            const button = $(
                "[data-level-choice]",
                card
            );

            if (button) {
                button.textContent = selected
                    ? `${levelConfig[levelName].name} selected`
                    : `Choose ${card.dataset.levelCard}`;
            }
        });

        levelConfirmation?.classList.remove("hidden");

        if (levelConfirmationTitle) {
            levelConfirmationTitle.textContent =
                levelConfig[levelName].name;
        }

        if (levelConfirmationCopy) {
            const level = levelConfig[levelName];

            levelConfirmationCopy.textContent =
                `${level.equipment.length} equipment choices, ` +
                `${level.routes.length} mountain routes and ` +
                `${level.routeComparisons} required route comparison` +
                `${level.routeComparisons === 1 ? "" : "s"} are active.`;
        }

        const curriculum = curriculumConfig[levelName];
        learningMission?.classList.remove("hidden");
        if (learningYearBand) learningYearBand.textContent = curriculum.years;
        if (learningObjective) learningObjective.textContent = curriculum.objective;
        if (successCriteria) {
            successCriteria.innerHTML = curriculum.success
                .map((item) => `<li>${item}</li>`)
                .join("");
        }
        if (learningKeywords) {
            learningKeywords.innerHTML = curriculum.keywords
                .map((item) => `<span>${item}</span>`)
                .join("");
        }
        if (learningEvidence) learningEvidence.textContent = curriculum.evidence;

        const questionLimit = levelName === "guided" ? 2 : levelName === "explorer" ? 3 : 4;
        quizFieldsets.forEach((fieldset, index) => {
            const active = index < questionLimit;
            fieldset.classList.toggle("hidden", !active);
            $$('input', fieldset).forEach((input) => {
                input.disabled = !active || !state.journalComplete;
                if (!active) input.checked = false;
            });
        });
        if (finalQuizInstructions) {
            finalQuizInstructions.textContent = `Answer ${questionLimit === 2 ? "two" : questionLimit === 3 ? "three" : "all four"} questions to move Expedition Two below the Death Zone.`;
        }

        configureLevel();
    }

    levelButtons.forEach((button) => {
        button.addEventListener("click", () => {
            selectLevel(button.dataset.levelChoice);
        });
    });

    /* =====================================================
       EQUIPMENT PACKING
       ===================================================== */

    const equipmentData = {
    oxygen: {
        name: "Oxygen cylinder",
        weight: 3,
        essential: true,
        image:
            "../images/everest-assets/equipment-oxygen.png"
    },

    radio: {
        name: "Emergency radio",
        weight: 1,
        essential: true,
        image:
            "../images/everest-assets/equipment-radio.png"
    },

    "first-aid": {
        name: "First-aid kit",
        weight: 2,
        essential: true,
        image:
            "../images/everest-assets/equipment-first-aid.png"
    },

    crampons: {
        name: "Crampons",
        weight: 2,
        essential: true,
        image:
            "../images/everest-assets/equipment-crampons.png"
    },

    "warm-layer": {
        name: "Insulated clothing",
        weight: 2,
        essential: true,
        image:
            "../images/everest-assets/equipment-clothing.png"
    },

    water: {
        name: "Water supply",
        weight: 2,
        essential: true,
        image:
            "../images/everest-assets/equipment-water.png"
    },

    rope: {
    name: "Spare rope coil",
    weight: 4,
    essential: false,
        image:
            "../images/everest-assets/equipment-rope.png"
    },

    camera: {
        name: "Heavy camera",
        weight: 4,
        essential: false,
        image:
            "../images/everest-assets/equipment-camera.png"
    },

    flag: {
        name: "Souvenir flag",
        weight: 1,
        essential: false,
        image:
            "../images/everest-assets/equipment-flag.png"
    },

    stove: {
        name: "Large stove",
        weight: 5,
        essential: false,
        image:
            "../images/everest-assets/equipment-stove.png"
    },

    souvenir: {
        name: "Rock collection",
        weight: 4,
        essential: false,
        image:
            "../images/everest-assets/equipment-rocks.png"
    }
};

function configureLevel() {
    const config = getLevel();

    if (!config) {
        return;
    }

    equipmentCards.forEach((card) => {
        const active = config.equipment.includes(
            card.dataset.equipment
        );

        card.classList.toggle("hidden", !active);
        card.disabled = !active;
    });

    climberCards.forEach((card) => {
        card.classList.toggle(
            "hidden",
            !config.climbers.includes(
                card.dataset.climberCard
            )
        );
    });

    matchCards.forEach((card) => {
        card.classList.toggle(
            "hidden",
            !config.climbers.includes(
                card.dataset.matchCard
            )
        );
    });

    matchDropzones.forEach((zone) => {
        zone.classList.toggle(
            "hidden",
            !config.climbers.includes(
                zone.dataset.matchDropzone
            )
        );
    });

    routeMarkers.forEach((marker) => {
        const active = config.routes.includes(
            marker.dataset.route
        );

        marker.classList.toggle("hidden", !active);
        marker.disabled = !active;
    });

    routePaths.forEach((path) => {
        path.classList.toggle(
            "hidden",
            !config.routes.includes(
                path.dataset.routePath
            )
        );
    });

    rankCards.forEach((card) => {
        card.classList.toggle(
            "hidden",
            !config.stormActions.includes(
                card.dataset.rankCard
            )
        );
    });

    rankSlots.forEach((slot, index) => {
        slot.classList.toggle(
            "hidden",
            index >= config.stormActions.length
        );
    });

    configureJournal();
    resetEquipment();

    shuffleChildren(equipmentGrid);
    shuffleMedicalActions();
    shuffleChildren(decisionBank);

    setFeedback(
        equipmentFeedback,
        `${config.name} selected. Choose essential equipment without exceeding ${config.maximumWeight} kg.`,
        "info"
    );
}

function calculateWeight() {
    return state.packedItems.reduce(
        (total, item) => {
            const equipment = equipmentData[item];

            return equipment
                ? total + equipment.weight
                : total;
        },
        0
    );
}

function removePackedEquipment(item) {
    if (
        !item ||
        state.packComplete ||
        !state.packedItems.includes(item)
    ) {
        return;
    }

    state.packedItems =
        state.packedItems.filter(
            (packedItem) => packedItem !== item
        );

    renderBackpack();

    setFeedback(
        equipmentFeedback,
        `${equipmentData[item].name} removed from the backpack.`,
        "info"
    );
}

function renderBackpack() {
    const config = getLevel();

    if (!config) {
        return;
    }

    const weight = calculateWeight();

    if (packedItems) {
        if (state.packedItems.length === 0) {
            packedItems.innerHTML = "";
        } else {
            packedItems.innerHTML =
                state.packedItems
                    .map((item) => {
                        const equipment =
                            equipmentData[item];

                        if (!equipment) {
                            return "";
                        }

                        return `
                            <button
                                class="packed-item"
                                type="button"
                                data-remove-packed="${item}"
                                aria-label="Remove ${equipment.name} from backpack"
                                title="Remove ${equipment.name}"
                            >
                                <img
                                    src="${equipment.image}"
                                    alt=""
                                    draggable="false"
                                >

                                <span class="packed-item-label">
                                    Remove ${equipment.name}
                                </span>
                            </button>
                        `;
                    })
                    .join("");
        }
    }

    const emptyMessage =
        $("#backpackEmptyMessage");

    if (emptyMessage) {
        emptyMessage.classList.toggle(
            "hidden",
            state.packedItems.length > 0
        );
    }

    if (packedWeight) {
        packedWeight.textContent =
            `${weight} / ${config.maximumWeight} kg`;
    }

    if (weightMeter) {
        const percentage =
            (weight / config.maximumWeight) * 100;

        const visiblePercentage = Math.min(
            100,
            percentage
        );

        const meterFill = $("i", weightMeter);

        if (meterFill) {
            meterFill.style.width =
                `${visiblePercentage}%`;
        }

        weightMeter.classList.toggle(
            "is-warning",
            percentage >= 80 &&
            percentage <= 100
        );

        weightMeter.classList.toggle(
            "is-over",
            percentage > 100
        );
    }

    equipmentCards.forEach((card) => {
        const item =
            card.dataset.equipment;

        card.classList.toggle(
            "is-used",
            state.packedItems.includes(item)
        );

        card.classList.remove("is-selected");

        if (
            state.packComplete ||
            card.classList.contains("hidden")
        ) {
            card.disabled = true;
        } else {
            card.disabled = false;
        }
    });

    state.selectedEquipment = "";

    if (removeLastItemButton) {
        removeLastItemButton.disabled =
            state.packedItems.length === 0 ||
            state.packComplete;
    }

    if (confirmEquipmentButton) {
        confirmEquipmentButton.disabled =
            state.packedItems.length === 0 ||
            state.packComplete;
    }
}

packedItems?.addEventListener(
    "click",
    (event) => {
        const removeButton =
            event.target.closest(
                "[data-remove-packed]"
            );

        if (!removeButton) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        removePackedEquipment(
            removeButton.dataset.removePacked
        );
    }
);

    function addEquipment(item) {
        const config = getLevel();

        if (
            !config ||
            !config.equipment.includes(item) ||
            state.packedItems.includes(item) ||
            state.packComplete
        ) {
            return;
        }

        state.packedItems.push(item);
        renderBackpack();

        const weight = calculateWeight();

        setFeedback(
            equipmentFeedback,
            weight > config.maximumWeight
                ? `Your backpack weighs ${weight} kg and is too heavy. Remove something before confirming.`
                : `${equipmentData[item].name} added. Your backpack now weighs ${weight} kg.`,
            weight > config.maximumWeight
                ? "error"
                : "info"
        );
    }

        let draggedEquipment = "";

equipmentCards.forEach((card) => {
    card.setAttribute("draggable", "true");

    card.addEventListener("click", () => {
        if (
            card.disabled ||
            card.classList.contains("is-used") ||
            card.classList.contains("hidden") ||
            state.packComplete
        ) {
            return;
        }

        state.selectedEquipment =
            card.dataset.equipment;

        equipmentCards.forEach((other) => {
            other.classList.toggle(
                "is-selected",
                other === card
            );
        });

        setFeedback(
            equipmentFeedback,
            `${equipmentData[state.selectedEquipment].name} selected. Drag it into the backpack or click the backpack to pack it.`,
            "info"
        );
    });

    card.addEventListener(
        "dragstart",
        (event) => {
            if (
                card.disabled ||
                card.classList.contains("is-used") ||
                card.classList.contains("hidden") ||
                state.packComplete
            ) {
                event.preventDefault();
                return;
            }

            draggedEquipment =
                card.dataset.equipment;

            state.selectedEquipment =
                draggedEquipment;

            card.classList.add("is-dragging");

            event.dataTransfer.effectAllowed =
                "move";

            event.dataTransfer.setData(
                "text/plain",
                draggedEquipment
            );

            event.dataTransfer.setData(
                "application/x-geoquest-equipment",
                draggedEquipment
            );

            equipmentCards.forEach((other) => {
                other.classList.toggle(
                    "is-selected",
                    other === card
                );
            });

            setFeedback(
                equipmentFeedback,
                `${equipmentData[draggedEquipment].name} selected. Drop it inside the open backpack.`,
                "info"
            );
        }
    );

    card.addEventListener(
        "dragend",
        () => {
            card.classList.remove("is-dragging");

            backpackDropzone?.classList.remove(
                "is-target"
            );

            draggedEquipment = "";
        }
    );
});

backpackDropzone?.addEventListener(
    "click",
    (event) => {
        if (
            event.target.closest(
                "[data-remove-packed]"
            )
        ) {
            return;
        }

        if (state.selectedEquipment) {
            addEquipment(
                state.selectedEquipment
            );
        }
    }
);

backpackDropzone?.addEventListener(
    "dragenter",
    (event) => {
        event.preventDefault();

        if (
            draggedEquipment ||
            state.selectedEquipment
        ) {
            backpackDropzone.classList.add(
                "is-target"
            );
        }
    }
);

backpackDropzone?.addEventListener(
    "dragover",
    (event) => {
        event.preventDefault();

        event.dataTransfer.dropEffect =
            "move";

        if (
            draggedEquipment ||
            state.selectedEquipment
        ) {
            backpackDropzone.classList.add(
                "is-target"
            );
        }
    }
);

backpackDropzone?.addEventListener(
    "dragleave",
    (event) => {
        if (
            !backpackDropzone.contains(
                event.relatedTarget
            )
        ) {
            backpackDropzone.classList.remove(
                "is-target"
            );
        }
    }
);

backpackDropzone?.addEventListener(
    "drop",
    (event) => {
        event.preventDefault();
        event.stopPropagation();

        backpackDropzone.classList.remove(
            "is-target"
        );

        const transferredEquipment =
            event.dataTransfer.getData(
                "application/x-geoquest-equipment"
            ) ||
            event.dataTransfer.getData(
                "text/plain"
            );

        const equipmentToAdd =
            transferredEquipment ||
            draggedEquipment ||
            state.selectedEquipment;

        if (
            equipmentToAdd &&
            equipmentData[equipmentToAdd]
        ) {
            addEquipment(equipmentToAdd);
        }

        draggedEquipment = "";
    }
);

/*
   Capture equipment drops before the browser
   or another element can interrupt them.
*/

document.addEventListener(
    "dragover",
    (event) => {
        /*
           Scroll the page when equipment is dragged
           near the top or bottom of the screen.
        */

        if (draggedEquipment) {
    event.preventDefault();

    const scrollZone = 180;
    const scrollSpeed = 35;
    const pointerPosition = event.clientY;

    if (pointerPosition <= scrollZone) {
        window.scrollTo(
            window.scrollX,
            window.scrollY - scrollSpeed
        );
    } else if (
        pointerPosition >=
        window.innerHeight - scrollZone
    ) {
        window.scrollTo(
            window.scrollX,
            window.scrollY + scrollSpeed
        );
    }
}

        const dropTarget =
            event.target.closest?.(
                "#backpackDropzone"
            );

        if (!dropTarget) {
            return;
        }

        event.preventDefault();

        if (event.dataTransfer) {
            event.dataTransfer.dropEffect =
                "move";
        }

        backpackDropzone.classList.add(
            "is-target"
        );
    },
    true
);

document.addEventListener(
    "drop",
    (event) => {
        const dropTarget =
            event.target.closest?.(
                "#backpackDropzone"
            );

        if (!dropTarget) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        backpackDropzone.classList.remove(
            "is-target"
        );

        const transferredItem =
            event.dataTransfer?.getData(
                "application/x-geoquest-equipment"
            ) ||
            event.dataTransfer?.getData(
                "text/plain"
            );

        const itemToPack =
            transferredItem ||
            draggedEquipment ||
            state.selectedEquipment;

        if (
            itemToPack &&
            equipmentData[itemToPack]
        ) {
            addEquipment(itemToPack);
        }
    },
    true
);

    removeLastItemButton?.addEventListener(
        "click",
        () => {
            if (
                state.packedItems.length === 0 ||
                state.packComplete
            ) {
                return;
            }

            const removed = state.packedItems.pop();

            renderBackpack();

            setFeedback(
                equipmentFeedback,
                `${equipmentData[removed].name} removed from the backpack.`,
                "info"
            );
        }
    );

    confirmEquipmentButton?.addEventListener(
        "click",
        () => {
            const config = getLevel();

            if (!config || state.packComplete) {
                return;
            }

            state.attempts.equipment += 1;

            if (equipmentAttempt) {
                equipmentAttempt.textContent =
                    `Attempt ${state.attempts.equipment}`;
            }

            const weight = calculateWeight();

            const missing = config.requiredEquipment.filter(
                (item) =>
                    !state.packedItems.includes(item)
            );

            const unnecessary =
                state.packedItems.filter(
                    (item) =>
                        !config.requiredEquipment.includes(item)
                );

            if (weight > config.maximumWeight) {
                setFeedback(
                    equipmentFeedback,
                    `The backpack is ${weight - config.maximumWeight} kg overweight. Remove non-essential equipment.`,
                    "error"
                );

                return;
            }

            if (missing.length > 0) {
                setFeedback(
                    equipmentFeedback,
                    `Your team is missing ${missing.length} essential item${missing.length === 1 ? "" : "s"}. Think about oxygen, communication, warmth, movement and emergency care.`,
                    "error"
                );

                return;
            }

            if (unnecessary.length > 0) {
                setFeedback(
                    equipmentFeedback,
                    "Your essential equipment is packed, but unnecessary weight will slow the team. Remove items that do not improve survival.",
                    "error"
                );

                return;
            }

            state.packComplete = true;

            equipmentCards.forEach((card) => {
                card.disabled = true;
            });

            confirmEquipmentButton.disabled = true;
            confirmEquipmentButton.textContent =
                "Backpack confirmed";

            setFeedback(
                equipmentFeedback,
                "Equipment confirmed. Your team has oxygen, warmth, water, navigation support and emergency supplies.",
                "success"
            );

            unlock(hotspotLock);

            window.setTimeout(() => {
                scrollToSection("death-zone");
            }, 650);
        }
    );

    function resetEquipment() {
        state.packedItems = [];
        state.selectedEquipment = "";
        state.packComplete = false;

        equipmentCards.forEach((card) => {
            card.classList.remove(
                "is-used",
                "is-selected"
            );
        });

        renderBackpack();
    }

    /* =====================================================
       DEATH ZONE HOTSPOTS
       ===================================================== */

    const hotspotData = {
        oxygen: {
            title: "Abandoned Oxygen Cylinder",
            text:
                "Supplementary oxygen helps climbers think and move more effectively at extreme altitude. An empty cylinder, however, becomes useless weight.",
            fact:
                "Low air pressure means fewer oxygen molecules enter the lungs with each breath."
        },
        tent: {
            title: "Abandoned High Camp",
            text:
                "Tents provide limited protection from wind, but remaining above 8,000 metres for too long allows exhaustion and cold to become more dangerous.",
            fact:
                "The Death Zone is too high for the human body to properly recover, even while resting."
        },
        climber: {
            title: "Confused Climber",
            text:
                "Confusion can prevent a climber from recognising danger or following a safe route. The team must descend together rather than leaving someone behind.",
            fact:
                "Poor judgement and loss of coordination can be signs that altitude is affecting the brain."
        },
        ridge: {
            title: "Exposed Summit Ridge",
            text:
                "A ridge may appear direct, but it offers little shelter from wind. Closely spaced contours also indicate very steep terrain.",
            fact:
                "The shortest route is not automatically the safest route."
        },
        cloud: {
            title: "Rising Storm Cloud",
            text:
                "Cloud moving upward can rapidly reduce visibility. Snow may hide tracks, crevasses and changes in slope.",
            fact:
                "Weather information can change a route decision even after an expedition has begun moving."
        }
    };

    hotspotButtons.forEach((button) => {
        button.addEventListener("click", () => {
            if (!state.packComplete) {
                return;
            }

            const hotspot = button.dataset.hotspot;
            const information = hotspotData[hotspot];

            hotspotButtons.forEach((other) => {
                other.classList.toggle(
                    "is-active",
                    other === button
                );
            });

            button.classList.add("is-visited");
            state.visitedHotspots.add(hotspot);

            if (hotspotTitle) {
                hotspotTitle.textContent =
                    information.title;
            }

            if (hotspotText) {
                hotspotText.textContent =
                    information.text;
            }

            if (hotspotFact) {
                hotspotFact.textContent =
                    information.fact;
            }

            updateHotspotProgress();
        });
    });

    function updateHotspotProgress() {
        const config = getLevel();

        if (!config) {
            return;
        }

        const visited = state.visitedHotspots.size;
        const required = config.hotspotRequirement;

        if (hotspotCount) {
            hotspotCount.textContent =
                `${Math.min(visited, required)} / ${required}`;
        }

        setProgress(
            hotspotBar,
            Math.min(visited, required),
            required
        );

        const complete = visited >= required;

        if (hotspotContinueButton) {
            hotspotContinueButton.disabled = !complete;
        }

        if (complete && !state.hotspotsComplete) {
            state.hotspotsComplete = true;

            setFeedback(
                $("#hotspotFeedback"),
                "Evidence collected. You now understand the main dangers of the Death Zone.",
                "success"
            );
        }
    }

    hotspotContinueButton?.addEventListener(
        "click",
        () => {
            if (!state.hotspotsComplete) {
                return;
            }

            unlock(medicalLock);
            scrollToSection("medical");
        }
    );

    /* =====================================================
       CLIMBER MATCHING
       ===================================================== */

    const medicalAnswers = {
        maya: "oxygen",
        wiremu: "warmth",
        sophie: "descend",
        daniel: "equipment"
    };

    function assignMatch(cardName, climberName) {
        const config = getLevel();

        if (
            !config ||
            !config.climbers.includes(climberName) ||
            !config.climbers.includes(cardName)
        ) {
            return;
        }

        Object.keys(state.medicalAssignments).forEach(
            (climber) => {
                if (
                    state.medicalAssignments[climber] ===
                    cardName
                ) {
                    delete state.medicalAssignments[climber];
                }
            }
        );

        state.medicalAssignments[climberName] =
            cardName;

        renderMedicalAssignments();
    }

    function renderMedicalAssignments() {
        const assignedCards = Object.values(
            state.medicalAssignments
        );

        matchCards.forEach((card) => {
            card.classList.toggle(
                "is-used",
                assignedCards.includes(
                    card.dataset.matchCard
                )
            );

            card.classList.remove("is-selected");
        });

        matchDropzones.forEach((zone) => {
            const climber =
                zone.dataset.matchDropzone;

            const assigned =
                state.medicalAssignments[climber];

            const answer = $(".match-answer", zone);

            if (answer) {
                const card = assigned
                    ? document.querySelector(
                          `[data-match-card="${assigned}"]`
                      )
                    : null;

                answer.textContent = card
                    ? card.dataset.actionLabel
                    : "Choose an action";
            }

            zone.classList.remove(
                "is-right",
                "is-wrong"
            );
        });

        state.selectedMatchCard = "";

        if (checkMedicalButton) {
            checkMedicalButton.disabled =
                assignedCards.length !==
                getLevel()?.climbers.length;
        }
    }

    matchCards.forEach((card) => {
        card.setAttribute("draggable", "true");

        card.addEventListener("click", () => {
            if (
                card.classList.contains("is-used") ||
                card.classList.contains("hidden")
            ) {
                return;
            }

            state.selectedMatchCard =
                card.dataset.matchCard;

            matchCards.forEach((other) => {
                other.classList.toggle(
                    "is-selected",
                    other === card
                );
            });

            setFeedback(
                medicalFeedback,
                "Action selected. Now choose the climber who needs it.",
                "info"
            );
        });

        card.addEventListener("dragstart", (event) => {
            state.selectedMatchCard =
                card.dataset.matchCard;

            event.dataTransfer.setData(
                "text/plain",
                state.selectedMatchCard
            );
        });
    });

    matchDropzones.forEach((zone) => {
        zone.addEventListener("click", () => {
            if (state.selectedMatchCard) {
                assignMatch(
                    state.selectedMatchCard,
                    zone.dataset.matchDropzone
                );
            }
        });

        zone.addEventListener("dragover", (event) => {
            event.preventDefault();
            zone.classList.add("is-target");
        });

        zone.addEventListener("dragleave", () => {
            zone.classList.remove("is-target");
        });

        zone.addEventListener("drop", (event) => {
            event.preventDefault();
            zone.classList.remove("is-target");

            assignMatch(
                event.dataTransfer.getData("text/plain"),
                zone.dataset.matchDropzone
            );
        });
    });

    checkMedicalButton?.addEventListener(
        "click",
        () => {
            const config = getLevel();

            if (!config) {
                return;
            }

            const signature = JSON.stringify(
                state.medicalAssignments
            );

            if (
                !requireChangedAnswer(
                    signature,
                    state.previousAnswers.medical,
                    medicalFeedback
                )
            ) {
                return;
            }

            state.previousAnswers.medical = signature;
            state.attempts.medical += 1;

            if (medicalAttempt) {
                medicalAttempt.textContent =
                    `Attempt ${state.attempts.medical}`;
            }

            let correct = 0;

            matchDropzones.forEach((zone) => {
                if (zone.classList.contains("hidden")) {
                    return;
                }

                const climber =
                    zone.dataset.matchDropzone;

                const cardName =
                    state.medicalAssignments[climber];

                const card = document.querySelector(
                    `[data-match-card="${cardName}"]`
                );

                const right =
                    card?.dataset.action ===
                    medicalAnswers[climber];

                zone.classList.toggle(
                    "is-right",
                    right
                );

                zone.classList.toggle(
                    "is-wrong",
                    !right
                );

                if (right) {
                    correct += 1;
                }
            });

            if (correct !== config.climbers.length) {
                setFeedback(
                    medicalFeedback,
                    `${correct} of ${config.climbers.length} actions are correct. Re-read each climber's condition before trying again.`,
                    "error"
                );

                return;
            }

            state.medicalComplete = true;
            checkMedicalButton.disabled = true;
            resetMedicalButton.disabled = true;

            setFeedback(
                medicalFeedback,
                "Medical priorities confirmed. The most confused climber must descend with support immediately.",
                "success"
            );

            unlock(contourLock);

            window.setTimeout(() => {
                scrollToSection("contours");
            }, 650);
        }
    );

    resetMedicalButton?.addEventListener(
        "click",
        () => {
            state.medicalAssignments = {};
            state.previousAnswers.medical = "";
            renderMedicalAssignments();
            shuffleMedicalActions();

            setFeedback(
                medicalFeedback,
                "Actions cleared and reshuffled.",
                "info"
            );
        }
    );

    /* =====================================================
       CONTOUR CHALLENGE
       ===================================================== */

    let selectedSlopeAnswer = "";

    slopeOptions.forEach((option) => {
        option.addEventListener("click", () => {
            if (state.contourComplete) {
                return;
            }

            selectedSlopeAnswer =
                option.dataset.slopeAnswer;

            slopeOptions.forEach((other) => {
                other.classList.toggle(
                    "is-selected",
                    other === option
                );

                other.classList.remove(
                    "is-right",
                    "is-wrong"
                );
            });

            if (checkContourButton) {
                checkContourButton.disabled = false;
            }
        });
    });

    checkContourButton?.addEventListener(
        "click",
        () => {
            if (!selectedSlopeAnswer) {
                return;
            }

            if (
                !requireChangedAnswer(
                    selectedSlopeAnswer,
                    state.previousAnswers.contour,
                    contourFeedback
                )
            ) {
                return;
            }

            state.previousAnswers.contour =
                selectedSlopeAnswer;

            state.attempts.contour += 1;

            if (contourAttempt) {
                contourAttempt.textContent =
                    `Attempt ${state.attempts.contour}`;
            }

            const correct =
                selectedSlopeAnswer === "steep";

            slopeOptions.forEach((option) => {
                if (
                    option.dataset.slopeAnswer ===
                    selectedSlopeAnswer
                ) {
                    option.classList.add(
                        correct
                            ? "is-right"
                            : "is-wrong"
                    );
                }
            });

            if (!correct) {
                setFeedback(
                    contourFeedback,
                    "Not quite. Look for the diagram where the contour lines are packed most closely together.",
                    "error"
                );

                return;
            }

            state.contourComplete = true;
            checkContourButton.disabled = true;

            setFeedback(
                contourFeedback,
                "Correct. Closely spaced contour lines show that elevation changes rapidly over a short distance.",
                "success"
            );

            checkContourTrainingComplete();
        }
    );

    /* =====================================================
       EXPEDITION PERMIT
       ===================================================== */

    permitSelects.forEach((select) => {
        shuffleSelectOptions(select);
    });

    permitForm?.addEventListener("submit", (event) => {
        event.preventDefault();

        const answers = permitSelects.map(
            (select) => select.value
        );

        if (answers.some((answer) => !answer)) {
            setFeedback(
                permitFeedback,
                "Complete every dropdown before submitting your permit.",
                "error"
            );

            return;
        }

        const signature = answers.join("|");

        if (
            !requireChangedAnswer(
                signature,
                state.previousAnswers.permit,
                permitFeedback
            )
        ) {
            return;
        }

        state.previousAnswers.permit = signature;
        state.attempts.permit += 1;

        if (permitAttempt) {
            permitAttempt.textContent =
                `Attempt ${state.attempts.permit}`;
        }

        const correctAnswers = [
            "7950",
            "899",
            "steep",
            "gentle"
        ];

        const correct = answers.every(
            (answer, index) =>
                answer === correctAnswers[index]
        );

        if (!correct) {
            setFeedback(
                permitFeedback,
                "Permit not approved. Recheck Camp Four's elevation, subtract it from the summit height and review contour spacing.",
                "error"
            );

            return;
        }

        state.permitComplete = true;

        permitSelects.forEach((select) => {
            select.disabled = true;
        });

        permitForm.querySelector(
            'button[type="submit"]'
        ).disabled = true;

        permitStamp?.classList.add("is-visible");

        setFeedback(
            permitFeedback,
            "Mountain navigation permit approved.",
            "success"
        );

        checkContourTrainingComplete();
    });

    function checkContourTrainingComplete() {
        if (
            !state.contourComplete ||
            !state.permitComplete
        ) {
            return;
        }

        unlock(routeLock);

        window.setTimeout(() => {
            scrollToSection("routes");
        }, 650);
    }

    /* =====================================================
       ROUTE ANALYSIS
       ===================================================== */

    const routeData = {
        A: {
            name: "Knife-Edge Ridge",
            distance: "2.8 km",
            elevation: "400 m descent",
            slope: "very-steep",
            hazard: "exposure",
            advantage: "shortest",
            description:
                "The shortest descent, but the contours are tightly packed and the ridge is fully exposed to wind.",
            contradiction:
                "The short distance is attractive, but the steep exposed ridge becomes extremely dangerous during the storm."
        },
        B: {
            name: "Western Traverse",
            distance: "4.5 km",
            elevation: "400 m descent",
            slope: "gentle",
            hazard: "distance",
            advantage: "visibility",
            description:
                "A longer traverse with wider contour spacing, gentler terrain and clearer navigation.",
            contradiction:
                ""
        },
        C: {
            name: "Khumbu Icefall",
            distance: "3.1 km",
            elevation: "430 m descent",
            slope: "mixed",
            hazard: "icefall",
            advantage: "rapid-descent",
            description:
                "The team can lose elevation quickly, but unstable ice and hidden crevasses make the route unpredictable.",
            contradiction:
                "Rapid descent does not outweigh the danger of unstable ice and hidden crevasses."
        },
        D: {
            name: "Whiteout Basin",
            distance: "3.8 km",
            elevation: "390 m descent",
            slope: "gentle",
            hazard: "whiteout",
            advantage: "shelter",
            description:
                "The basin offers shelter from wind, but heavy snow and poor visibility make navigation difficult.",
            contradiction:
                "The basin is sheltered, but the approaching whiteout could hide the route completely."
        },
        E: {
            name: "Eastern Face",
            distance: "2.6 km",
            elevation: "450 m descent",
            slope: "very-steep",
            hazard: "fall",
            advantage: "direct",
            description:
                "A direct descent across extremely steep contours with a severe fall risk.",
            contradiction:
                "The Eastern Face is direct but its tightly packed contours show dangerously steep terrain."
        }
    };

    function selectRoute(route) {
        const config = getLevel();

        if (
            !config ||
            !config.routes.includes(route) ||
            state.routeComplete
        ) {
            return;
        }

        state.selectedRoute = route;
        const data = routeData[route];

        routeMarkers.forEach((marker) => {
            marker.classList.toggle(
                "is-selected",
                marker.dataset.route === route
            );
        });

        routePaths.forEach((path) => {
            path.style.opacity =
                path.dataset.routePath === route
                    ? "1"
                    : "0.2";
        });

        if (routeSummary) {
            routeSummary.style.setProperty(
                "--route-colour",
                `var(--route-${route.toLowerCase()}, var(--ice-blue))`
            );

            routeSummary.innerHTML = `
                <h4>Route ${route}: ${data.name}</h4>
                <p>${data.description}</p>

                <div class="route-stats">
                    <div class="route-stat">
                        <span>Distance</span>
                        <strong>${data.distance}</strong>
                    </div>

                    <div class="route-stat">
                        <span>Elevation</span>
                        <strong>${data.elevation}</strong>
                    </div>
                </div>
            `;
        }

        [routeSlope, routeHazard, routeAdvantage].forEach(
            (field) => {
                field.disabled = false;
                field.value = "";
                shuffleSelectOptions(field);
            }
        );

        analyseRouteButton.disabled = false;
        lockRouteButton.disabled = true;

        setFeedback(
            routeFeedback,
            `Route ${route} selected. Complete its evidence dossier before analysing it.`,
            "info"
        );
    }

    routeMarkers.forEach((marker) => {
        marker.addEventListener("click", () => {
            selectRoute(marker.dataset.route);
        });
    });

    analyseRouteButton?.addEventListener(
        "click",
        () => {
            if (!state.selectedRoute) {
                return;
            }

            const values = [
                routeSlope.value,
                routeHazard.value,
                routeAdvantage.value
            ];

            if (values.some((value) => !value)) {
                setFeedback(
                    routeFeedback,
                    "Complete all three parts of the route dossier.",
                    "error"
                );

                return;
            }

            const signature =
                `${state.selectedRoute}|${values.join("|")}`;

            if (
                !requireChangedAnswer(
                    signature,
                    state.previousAnswers.route,
                    routeFeedback
                )
            ) {
                return;
            }

            state.previousAnswers.route = signature;
            state.attempts.route += 1;

            if (routeAttempt) {
                routeAttempt.textContent =
                    `Attempt ${state.attempts.route}`;
            }

            const data =
                routeData[state.selectedRoute];

            const dossierCorrect =
                routeSlope.value === data.slope &&
                routeHazard.value === data.hazard &&
                routeAdvantage.value === data.advantage;

            if (!dossierCorrect) {
                setFeedback(
                    routeFeedback,
                    "The dossier does not match the map evidence. Recheck contour spacing, route description and hazard information.",
                    "error"
                );

                return;
            }

            state.analysedRoutes.add(
                state.selectedRoute
            );

            updateRouteComparison();

            if (state.selectedRoute === "B") {
                state.successfulRoutes.add("B");

                setFeedback(
                    routeFeedback,
                    "Route B has strong safety evidence. Compare the required number of routes before locking in your decision.",
                    "success"
                );
            } else {
                setFeedback(
                    routeFeedback,
                    data.contradiction,
                    "error"
                );
            }

            updateRouteLock();
        }
    );

    function updateRouteComparison() {
        const config = getLevel();

        if (!config) {
            return;
        }

        const analysed =
            state.analysedRoutes.size;

        if (routeComparisonCount) {
            routeComparisonCount.textContent =
                `${Math.min(
                    analysed,
                    config.routeComparisons
                )} / ${config.routeComparisons}`;
        }

        setProgress(
            routeComparisonBar,
            Math.min(
                analysed,
                config.routeComparisons
            ),
            config.routeComparisons
        );
    }

    function updateRouteLock() {
        const config = getLevel();

        if (!config || !lockRouteButton) {
            return;
        }

        lockRouteButton.disabled = !(
            state.selectedRoute === "B" &&
            state.successfulRoutes.has("B") &&
            state.analysedRoutes.size >=
                config.routeComparisons
        );
    }

    lockRouteButton?.addEventListener("click", () => {
        if (
            lockRouteButton.disabled ||
            state.selectedRoute !== "B"
        ) {
            return;
        }

        state.routeComplete = true;

        routeMarkers.forEach((marker) => {
            marker.disabled = true;
        });

        analyseRouteButton.disabled = true;
        lockRouteButton.disabled = true;
        lockRouteButton.textContent =
            "Western Traverse confirmed";

        setFeedback(
            routeFeedback,
            "Route B confirmed. Its gentler slope and clearer visibility outweigh the disadvantage of its longer distance.",
            "success"
        );

        unlock(stormLock);

        window.setTimeout(() => {
            scrollToSection("storm");
        }, 650);
    });

    /* =====================================================
       STORM DECISION RANKING
       ===================================================== */

    const stormOrder = {
        "oxygen-descend": 1,
        "stay-together": 2,
        "shortest-route": 3,
        "split-team": 4,
        wait: 5
    };

    function assignRank(cardName, slotNumber) {
        const config = getLevel();

        if (
            !config ||
            !config.stormActions.includes(cardName)
        ) {
            return;
        }

        Object.keys(state.stormAssignments).forEach(
            (slot) => {
                if (
                    state.stormAssignments[slot] ===
                    cardName
                ) {
                    delete state.stormAssignments[slot];
                }
            }
        );

        state.stormAssignments[slotNumber] =
            cardName;

        renderStormRanking();
    }

    function renderStormRanking() {
        const used = Object.values(
            state.stormAssignments
        );

        rankCards.forEach((card) => {
            card.classList.toggle(
                "is-used",
                used.includes(card.dataset.rankCard)
            );

            card.classList.remove("is-selected");
        });

        rankSlots.forEach((slot) => {
            if (slot.classList.contains("hidden")) {
                return;
            }

            const assigned =
                state.stormAssignments[
                    slot.dataset.rankSlot
                ];

            const answer = $(".rank-answer", slot);
            const card = assigned
                ? document.querySelector(
                      `[data-rank-card="${assigned}"]`
                  )
                : null;

            if (answer) {
                answer.textContent = card
                    ? card.dataset.rankLabel
                    : "Choose a decision";
            }

            slot.classList.remove(
                "is-right",
                "is-wrong"
            );
        });

        state.selectedRankCard = "";

        const required =
            getLevel()?.stormActions.length || 0;

        checkStormButton.disabled =
            used.length !== required;
    }

    rankCards.forEach((card) => {
        card.setAttribute("draggable", "true");

        card.addEventListener("click", () => {
            if (
                card.classList.contains("is-used") ||
                card.classList.contains("hidden")
            ) {
                return;
            }

            state.selectedRankCard =
                card.dataset.rankCard;

            rankCards.forEach((other) => {
                other.classList.toggle(
                    "is-selected",
                    other === card
                );
            });
        });

        card.addEventListener("dragstart", (event) => {
            state.selectedRankCard =
                card.dataset.rankCard;

            event.dataTransfer.setData(
                "text/plain",
                state.selectedRankCard
            );
        });
    });

    rankSlots.forEach((slot) => {
        slot.addEventListener("click", () => {
            if (state.selectedRankCard) {
                assignRank(
                    state.selectedRankCard,
                    slot.dataset.rankSlot
                );
            }
        });

        slot.addEventListener("dragover", (event) => {
            event.preventDefault();
            slot.classList.add("is-target");
        });

        slot.addEventListener("dragleave", () => {
            slot.classList.remove("is-target");
        });

        slot.addEventListener("drop", (event) => {
            event.preventDefault();
            slot.classList.remove("is-target");

            assignRank(
                event.dataTransfer.getData("text/plain"),
                slot.dataset.rankSlot
            );
        });
    });

    checkStormButton?.addEventListener(
        "click",
        () => {
            const config = getLevel();

            if (!config) {
                return;
            }

            const signature = JSON.stringify(
                state.stormAssignments
            );

            if (
                !requireChangedAnswer(
                    signature,
                    state.previousAnswers.storm,
                    stormFeedback
                )
            ) {
                return;
            }

            state.previousAnswers.storm = signature;
            state.attempts.storm += 1;

            if (stormAttempt) {
                stormAttempt.textContent =
                    `Attempt ${state.attempts.storm}`;
            }

            const sortedActions = [...config.stormActions]
                .sort(
                    (a, b) =>
                        stormOrder[a] - stormOrder[b]
                );

            let correct = 0;

            rankSlots.forEach((slot, index) => {
                if (slot.classList.contains("hidden")) {
                    return;
                }

                const assigned =
                    state.stormAssignments[
                        slot.dataset.rankSlot
                    ];

                const right =
                    assigned === sortedActions[index];

                slot.classList.toggle(
                    "is-right",
                    right
                );

                slot.classList.toggle(
                    "is-wrong",
                    !right
                );

                if (right) {
                    correct += 1;
                }
            });

            if (correct !== config.stormActions.length) {
                setFeedback(
                    stormFeedback,
                    `${correct} of ${config.stormActions.length} decisions are correctly ranked. Prioritise oxygen, descent and keeping the team together.`,
                    "error"
                );

                return;
            }

            state.stormComplete = true;
            checkStormButton.disabled = true;
            resetStormButton.disabled = true;

            setFeedback(
                stormFeedback,
                "Emergency response confirmed. The team will use oxygen, stay together and descend immediately.",
                "success"
            );

            unlock(oxygenLock);

            window.setTimeout(() => {
                scrollToSection("oxygen");
            }, 650);
        }
    );

    resetStormButton?.addEventListener(
        "click",
        () => {
            state.stormAssignments = {};
            state.previousAnswers.storm = "";
            renderStormRanking();
            shuffleChildren(decisionBank);

            setFeedback(
                stormFeedback,
                "Decisions cleared and reshuffled.",
                "info"
            );
        }
    );

    /* =====================================================
       OXYGEN ALLOCATION
       ===================================================== */

    const totalOxygen = 5;

    function renderOxygen() {
        const used = Object.values(
            state.oxygenAllocation
        ).reduce(
            (total, amount) => total + amount,
            0
        );

        const remaining = totalOxygen - used;

        if (oxygenRemaining) {
            oxygenRemaining.textContent =
                `${remaining} remaining`;
        }

        $$(".oxygen-cylinder", oxygenCylinders)
            .forEach((cylinder, index) => {
                cylinder.classList.toggle(
                    "is-used",
                    index >= remaining
                );
            });

        oxygenCards.forEach((card) => {
            const climber =
                card.dataset.oxygenClimber;

            const amount = $(
                "[data-oxygen-value]",
                card
            );

            if (amount) {
                amount.textContent =
                    state.oxygenAllocation[climber];
            }

            card.classList.remove(
                "is-right",
                "is-wrong"
            );
        });

        checkOxygenButton.disabled =
            remaining !== 0;
    }

    $$("[data-oxygen-change]").forEach((button) => {
        button.addEventListener("click", () => {
            const climber =
                button.dataset.oxygenClimber;

            const change = Number(
                button.dataset.oxygenChange
            );

            const used = Object.values(
                state.oxygenAllocation
            ).reduce(
                (total, amount) => total + amount,
                0
            );

            const next =
                state.oxygenAllocation[climber] +
                change;

            if (
                next < 0 ||
                next > 3 ||
                (change > 0 && used >= totalOxygen) ||
                state.oxygenComplete
            ) {
                return;
            }

            state.oxygenAllocation[climber] =
                next;

            renderOxygen();
        });
    });

    checkOxygenButton?.addEventListener(
        "click",
        () => {
            const config = getLevel();

            if (!config) {
                return;
            }

            const signature = JSON.stringify(
                state.oxygenAllocation
            );

            if (
                !requireChangedAnswer(
                    signature,
                    state.previousAnswers.oxygen,
                    oxygenFeedback
                )
            ) {
                return;
            }

            state.previousAnswers.oxygen = signature;
            state.attempts.oxygen += 1;

            if (oxygenAttempt) {
                oxygenAttempt.textContent =
                    `Attempt ${state.attempts.oxygen}`;
            }

            let correct = true;

            oxygenCards.forEach((card) => {
                const climber =
                    card.dataset.oxygenClimber;

                const right =
                    state.oxygenAllocation[climber] ===
                    config.oxygenTarget[climber];

                card.classList.toggle(
                    "is-right",
                    right
                );

                card.classList.toggle(
                    "is-wrong",
                    !right
                );

                if (!right) {
                    correct = false;
                }
            });

            if (!correct) {
                setFeedback(
                    oxygenFeedback,
                    "Reconsider the priorities. Confusion and severe oxygen shortage require the greatest support, while the strongest climber may not need a cylinder.",
                    "error"
                );

                return;
            }

            state.oxygenComplete = true;
            checkOxygenButton.disabled = true;
            resetOxygenButton.disabled = true;

            setFeedback(
                oxygenFeedback,
                "Oxygen allocated successfully. The most vulnerable climbers have enough support to begin descending.",
                "success"
            );

            unlock(journalLock);

            window.setTimeout(() => {
                scrollToSection("journal");
            }, 650);
        }
    );

    resetOxygenButton?.addEventListener(
        "click",
        () => {
            state.oxygenAllocation = {
                maya: 0,
                wiremu: 0,
                sophie: 0,
                daniel: 0
            };

            state.previousAnswers.oxygen = "";
            renderOxygen();

            setFeedback(
                oxygenFeedback,
                "All oxygen cylinders returned to the supply.",
                "info"
            );
        }
    );

    /* =====================================================
       FIELD JOURNAL
       ===================================================== */

    function configureJournal() {
        const config = getLevel();

        if (!config) {
            return;
        }

        if (journalLevelCopy) {
            journalLevelCopy.textContent =
                config.journalCopy;
        }

        if (journalTaskTitle) {
            journalTaskTitle.textContent =
                config.journalTitle;
        }

        if (journalInstructions) {
            journalInstructions.innerHTML =
                config.journalInstructions;
        }

        if (exampleDialogTitle) {
            exampleDialogTitle.textContent =
                `${config.name} practice example`;
        }

        if (exampleContent) {
            exampleContent.innerHTML =
                config.bookExample;
        }
    }

    function updateJournalProgress() {
        const checked = journalChecks.filter(
            (check) => check.checked
        ).length;

        setProgress(
            journalProgress,
            checked,
            journalChecks.length
        );

        journalCompleteButton.disabled =
            checked !== journalChecks.length;
    }

    journalChecks.forEach((check) => {
        check.addEventListener(
            "change",
            updateJournalProgress
        );
    });

    journalCompleteButton?.addEventListener(
        "click",
        () => {
            if (journalCompleteButton.disabled) {
                return;
            }

            state.journalComplete = true;
            journalCompleteButton.disabled = true;
            journalCompleteButton.textContent =
                "Field report recorded";

            setQuizEnabled(true);
            scrollToSection("finish");
        }
    );

    openExampleButton?.addEventListener(
        "click",
        () => {
            configureJournal();
            exampleDialog?.showModal();
        }
    );

    closeExampleButton?.addEventListener(
        "click",
        () => {
            exampleDialog?.close();
        }
    );

    exampleDialog?.addEventListener(
        "click",
        (event) => {
            if (event.target === exampleDialog) {
                exampleDialog.close();
            }
        }
    );

    /* =====================================================
       FINAL QUIZ
       ===================================================== */

    function setQuizEnabled(enabled) {
        finalQuiz
            ?.querySelectorAll("input, button")
            .forEach((control) => {
                control.disabled = !enabled;
            });

        const questionLimit = state.level === "guided" ? 2 : state.level === "explorer" ? 3 : 4;
        quizFieldsets.forEach((fieldset, index) => {
            const active = index < questionLimit;
            fieldset.classList.toggle("hidden", !active);
            $$('input', fieldset).forEach((input) => {
                input.disabled = !enabled || !active;
            });
        });

        setFeedback(
            quizFeedback,
            enabled
                ? "Final descent check unlocked."
                : "Complete the expedition and field journal to unlock the final check.",
            enabled ? "success" : "info"
        );
    }

    function shuffleQuizAnswers() {
        $$(".quiz-options", finalQuiz).forEach(
            (container) => {
                shuffleChildren(container);
            }
        );
    }

    finalQuiz?.addEventListener(
        "submit",
        (event) => {
            event.preventDefault();

            if (!state.journalComplete) {
                return;
            }

            const formData =
                new FormData(finalQuiz);

            const answers = [
                formData.get("q1"),
                formData.get("q2"),
                formData.get("q3"),
                formData.get("q4")
            ];

            const questionLimit = state.level === "guided" ? 2 : state.level === "explorer" ? 3 : 4;
            const requiredAnswers = answers.slice(0, questionLimit);

            if (
                requiredAnswers.some((answer) => !answer)
            ) {
                setFeedback(
                    quizFeedback,
                    `Answer all ${questionLimit} questions before completing the quest.`,
                    "error"
                );

                return;
            }

            state.attempts.quiz += 1;

            const correct =
                answers[0] === "steep" &&
                answers[1] === "elevation" &&
                (questionLimit < 3 || answers[2] === "oxygen") &&
                (questionLimit < 4 || answers[3] === "hazards");

            if (!correct) {
                setFeedback(
                    quizFeedback,
                    "Not quite. Review contour spacing, elevation, the Death Zone and why route hazards matter.",
                    "error"
                );

                return;
            }

            state.questComplete = true;

            setFeedback(
                quizFeedback,
                "All answers correct. Expedition Two has escaped the Death Zone.",
                "success"
            );

            showResults();
        }
    );

    /* =====================================================
   RESULTS AND GEOGOGO REWARD
   ===================================================== */

const GEOQUEST_REWARD_STORAGE_KEY =
    "geoQuestRewards";

const GEOQUEST_COMPLETION_STORAGE_KEY =
    "geoQuestCompletedQuests";

const DEATH_ZONE_REWARD_ID =
    "death-zone-rescuer";

const DEATH_ZONE_QUEST_ID =
    "quest-02";

const rewardPack =
    $("#rewardPack");

const rewardCrateButton =
    $("#rewardCrateButton");

const rewardReveal =
    $("#rewardReveal");

const claimGeoGogoButton =
    $("#claimGeoGogoButton");

const rewardOwnedMessage =
    $("#rewardOwnedMessage");

const viewGeoGogoCollectionButton =
    $("#viewGeoGogoCollectionButton");

let rewardOpening = false;


/* =====================================================
   READ SAVED COLLECTION
   ===================================================== */

function getSavedStringArray(storageKey) {
    try {
        const savedValue =
            localStorage.getItem(storageKey);

        if (!savedValue) {
            return [];
        }

        const parsedValue =
            JSON.parse(savedValue);

        return Array.isArray(parsedValue)
            ? parsedValue
            : [];
    } catch (error) {
        console.warn(
            `Could not read ${storageKey}.`,
            error
        );

        return [];
    }
}


/* =====================================================
   SAVE COLLECTION
   ===================================================== */

function saveStringToCollection(
    storageKey,
    itemId
) {
    const savedItems =
        getSavedStringArray(storageKey);

    if (!savedItems.includes(itemId)) {
        savedItems.push(itemId);
    }

    try {
        localStorage.setItem(
            storageKey,
            JSON.stringify(savedItems)
        );

        return true;
    } catch (error) {
        console.warn(
            `Could not save ${storageKey}.`,
            error
        );

        return false;
    }
}


/* =====================================================
   CHECK WHETHER REWARD IS OWNED
   ===================================================== */

function ownsDeathZoneReward() {
    return getSavedStringArray(
        GEOQUEST_REWARD_STORAGE_KEY
    ).includes(DEATH_ZONE_REWARD_ID);
}


/* =====================================================
   SHOW REVEALED CHARACTER
   ===================================================== */

function showGeoGogoCharacter() {
    rewardPack?.classList.add("hidden");

    rewardReveal?.classList.remove(
        "hidden",
        "is-revealing"
    );

    window.requestAnimationFrame(() => {
        rewardReveal?.classList.add(
            "is-revealing"
        );
    });
}


/* =====================================================
   PREPARE REWARD WHEN RESULTS OPEN
   ===================================================== */

function prepareGeoGogoReward() {
    rewardOpening = false;

    rewardPack?.classList.remove(
        "hidden",
        "is-opening"
    );

    rewardReveal?.classList.add("hidden");
    rewardReveal?.classList.remove(
        "is-revealing"
    );

    rewardOwnedMessage?.classList.add(
        "hidden"
    );

    viewGeoGogoCollectionButton
        ?.classList.add("hidden");

    if (claimGeoGogoButton) {
        claimGeoGogoButton.disabled = false;
        claimGeoGogoButton.textContent =
            "Add to my collection";

        claimGeoGogoButton.classList.remove(
            "hidden"
        );
    }

    if (ownsDeathZoneReward()) {
        showGeoGogoCharacter();

        claimGeoGogoButton?.classList.add(
            "hidden"
        );

        rewardOwnedMessage?.classList.remove(
            "hidden"
        );

        viewGeoGogoCollectionButton
            ?.classList.remove("hidden");
    }
}


/* =====================================================
   OPEN REWARD CRATE
   ===================================================== */

rewardCrateButton?.addEventListener(
    "click",
    () => {
        if (
            rewardOpening ||
            ownsDeathZoneReward()
        ) {
            return;
        }

        rewardOpening = true;

        rewardPack?.classList.add(
            "is-opening"
        );

        rewardCrateButton.disabled = true;

        window.setTimeout(() => {
            showGeoGogoCharacter();

            rewardOpening = false;
            rewardCrateButton.disabled = false;
        }, 1900);
    }
);


/* =====================================================
   CLAIM GEOGOGO
   ===================================================== */

claimGeoGogoButton?.addEventListener(
    "click",
    () => {
        if (ownsDeathZoneReward()) {
            return;
        }

        const rewardSaved =
            saveStringToCollection(
                GEOQUEST_REWARD_STORAGE_KEY,
                DEATH_ZONE_REWARD_ID
            );

        const completionSaved =
            saveStringToCollection(
                GEOQUEST_COMPLETION_STORAGE_KEY,
                DEATH_ZONE_QUEST_ID
            );

        if (!rewardSaved || !completionSaved) {
            claimGeoGogoButton.textContent =
                "Unable to save reward";

            return;
        }

        claimGeoGogoButton.disabled = true;
        claimGeoGogoButton.textContent =
            "GeoGogo collected";

        rewardOwnedMessage?.classList.remove(
            "hidden"
        );

        viewGeoGogoCollectionButton
            ?.classList.remove("hidden");

        window.setTimeout(() => {
            claimGeoGogoButton.classList.add(
                "hidden"
            );
        }, 650);
    }
);


/* =====================================================
   RESULT CALCULATIONS
   ===================================================== */

function totalAttempts() {
    return Object.values(state.attempts).reduce(
        (total, attempts) =>
            total + attempts,
        0
    );
}

function calculateRank() {
    const attempts = totalAttempts();

    if (attempts <= 9) {
        return "Death Zone Survivor";
    }

    if (attempts <= 13) {
        return "High-Altitude Rescuer";
    }

    if (attempts <= 18) {
        return "Expedition Navigator";
    }

    return "Mountain Trainee";
}


/* =====================================================
   OPEN RESULTS
   ===================================================== */

function showResults() {
    const config = getLevel();

    if (resultRank) {
        resultRank.textContent =
            calculateRank();
    }

    if (resultAttempts) {
        resultAttempts.textContent =
            totalAttempts();
    }

    if (resultRoute) {
        resultRoute.textContent =
            "Western Traverse";
    }

    if (resultLevel) {
        resultLevel.textContent =
            config?.name || "Explorer";
    }

    prepareGeoGogoReward();

    resultsDialog?.showModal();
}


/* =====================================================
   RESULT DIALOG BUTTONS
   ===================================================== */

closeResultsButton?.addEventListener(
    "click",
    () => {
        resultsDialog?.close();
    }
);

reviewQuestButton?.addEventListener(
    "click",
    () => {
        resultsDialog?.close();
        scrollToSection("routes");
    }
);

/* =====================================================
   REWARD TEST MODE
   Remove this after testing if preferred
   ===================================================== */

const rewardTestMode =
    new URLSearchParams(
        window.location.search
    ).get("reward-test");

if (rewardTestMode === "1") {
    localStorage.removeItem(
        GEOQUEST_REWARD_STORAGE_KEY
    );

    localStorage.removeItem(
        GEOQUEST_COMPLETION_STORAGE_KEY
    );

    window.setTimeout(() => {
        prepareGeoGogoReward();
        resultsDialog?.showModal();
    }, 700);
}

    /* =====================================================
       STAGE NAVIGATION
       ===================================================== */

    const stageSections = $$("[data-stage]");
    const stageLinks = $$("[data-stage-link]");

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter(
                        (entry) =>
                            entry.isIntersecting
                    )
                    .sort(
                        (a, b) =>
                            b.intersectionRatio -
                            a.intersectionRatio
                    )[0];

                if (!visible) {
                    return;
                }

                const stage =
                    visible.target.dataset.stage;

                stageLinks.forEach((link) => {
                    link.classList.toggle(
                        "is-active",
                        link.dataset.stageLink === stage
                    );
                });
            },
            {
                rootMargin:
                    "-38% 0px -48% 0px",
                threshold: [0, 0.15, 0.35]
            }
        );

        stageSections.forEach((section) => {
            observer.observe(section);
        });
    }

    restartQuestButton?.addEventListener(
        "click",
        () => {
            const restart = window.confirm(
                "Restart Everest: Death Zone? All progress on this page will be cleared and activities will be reshuffled."
            );

            if (restart) {
                window.location.reload();
            }
        }
    );

    /* =====================================================
       INITIAL PAGE STATE AND RANDOMISATION
       ===================================================== */

    function initialise() {
        body.dataset.level = "none";

        shuffleChildren(equipmentGrid);
        shuffleMedicalActions();
        shuffleChildren(decisionBank);
        shuffleQuizAnswers();

        permitSelects.forEach((select) => {
            shuffleSelectOptions(select);
        });

        [
            routeSlope,
            routeHazard,
            routeAdvantage
        ].forEach((select) => {
            shuffleSelectOptions(select);
        });

        [
            hotspotLock,
            medicalLock,
            contourLock,
            routeLock,
            stormLock,
            oxygenLock,
            journalLock
        ].forEach((lockElement) => {
            lockElement?.classList.remove("hidden");
        });

        equipmentCards.forEach((card) => {
            card.disabled = true;
        });

        routeMarkers.forEach((marker) => {
            marker.disabled = true;
        });

        updateHotspotProgress();
        renderMedicalAssignments();
        updateRouteComparison();
        renderStormRanking();
        renderOxygen();
        updateJournalProgress();
        setQuizEnabled(false);

        setFeedback(
            equipmentFeedback,
            "Choose an expedition level before packing your equipment.",
            "info"
        );

        setFeedback(
            medicalFeedback,
            "Match every climber with the most suitable emergency action.",
            "info"
        );

        setFeedback(
            contourFeedback,
            "Select the contour pattern showing the steepest slope.",
            "info"
        );

        setFeedback(
            permitFeedback,
            "Complete all four statements to receive mountain navigation clearance.",
            "info"
        );

        setFeedback(
            routeFeedback,
            "Complete contour training to unlock the mountain routes.",
            "info"
        );

        setFeedback(
            stormFeedback,
            "The emergency update will unlock after a rescue route is confirmed.",
            "info"
        );

        setFeedback(
            oxygenFeedback,
            "Allocate all five cylinders according to each climber's condition.",
            "info"
        );
    }

    initialise();
});

/* =====================================================
   REWARD CHEST CLICK FIX
   ===================================================== */

const expeditionChestButton =
    document.getElementById("rewardCrateButton");

const expeditionChestPack =
    document.getElementById("rewardPack");

const expeditionRewardReveal =
    document.getElementById("rewardReveal");

if (
    expeditionChestButton &&
    expeditionChestPack &&
    expeditionRewardReveal
) {
    expeditionChestButton.addEventListener(
        "click",
        () => {
            if (
                expeditionChestButton.dataset.opening ===
                "true"
            ) {
                return;
            }

            expeditionChestButton.dataset.opening =
                "true";

            expeditionChestButton.disabled = true;

            expeditionChestPack.classList.add(
                "is-opening"
            );

            window.setTimeout(() => {
                expeditionChestPack.classList.add(
                    "hidden"
                );

                expeditionChestPack.style.display =
                    "none";

                expeditionRewardReveal.classList.remove(
                    "hidden"
                );

                expeditionRewardReveal.hidden = false;

                expeditionRewardReveal.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            }, 750);
        }
    );
}


