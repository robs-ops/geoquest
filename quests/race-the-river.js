"use strict";

(() => {
    const QUEST_ID =
        "race-the-river";

    const REWARD_ID =
        "river-ranger";

    const PROGRESS_STORAGE_KEY =
        "geoQuestRaceRiverProgress";

    const REWARD_STORAGE_KEY =
        "geoQuestRewards";

    const COMPLETION_STORAGE_KEY =
        "geoQuestCompletedQuests";

    const STAGES = [
        "briefing",
        "river-parts",
        "river-run",
        "evidence",
        "bookwork",
        "decision",
        "journal"
    ];

    const PATHWAYS = {
        guided: {
            title:
                "Guided River Scout",

            objective:
                "Identify the main parts of a river and describe how it changes from the mountains to the sea.",

            criteria: [
                "I can identify the source and mouth of a river.",
                "I can use pictures to recognise river features.",
                "I can choose a safer place during a flood."
            ],

            keywords: [
                "source",
                "mouth",
                "tributary",
                "meander",
                "flood"
            ],

            evidence:
                "Complete the picture activities, finish River Run, draw a labelled river and choose a safe shelter.",

            maxHealth: 4,
            speedMultiplier: 0.78,
            evidenceTarget: 6,
            showReasons: false,
            decisionMinimum: 0,
            journalMinimum: 8,

            riverHint:
                "Start at the mountains. The source is the beginning, a tributary joins the river, a meander is a bend and the mouth meets the sea.",

            bookworkTitle:
                "Draw and label a river journey",

            bookworkSteps: [
                "Turn your book sideways and draw mountains on the left and the sea on the right.",
                "Draw one river travelling from the mountains to the sea.",
                "Label the source, tributary, meander and mouth using the word bank.",
                "Add one river danger that you saw during River Run.",
                "Draw arrows to show which way the water flows."
            ],

            bookworkChecklist: [
                "I drew the river from the mountains to the sea.",
                "I used all four river labels.",
                "I added a river danger.",
                "I used arrows to show the water flow."
            ],

            journalPrompt:
                "Write one thing you learned about rivers.",

            journalPlaceholder:
                "I learned that..."
        },

        standard: {
            title:
                "River Investigator",

            objective:
                "Explain how river features and processes change from the upper course to the river mouth.",

            criteria: [
                "I can identify important river features.",
                "I can connect erosion, transportation and deposition to different river courses.",
                "I can use geographical evidence to make a flood-safety decision."
            ],

            keywords: [
                "source",
                "tributary",
                "meander",
                "erosion",
                "transportation",
                "deposition",
                "floodplain"
            ],

            evidence:
                "Complete the full river investigation, collect field evidence, create an annotated expedition log and explain a flood response.",

            maxHealth: 3,
            speedMultiplier: 1,
            evidenceTarget: 8,
            showReasons: true,
            decisionMinimum: 30,
            journalMinimum: 25,

            riverHint:
                "Follow the river from its source in the highlands to its mouth at the coast. Look for smaller joining rivers and bends in the channel.",

            bookworkTitle:
                "Create an annotated River Expedition Log",

            bookworkSteps: [
                "Draw the river travelling through its upper, middle and lower courses.",
                "Label the source, tributary, confluence, meander, floodplain and mouth.",
                "Add notes explaining how the channel and surrounding land change downstream.",
                "Show where erosion, transportation and deposition are most likely to occur.",
                "Add two hazards observed during River Run and show the direction of flow."
            ],

            bookworkChecklist: [
                "My river has upper, middle and lower courses.",
                "I used at least six accurate labels.",
                "I explained three river processes.",
                "I included two hazards and flow arrows."
            ],

            journalPrompt:
                "Explain one important way the river changed as you travelled downstream.",

            journalPlaceholder:
                "As the raft travelled downstream..."
        },

        expert: {
            title:
                "River Systems Expert",

            objective:
                "Analyse interactions between river processes, landforms, human activity and flood risk across a drainage basin.",

            criteria: [
                "I can explain downstream changes using geographical processes.",
                "I can interpret field evidence from different parts of a river system.",
                "I can justify a flood-management decision and reject unsafe alternatives."
            ],

            keywords: [
                "drainage basin",
                "gradient",
                "erosion",
                "transportation",
                "deposition",
                "discharge",
                "floodplain",
                "confluence"
            ],

            evidence:
                "Analyse the full river system, complete a detailed field log and justify an evidence-based emergency response.",

            maxHealth: 3,
            speedMultiplier: 1.18,
            evidenceTarget: 10,
            showReasons: true,
            decisionMinimum: 80,
            journalMinimum: 60,

            riverHint:
                "Use the direction of flow, channel pattern and surrounding relief to distinguish each part of the drainage system.",

            bookworkTitle:
                "Produce a River Systems Field Report",

            bookworkSteps: [
                "Create a detailed long profile from the source to the mouth.",
                "Label the drainage basin, watershed, tributary, confluence, meander, floodplain and mouth.",
                "Annotate changes in gradient, velocity, discharge, channel width and sediment size.",
                "Explain how erosion, transportation and deposition create at least three landforms.",
                "Identify two physical hazards and one human impact, then recommend one management response."
            ],

            bookworkChecklist: [
                "My diagram accurately shows the complete river system.",
                "I used technical geographical vocabulary.",
                "I explained downstream changes and landform processes.",
                "I evaluated hazards, human impacts and management."
            ],

            journalPrompt:
                "Explain how changing river processes create different landforms and levels of flood risk downstream.",

            journalPlaceholder:
                "Changes in gradient, discharge and sediment cause..."
        }
    };

    const RIVER_FEATURES = [
        {
            value: "source",
            label: "Source"
        },
        {
            value: "tributary",
            label: "Tributary"
        },
        {
            value: "meander",
            label: "Meander"
        },
        {
            value: "mouth",
            label: "Mouth"
        }
    ];

    const EVIDENCE_CARDS = [
        {
            icon: "▲",
            course: "Upper course",
            title: "Steep gradient",

            text:
                "The narrow channel drops quickly through high land. Fast, turbulent water causes strong vertical erosion."
        },
        {
            icon: "≈",
            course: "Middle course",
            title: "Wider meanders",

            text:
                "The valley becomes wider and the river bends as lateral erosion and transportation become important."
        },
        {
            icon: "▽",
            course: "Lower course",
            title: "Deposition zone",

            text:
                "The river crosses flatter land, carries more water and deposits sediment near its floodplain and mouth."
        }
    ];

    const EVIDENCE_QUESTIONS = {
        guided: [
            {
                prompt:
                    "Where does a river usually begin?",

                answer:
                    "high-land",

                choices: [
                    [
                        "high-land",
                        "In high land or mountains"
                    ],
                    [
                        "sea",
                        "In the sea"
                    ],
                    [
                        "town",
                        "Inside a town"
                    ]
                ]
            },
            {
                prompt:
                    "What happens to the river near its mouth?",

                answer:
                    "wider",

                choices: [
                    [
                        "wider",
                        "It usually becomes wider"
                    ],
                    [
                        "vanishes",
                        "It always disappears"
                    ],
                    [
                        "climbs",
                        "It flows uphill"
                    ]
                ]
            }
        ],

        standard: [
            {
                prompt:
                    "Which process cuts into the land most strongly in the steep upper course?",

                answer:
                    "erosion",

                choices: [
                    [
                        "erosion",
                        "Erosion"
                    ],
                    [
                        "deposition",
                        "Deposition"
                    ],
                    [
                        "evaporation",
                        "Evaporation"
                    ]
                ]
            },
            {
                prompt:
                    "Why does deposition become more common near the lower course?",

                answer:
                    "energy-loss",

                choices: [
                    [
                        "energy-loss",
                        "The river loses energy and drops sediment"
                    ],
                    [
                        "steeper",
                        "The gradient becomes much steeper"
                    ],
                    [
                        "freezes",
                        "The river freezes permanently"
                    ]
                ]
            },
            {
                prompt:
                    "Which feature is most associated with the middle and lower courses?",

                answer:
                    "meander",

                choices: [
                    [
                        "meander",
                        "Meander"
                    ],
                    [
                        "mountain-peak",
                        "Mountain peak"
                    ],
                    [
                        "watershed",
                        "Watershed ridge"
                    ]
                ]
            }
        ],

        expert: [
            {
                prompt:
                    "Which downstream change is generally correct?",

                answer:
                    "discharge-increases",

                choices: [
                    [
                        "discharge-increases",
                        "Discharge and channel width generally increase"
                    ],
                    [
                        "gradient-increases",
                        "Gradient becomes progressively steeper"
                    ],
                    [
                        "load-ends",
                        "The river stops transporting sediment"
                    ]
                ]
            },
            {
                prompt:
                    "Why can a lower-course floodplain face serious flood risk?",

                answer:
                    "flat-high-discharge",

                choices: [
                    [
                        "flat-high-discharge",
                        "Flat land and high discharge allow water to spread"
                    ],
                    [
                        "no-catchment",
                        "No water enters the catchment"
                    ],
                    [
                        "vertical-only",
                        "Only vertical erosion occurs"
                    ]
                ]
            },
            {
                prompt:
                    "What best explains sediment deposition?",

                answer:
                    "capacity-falls",

                choices: [
                    [
                        "capacity-falls",
                        "Velocity and carrying capacity decrease"
                    ],
                    [
                        "gradient-rises",
                        "Gradient and velocity suddenly increase"
                    ],
                    [
                        "water-stops",
                        "All river water permanently stops"
                    ]
                ]
            }
        ]
    };

    const LOCATIONS = {
        a: {
            title:
                "Site A · Low floodplain homes",

            text:
                "Homes have been built on flat land immediately beside the river.",

            elevation:
                "2 metres above normal river level",

            river:
                "Rapidly rising and beginning to leave the channel",

            risk:
                "Deep, fast floodwater could enter homes",

            clue:
                "Low floodplain land is unsafe during a major flood"
        },

        b: {
            title:
                "Site B · Raised community centre",

            text:
                "A reinforced community building stands on accessible higher ground.",

            elevation:
                "24 metres above normal river level",

            river:
                "More than 800 metres from the active channel",

            risk:
                "Low flood exposure with safe road access",

            clue:
                "Higher ground away from the channel offers the safest shelter"
        },

        c: {
            title:
                "Site C · Narrow valley road",

            text:
                "The road is squeezed between a steep slope and a confined river channel.",

            elevation:
                "6 metres above normal river level",

            river:
                "Very fast flow through a narrow valley",

            risk:
                "Flash flooding, erosion and possible landslides",

            clue:
                "Narrow valleys can funnel fast water and trap evacuees"
        },

        d: {
            title:
                "Site D · Coastal river mouth",

            text:
                "A low coastal site lies where the river meets an incoming high tide.",

            elevation:
                "1 metre above high tide",

            river:
                "River floodwater is meeting coastal water",

            risk:
                "Combined river and coastal flooding",

            clue:
                "Water can back up when a flood reaches an incoming tide"
        }
    };

    const CHECKPOINTS = [
        {
            eyebrow:
                "Upper-course checkpoint",

            title:
                "Mountain channel cleared",

            question:
                "Why is the upper course usually fast and turbulent?",

            answer:
                "steep",

            choices: [
                [
                    "steep",
                    "The land has a steep gradient"
                ],
                [
                    "tide",
                    "Ocean tides pull it uphill"
                ],
                [
                    "flat",
                    "The floodplain is very flat"
                ]
            ],

            explanation:
                "Correct. A steep gradient gives the river more energy in its upper course."
        },
        {
            eyebrow:
                "Middle-course checkpoint",

            title:
                "Meander reach cleared",

            question:
                "Which process moves eroded material downstream?",

            answer:
                "transportation",

            choices: [
                [
                    "transportation",
                    "Transportation"
                ],
                [
                    "weathering",
                    "Weathering only"
                ],
                [
                    "condensation",
                    "Condensation"
                ]
            ],

            explanation:
                "Correct. Transportation moves the river's load downstream."
        },
        {
            eyebrow:
                "Lower-course checkpoint",

            title:
                "Coastal station reached",

            question:
                "Where is deposition especially likely?",

            answer:
                "slower",

            choices: [
                [
                    "slower",
                    "Where the river slows and loses energy"
                ],
                [
                    "steepest",
                    "Only on the steepest slope"
                ],
                [
                    "source",
                    "Before the river has a channel"
                ]
            ],

            explanation:
                "Correct. A slower river has less energy to carry sediment, so material is deposited."
        }
    ];

    const state = {
        pathway: null,
        missionEntered: false,
        unlockedStageIndex: 0,
        completedStages: [],
        riverPartsComplete: false,
        gameComplete: false,
        evidenceComplete: false,
        bookworkComplete: false,
        decisionComplete: false,
        journalComplete: false,
        selectedDecision: null,

        game: {
            score: 0,
            evidence: 0,
            waterSamples: 0,
            evidenceTokens: 0,
            hazardsAvoided: 0
        }
    };

    const $ = (
        selector,
        scope = document
    ) => scope.querySelector(
        selector
    );

    const $$ = (
        selector,
        scope = document
    ) => [
        ...scope.querySelectorAll(
            selector
        )
    ];

    function shuffle(items) {
        const copy = [...items];

        for (
            let index =
                copy.length - 1;
            index > 0;
            index -= 1
        ) {
            const randomIndex =
                Math.floor(
                    Math.random() *
                    (index + 1)
                );

            [
                copy[index],
                copy[randomIndex]
            ] = [
                copy[randomIndex],
                copy[index]
            ];
        }

        return copy;
    }

    function setFeedback(
        element,
        message = "",
        type = ""
    ) {
        if (!element) {
            return;
        }

        element.textContent =
            message;

        element.classList.remove(
            "is-success",
            "is-error",
            "is-hint"
        );

        if (type) {
            element.classList.add(
                `is-${type}`
            );
        }
    }

    function scrollToElement(
        element
    ) {
        element?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    function getSavedStringArray(
        key
    ) {
        try {
            const saved =
                JSON.parse(
                    localStorage.getItem(
                        key
                    )
                );

            return Array.isArray(
                saved
            )
                ? saved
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
            getSavedStringArray(
                key
            );

        if (
            !items.includes(
                value
            )
        ) {
            items.push(value);
        }

        try {
            localStorage.setItem(
                key,
                JSON.stringify(
                    items
                )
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

    function saveProgress() {
        try {
            localStorage.setItem(
                PROGRESS_STORAGE_KEY,
                JSON.stringify({
                    pathway:
                        state.pathway,

                    unlockedStageIndex:
                        state.unlockedStageIndex,

                    completedStages:
                        state.completedStages,

                    riverPartsComplete:
                        state.riverPartsComplete,

                    gameComplete:
                        state.gameComplete,

                    evidenceComplete:
                        state.evidenceComplete,

                    bookworkComplete:
                        state.bookworkComplete,

                    decisionComplete:
                        state.decisionComplete,

                    journalComplete:
                        state.journalComplete,

                    selectedDecision:
                        state.selectedDecision,

                    game:
                        state.game
                })
            );
        } catch (error) {
            console.warn(
                "Quest progress could not be saved.",
                error
            );
        }
    }

        function readProgress() {
        try {
            const saved =
                JSON.parse(
                    localStorage.getItem(
                        PROGRESS_STORAGE_KEY
                    )
                );

            return (
                saved &&
                typeof saved === "object"
            )
                ? saved
                : null;
        } catch (error) {
            console.warn(
                "Quest progress could not be loaded.",
                error
            );

            return null;
        }
    }

    function markStageComplete(
        stageId
    ) {
        if (
            !state.completedStages
                .includes(stageId)
        ) {
            state.completedStages.push(
                stageId
            );
        }

        const currentIndex =
            STAGES.indexOf(stageId);

        if (currentIndex >= 0) {
            state.unlockedStageIndex =
                Math.max(
                    state.unlockedStageIndex,
                    Math.min(
                        currentIndex + 1,
                        STAGES.length - 1
                    )
                );
        }

        updateStageNavigation();
        saveProgress();
    }

    function updateStageNavigation() {
        $$("[data-stage-link]")
            .forEach((button) => {
                const stageId =
                    button.dataset
                        .stageLink;

                const stageIndex =
                    STAGES.indexOf(
                        stageId
                    );

                const unlocked =
                    stageIndex <=
                    state
                        .unlockedStageIndex;

                const complete =
                    state.completedStages
                        .includes(stageId);

                button.disabled =
                    !unlocked ||
                    !state.missionEntered;

                button.classList.toggle(
                    "is-locked",
                    !unlocked
                );

                button.classList.toggle(
                    "is-complete",
                    complete
                );
            });
    }

    function showStage(
        stageId,
        shouldScroll = true
    ) {
        const requestedIndex =
            STAGES.indexOf(stageId);

        if (
            requestedIndex < 0 ||
            requestedIndex >
                state.unlockedStageIndex ||
            !state.missionEntered
        ) {
            return;
        }

        $$("[data-stage]")
            .forEach((section) => {
                const isCurrent =
                    section.dataset
                        .stage === stageId;

                section.classList.toggle(
                    "hidden",
                    !isCurrent
                );

                if (isCurrent) {
                    section.classList.remove(
                        "is-entering"
                    );

                    requestAnimationFrame(
                        () => {
                            section.classList.add(
                                "is-entering"
                            );
                        }
                    );
                }
            });

        $$("[data-stage-link]")
            .forEach((button) => {
                button.classList.toggle(
                    "is-active",
                    button.dataset
                        .stageLink ===
                        stageId
                );
            });

        if (shouldScroll) {
            scrollToElement(
                $(`#${stageId}`)
            );
        }
    }

    function unlockAndShow(
        currentStage,
        nextStage
    ) {
        markStageComplete(
            currentStage
        );

        showStage(nextStage);
    }

    function renderCurriculum() {
        const pathway =
            PATHWAYS[state.pathway];

        $("#selectedPathwayName")
            .textContent =
            pathway.title;

        $("#learningObjective")
            .textContent =
            pathway.objective;

        $("#evidenceOfLearning")
            .textContent =
            pathway.evidence;

        $("#riverPartsHint")
            .textContent =
            pathway.riverHint;

        $("#decisionReasonLabel")
            .classList.toggle(
                "hidden",
                !pathway.showReasons
            );

        $("#successCriteria")
            .innerHTML =
            pathway.criteria
                .map(
                    (criterion) =>
                        `<li>${criterion}</li>`
                )
                .join("");

        $("#keywordList")
            .innerHTML =
            pathway.keywords
                .map(
                    (word) =>
                        `<span>${word}</span>`
                )
                .join("");

        renderBookwork();
        renderEvidenceQuestions();
        renderJournal();
    }

    function selectPathway(
        pathwayId
    ) {
        if (!PATHWAYS[pathwayId]) {
            return;
        }

        state.pathway =
            pathwayId;

        $$("[data-pathway-card]")
            .forEach((card) => {
                card.classList.toggle(
                    "is-selected",
                    card.dataset
                        .pathwayCard ===
                        pathwayId
                );
            });

        $$("[data-select-pathway]")
            .forEach((button) => {
                const selected =
                    button.dataset
                        .selectPathway ===
                    pathwayId;

                button.textContent =
                    selected
                        ? "Pathway selected"
                        : `Choose ${
                            PATHWAYS[
                                button.dataset
                                    .selectPathway
                            ].title
                        }`;
            });

        setFeedback(
            $("#pathwayMessage"),
            `${
                PATHWAYS[pathwayId]
                    .title
            } selected. Review your learning information below.`,
            "success"
        );

        renderCurriculum();

        $("#curriculumSection")
            ?.classList.remove(
                "hidden"
            );

        $("#missionLockedPanel")
            ?.classList.add(
                "hidden"
            );

        $("#lockedOverlay")
            ?.classList.add(
                "hidden"
            );

        const questContent =
            $("#questContent");

        questContent
            ?.classList.remove(
                "hidden",
                "locked",
                "is-locked"
            );

        state.missionEntered =
            true;

        state.unlockedStageIndex =
            Math.max(
                state
                    .unlockedStageIndex,
                0
            );

        updateStageNavigation();
        saveProgress();

        showStage(
            "briefing",
            false
        );

        scrollToElement(
            $("#curriculumSection")
        );
    }

    $$("[data-select-pathway]")
        .forEach((button) => {
            button.addEventListener(
                "click",
                () => {
                    if (
                        state
                            .missionEntered &&
                        button.dataset
                            .selectPathway !==
                            state.pathway
                    ) {
                        return;
                    }

                    selectPathway(
                        button.dataset
                            .selectPathway
                    );
                }
            );
        });

    $("#changePathwayButton")
        ?.addEventListener(
            "click",
            () => {
                if (
                    state.missionEntered
                ) {
                    const restart =
                        window.confirm(
                            "Changing pathway will restart Quest 5. Do you want to continue?"
                        );

                    if (!restart) {
                        return;
                    }

                    localStorage
                        .removeItem(
                            PROGRESS_STORAGE_KEY
                        );

                    window.location
                        .reload();

                    return;
                }

                scrollToElement(
                    $("#pathwaySelection")
                );
            }
        );

    $("#enterMissionButton")
        ?.addEventListener(
            "click",
            () => {
                if (!state.pathway) {
                    return;
                }

                state.missionEntered =
                    true;

                $("#questContent")
                    .classList.remove(
                        "hidden"
                    );

                updateStageNavigation();

                const firstIncompleteIndex =
                    STAGES.findIndex(
                        (stage) =>
                            !state
                                .completedStages
                                .includes(
                                    stage
                                )
                    );

                const stageIndex =
                    firstIncompleteIndex ===
                    -1
                        ? STAGES.length -
                            1
                        : Math.min(
                            firstIncompleteIndex,
                            state
                                .unlockedStageIndex
                        );

                showStage(
                    STAGES[
                        Math.max(
                            0,
                            stageIndex
                        )
                    ]
                );
            }
        );

    $$("[data-stage-link]")
        .forEach((button) => {
            button.addEventListener(
                "click",
                () => {
                    showStage(
                        button.dataset
                            .stageLink
                    );
                }
            );
        });

    $("#completeBriefingButton")
        ?.addEventListener(
            "click",
            () => {
                setFeedback(
                    $("#briefingFeedback"),
                    "Briefing complete. River Map unlocked.",
                    "success"
                );

                window.setTimeout(
                    () => {
                        unlockAndShow(
                            "briefing",
                            "river-parts"
                        );
                    },
                    450
                );
            }
        );

    function populateRiverSelects() {
        $$("[data-river-answer]")
            .forEach((select) => {
                const placeholder =
                    select.options[0]
                        .outerHTML;

                const options =
                    shuffle(
                        RIVER_FEATURES
                    )
                        .map(
                            (feature) =>
                                `<option value="${feature.value}">${feature.label}</option>`
                        )
                        .join("");

                select.innerHTML =
                    placeholder +
                    options;
            });
    }

    $("#checkRiverPartsButton")
        ?.addEventListener(
            "click",
            () => {
                const selects =
                    $$(
                        "[data-river-answer]"
                    );

                const unanswered =
                    selects.some(
                        (select) =>
                            !select.value
                    );

                if (unanswered) {
                    setFeedback(
                        $("#riverPartsFeedback"),
                        "Choose an answer for every river marker.",
                        "error"
                    );

                    return;
                }

                let correctCount = 0;

                selects.forEach(
                    (select) => {
                        const correct =
                            select.value ===
                            select.dataset
                                .riverAnswer;

                        select
                            .closest(
                                ".river-question"
                            )
                            ?.classList
                            .toggle(
                                "is-correct",
                                correct
                            );

                        select
                            .closest(
                                ".river-question"
                            )
                            ?.classList
                            .toggle(
                                "is-incorrect",
                                !correct
                            );

                        if (correct) {
                            correctCount +=
                                1;
                        }
                    }
                );

                if (
                    correctCount !==
                    selects.length
                ) {
                    const message =
                        state.pathway ===
                        "guided"
                            ? "Not quite. Use the helpful clue and follow the water from the mountains to the ocean."
                            : `${correctCount} of ${selects.length} are correct. Recheck the highlighted answers.`;

                    setFeedback(
                        $("#riverPartsFeedback"),
                        message,
                        "hint"
                    );

                    return;
                }

                state.riverPartsComplete =
                    true;

                selects.forEach(
                    (select) => {
                        select.disabled =
                            true;
                    }
                );

                $("#checkRiverPartsButton")
                    .disabled = true;

                setFeedback(
                    $("#riverPartsFeedback"),
                    "River mapped correctly. River Run unlocked.",
                    "success"
                );

                window.setTimeout(
                    () => {
                        unlockAndShow(
                            "river-parts",
                            "river-run"
                        );
                    },
                    650
                );
            }
        );

    const canvas =
        $("#riverGameCanvas");

    const context =
        canvas?.getContext(
            "2d"
        );

            const RIVER_LEVELS = [
        {
            number: 1,
            name: "Mountain Stream",
            speedName: "Calm",
            baseSpeed: 150,
            bankWidth: 155,
            waterTop: "#2399bd",
            waterBottom: "#116d91",
            bankColour: "#3d6d49",

            obstacleTypes: [
                "small-rock",
                "large-rock",
                "log"
            ]
        },
        {
            number: 2,
            name: "Upper Course",
            speedName: "Fast",
            baseSpeed: 190,
            bankWidth: 135,
            waterTop: "#188caf",
            waterBottom: "#0c6486",
            bankColour: "#487a49",

            obstacleTypes: [
                "small-rock",
                "large-rock",
                "log",
                "narrow-channel"
            ]
        },
        {
            number: 3,
            name: "Middle Course",
            speedName: "Rapid",
            baseSpeed: 230,
            bankWidth: 112,
            waterTop: "#1785a8",
            waterBottom: "#095974",
            bankColour: "#5e844c",

            obstacleTypes: [
                "small-rock",
                "log",
                "whirlpool",
                "sandbank"
            ]
        },
        {
            number: 4,
            name: "Lower Course",
            speedName: "Dangerous",
            baseSpeed: 275,
            bankWidth: 92,
            waterTop: "#14799a",
            waterBottom: "#084e68",
            bankColour: "#748b51",

            obstacleTypes: [
                "log",
                "whirlpool",
                "sandbank",
                "pollution"
            ]
        },
        {
            number: 5,
            name: "Flood Surge",
            speedName: "Extreme",
            baseSpeed: 325,
            bankWidth: 76,
            waterTop: "#116d8e",
            waterBottom: "#063f58",
            bankColour: "#596947",

            obstacleTypes: [
                "large-rock",
                "log",
                "whirlpool",
                "pollution",
                "flood-debris"
            ]
        }
    ];

    const RIVER_QUESTIONS = {
        guided: [
            {
                question:
                    "Where does a river begin?",

                answer:
                    "source",

                choices: [
                    [
                        "source",
                        "At its source"
                    ],
                    [
                        "mouth",
                        "At its mouth"
                    ],
                    [
                        "sea",
                        "In the sea"
                    ]
                ],

                explanation:
                    "A river begins at its source, often in hills or mountains."
            },
            {
                question:
                    "What is a smaller river joining a larger river called?",

                answer:
                    "tributary",

                choices: [
                    [
                        "tributary",
                        "A tributary"
                    ],
                    [
                        "beach",
                        "A beach"
                    ],
                    [
                        "cliff",
                        "A cliff"
                    ]
                ],

                explanation:
                    "A tributary is a smaller stream or river that joins a larger river."
            },
            {
                question:
                    "Why does river water travel downhill?",

                answer:
                    "gravity",

                choices: [
                    [
                        "gravity",
                        "Gravity pulls it"
                    ],
                    [
                        "wind",
                        "Wind pushes it"
                    ],
                    [
                        "tide",
                        "The tide pulls it uphill"
                    ]
                ],

                explanation:
                    "Gravity pulls river water downhill."
            },
            {
                question:
                    "What is a large bend in a river called?",

                answer:
                    "meander",

                choices: [
                    [
                        "meander",
                        "A meander"
                    ],
                    [
                        "source",
                        "A source"
                    ],
                    [
                        "waterfall",
                        "A waterfall"
                    ]
                ],

                explanation:
                    "A large bend in a river is called a meander."
            },
            {
                question:
                    "Where does a river enter the sea?",

                answer:
                    "mouth",

                choices: [
                    [
                        "mouth",
                        "At its mouth"
                    ],
                    [
                        "source",
                        "At its source"
                    ],
                    [
                        "tributary",
                        "At a tributary"
                    ]
                ],

                explanation:
                    "The mouth is where a river enters a lake or the sea."
            },
            {
                question:
                    "Which place is safest during a flood?",

                answer:
                    "high-ground",

                choices: [
                    [
                        "high-ground",
                        "Higher ground away from the river"
                    ],
                    [
                        "bridge",
                        "Under a bridge"
                    ],
                    [
                        "bank",
                        "Beside the river bank"
                    ]
                ],

                explanation:
                    "Higher ground away from moving water is usually safest."
            },
            {
                question:
                    "What can fast-moving river water carry?",

                answer:
                    "material",

                choices: [
                    [
                        "material",
                        "Soil, stones and branches"
                    ],
                    [
                        "sunlight",
                        "Sunlight"
                    ],
                    [
                        "clouds",
                        "Clouds"
                    ]
                ],

                explanation:
                    "Moving water can carry soil, stones, branches and other material."
            },
            {
                question:
                    "What should people do near floodwater?",

                answer:
                    "stay-away",

                choices: [
                    [
                        "stay-away",
                        "Stay away and follow safety advice"
                    ],
                    [
                        "walk",
                        "Walk through it"
                    ],
                    [
                        "play",
                        "Play beside it"
                    ]
                ],

                explanation:
                    "Floodwater can be deep and fast, so people should stay away."
            }
        ],

        standard: [
            {
                question:
                    "Why is an upper-course river usually fast?",

                answer:
                    "gradient",

                choices: [
                    [
                        "gradient",
                        "It has a steep gradient"
                    ],
                    [
                        "tide",
                        "Ocean tides pull it"
                    ],
                    [
                        "flat",
                        "It crosses flat land"
                    ]
                ],

                explanation:
                    "A steep gradient gives the river more energy."
            },
            {
                question:
                    "Which process carries sediment downstream?",

                answer:
                    "transportation",

                choices: [
                    [
                        "transportation",
                        "Transportation"
                    ],
                    [
                        "condensation",
                        "Condensation"
                    ],
                    [
                        "evaporation",
                        "Evaporation"
                    ]
                ],

                explanation:
                    "Transportation moves the river's load downstream."
            },
            {
                question:
                    "Where is erosion often strongest on a meander?",

                answer:
                    "outside",

                choices: [
                    [
                        "outside",
                        "On the outside bend"
                    ],
                    [
                        "inside",
                        "On the inside bend"
                    ],
                    [
                        "centre",
                        "Only in the centre"
                    ]
                ],

                explanation:
                    "Water normally moves faster around the outside bend, increasing erosion."
            },
            {
                question:
                    "Where is deposition common on a meander?",

                answer:
                    "inside",

                choices: [
                    [
                        "inside",
                        "On the inside bend"
                    ],
                    [
                        "outside",
                        "On the outside bend"
                    ],
                    [
                        "source",
                        "At the source only"
                    ]
                ],

                explanation:
                    "Slower water on the inside bend deposits sediment."
            },
            {
                question:
                    "What is the flat land beside a river called?",

                answer:
                    "floodplain",

                choices: [
                    [
                        "floodplain",
                        "A floodplain"
                    ],
                    [
                        "watershed",
                        "A watershed"
                    ],
                    [
                        "cliff",
                        "A cliff"
                    ]
                ],

                explanation:
                    "A floodplain is flat land that may flood when river levels rise."
            },
            {
                question:
                    "What happens when a river loses energy?",

                answer:
                    "deposition",

                choices: [
                    [
                        "deposition",
                        "It deposits material"
                    ],
                    [
                        "evaporation",
                        "It immediately evaporates"
                    ],
                    [
                        "source",
                        "It returns to its source"
                    ]
                ],

                explanation:
                    "A river deposits some of its load when it loses energy."
            },
            {
                question:
                    "What does river discharge measure?",

                answer:
                    "volume",

                choices: [
                    [
                        "volume",
                        "Water flowing past a point over time"
                    ],
                    [
                        "depth",
                        "Only the depth"
                    ],
                    [
                        "rain",
                        "Only the rainfall"
                    ]
                ],

                explanation:
                    "Discharge measures the volume of water passing a point over time."
            },
            {
                question:
                    "Why can building on a floodplain be risky?",

                answer:
                    "flood",

                choices: [
                    [
                        "flood",
                        "The land may be covered when the river rises"
                    ],
                    [
                        "snow",
                        "It always receives heavy snow"
                    ],
                    [
                        "cliff",
                        "It is always beside a cliff"
                    ]
                ],

                explanation:
                    "Floodplains naturally store water during periods of high river flow."
            },
            {
                question:
                    "What is the boundary between drainage basins?",

                answer:
                    "watershed",

                choices: [
                    [
                        "watershed",
                        "A watershed"
                    ],
                    [
                        "meander",
                        "A meander"
                    ],
                    [
                        "mouth",
                        "A mouth"
                    ]
                ],

                explanation:
                    "A watershed is the high-land boundary separating drainage basins."
            },
            {
                question:
                    "Which action reduces danger during a flood warning?",

                answer:
                    "evacuate",

                choices: [
                    [
                        "evacuate",
                        "Move early to identified higher ground"
                    ],
                    [
                        "river",
                        "Stand beside the river"
                    ],
                    [
                        "drive",
                        "Drive through floodwater"
                    ]
                ],

                explanation:
                    "Moving early to safe higher ground reduces exposure to floodwater."
            }
        ],

        expert: [
            {
                question:
                    "Why does hydraulic action increase in fast, turbulent water?",

                answer:
                    "force",

                choices: [
                    [
                        "force",

                                    "Water strikes the channel with greater force"
                    ],
                    [
                        "heat",
                        "The river becomes much hotter"
                    ],
                    [
                        "salt",
                        "The river becomes salty"
                    ]
                ],

                explanation:
                    "Fast, turbulent water forces water and air into cracks with greater force."
            },
            {
                question:
                    "Which process rounds sediment during transportation?",

                answer:
                    "attrition",

                choices: [
                    [
                        "attrition",
                        "Attrition"
                    ],
                    [
                        "infiltration",
                        "Infiltration"
                    ],
                    [
                        "condensation",
                        "Condensation"
                    ]
                ],

                explanation:
                    "Attrition occurs when transported particles collide and become smaller and rounder."
            },
            {
                question:
                    "Why is deposition likely where a river enters still water?",

                answer:
                    "velocity",

                choices: [
                    [
                        "velocity",
                        "Velocity and carrying capacity decrease"
                    ],
                    [
                        "gradient",
                        "The gradient becomes steeper"
                    ],
                    [
                        "erosion",
                        "Hydraulic action always increases"
                    ]
                ],

                explanation:
                    "Reduced velocity lowers the river's competence and capacity."
            },
            {
                question:
                    "What commonly causes flash flooding?",

                answer:
                    "runoff",

                choices: [
                    [
                        "runoff",
                        "Rapid runoff after intense rainfall"
                    ],
                    [
                        "evaporation",
                        "High evaporation alone"
                    ],
                    [
                        "deposition",
                        "Deposition at the source"
                    ]
                ],

                explanation:
                    "Intense rainfall can exceed infiltration capacity and rapidly increase runoff."
            },
            {
                question:
                    "Why can impermeable urban surfaces increase flood risk?",

                answer:
                    "infiltration",

                choices: [
                    [
                        "infiltration",
                        "They reduce infiltration and increase runoff"
                    ],
                    [
                        "evaporation",
                        "They stop all evaporation"
                    ],
                    [
                        "gradient",
                        "They remove the basin gradient"
                    ]
                ],

                explanation:
                    "Concrete and asphalt reduce infiltration, so water reaches channels faster."
            },
            {
                question:
                    "Which feature can form when a meander neck is cut through?",

                answer:
                    "oxbow",

                choices: [
                    [
                        "oxbow",
                        "An oxbow lake"
                    ],
                    [
                        "delta",
                        "A delta"
                    ],
                    [
                        "watershed",
                        "A watershed"
                    ]
                ],

                explanation:
                    "A meander cut-off can isolate the old bend and form an oxbow lake."
            },
            {
                question:
                    "What is a river's competence?",

                answer:
                    "largest",

                choices: [
                    [
                        "largest",
                        "The largest particle it can transport"
                    ],
                    [
                        "volume",
                        "Its total water volume"
                    ],
                    [
                        "length",
                        "Its total channel length"
                    ]
                ],

                explanation:
                    "Competence describes the largest particle a river can transport."
            },
            {
                question:
                    "Why might a levee fail during an extreme flood?",

                answer:
                    "overtop",

                choices: [
                    [
                        "overtop",
                        "Water may overtop or breach it"
                    ],
                    [
                        "source",
                        "The river source disappears"
                    ],
                    [
                        "tide",
                        "Every tide destroys it"
                    ]
                ],

                explanation:
                    "Extreme discharge can exceed a levee's capacity or weaken its structure."
            },
            {
                question:
                    "Which evidence best supports evacuation from a floodplain?",

                answer:
                    "combined",

                choices: [
                    [
                        "combined",
                        "Rising discharge, heavy rainfall and low elevation"
                    ],
                    [
                        "single",
                        "One sunny photograph"
                    ],
                    [
                        "distance",
                        "Distance from the coast alone"
                    ]
                ],

                explanation:
                    "A decision is stronger when several relevant sources of evidence agree."
            },
            {
                question:
                    "What does lag time describe on a storm hydrograph?",

                answer:
                    "delay",

                choices: [
                    [
                        "delay",
                        "The delay between peak rainfall and peak discharge"
                    ],
                    [
                        "speed",
                        "The speed of individual sediment particles"
                    ],
                    [
                        "tide",
                        "The length of a tidal cycle"
                    ]
                ],

                explanation:
                    "Lag time is the delay between peak rainfall and peak river discharge."
            }
        ]
    };

    const EXTRA_RIVER_QUESTIONS = {
        guided: [
            {
                type:
                    "True or false",

                question:
                    "True or false: The source is where a river begins.",

                answer:
                    "true",

                choices: [
                    [
                        "true",
                        "True"
                    ],
                    [
                        "false",
                        "False"
                    ]
                ],

                explanation:
                    "True. The source is the beginning of a river."
            },
            {
                type:
                    "Picture the river",

                question:
                    "You see a smaller stream flowing into a larger river. What is the smaller stream?",

                answer:
                    "tributary",

                choices: [
                    [
                        "tributary",
                        "A tributary"
                    ],
                    [
                        "mouth",
                        "A mouth"
                    ],
                    [
                        "meander",
                        "A meander"
                    ]
                ],

                explanation:
                    "A smaller stream that joins a larger river is called a tributary."
            },
            {
                type:
                    "Safety decision",

                question:
                    "The river is rising quickly. Where should you move?",

                answer:
                    "higher",

                choices: [
                    [
                        "higher",
                        "To higher ground"
                    ],
                    [
                        "bridge",
                        "Under a bridge"
                    ],
                    [
                        "bank",
                        "Onto the river bank"
                    ]
                ],

                explanation:
                    "Higher ground away from the river is the safest choice."
            },
            {
                type:
                    "Choose the mistake",

                question:
                    "Which action is unsafe near floodwater?",

                answer:
                    "enter",

                choices: [
                    [
                        "enter",
                        "Walking into the floodwater"
                    ],
                    [
                        "leave",
                        "Moving away from the river"
                    ],
                    [
                        "listen",
                        "Following emergency advice"
                    ]
                ],

                explanation:
                    "Never enter floodwater. It may be deeper and faster than it appears."
            },
            {
                type:
                    "River journey",

                question:
                    "Which feature is normally found at the end of a river?",

                answer:
                    "mouth",

                choices: [
                    [
                        "mouth",
                        "The mouth"
                    ],
                    [
                        "source",
                        "The source"
                    ],
                    [
                        "mountain",
                        "The mountain spring"
                    ]
                ],

                explanation:
                    "The mouth is where a river finishes by entering a lake or the sea."
            },
            {
                type:
                    "Cause and effect",

                question:
                    "What is most likely to happen after very heavy rain?",

                answer:
                    "rise",

                choices: [
                    [
                        "rise",
                        "The river level may rise"
                    ],
                    [
                        "disappear",
                        "The river will disappear"
                    ],
                    [
                        "reverse",
                        "The river will flow uphill"
                    ]
                ],

                explanation:
                    "Heavy rain adds water to the river and can cause its level to rise."
            },
            {
                type:
                    "True or false",

                question:
                    "True or false: It is safe to drive through moving floodwater.",

                answer:
                    "false",

                choices: [
                    [
                        "true",
                        "True"
                    ],
                    [
                        "false",
                        "False"
                    ]
                ],

                explanation:
                    "False. Moving floodwater can sweep away vehicles."
            }
        ],

        standard: [
            {
                type:
                    "True or false",

                question:
                    "True or false: Deposition occurs when a river loses energy.",

                answer:
                    "true",

                choices: [
                    [
                        "true",
                        "True"
                    ],
                    [
                        "false",
                        "False"
                    ]
                ],

                explanation:
                    "True. A river deposits material when it no longer has enough energy to carry it."
            },
            {
                type:
                    "Cause and effect",

                question:
                    "Why does water usually move faster around the outside of a meander?",

                answer:
                    "deeper",

                choices: [
                    [
                        "deeper",
                        "The channel is deeper there"
                    ],
                    [
                        "blocked",
                        "The river is completely blocked"
                    ],
                    [
                        "dry",
                        "The outside bend is dry"
                    ]
                ],

                explanation:
                    "The outside bend is normally deeper and faster, causing more erosion."
            },
            {
                type:
                    "River evidence",

                question:
                    "You find large, angular rocks in a narrow valley. Which river course are you probably in?",

                answer:
                    "upper",

                choices: [
                    [
                        "upper",
                        "Upper course"
                    ],
                    [
                        "middle",
                        "Middle course"
                    ],
                    [
                        "lower",
                        "Lower course"
                    ]
                ],

                explanation:
                    "Steep valleys and large, angular material are common in the upper course."
            },
            {
                type:
                    "Choose the mistake",

                question:
                    "Which statement about a floodplain is incorrect?",

                answer:
                    "never",

                choices: [
                    [
                        "never",
                        "It can never flood"
                    ],
                    [
                        "flat",
                        "It is usually relatively flat"
                    ],
                    [
                        "river",
                        "It is found beside a river"
                    ]
                ],

                explanation:
                    "Floodplains naturally flood when a river carries more water than its channel can hold."
            },
            {
                type:
                    "Safety scenario",

                question:
                    "A road is covered by moving floodwater. What is the safest decision?",

                answer:
                    "turn",

                choices: [
                    [
                        "turn",
                        "Turn around and use another route"
                    ],
                    [
                        "cross",
                        "Drive across quickly"
                    ],
                    [
                        "test",
                        "Walk into it to test the depth"
                    ]
                ],

                explanation:
                    "Never enter floodwater. Turn around and use a safe alternative route."
            }
        ],

        expert: [
            {
                type:
                    "Process analysis",

                question:
                    "Which process occurs when sediment scrapes against the river bed and banks?",

                answer:
                    "abrasion",

                choices: [
                    [
                        "abrasion",
                        "Abrasion"
                    ],
                    [
                        "attrition",
                        "Attrition"
                    ],
                    [
                        "infiltration",
                        "Infiltration"
                    ]
                ],

                explanation:
                    "Abrasion happens when transported sediment wears away the channel."
            },
            {
                type:
                    "True or false",

                question:
                    "True or false: Urban surfaces can shorten a drainage basin's lag time.",

                answer:
                    "true",

                choices: [
                    [
                        "true",
                        "True"
                    ],
                    [
                        "false",
                        "False"
                    ]
                ],

                explanation:
                    "True. Impermeable surfaces increase rapid surface runoff, so water reaches the river sooner."
            },
            {
                type:
                    "Evidence analysis",

                question:
                    "A river becomes wider, deeper and carries more water downstream. Which measurement has probably increased?",

                answer:
                    "discharge",

                choices: [
                    [
                        "discharge",
                        "Discharge"
                    ],
                    [
                        "gradient",
                        "Gradient"
                    ],
                    [
                        "sediment-size",
                        "Average sediment size"
                    ]
                ],

                explanation:
                    "Discharge generally increases downstream as tributaries add more water."
            },
            {
                type:
                    "Choose the mistake",

                question:
                    "Which statement about hard engineering is incorrect?",

                answer:
                    "zero",

                choices: [
                    [
                        "zero",
                        "It completely removes all flood risk"
                    ],
                    [
                        "cost",
                        "It can be expensive"
                    ],
                    [
                        "transfer",
                        "It may transfer risk downstream"
                    ]
                ],

                explanation:
                    "No flood-management method can completely remove every possible risk."
            },
            {
                type:
                    "Management decision",

                question:
                    "Which option gives a river more space to safely store floodwater?",

                answer:
                    "washland",

                choices: [
                    [
                        "washland",
                        "Creating controlled washlands"
                    ],
                    [
                        "housing",
                        "Building more houses on the floodplain"
                    ],
                    [
                        "concrete",
                        "Covering the basin with concrete"
                    ]
                ],

                explanation:
                    "Washlands provide controlled areas where excess river water can be stored."
            }
        ]
    };

    Object.entries(
        EXTRA_RIVER_QUESTIONS
    ).forEach(
        ([pathway, questions]) => {
            RIVER_QUESTIONS[
                pathway
            ].push(
                ...questions
            );
        }
    );

    RIVER_QUESTIONS.guided
        .forEach((question) => {
            question.type ??=
                "River knowledge";
        });

    RIVER_QUESTIONS.standard
        .forEach((question) => {
            question.type ??=
                "Geography checkpoint";
        });

    RIVER_QUESTIONS.expert
        .forEach((question) => {
            question.type ??=
                "River systems analysis";
        });

    const RIVER_ARCADE_RULES = {
        maximumHealth: 3,
        rescueChances: 1,
        collisionPenalty: 100,
        wipeoutPenalty: 350,
        questionReward: 250,
        questionEveryItems: 3,
        shieldQuestionsRequired: 3,

        levelSpeeds: [
            165,
            220,
            280,
            345,
            420
        ]
    };

    RIVER_LEVELS.forEach(
        (level, index) => {
            level.baseSpeed =
                RIVER_ARCADE_RULES
                    .levelSpeeds[
                        index
                    ];
        }
    );

        const riverGame = {
        mode: "ready",

        animationFrame: null,
        lastFrameTime: 0,

        totalDuration: 300000,
        levelDuration: 60000,

        elapsed: 0,
        level: 0,

        score: 0,
        health: 3,
        collisions: 0,

        rescueChances:
            RIVER_ARCADE_RULES
                .rescueChances,

        wipeouts: 0,
        finalAttempt: false,

        combo: 1,
        comboProgress: 0,
        highestCombo: 1,

        shield: false,
        doublePointsUntil: 0,

        totalItems: 0,
        importantItems: 0,

        nextQuestionAt:
            RIVER_ARCADE_RULES
                .questionEveryItems,

        waterSamples: 0,
        evidenceTokens: 0,
        mapsCollected: 0,
        supplyCrates: 0,

        hazardsAvoided: 0,
        questionsCorrect: 0,

        obstacleTimer: 0,
        collectibleTimer: 0,
        powerUpTimer: 0,

        backgroundOffset: 0,
        riverCurveOffset: 0,

        entities: [],
        particles: [],
        floatingMessages: [],
        warnings: [],

        askedQuestions: [],
        pendingQuestionReason:
            null,

        invulnerableUntil: 0,
        levelTransitionUntil: 0,

        keys: {
            left: false,
            right: false,
            up: false,
            down: false
        },

        player: {
            x: 440,
            y: 450,
            width: 72,
            height: 92,
            speed: 315,
            tilt: 0
        }
    };

    const RIVER_CONTROL_KEYS = {
        ArrowLeft: "left",
        a: "left",
        A: "left",

        ArrowRight: "right",
        d: "right",
        D: "right",

        ArrowUp: "up",
        w: "up",
        W: "up",

        ArrowDown: "down",
        s: "down",
        S: "down"
    };

    function currentRiverLevel() {
        return (
            RIVER_LEVELS[
                Math.min(
                    riverGame.level,
                    RIVER_LEVELS.length -
                        1
                )
            ]
        );
    }

    function riverPathway() {
        return (
            PATHWAYS[
                state.pathway
            ] ||
            PATHWAYS.standard
        );
    }

    function riverSpeed() {
        const level =
            currentRiverLevel();

        const timeInsideLevel =
            riverGame.elapsed %
            riverGame.levelDuration;

        const gradualIncrease =
            Math.min(
                (
                    timeInsideLevel /
                    1000
                ) * 1.25,
                70
            );

        return (
            (
                level.baseSpeed +
                gradualIncrease
            ) *
            riverPathway()
                .speedMultiplier
        );
    }

    function scoreMultiplier() {
        const doubleBoost =
            performance.now() <
            riverGame
                .doublePointsUntil
                ? 2
                : 1;

        return (
            riverGame.combo *
            doubleBoost
        );
    }

    function randomBetween(
        minimum,
        maximum
    ) {
        return (
            minimum +
            Math.random() *
            (
                maximum -
                minimum
            )
        );
    }

    function randomRiverPosition(
        width,
        extraMargin = 0
    ) {
        const level =
            currentRiverLevel();

        const left =
            level.bankWidth +
            38 +
            extraMargin;

        const right =
            canvas.width -
            level.bankWidth -
            width -
            38 -
            extraMargin;

        return randomBetween(
            left,
            Math.max(
                left,
                right
            )
        );
    }

    function resetRiverPlayer() {
        riverGame.player.x =
            canvas.width / 2 -
            riverGame.player.width /
                2;

        riverGame.player.y =
            canvas.height -
            riverGame.player.height -
            42;

        riverGame.player.tilt =
            0;
    }

    function resetRiverGame() {
        cancelAnimationFrame(
            riverGame.animationFrame
        );

        riverGame.mode =
            "ready";

        riverGame.lastFrameTime =
            0;

        riverGame.elapsed = 0;
        riverGame.level = 0;
        riverGame.score = 0;

        riverGame.health =
            RIVER_ARCADE_RULES
                .maximumHealth;

        riverGame.collisions =
            0;

        riverGame.rescueChances =
            RIVER_ARCADE_RULES
                .rescueChances;

        riverGame.wipeouts =
            0;

        riverGame.finalAttempt =
            false;

        riverGame.combo = 1;
        riverGame.comboProgress = 0;
        riverGame.highestCombo = 1;

        riverGame.shield =
            false;

        riverGame.doublePointsUntil =
            0;

        riverGame.totalItems =
            0;

        riverGame.importantItems =
            0;

        riverGame.nextQuestionAt =
            RIVER_ARCADE_RULES
                .questionEveryItems;

        riverGame.waterSamples =
            0;

        riverGame.evidenceTokens =
            0;

        riverGame.mapsCollected =
            0;

        riverGame.supplyCrates =
            0;

        riverGame.hazardsAvoided =
            0;

        riverGame.questionsCorrect =
            0;

        riverGame.obstacleTimer =
            500;

        riverGame.collectibleTimer =
            650;

        riverGame.powerUpTimer =
            12000;

        riverGame.backgroundOffset =
            0;

        riverGame.riverCurveOffset =
            0;

        riverGame.entities = [];
        riverGame.particles = [];

        riverGame.floatingMessages =
            [];

        riverGame.warnings = [];
        riverGame.askedQuestions = [];

        riverGame.pendingQuestionReason =
            null;

        riverGame.invulnerableUntil =
            0;

        riverGame.levelTransitionUntil =
            0;

        Object.keys(
            riverGame.keys
        ).forEach((key) => {
            riverGame.keys[key] =
                false;
        });

        resetRiverPlayer();
        updateRiverHud();
    }

    function formatRiverTime(
        milliseconds
    ) {
        const totalSeconds =
            Math.max(
                0,
                Math.ceil(
                    milliseconds /
                    1000
                )
            );

        const minutes =
            Math.floor(
                totalSeconds / 60
            );

        const seconds =
            totalSeconds % 60;

        return (
            String(minutes)
                .padStart(
                    2,
                    "0"
                ) +
            ":" +
            String(seconds)
                .padStart(
                    2,
                    "0"
                )
        );
    }

    function riverHealthDisplay() {
        const remaining =
            "♥ ".repeat(
                riverGame.health
            );

        const lost =
            "♡ ".repeat(
                Math.max(
                    0,
                    RIVER_ARCADE_RULES
                        .maximumHealth -
                        riverGame.health
                )
            );

        const rescueStatus =
            riverGame
                .rescueChances > 0
                ? " · Rescue 1"
                : " · Final";

        return (
            remaining +
            lost +
            rescueStatus
        ).trim();
    }

    function updateRiverHud() {
        const level =
            currentRiverLevel();

        const remainingTime =
            riverGame.totalDuration -
            riverGame.elapsed;

        const timeInsideLevel =
            riverGame.elapsed %
            riverGame.levelDuration;

        const levelProgress =
            Math.min(
                100,
                (
                    timeInsideLevel /
                    riverGame
                        .levelDuration
                ) * 100
            );

        if ($("#gameLevel")) {
            $("#gameLevel")
                .textContent =
                level.number;
        }

        if ($("#gameTimer")) {
            $("#gameTimer")
                .textContent =
                formatRiverTime(
                    remainingTime
                );
        }

        if ($("#gameHealth")) {
            $("#gameHealth")
                .textContent =
                riverHealthDisplay();
        }

        if ($("#gameScore")) {
            $("#gameScore")
                .textContent =
                Math.round(
                    riverGame.score
                ).toLocaleString();
        }

        if ($("#gameCombo")) {
            $("#gameCombo")
                .textContent =
                `×${riverGame.combo}`;
        }

        if ($("#gameItems")) {
            $("#gameItems")
                .textContent =
                riverGame.totalItems;
        }

        if ($("#gameShield")) {
            $("#gameShield")
                .textContent =
                riverGame.shield
                    ? "Active"
                    : "Off";
        }

        if ($("#gameSection")) {
            $("#gameSection")
                .textContent =
                level.name;
        }

        if (
            $("#gameSpeedLabel")
        ) {
            $("#gameSpeedLabel")
                .textContent =
                level.speedName;
        }

        if ($("#gameProgressBar")) {
            $("#gameProgressBar")
                .style.width =
                `${levelProgress}%`;
        }

        if (
            $("#gameQuestionsCorrect")
        ) {
            $("#gameQuestionsCorrect")
                .textContent =
                riverGame
                    .questionsCorrect;
        }
    }

    function setRiverStatus(
        message
    ) {
        if ($("#gameStatus")) {
            $("#gameStatus")
                .textContent =
                message;
        }
    }

    function createRiverParticles(
        x,
        y,
        colour,
        amount = 12
    ) {
        for (
            let index = 0;
            index < amount;
            index += 1
        ) {
            riverGame.particles
                .push({
                    x,
                    y,

                    velocityX:
                        randomBetween(
                            -110,
                            110
                        ),

                    velocityY:
                        randomBetween(
                            -130,
                            60
                        ),

                    size:
                        randomBetween(
                            3,
                            8
                        ),

                    life:
                        randomBetween(
                            450,
                            850
                        ),

                    maximumLife:
                        850,

                    colour
                });
        }
    }

    function createFloatingMessage(
        text,
        x,
        y,
        colour = "#ffffff"
    ) {
        riverGame
            .floatingMessages
            .push({
                text,
                x,
                y,
                colour,
                life: 1000,
                maximumLife: 1000
            });
    }

    function updateCombo() {
        riverGame.comboProgress +=
            1;

        if (
            riverGame
                .comboProgress >= 3
        ) {
            riverGame.comboProgress =
                0;

            riverGame.combo =
                Math.min(
                    5,
                    riverGame.combo +
                        1
                );

            riverGame.highestCombo =
                Math.max(
                    riverGame
                        .highestCombo,
                    riverGame.combo
                );

            createFloatingMessage(
                `COMBO ×${riverGame.combo}`,
                riverGame.player.x +
                    riverGame.player
                        .width /
                        2,
                riverGame.player.y -
                    10,
                "#ffd166"
            );
        }
    }

    function addRiverScore(
        basicPoints,
        entity
    ) {
        const points =
            basicPoints *
            scoreMultiplier();

        riverGame.score +=
            points;

        createFloatingMessage(
            `+${points}`,
            entity.x +
                entity.width / 2,
            entity.y,
            "#ffd166"
        );
    }

    function obstacleSize(
        type
    ) {
        const sizes = {
            "small-rock": {
                width: 48,
                height: 48
            },

            "large-rock": {
                width: 78,
                height: 70
            },

            log: {
                width: 112,
                height: 38
            },

            whirlpool: {
                width: 82,
                height: 82
            },

            "narrow-channel": {
                width: 92,
                height: 110
            },

            sandbank: {
                width: 110,
                height: 54
            },

            pollution: {
                width: 88,
                height: 70
            },

            "flood-debris": {
                width: 125,
                height: 58
            }
        };

        return (
            sizes[type] ||
            sizes["small-rock"]
        );
    }

        function createRiverWarning() {
        const level =
            currentRiverLevel();

        const types =
            level.obstacleTypes;

        const type =
            types[
                Math.floor(
                    Math.random() *
                    types.length
                )
            ];

        const size =
            obstacleSize(type);

        const x =
            randomRiverPosition(
                size.width
            );

        riverGame.warnings.push({
            type,
            x,
            width: size.width,
            height: size.height,
            life: 720
        });
    }

    function releaseWarnedObstacle(
        warning
    ) {
        riverGame.entities.push({
            kind: "obstacle",
            type: warning.type,

            x: warning.x,
            y:
                -warning.height -
                25,

            width:
                warning.width,

            height:
                warning.height,

            rotation:
                randomBetween(
                    -0.18,
                    0.18
                ),

            rotationSpeed:
                randomBetween(
                    -0.35,
                    0.35
                )
        });
    }

    function collectibleDetails(
        type
    ) {
        const details = {
            water: {
                width: 42,
                height: 48,
                points: 25,
                colour: "#68ddff"
            },

            evidence: {
                width: 44,
                height: 44,
                points: 50,
                colour: "#ffd166"
            },

            map: {
                width: 50,
                height: 44,
                points: 75,
                colour: "#72e0b4"
            },

            crate: {
                width: 52,
                height: 48,
                points: 100,
                colour: "#ff9d1e"
            },

            shield: {
                width: 50,
                height: 50,
                points: 40,
                colour: "#9faeff"
            },

            boost: {
                width: 50,
                height: 50,
                points: 40,
                colour: "#ff7097"
            }
        };

        return details[type];
    }

    function chooseCollectibleType() {
        const roll =
            Math.random();

        if (roll < 0.38) {
            return "water";
        }

        if (roll < 0.68) {
            return "evidence";
        }

        if (roll < 0.86) {
            return "map";
        }

        return "crate";
    }

    function createRiverCollectible(
        forcedType = null
    ) {
        const type =
            forcedType ||
            chooseCollectibleType();

        const details =
            collectibleDetails(type);

        riverGame.entities.push({
            kind:
                type === "shield" ||
                type === "boost"
                    ? "power-up"
                    : "collectible",

            type,

            x:
                randomRiverPosition(
                    details.width,
                    8
                ),

            y:
                -details.height -
                20,

            width:
                details.width,

            height:
                details.height,

            points:
                details.points,

            colour:
                details.colour,

            rotation: 0,

            rotationSpeed:
                randomBetween(
                    -1.2,
                    1.2
                )
        });
    }

    function rectanglesOverlap(
        first,
        second
    ) {
        const playerInset = 11;
        const objectInset = 6;

        return (
            first.x +
                playerInset <
                second.x +
                    second.width -
                    objectInset &&

            first.x +
                first.width -
                playerInset >
                second.x +
                    objectInset &&

            first.y +
                playerInset <
                second.y +
                    second.height -
                    objectInset &&

            first.y +
                first.height -
                playerInset >
                second.y +
                    objectInset
        );
    }

    function triggerCollisionEffect() {
        const wrapper =
            $("#riverCanvasWrapper");

        const flash =
            $("#collisionFlash");

        wrapper?.classList.remove(
            "is-shaking"
        );

        flash?.classList.remove(
            "is-active"
        );

        void wrapper?.offsetWidth;

        wrapper?.classList.add(
            "is-shaking"
        );

        flash?.classList.add(
            "is-active"
        );

        window.setTimeout(
            () => {
                wrapper?.classList
                    .remove(
                        "is-shaking"
                    );

                flash?.classList
                    .remove(
                        "is-active"
                    );
            },
            520
        );
    }

    function collectRiverItem(
        entity
    ) {
        riverGame.totalItems += 1;

        if (
            entity.kind ===
            "collectible"
        ) {
            riverGame.importantItems +=
                1;
        }

        if (
            entity.type ===
            "water"
        ) {
            riverGame.waterSamples +=
                1;
        }

        if (
            entity.type ===
            "evidence"
        ) {
            riverGame.evidenceTokens +=
                1;
        }

        if (
            entity.type ===
            "map"
        ) {
            riverGame.mapsCollected +=
                1;
        }

        if (
            entity.type ===
            "crate"
        ) {
            riverGame.supplyCrates +=
                1;
        }

        if (
            entity.type ===
            "shield"
        ) {
            riverGame.shield =
                true;

            createFloatingMessage(
                "SHIELD ACTIVE",
                entity.x,
                entity.y,
                "#aab7ff"
            );
        }

        if (
            entity.type ===
            "boost"
        ) {
            riverGame
                .doublePointsUntil =
                performance.now() +
                10000;

            createFloatingMessage(
                "DOUBLE POINTS",
                entity.x,
                entity.y,
                "#ff7097"
            );
        }

        addRiverScore(
            entity.points,
            entity
        );

        updateCombo();

        createRiverParticles(
            entity.x +
                entity.width / 2,

            entity.y +
                entity.height / 2,

            entity.colour,

            entity.type ===
            "crate"
                ? 18
                : 12
        );

        updateRiverHud();

        if (
            riverGame.importantItems >=
            riverGame.nextQuestionAt
        ) {
            riverGame.nextQuestionAt +=
                RIVER_ARCADE_RULES
                    .questionEveryItems;

            riverGame
                .pendingQuestionReason =
                "Evidence target reached";
        }
    }

    function beginRiverWipeout() {
        riverGame.mode =
            "wipeout";

        riverGame.rescueChances -=
            1;

        riverGame.wipeouts +=
            1;

        riverGame.finalAttempt =
            true;

        riverGame.score =
            Math.max(
                0,
                riverGame.score -
                    RIVER_ARCADE_RULES
                        .wipeoutPenalty
            );

        riverGame.combo = 1;
        riverGame.comboProgress = 0;
        riverGame.shield = false;

        riverGame.elapsed =
            riverGame.level *
            riverGame.levelDuration;

        riverGame.entities = [];
        riverGame.warnings = [];

        createRiverParticles(
            riverGame.player.x +
                riverGame.player
                    .width /
                    2,

            riverGame.player.y +
                riverGame.player
                    .height /
                    2,

            "#ff9e1f",
            35
        );

        createFloatingMessage(
            "RESCUE TEAM!",
            riverGame.player.x,
            riverGame.player.y,
            "#55f0d0"
        );

        setRiverStatus(
            "Raft wipeout! The rescue team has returned you to the beginning of this section. This is your final attempt."
        );

        updateRiverHud();
        drawRiverGame();

        window.setTimeout(
            () => {
                riverGame.health =
                    RIVER_ARCADE_RULES
                        .maximumHealth;

                riverGame
                    .invulnerableUntil =
                    performance.now() +
                    2500;

                resetRiverPlayer();

                riverGame.mode =
                    "running";

                setRiverStatus(
                    `Final attempt: Level ${
                        riverGame.level +
                        1
                    }. Three more crashes will end the complete run.`
                );

                updateRiverHud();
                drawRiverGame();
                beginRiverLoop();
            },
            2800
        );
    }

    function hitRiverObstacle(
        entity,
        now
    ) {
        if (
            now <
            riverGame
                .invulnerableUntil
        ) {
            return;
        }

        riverGame
            .invulnerableUntil =
            now + 1500;

        triggerCollisionEffect();

        createRiverParticles(
            riverGame.player.x +
                riverGame.player
                    .width /
                    2,

            riverGame.player.y +
                riverGame.player
                    .height /
                    2,

            "#ff596d",
            24
        );

        if (riverGame.shield) {
            riverGame.shield =
                false;

            createFloatingMessage(
                "SHIELD BLOCK!",
                riverGame.player.x,
                riverGame.player.y,
                "#52f5ff"
            );

            setRiverStatus(
                "Energy shield activated. No raft health or points were lost."
            );

            updateRiverHud();
            return;
        }

        riverGame.health -= 1;
        riverGame.collisions += 1;

        riverGame.combo = 1;
        riverGame.comboProgress = 0;

        riverGame.score =
            Math.max(
                0,
                riverGame.score -
                    RIVER_ARCADE_RULES
                        .collisionPenalty
            );

        createFloatingMessage(
            `-${
                RIVER_ARCADE_RULES
                    .collisionPenalty
            }`,

            riverGame.player.x,
            riverGame.player.y,
            "#ff596d"
        );

        if (
            riverGame.health > 0
        ) {
            setRiverStatus(
                `${
                    riverGame.health
                } raft health remaining. Collision penalty: -${
                    RIVER_ARCADE_RULES
                        .collisionPenalty
                } points.`
            );

            updateRiverHud();
            return;
        }

        updateRiverHud();

        if (
            riverGame
                .rescueChances > 0
        ) {
            beginRiverWipeout();
            return;
        }

        setRiverStatus(
            "The raft has crashed three times on its final attempt. Full game over."
        );

        endRiverRun(false);
    }

    function handleRiverCollision(
        entity,
        now
    ) {
        if (
            !rectanglesOverlap(
                riverGame.player,
                entity
            )
        ) {
            return false;
        }

        if (
            entity.kind ===
                "collectible" ||
            entity.kind ===
                "power-up"
        ) {
            collectRiverItem(
                entity
            );

            return true;
        }

        if (
            entity.kind ===
            "obstacle"
        ) {
            hitRiverObstacle(
                entity,
                now
            );

            return true;
        }

        return false;
    }

    function updateRiverParticles(
        deltaMilliseconds
    ) {
        const delta =
            deltaMilliseconds /
            1000;

        riverGame.particles =
            riverGame.particles
                .filter(
                    (particle) => {
                        particle.x +=
                            particle
                                .velocityX *
                            delta;

                        particle.y +=
                            particle
                                .velocityY *
                            delta;

                        particle
                            .velocityY +=
                            180 *
                            delta;

                        particle.life -=
                            deltaMilliseconds;

                        return (
                            particle.life >
                            0
                        );
                    }
                );

        riverGame
            .floatingMessages =
            riverGame
                .floatingMessages
                .filter(
                    (message) => {
                        message.y -=
                            38 *
                            delta;

                        message.life -=
                            deltaMilliseconds;

                        return (
                            message.life >
                            0
                        );
                    }
                );
    }

    function updateRiverWarnings(
        deltaMilliseconds
    ) {
        riverGame.warnings =
            riverGame.warnings
                .filter(
                    (warning) => {
                        warning.life -=
                            deltaMilliseconds;

                        if (
                            warning.life <=
                            0
                        ) {
                            releaseWarnedObstacle(
                                warning
                            );

                            return false;
                        }

                        return true;
                    }
                );
    }

        function updateRiverMovement(
        delta
    ) {
        const movement =
            riverGame.player.speed *
            delta;

        let horizontalDirection =
            0;

        if (riverGame.keys.left) {
            riverGame.player.x -=
                movement;

            horizontalDirection -=
                1;
        }

        if (riverGame.keys.right) {
            riverGame.player.x +=
                movement;

            horizontalDirection +=
                1;
        }

        if (riverGame.keys.up) {
            riverGame.player.y -=
                movement;
        }

        if (riverGame.keys.down) {
            riverGame.player.y +=
                movement;
        }

        riverGame.player.tilt +=
            (
                horizontalDirection *
                    0.18 -
                riverGame.player.tilt
            ) *
            0.14;

        const level =
            currentRiverLevel();

        const leftLimit =
            level.bankWidth + 22;

        const rightLimit =
            canvas.width -
            level.bankWidth -
            riverGame.player.width -
            22;

        riverGame.player.x =
            Math.max(
                leftLimit,
                Math.min(
                    rightLimit,
                    riverGame.player.x
                )
            );

        riverGame.player.y =
            Math.max(
                38,
                Math.min(
                    canvas.height -
                        riverGame.player
                            .height -
                        24,

                    riverGame.player.y
                )
            );
    }

    function updateRiverEntities(
        delta,
        now
    ) {
        const speed =
            riverSpeed();

        riverGame.entities =
            riverGame.entities.filter(
                (entity) => {
                    entity.y +=
                        speed *
                        delta;

                    entity.rotation +=
                        entity
                            .rotationSpeed *
                        delta;

                    if (
                        handleRiverCollision(
                            entity,
                            now
                        )
                    ) {
                        return false;
                    }

                    if (
                        entity.y >
                        canvas.height +
                            140
                    ) {
                        if (
                            entity.kind ===
                            "obstacle"
                        ) {
                            riverGame
                                .hazardsAvoided +=
                                1;

                            riverGame.score +=
                                10 *
                                riverGame
                                    .combo;
                        }

                        return false;
                    }

                    return true;
                }
            );
    }

    function updateRiverSpawning(
        deltaMilliseconds
    ) {
        const levelIndex =
            riverGame.level;

        riverGame.obstacleTimer -=
            deltaMilliseconds;

        riverGame.collectibleTimer -=
            deltaMilliseconds;

        riverGame.powerUpTimer -=
            deltaMilliseconds;

        if (
            riverGame.obstacleTimer <=
            0
        ) {
            createRiverWarning();

            const basicDelay =
                state.pathway ===
                "guided"
                    ? 1180
                    : state.pathway ===
                        "expert"
                        ? 820
                        : 980;

            riverGame.obstacleTimer =
                Math.max(
                    480,

                    basicDelay -
                        levelIndex *
                            75 +
                        randomBetween(
                            -120,
                            220
                        )
                );
        }

        if (
            riverGame.collectibleTimer <=
            0
        ) {
            createRiverCollectible();

            riverGame.collectibleTimer =
                randomBetween(
                    650,
                    1050
                );
        }

        if (
            riverGame.powerUpTimer <=
            0
        ) {
            const type =
                Math.random() <
                0.55
                    ? "shield"
                    : "boost";

            createRiverCollectible(
                type
            );

            riverGame.powerUpTimer =
                randomBetween(
                    15000,
                    23000
                );
        }
    }

    function updateRiverLevel() {
        const calculatedLevel =
            Math.min(
                RIVER_LEVELS.length -
                    1,

                Math.floor(
                    riverGame.elapsed /
                    riverGame
                        .levelDuration
                )
            );

        if (
            calculatedLevel >
            riverGame.level
        ) {
            riverGame.level =
                calculatedLevel;

            riverGame
                .pendingQuestionReason =
                `Level ${
                    riverGame.level +
                    1
                }`;

            beginRiverLevelTransition();
        }
    }

    function updateRiverGame(
        delta,
        now
    ) {
        if (
            riverGame.mode !==
            "running"
        ) {
            return;
        }

        const deltaMilliseconds =
            delta * 1000;

        riverGame.elapsed +=
            deltaMilliseconds;

        riverGame.backgroundOffset +=
            riverSpeed() *
            delta;

        riverGame.riverCurveOffset +=
            0.45 *
            delta;

        updateRiverMovement(
            delta
        );

        updateRiverWarnings(
            deltaMilliseconds
        );

        updateRiverSpawning(
            deltaMilliseconds
        );

        updateRiverEntities(
            delta,
            now
        );

        updateRiverParticles(
            deltaMilliseconds
        );

        updateRiverLevel();
        updateRiverHud();

        if (
            riverGame.elapsed >=
            riverGame.totalDuration
        ) {
            endRiverRun(true);
            return;
        }

        if (
            riverGame
                .pendingQuestionReason &&
            riverGame.mode ===
                "running"
        ) {
            openRiverQuestion(
                riverGame
                    .pendingQuestionReason
            );

            riverGame
                .pendingQuestionReason =
                null;
        }
    }

    function drawRiverBanks() {
        const level =
            currentRiverLevel();

        context.fillStyle =
            level.bankColour;

        context.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        const leftPoints = [];
        const rightPoints = [];

        for (
            let y = -60;
            y <=
            canvas.height + 60;
            y += 40
        ) {
            const curve =
                Math.sin(
                    y * 0.009 +
                    riverGame
                        .riverCurveOffset
                ) *
                (
                    riverGame.level >=
                    2
                        ? 34
                        : 22
                );

            leftPoints.push({
                x:
                    level.bankWidth +
                    curve,

                y
            });

            rightPoints.push({
                x:
                    canvas.width -
                    level.bankWidth +
                    curve,

                y
            });
        }

        const waterGradient =
            context
                .createLinearGradient(
                    0,
                    0,
                    0,
                    canvas.height
                );

        waterGradient.addColorStop(
            0,
            level.waterTop
        );

        waterGradient.addColorStop(
            1,
            level.waterBottom
        );

        context.fillStyle =
            waterGradient;

        context.beginPath();

        context.moveTo(
            leftPoints[0].x,
            leftPoints[0].y
        );

        leftPoints.forEach(
            (point) => {
                context.lineTo(
                    point.x,
                    point.y
                );
            }
        );

        [...rightPoints]
            .reverse()
            .forEach((point) => {
                context.lineTo(
                    point.x,
                    point.y
                );
            });

        context.closePath();
        context.fill();

        context.strokeStyle =
            "rgba(210, 249, 255, 0.65)";

        context.lineWidth = 5;

        [
            leftPoints,
            rightPoints
        ].forEach((points) => {
            context.beginPath();

            context.moveTo(
                points[0].x,
                points[0].y
            );

            points.forEach(
                (point) => {
                    context.lineTo(
                        point.x,
                        point.y
                    );
                }
            );

            context.stroke();
        });

        drawRiverCurrent(
            level
        );

        drawRiverScenery(
            level
        );
    }

    function drawRiverCurrent(
        level
    ) {
        const left =
            level.bankWidth + 38;

        const right =
            canvas.width -
            level.bankWidth -
            38;

        context.lineWidth = 3;

        for (
            let y = -80;
            y <
            canvas.height + 100;
            y += 68
        ) {
            const offset =
                riverGame
                    .backgroundOffset %
                68;

            const movingY =
                y + offset;

            const curve =
                Math.sin(
                    movingY *
                        0.014 +
                    riverGame
                        .riverCurveOffset
                ) *
                28;

            context.strokeStyle =
                "rgba(210, 249, 255, 0.27)";

            context.beginPath();

            context.moveTo(
                left +
                    20 +
                    curve,

                movingY
            );

            context.bezierCurveTo(
                canvas.width * 0.4,
                movingY + 18,

                canvas.width * 0.6,
                movingY - 18,

                right -
                    20 +
                    curve,

                movingY
            );

            context.stroke();
        }

        if (
            riverGame.level >= 1
        ) {
            context.fillStyle =
                "rgba(235, 252, 255, 0.32)";

            for (
                let index = 0;
                index < 20;
                index += 1
            ) {
                const x =
                    left +
                    (
                        index * 83 +
                        riverGame
                            .backgroundOffset *
                            0.42
                    ) %
                    Math.max(
                        100,
                        right - left
                    );

                const y =
                    (
                        index * 97 +
                        riverGame
                            .backgroundOffset
                    ) %
                    canvas.height;

                context.fillRect(
                    x,
                    y,
                    18,
                    3
                );
            }
        }
    }

    function drawRiverScenery(
        level
    ) {
        const sceneryOffset =
            riverGame
                .backgroundOffset *
            0.45;

        for (
            let index = 0;
            index < 10;
            index += 1
        ) {
            const y =
                (
                    index * 115 +
                    sceneryOffset
                ) %
                (
                    canvas.height +
                    120
                ) -
                60;

            const leftX =
                28 +
                (
                    index % 3
                ) *
                30;

            const rightX =
                canvas.width -
                38 -
                (
                    index % 3
                ) *
                30;

            if (
                riverGame.level <=
                1
            ) {
                context.fillStyle =
                    index % 2
                        ? "#35583f"
                        : "#284c37";

                context.beginPath();

                context.moveTo(
                    leftX,
                    y - 28
                );

                context.lineTo(
                    leftX - 17,
                    y + 20
                );

                context.lineTo(
                    leftX + 17,
                    y + 20
                );

                context.closePath();
                context.fill();

                context.beginPath();

                context.moveTo(
                    rightX,
                    y - 28
                );

                context.lineTo(
                    rightX - 17,
                    y + 20
                );

                context.lineTo(
                    rightX + 17,
                    y + 20
                );

                context.closePath();
                context.fill();
            } else {
                context.fillStyle =
                    riverGame.level ===
                    4
                        ? "#6d7052"
                        : "#426f45";

                context.beginPath();

                context.arc(
                    leftX,
                    y,
                    16,
                    0,
                    Math.PI * 2
                );

                context.fill();

                context.beginPath();

                context.arc(
                    rightX,
                    y,
                    16,
                    0,
                    Math.PI * 2
                );

                context.fill();
            }
        }
    }

        function drawRiverObstacle(entity) {
        context.save();

        context.translate(
            entity.x +
                entity.width / 2,
            entity.y +
                entity.height / 2
        );

        context.rotate(
            entity.rotation
        );

        if (
            entity.type ===
                "small-rock" ||
            entity.type ===
                "large-rock"
        ) {
            const radius =
                Math.min(
                    entity.width,
                    entity.height
                ) / 2;

            const gradient =
                context.createRadialGradient(
                    -radius / 3,
                    -radius / 3,
                    3,
                    0,
                    0,
                    radius
                );

            gradient.addColorStop(
                0,
                "#a9bbc0"
            );

            gradient.addColorStop(
                0.45,
                "#697b80"
            );

            gradient.addColorStop(
                1,
                "#37484d"
            );

            context.fillStyle =
                gradient;

            context.beginPath();

            context.moveTo(
                -radius,
                radius * 0.25
            );

            context.lineTo(
                -radius * 0.6,
                -radius * 0.78
            );

            context.lineTo(
                radius * 0.25,
                -radius
            );

            context.lineTo(
                radius,
                -radius * 0.1
            );

            context.lineTo(
                radius * 0.72,
                radius * 0.8
            );

            context.closePath();
            context.fill();
        } else if (
            entity.type === "log" ||
            entity.type ===
                "flood-debris"
        ) {
            context.fillStyle =
                "#724721";

            context.fillRect(
                -entity.width / 2,
                -entity.height / 2,
                entity.width,
                entity.height
            );

            context.strokeStyle =
                "#bc7a39";

            context.lineWidth = 4;

            context.strokeRect(
                -entity.width / 2,
                -entity.height / 2,
                entity.width,
                entity.height
            );

            context.strokeStyle =
                "rgba(35, 18, 8, 0.6)";

            context.lineWidth = 2;

            for (
                let x =
                    -entity.width / 2 +
                    18;
                x < entity.width / 2;
                x += 25
            ) {
                context.beginPath();

                context.moveTo(
                    x,
                    -entity.height / 2
                );

                context.lineTo(
                    x - 5,
                    entity.height / 2
                );

                context.stroke();
            }
        } else if (
            entity.type ===
            "whirlpool"
        ) {
            context.strokeStyle =
                "#d2f8ff";

            context.lineWidth = 6;

            for (
                let radius = 12;
                radius < 40;
                radius += 10
            ) {
                context.beginPath();

                context.arc(
                    0,
                    0,
                    radius,
                    entity.rotation +
                        radius * 0.04,
                    entity.rotation +
                        radius * 0.04 +
                        4.9
                );

                context.stroke();
            }
        } else if (
            entity.type === "sandbank"
        ) {
            context.fillStyle =
                "#d5b16b";

            context.beginPath();

            context.ellipse(
                0,
                0,
                entity.width / 2,
                entity.height / 2,
                0,
                0,
                Math.PI * 2
            );

            context.fill();

            context.strokeStyle =
                "#f1d58e";

            context.lineWidth = 3;
            context.stroke();
        } else if (
            entity.type ===
            "pollution"
        ) {
            context.fillStyle =
                "rgba(65, 45, 88, 0.88)";

            context.beginPath();

            context.ellipse(
                0,
                0,
                entity.width / 2,
                entity.height / 2,
                0,
                0,
                Math.PI * 2
            );

            context.fill();

            context.fillStyle =
                "#b9ff61";

            context.font =
                "bold 25px Arial";

            context.textAlign =
                "center";

            context.textBaseline =
                "middle";

            context.fillText(
                "!",
                0,
                1
            );
        } else {
            context.fillStyle =
                "#4c5960";

            context.fillRect(
                -entity.width / 2,
                -entity.height / 2,
                entity.width,
                entity.height
            );

            context.strokeStyle =
                "#8fa1a8";

            context.lineWidth = 4;

            context.strokeRect(
                -entity.width / 2,
                -entity.height / 2,
                entity.width,
                entity.height
            );
        }

        context.restore();
    }

    function drawRiverCollectible(entity) {
        context.save();

        context.translate(
            entity.x +
                entity.width / 2,
            entity.y +
                entity.height / 2
        );

        context.rotate(
            entity.rotation
        );

        context.shadowBlur = 22;
        context.shadowColor =
            entity.colour;

        if (entity.type === "water") {
            context.fillStyle =
                "#68ddff";

            context.beginPath();

            context.moveTo(
                0,
                -entity.height / 2
            );

            context.bezierCurveTo(
                entity.width / 2,
                0,
                entity.width / 2.3,
                entity.height / 2,
                0,
                entity.height / 2
            );

            context.bezierCurveTo(
                -entity.width / 2.3,
                entity.height / 2,
                -entity.width / 2,
                0,
                0,
                -entity.height / 2
            );

            context.fill();

            context.fillStyle =
                "rgba(255,255,255,0.65)";

            context.beginPath();

            context.arc(
                -7,
                6,
                4,
                0,
                Math.PI * 2
            );

            context.fill();
        } else if (
            entity.type ===
            "evidence"
        ) {
            context.fillStyle =
                "#ffd166";

            context.beginPath();
            context.moveTo(0, -22);
            context.lineTo(21, 0);
            context.lineTo(0, 22);
            context.lineTo(-21, 0);
            context.closePath();
            context.fill();

            context.fillStyle =
                "#092632";

            context.font =
                "bold 16px Arial";

            context.textAlign =
                "center";

            context.textBaseline =
                "middle";

            context.fillText(
                "E",
                0,
                1
            );
        } else if (
            entity.type === "map"
        ) {
            context.fillStyle =
                "#e8ddb2";

            context.fillRect(
                -23,
                -19,
                46,
                38
            );

            context.strokeStyle =
                "#5ecaa8";

            context.lineWidth = 3;

            context.beginPath();

            context.moveTo(
                -16,
                12
            );

            context.lineTo(
                -4,
                -8
            );

            context.lineTo(
                7,
                5
            );

            context.lineTo(
                17,
                -12
            );

            context.stroke();
        } else if (
            entity.type === "crate"
        ) {
            context.fillStyle =
                "#b96e23";

            context.fillRect(
                -24,
                -22,
                48,
                44
            );

            context.strokeStyle =
                "#ffd080";

            context.lineWidth = 4;

            context.strokeRect(
                -24,
                -22,
                48,
                44
            );

            context.beginPath();

            context.moveTo(
                -20,
                -18
            );

            context.lineTo(
                20,
                18
            );

            context.moveTo(
                20,
                -18
            );

            context.lineTo(
                -20,
                18
            );

            context.stroke();
        } else if (
            entity.type === "shield"
        ) {
            const pulse =
                1 +
                Math.sin(
                    performance.now() *
                        0.008
                ) *
                    0.08;

            context.scale(
                pulse,
                pulse
            );

            const shieldGlow =
                context.createRadialGradient(
                    0,
                    0,
                    3,
                    0,
                    0,
                    30
                );

            shieldGlow.addColorStop(
                0,
                "rgba(255, 221, 92, 0.9)"
            );

            shieldGlow.addColorStop(
                0.45,
                "rgba(70, 240, 255, 0.65)"
            );

            shieldGlow.addColorStop(
                1,
                "rgba(42, 174, 255, 0)"
            );

            context.fillStyle =
                shieldGlow;

            context.beginPath();

            context.arc(
                0,
                0,
                31,
                0,
                Math.PI * 2
            );

            context.fill();

            /*
             * Hexagonal energy shield.
             */

            context.beginPath();

            for (
                let side = 0;
                side < 6;
                side += 1
            ) {
                const angle =
                    -Math.PI / 2 +
                    side *
                        Math.PI /
                        3;

                const x =
                    Math.cos(angle) *
                    23;

                const y =
                    Math.sin(angle) *
                    23;

                if (side === 0) {
                    context.moveTo(
                        x,
                        y
                    );
                } else {
                    context.lineTo(
                        x,
                        y
                    );
                }
            }

            context.closePath();

            context.fillStyle =
                "rgba(20, 117, 168, 0.74)";

            context.strokeStyle =
                "#67f5ff";

            context.lineWidth = 4;

            context.shadowColor =
                "#55edff";

            context.shadowBlur = 16;

            context.fill();
            context.stroke();

            context.shadowBlur = 0;

            context.fillStyle =
                "#fff2a4";

            context.font =
                "bold 17px Arial";

            context.textAlign =
                "center";

            context.textBaseline =
                "middle";

            context.fillText(
                "S",
                0,
                1
            );

            context.fillStyle =
                "#ff7097";

            context.beginPath();

            context.arc(
                0,
                0,
                23,
                0,
                Math.PI * 2
            );

            context.fill();

            context.fillStyle =
                "#ffffff";

            context.font =
                "bold 16px Arial";

            context.textAlign =
                "center";

            context.textBaseline =
                "middle";

            context.fillText(
                "×2",
                0,
                1
            );
        }

        context.restore();
    }

        function drawActiveRiverShield(
        now,
        player
    ) {
        if (!riverGame.shield) {
            return;
        }

        const pulse =
            1 +
            Math.sin(
                now * 0.009
            ) *
                0.055;

        const radius =
            61 * pulse;

        context.save();

        context.rotate(
            now * 0.00035
        );

        const glow =
            context.createRadialGradient(
                0,
                0,
                28,
                0,
                0,
                radius + 16
            );

        glow.addColorStop(
            0,
            "rgba(67, 236, 255, 0.04)"
        );

        glow.addColorStop(
            0.65,
            "rgba(67, 236, 255, 0.18)"
        );

        glow.addColorStop(
            1,
            "rgba(255, 214, 76, 0)"
        );

        context.fillStyle = glow;

        context.beginPath();

        context.arc(
            0,
            0,
            radius + 17,
            0,
            Math.PI * 2
        );

        context.fill();

        /*
         * Two rotating hexagonal rings.
         */

        [radius, radius - 8]
            .forEach(
                (
                    ringRadius,
                    index
                ) => {
                    context.beginPath();

                    for (
                        let side = 0;
                        side < 6;
                        side += 1
                    ) {
                        const angle =
                            -Math.PI / 2 +
                            side *
                                Math.PI /
                                3;

                        const x =
                            Math.cos(
                                angle
                            ) *
                            ringRadius;

                        const y =
                            Math.sin(
                                angle
                            ) *
                            ringRadius;

                        if (side === 0) {
                            context.moveTo(
                                x,
                                y
                            );
                        } else {
                            context.lineTo(
                                x,
                                y
                            );
                        }
                    }

                    context.closePath();

                    context.strokeStyle =
                        index === 0
                            ? "rgba(94, 245, 255, 0.95)"
                            : "rgba(255, 220, 91, 0.7)";

                    context.lineWidth =
                        index === 0
                            ? 4
                            : 2;

                    context.shadowColor =
                        index === 0
                            ? "#4ceeff"
                            : "#ffdc5b";

                    context.shadowBlur =
                        16;

                    context.stroke();
                }
            );

        /*
         * Energy connection lines.
         */

        context.strokeStyle =
            "rgba(120, 247, 255, 0.28)";

        context.lineWidth = 1;

        for (
            let side = 0;
            side < 6;
            side += 1
        ) {
            const angle =
                -Math.PI / 2 +
                side *
                    Math.PI /
                    3;

            context.beginPath();

            context.moveTo(
                Math.cos(angle) *
                    (radius - 8),
                Math.sin(angle) *
                    (radius - 8)
            );

            context.lineTo(
                Math.cos(angle) *
                    radius,
                Math.sin(angle) *
                    radius
            );

            context.stroke();
        }

        context.shadowBlur = 0;
        context.restore();
    }

    function drawRiverRafter(
        x,
        y,
        vestColour
    ) {
        /*
         * Body and life jacket.
         */

        context.fillStyle =
            "#152f3a";

        context.beginPath();

        context.ellipse(
            x,
            y + 7,
            11,
            16,
            0,
            0,
            Math.PI * 2
        );

        context.fill();

        context.fillStyle =
            vestColour;

        context.beginPath();

        context.ellipse(
            x,
            y + 5,
            9,
            13,
            0,
            0,
            Math.PI * 2
        );

        context.fill();

        /*
         * Life-jacket straps.
         */

        context.strokeStyle =
            "#fff2b4";

        context.lineWidth = 2;

        context.beginPath();

        context.moveTo(
            x - 7,
            y + 2
        );

        context.lineTo(
            x + 7,
            y + 2
        );

        context.moveTo(
            x - 7,
            y + 8
        );

        context.lineTo(
            x + 7,
            y + 8
        );

        context.stroke();

        /*
         * Head and helmet.
         */

        context.fillStyle =
            "#d79b6e";

        context.beginPath();

        context.arc(
            x,
            y - 10,
            8,
            0,
            Math.PI * 2
        );

        context.fill();

        context.fillStyle =
            "#ffe054";

        context.beginPath();

        context.arc(
            x,
            y - 13,
            8,
            Math.PI,
            Math.PI * 2
        );

        context.fill();

        context.strokeStyle =
            "#172f39";

        context.lineWidth = 2;

        context.beginPath();

        context.moveTo(
            x - 7,
            y - 9
        );

        context.lineTo(
            x + 7,
            y - 9
        );

        context.stroke();
    }

    function drawRiverRaft(now) {
        const player =
            riverGame.player;

        const flashing =
            now <
                riverGame
                    .invulnerableUntil &&
            Math.floor(
                now / 110
            ) %
                2 ===
                0;

        if (flashing) {
            return;
        }

        context.save();

        context.translate(
            player.x +
                player.width / 2,
            player.y +
                player.height / 2
        );

        context.rotate(
            player.tilt
        );

        /*
         * Animated white-water wake.
         */

        const wakeMovement =
            Math.sin(
                now * 0.012
            ) *
            6;

        context.strokeStyle =
            "rgba(233, 254, 255, 0.74)";

        context.lineWidth = 6;
        context.lineCap = "round";

        [-20, 0, 20].forEach(
            (
                wakeX,
                index
            ) => {
                context.beginPath();

                context.moveTo(
                    wakeX,
                    player.height / 2 -
                        4
                );

                context.quadraticCurveTo(
                    wakeX +
                        (
                            index === 1
                                ? wakeMovement
                                : -wakeMovement
                        ),
                    player.height / 2 +
                        24,
                    wakeX +
                        (
                            index - 1
                        ) *
                            14,
                    player.height / 2 +
                        51
                );

                context.stroke();
            }
        );

        /*
         * Inflatable outer raft.
         */

        const raftGradient =
            context.createLinearGradient(
                -player.width / 2,
                0,
                player.width / 2,
                0
            );

        raftGradient.addColorStop(
            0,
            "#c94812"
        );

        raftGradient.addColorStop(
            0.45,
            "#ff9d18"
        );

        raftGradient.addColorStop(
            0.7,
            "#ffb92f"
        );

        raftGradient.addColorStop(
            1,
            "#c94812"
        );

        context.fillStyle =
            raftGradient;

        context.strokeStyle =
            "#66230e";

        context.lineWidth = 5;

        context.beginPath();

        context.moveTo(
            0,
            -player.height / 2
        );

        context.bezierCurveTo(
            player.width / 2 + 8,
            -player.height / 2 +
                10,
            player.width / 2 + 9,
            player.height / 2 -
                10,
            0,
            player.height / 2
        );

        context.bezierCurveTo(
            -player.width / 2 - 9,
            player.height / 2 -
                10,
            -player.width / 2 - 8,
            -player.height / 2 +
                10,
            0,
            -player.height / 2
        );

        context.closePath();
        context.fill();
        context.stroke();

        /*
         * Dark interior of the dinghy.
         */

        context.fillStyle =
            "#12313b";

        context.strokeStyle =
            "#f6ca65";

        context.lineWidth = 3;

        context.beginPath();

        context.moveTo(
            0,
            -player.height / 2 +
                13
        );

        context.bezierCurveTo(
            player.width / 2 - 7,
            -player.height / 2 +
                20,
            player.width / 2 - 8,
            player.height / 2 -
                18,
            0,
            player.height / 2 -
                12
        );

        context.bezierCurveTo(
            -player.width / 2 + 8,
            player.height / 2 -
                18,
            -player.width / 2 + 7,
            -player.height / 2 +
                20,
            0,
            -player.height / 2 +
                13
        );

        context.closePath();
        context.fill();
        context.stroke();

        /*
         * Inflatable floor and cross supports.
         */

        context.strokeStyle =
            "rgba(118, 218, 228, 0.55)";

        context.lineWidth = 3;

        [-16, 6, 28].forEach(
            (supportY) => {
                context.beginPath();

                context.moveTo(
                    -22,
                    supportY
                );

                context.lineTo(
                    22,
                    supportY
                );

                context.stroke();
            }
        );

        /*
         * Two rafters.
         */

        drawRiverRafter(
            -13,
            -12,
            "#ef3f3f"
        );

        drawRiverRafter(
            13,
            18,
            "#2a9bea"
        );

        /*
         * Paddles on both sides.
         */

        context.strokeStyle =
            "#f3dd9a";

        context.lineWidth = 4;
        context.lineCap = "round";

        context.beginPath();

        context.moveTo(
            -18,
            -13
        );

        context.lineTo(
            -46,
            24
        );

        context.moveTo(
            18,
            15
        );

        context.lineTo(
            46,
            -22
        );

        context.stroke();

        context.fillStyle =
            "#ffcb42";

        context.beginPath();

        context.ellipse(
            -48,
            28,
            6,
            12,
            0.65,
            0,
            Math.PI * 2
        );

        context.ellipse(
            48,
            -26,
            6,
            12,
            0.65,
            0,
            Math.PI * 2
        );

        context.fill();

        /*
         * Glowing active shield.
         */

        drawActiveRiverShield(
            now,
            player
        );

        context.restore();
    }

        function drawRiverEffects() {
        riverGame.particles.forEach(
            (particle) => {
                const alpha =
                    Math.max(
                        0,
                        particle.life /
                            particle
                                .maximumLife
                    );

                context.globalAlpha =
                    alpha;

                context.fillStyle =
                    particle.colour;

                context.beginPath();

                context.arc(
                    particle.x,
                    particle.y,
                    particle.size,
                    0,
                    Math.PI * 2
                );

                context.fill();
            }
        );

        context.globalAlpha = 1;

        riverGame.floatingMessages.forEach(
            (message) => {
                const alpha =
                    Math.max(
                        0,
                        message.life /
                            message
                                .maximumLife
                    );

                context.globalAlpha =
                    alpha;

                context.fillStyle =
                    message.colour;

                context.font =
                    "bold 22px Arial";

                context.textAlign =
                    "center";

                context.fillText(
                    message.text,
                    message.x,
                    message.y
                );
            }
        );

        context.globalAlpha = 1;

        riverGame.warnings.forEach(
            (warning) => {
                const pulse =
                    0.65 +
                    Math.sin(
                        performance.now() *
                            0.018
                    ) *
                        0.25;

                context.globalAlpha =
                    pulse;

                context.fillStyle =
                    "#ff596d";

                context.beginPath();

                context.moveTo(
                    warning.x +
                        warning.width / 2,
                    14
                );

                context.lineTo(
                    warning.x +
                        warning.width / 2 -
                        14,
                    40
                );

                context.lineTo(
                    warning.x +
                        warning.width / 2 +
                        14,
                    40
                );

                context.closePath();
                context.fill();

                context.fillStyle =
                    "#ffffff";

                context.font =
                    "bold 15px Arial";

                context.textAlign =
                    "center";

                context.fillText(
                    "!",
                    warning.x +
                        warning.width / 2,
                    35
                );
            }
        );

        context.globalAlpha = 1;
    }

    function drawRiverGame(
        now = performance.now()
    ) {
        if (!context) {
            return;
        }

        context.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        drawRiverBanks();

        riverGame.entities.forEach(
            (entity) => {
                if (
                    entity.kind ===
                    "obstacle"
                ) {
                    drawRiverObstacle(
                        entity
                    );
                } else {
                    drawRiverCollectible(
                        entity
                    );
                }
            }
        );

        drawRiverRaft(now);
        drawRiverEffects();
    }

    function riverGameLoop(now) {
        const delta =
            Math.min(
                (
                    now -
                    riverGame
                        .lastFrameTime
                ) /
                    1000,
                0.035
            );

        riverGame.lastFrameTime =
            now;

        updateRiverGame(
            delta,
            now
        );

        drawRiverGame(now);

        if (
            ![
                "ready",
                "complete",
                "game-over"
            ].includes(
                riverGame.mode
            )
        ) {
            riverGame.animationFrame =
                requestAnimationFrame(
                    riverGameLoop
                );
        }
    }

    function beginRiverLoop() {
        cancelAnimationFrame(
            riverGame.animationFrame
        );

        riverGame.lastFrameTime =
            performance.now();

        riverGame.animationFrame =
            requestAnimationFrame(
                riverGameLoop
            );
    }

    function chooseRiverQuestion() {
        const pathway =
            state.pathway ||
            "standard";

        const questions =
            RIVER_QUESTIONS[
                pathway
            ] ||
            RIVER_QUESTIONS.standard;

        let available =
            questions.filter(
                (_, index) =>
                    !riverGame
                        .askedQuestions
                        .includes(index)
            );

        if (!available.length) {
            riverGame.askedQuestions =
                [];

            available = [
                ...questions
            ];
        }

        const selected =
            available[
                Math.floor(
                    Math.random() *
                        available.length
                )
            ];

        const selectedIndex =
            questions.indexOf(
                selected
            );

        riverGame.askedQuestions.push(
            selectedIndex
        );

        return selected;
    }

    function openRiverQuestion(reason) {
        if (
            riverGame.mode ===
                "game-over" ||
            riverGame.mode ===
                "complete"
        ) {
            return;
        }

        riverGame.mode =
            "question";

        const question =
            chooseRiverQuestion();

        const overlay =
            $("#riverQuestionOverlay");

        const options =
            $("#riverQuestionOptions");

        $("#riverQuestionTitle")
            .textContent =
            `${question.type} · ${
                reason ||
                "River checkpoint"
            }`;

        $("#riverQuestionText")
            .textContent =
            question.question;

        $("#riverQuestionReward")
            .textContent =
            `+${
                RIVER_ARCADE_RULES
                    .questionReward
            }`;

        $("#riverQuestionFeedback")
            .textContent = "";

        $("#riverQuestionFeedback")
            .className =
            "game-feedback";

        $("#continueRiverButton")
            .classList.add(
                "hidden"
            );

        options.innerHTML = "";

        shuffle(
            question.choices
        ).forEach(
            ([value, label]) => {
                const button =
                    document
                        .createElement(
                            "button"
                        );

                button.type =
                    "button";

                button.className =
                    "river-question-option";

                button.textContent =
                    label;

                button.dataset.value =
                    value;

                button.addEventListener(
                    "click",
                    () => {
                        if (
                            button.disabled
                        ) {
                            return;
                        }

                        if (
                            value !==
                            question.answer
                        ) {
                            button
                                .classList
                                .add(
                                    "is-incorrect"
                                );

                            $("#riverQuestionFeedback")
                                .textContent =
                                state.pathway ===
                                    "guided"
                                    ? "Not quite. Use the clue and try another answer."
                                    : "That does not match the river evidence. Try again.";

                            $("#riverQuestionFeedback")
                                .className =
                                "game-feedback hint";

                            return;
                        }

                        riverGame
                            .questionsCorrect +=
                            1;

                        riverGame.score +=
                            RIVER_ARCADE_RULES
                                .questionReward *
                            riverGame.combo;

                        button
                            .classList
                            .add(
                                "is-correct"
                            );

                        $$(
                            ".river-question-option",
                            options
                        ).forEach(
                            (option) => {
                                option.disabled =
                                    true;
                            }
                        );

                        $("#riverQuestionFeedback")
                            .textContent =
                            question.explanation;

                        $("#riverQuestionFeedback")
                            .className =
                            "game-feedback success";

                        if (
                            riverGame
                                .questionsCorrect %
                                RIVER_ARCADE_RULES
                                    .shieldQuestionsRequired ===
                            0
                        ) {
                            riverGame.shield =
                                true;

                            $("#riverQuestionFeedback")
                                .textContent +=
                                " Bonus: River shield awarded.";
                        }

                        $("#continueRiverButton")
                            .classList.remove(
                                "hidden"
                            );

                        updateRiverHud();
                    }
                );

                options.append(
                    button
                );
            }
        );

        overlay.classList.remove(
            "hidden"
        );

        setRiverStatus(
            "River Run paused for a geography checkpoint."
        );
    }

    $("#continueRiverButton")
        ?.addEventListener(
            "click",
            () => {
                $("#riverQuestionOverlay")
                    .classList.add(
                        "hidden"
                    );

                riverGame.mode =
                    "running";

                riverGame.lastFrameTime =
                    performance.now();

                setRiverStatus(
                    `${currentRiverLevel().name}: continue collecting evidence and avoiding hazards.`
                );
            }
        );

    function beginRiverLevelTransition() {
        riverGame.mode =
            "level-transition";

        const level =
            currentRiverLevel();

        $("#levelUpNumber")
            .textContent =
            `Level ${level.number}`;

        $("#levelUpTitle")
            .textContent =
            level.name;

        $("#levelUpMessage")
            .textContent =
            `${level.speedName} current unlocked. Keep playing or move to the next challenge.`;

        const levelPanel =
            $(
                "#levelUpOverlay .level-up-panel"
            );

        let levelActions =
            $("#levelChoiceActions");

        if (!levelActions) {
            levelActions =
                document.createElement(
                    "div"
                );

            levelActions.id =
                "levelChoiceActions";

            levelActions.className =
                "river-level-choice-actions";

            levelActions.innerHTML = `
                <button
                    class="primary-button"
                    id="keepPlayingRiverButton"
                    type="button"
                >
                    Continue River Run
                </button>

                <button
                    class="secondary-button"
                    id="skipRiverRunButton"
                    type="button"
                >
                    Bank Score and Start Evidence
                </button>
            `;

            levelPanel.append(
                levelActions
            );

            $("#keepPlayingRiverButton")
                .addEventListener(
                    "click",
                    () => {
                        $("#levelUpOverlay")
                            .classList.add(
                                "hidden"
                            );

                        const reason =
                            riverGame
                                .pendingQuestionReason ||
                            `Level ${
                                currentRiverLevel()
                                    .number
                            }`;

                        riverGame
                            .pendingQuestionReason =
                            null;

                        openRiverQuestion(
                            reason
                        );
                    }
                );

            $("#skipRiverRunButton")
                .addEventListener(
                    "click",
                    () => {
                        /*
                         * Stop the river immediately.
                         */

                        cancelAnimationFrame(
                            riverGame
                                .animationFrame
                        );

                        riverGame.mode =
                            "complete";

                        /*
                         * Hide every game overlay.
                         */

                        $("#levelUpOverlay")
                            ?.classList.add(
                                "hidden"
                            );

                        $("#riverQuestionOverlay")
                            ?.classList.add(
                                "hidden"
                            );

                        $("#riverCompleteOverlay")
                            ?.classList.add(
                                "hidden"
                            );

                        $("#gameOverOverlay")
                            ?.classList.add(
                                "hidden"
                            );

                        /*
                         * Save the player's score.
                         */

                        state.gameComplete =
                            true;

                        state.game = {
                            score:
                                Math.round(
                                    riverGame
                                        .score
                                ),

                            evidence:
                                riverGame
                                    .evidenceTokens,

                            waterSamples:
                                riverGame
                                    .waterSamples,

                            evidenceTokens:
                                riverGame
                                    .evidenceTokens,

                            hazardsAvoided:
                                riverGame
                                    .hazardsAvoided,

                            questionsCorrect:
                                riverGame
                                    .questionsCorrect,

                            highestCombo:
                                riverGame
                                    .highestCombo,

                            collisions:
                                riverGame
                                    .collisions,

                            levelReached:
                                Math.min(
                                    5,
                                    riverGame
                                        .level +
                                        1
                                ),

                            rank:
                                calculateRiverRank()
                        };

                        /*
                         * Unlock Evidence before running
                         * any optional display updates.
                         */

                        markStageComplete(
                            "river-run"
                        );

                        state.unlockedStageIndex =
                            Math.max(
                                state
                                    .unlockedStageIndex,
                                STAGES.indexOf(
                                    "evidence"
                                )
                            );

                        saveProgress();

                        /*
                         * Open the next task immediately.
                         */

                        showStage(
                            "evidence",
                            false
                        );

                        /*
                         * Update the evidence cards after
                         * the new stage has opened.
                         */

                        try {
                            updateEvidenceResults();
                            renderEvidenceCards();
                        } catch (error) {
                            console.warn(
                                "Evidence display update failed:",
                                error
                            );
                        }

                        scrollToElement(
                            $("#evidence")
                        );
                    }
                );
        }

        $("#levelUpOverlay")
            .classList.remove(
                "hidden"
            );

        setRiverStatus(
            `Level ${Math.max(
                1,
                level.number - 1
            )} complete. Continue playing or bank your score.`
        );
    }

        function calculateRiverRank() {
        const score =
            riverGame.score;

        if (score >= 15000) {
            return "River Legend";
        }

        if (score >= 10500) {
            return "River Champion";
        }

        if (score >= 7000) {
            return "Rapids Ranger";
        }

        if (score >= 3500) {
            return "Current Controller";
        }

        return "River Rookie";
    }

    function updateRiverResults() {
        $("#resultGameScore")
            .textContent =
            Math.round(
                riverGame.score
            ).toLocaleString();

        $("#resultWaterSamples")
            .textContent =
            riverGame.waterSamples;

        $("#resultEvidenceTokens")
            .textContent =
            riverGame.evidenceTokens;

        $("#resultHazardsAvoided")
            .textContent =
            riverGame.hazardsAvoided;

        $("#resultQuestionsCorrect")
            .textContent =
            riverGame.questionsCorrect;

        $("#resultHighestCombo")
            .textContent =
            `×${riverGame.highestCombo}`;

        $("#resultCollisions")
            .textContent =
            riverGame.collisions;

        $("#resultLevelReached")
            .textContent =
            Math.min(
                5,
                riverGame.level + 1
            );

        $("#gameFinalRank")
            .textContent =
            calculateRiverRank();
    }

    function endRiverRun(success) {
        cancelAnimationFrame(
            riverGame.animationFrame
        );

        riverGame.mode =
            success
                ? "complete"
                : "game-over";

        updateRiverResults();
        updateRiverHud();
        drawRiverGame();

        $("#pauseGameButton")
            .disabled = true;

        if (!success) {
            $("#gameOverScore")
                .textContent =
                Math.round(
                    riverGame.score
                ).toLocaleString();

            $("#gameOverOverlay")
                .classList.remove(
                    "hidden"
                );

            setRiverStatus(
                "Game over. Select Try River Run Again to restart."
            );

            return;
        }

        $("#riverCompleteOverlay")
            .classList.remove(
                "hidden"
            );

        setRiverStatus(
            "River mouth reached. Expedition complete."
        );
    }

    function startRiverRun() {
        resetRiverGame();

        riverGame.mode =
            "running";

        $("#gameStartOverlay")
            .classList.add(
                "hidden"
            );

        $("#gameOverOverlay")
            .classList.add(
                "hidden"
            );

        $("#riverCompleteOverlay")
            .classList.add(
                "hidden"
            );

        $("#riverQuestionOverlay")
            .classList.add(
                "hidden"
            );

        $("#levelUpOverlay")
            .classList.add(
                "hidden"
            );

        $("#riverRunResults")
            .classList.add(
                "hidden"
            );

        $("#pauseGameButton")
            .disabled = false;

        $("#pauseGameButton")
            .textContent =
            "Pause";

        setRiverStatus(
            "Level 1: collect field items and avoid river hazards."
        );

        updateRiverHud();
        drawRiverGame();
        beginRiverLoop();
    }

    $("#startPracticeButton")
        ?.addEventListener(
            "click",
            startRiverRun
        );

    /*
     * Add a replay option to the successful
     * completion screen.
     */

    const finishRiverButton =
        $("#finishRiverRunButton");

    if (
        finishRiverButton &&
        !$("#replayCompletedRiverButton")
    ) {
        finishRiverButton.textContent =
            "Continue to Evidence";

        const replayButton =
            document.createElement(
                "button"
            );

        replayButton.type =
            "button";

        replayButton.id =
            "replayCompletedRiverButton";

        replayButton.className =
            "secondary-button";

        replayButton.textContent =
            "Play River Run Again";

        replayButton.addEventListener(
            "click",
            startRiverRun
        );

        finishRiverButton
            .insertAdjacentElement(
                "afterend",
                replayButton
            );
    }

    $("#retryRiverRunButton")
        ?.addEventListener(
            "click",
            startRiverRun
        );

    $("#pauseGameButton")
        ?.addEventListener(
            "click",
            () => {
                if (
                    riverGame.mode ===
                    "running"
                ) {
                    riverGame.mode =
                        "paused";

                    $("#pauseGameButton")
                        .textContent =
                        "Resume";

                    setRiverStatus(
                        "River Run paused."
                    );

                    return;
                }

                if (
                    riverGame.mode ===
                    "paused"
                ) {
                    riverGame.mode =
                        "running";

                    riverGame.lastFrameTime =
                        performance.now();

                    $("#pauseGameButton")
                        .textContent =
                        "Pause";

                    setRiverStatus(
                        "River Run resumed."
                    );
                }
            }
        );

    $("#restartGameButton")
        ?.addEventListener(
            "click",
            () => {
                const restart =
                    window.confirm(
                        "Restart River Run from Level 1?"
                    );

                if (!restart) {
                    return;
                }

                startRiverRun();
            }
        );

    $("#finishRiverRunButton")
        ?.addEventListener(
            "click",
            () => {
                $("#riverCompleteOverlay")
                    .classList.add(
                        "hidden"
                    );

                $("#riverRunResults")
                    .classList.remove(
                        "hidden"
                    );

                state.gameComplete =
                    true;

                state.game = {
                    score:
                        Math.round(
                            riverGame.score
                        ),

                    evidence:
                        riverGame
                            .evidenceTokens,

                    waterSamples:
                        riverGame
                            .waterSamples,

                    evidenceTokens:
                        riverGame
                            .evidenceTokens,

                    hazardsAvoided:
                        riverGame
                            .hazardsAvoided,

                    questionsCorrect:
                        riverGame
                            .questionsCorrect,

                    highestCombo:
                        riverGame
                            .highestCombo,

                    collisions:
                        riverGame
                            .collisions,

                    levelReached: 5,

                    rank:
                        calculateRiverRank()
                };

                updateEvidenceResults();
                renderEvidenceCards();
                saveProgress();

                window.setTimeout(
                    () => {
                        unlockAndShow(
                            "river-run",
                            "evidence"
                        );
                    },
                    850
                );
            }
        );

    window.addEventListener(
        "keydown",
        (event) => {
            const control =
                RIVER_CONTROL_KEYS[
                    event.key
                ];

            if (!control) {
                return;
            }

            if (
                riverGame.mode ===
                "running"
            ) {
                event.preventDefault();

                riverGame.keys[
                    control
                ] = true;
            }
        }
    );

    window.addEventListener(
        "keyup",
        (event) => {
            const control =
                RIVER_CONTROL_KEYS[
                    event.key
                ];

            if (!control) {
                return;
            }

            riverGame.keys[
                control
            ] = false;
        }
    );

    $$(
        "[data-game-control]"
    ).forEach((button) => {
        const control =
            button.dataset
                .gameControl;

        function activateControl(
            event
        ) {
            event.preventDefault();

            if (
                riverGame.mode !==
                "running"
            ) {
                return;
            }

            riverGame.keys[
                control
            ] = true;

            button.classList.add(
                "is-pressed"
            );
        }

        function deactivateControl(
            event
        ) {
            event.preventDefault();

            riverGame.keys[
                control
            ] = false;

            button.classList.remove(
                "is-pressed"
            );
        }

        button.addEventListener(
            "pointerdown",
            activateControl
        );

        button.addEventListener(
            "pointerup",
            deactivateControl
        );

        button.addEventListener(
            "pointercancel",
            deactivateControl
        );

        button.addEventListener(
            "pointerleave",
            deactivateControl
        );
    });

    window.addEventListener(
        "blur",
        () => {
            Object.keys(
                riverGame.keys
            ).forEach((key) => {
                riverGame.keys[key] =
                    false;
            });
        }
    );

    /*
     * Compatibility functions used by the existing
     * GeoQuest initialisation code farther down the file.
     */

    const game = riverGame;

    function resetPlayer() {
        resetRiverPlayer();
    }

    function updateGameDisplay() {
        updateRiverHud();
    }

    function drawGame() {
        drawRiverGame();
    }

    resetRiverGame();
    drawRiverGame();

        /* =====================================================
       EVIDENCE REVIEW
       ===================================================== */

    function updateEvidenceResults() {
        const result = state.game;

        $("#resultWaterSamples")
            .textContent =
            result.waterSamples;

        $("#resultEvidenceTokens")
            .textContent =
            result.evidenceTokens;

        $("#resultHazardsAvoided")
            .textContent =
            result.hazardsAvoided;

        $("#resultGameScore")
            .textContent =
            result.score;
    }

    function renderEvidenceCards() {
        $("#evidenceCardGrid")
            .innerHTML =
            EVIDENCE_CARDS
                .map(
                    (card) => `
                        <article class="evidence-card">
                            <div
                                class="evidence-card__icon"
                                aria-hidden="true"
                            >
                                ${card.icon}
                            </div>

                            <span>
                                ${card.course}
                            </span>

                            <h3>
                                ${card.title}
                            </h3>

                            <p>
                                ${card.text}
                            </p>
                        </article>
                    `
                )
                .join("");
    }

    function renderEvidenceQuestions() {
        if (!state.pathway) {
            return;
        }

        const questions =
            EVIDENCE_QUESTIONS[
                state.pathway
            ];

        const container =
            $("#evidenceQuestionList");

        container.innerHTML =
            questions
                .map(
                    (
                        question,
                        index
                    ) => {
                        const choices =
                            shuffle(
                                question.choices
                            )
                                .map(
                                    ([
                                        value,
                                        label
                                    ]) =>
                                        `<option value="${value}">${label}</option>`
                                )
                                .join("");

                        return `
                            <label class="evidence-question">

                                <p>
                                    ${index + 1}. ${question.prompt}
                                </p>

                                <select
                                    data-evidence-answer="${question.answer}"
                                    aria-label="Answer evidence question ${index + 1}"
                                >
                                    <option value="">
                                        Choose an answer
                                    </option>

                                    ${choices}
                                </select>

                            </label>
                        `;
                    }
                )
                .join("");
    }

    $("#checkEvidenceButton")
        ?.addEventListener(
            "click",
            () => {
                const selects =
                    $$(
                        "[data-evidence-answer]"
                    );

                if (
                    selects.some(
                        (select) =>
                            !select.value
                    )
                ) {
                    setFeedback(
                        $("#evidenceFeedback"),
                        "Complete every part of the evidence report.",
                        "error"
                    );

                    return;
                }

                const incorrect =
                    selects.filter(
                        (select) =>
                            select.value !==
                            select.dataset
                                .evidenceAnswer
                    );

                selects.forEach(
                    (select) => {
                        const wrapper =
                            select.closest(
                                ".evidence-question"
                            );

                        const correct =
                            select.value ===
                            select.dataset
                                .evidenceAnswer;

                        wrapper.style
                            .borderColor =
                            correct
                                ? "var(--green)"
                                : "var(--red)";
                    }
                );

                if (incorrect.length) {
                    setFeedback(
                        $("#evidenceFeedback"),
                        `${incorrect.length} answer${incorrect.length === 1 ? "" : "s"} need another look. Use the evidence cards above.`,
                        "hint"
                    );

                    return;
                }

                state.evidenceComplete =
                    true;

                selects.forEach(
                    (select) => {
                        select.disabled =
                            true;
                    }
                );

                $("#checkEvidenceButton")
                    .disabled = true;

                setFeedback(
                    $("#evidenceFeedback"),
                    "Evidence report accepted. Field Log unlocked.",
                    "success"
                );

                window.setTimeout(
                    () => {
                        unlockAndShow(
                            "evidence",
                            "bookwork"
                        );
                    },
                    650
                );
            }
        );

    /* =====================================================
       BOOKWORK
       ===================================================== */

    function renderBookwork() {
        if (!state.pathway) {
            return;
        }

        const pathway =
            PATHWAYS[
                state.pathway
            ];

        $("#bookworkTitle")
            .textContent =
            pathway.bookworkTitle;

        $("#bookworkInstructions")
            .innerHTML =
            pathway.bookworkSteps
                .map(
                    (
                        step,
                        index
                    ) => `
                        <div class="bookwork-step">

                            <span>
                                ${index + 1}
                            </span>

                            <p>
                                ${step}
                            </p>

                        </div>
                    `
                )
                .join("");

        $("#bookworkChecklist")
            .innerHTML =
            pathway.bookworkChecklist
                .map(
                    (item) => `
                        <div class="bookwork-checklist-item">
                            <span>
                                ${item}
                            </span>
                        </div>
                    `
                )
                .join("");
    }

    $("#bookworkConfirmation")
        ?.addEventListener(
            "change",
            (event) => {
                $("#completeBookworkButton")
                    .disabled =
                    !event.target
                        .checked;
            }
        );

    $("#completeBookworkButton")
        ?.addEventListener(
            "click",
            () => {
                if (
                    !$("#bookworkConfirmation")
                        .checked
                ) {
                    return;
                }

                state.bookworkComplete =
                    true;

                $("#bookworkConfirmation")
                    .disabled = true;

                $("#completeBookworkButton")
                    .disabled = true;

                setFeedback(
                    $("#bookworkFeedback"),
                    "Field Log recorded. Flood Decision unlocked.",
                    "success"
                );

                window.setTimeout(
                    () => {
                        unlockAndShow(
                            "bookwork",
                            "decision"
                        );
                    },
                    650
                );
            }
        );

    /* =====================================================
       FLOOD DECISION
       ===================================================== */

    function renderDecisionOptions() {
        const choices =
            shuffle([
                [
                    "a",
                    "Use Site A: low floodplain homes"
                ],
                [
                    "b",
                    "Use Site B: raised community centre"
                ],
                [
                    "c",
                    "Use Site C: narrow valley road"
                ],
                [
                    "d",
                    "Use Site D: coastal river mouth"
                ]
            ]);

        $("#decisionOptions")
            .innerHTML = "";

        choices.forEach(
            ([value, label]) => {
                const button =
                    document.createElement(
                        "button"
                    );

                button.type =
                    "button";

                button.className =
                    "decision-option";

                button.dataset.decision =
                    value;

                button.textContent =
                    label;

                button.addEventListener(
                    "click",
                    () => {
                        state.selectedDecision =
                            value;

                        $$(
                            ".decision-option"
                        ).forEach(
                            (option) => {
                                option
                                    .classList
                                    .toggle(
                                        "is-selected",
                                        option
                                            .dataset
                                            .decision ===
                                            value
                                    );
                            }
                        );
                    }
                );

                $("#decisionOptions")
                    .append(
                        button
                    );
            }
        );
    }

    $$("[data-location]")
        .forEach(
            (button) => {
                button.addEventListener(
                    "click",
                    () => {
                        const locationId =
                            button.dataset
                                .location;

                        const location =
                            LOCATIONS[
                                locationId
                            ];

                        $$(
                            "[data-location]"
                        ).forEach(
                            (card) => {
                                card
                                    .classList
                                    .toggle(
                                        "is-selected",
                                        card ===
                                            button
                                    );
                            }
                        );

                        $("#locationTerminalTitle")
                            .textContent =
                            location.title;

                        $("#locationTerminalText")
                            .textContent =
                            location.text;

                        $("#locationElevation")
                            .textContent =
                            location.elevation;

                        $("#locationRiverCondition")
                            .textContent =
                            location.river;

                        $("#locationRisk")
                            .textContent =
                            location.risk;

                        $("#locationClue")
                            .textContent =
                            location.clue;

                        $("#locationData")
                            .classList
                            .remove(
                                "hidden"
                            );
                    }
                );
            }
        );

    $("#decisionReason")
        ?.addEventListener(
            "input",
            (event) => {
                $("#decisionCharacterCount")
                    .textContent =
                    event.target
                        .value.length;
            }
        );

    $("#submitDecisionButton")
        ?.addEventListener(
            "click",
            () => {
                const pathway =
                    pathwaySettings();

                const reason =
                    $("#decisionReason")
                        .value
                        .trim();

                if (
                    !state.selectedDecision
                ) {
                    setFeedback(
                        $("#decisionFeedback"),
                        "Select one emergency shelter.",
                        "error"
                    );

                    return;
                }

                if (
                    state.selectedDecision !==
                    "b"
                ) {
                    setFeedback(
                        $("#decisionFeedback"),
                        state.pathway ===
                            "guided"
                            ? "That location is still close to dangerous water. Open the site reports and look for higher ground away from the river."
                            : "That site remains exposed to flooding or access hazards. Compare its elevation and river condition with the other reports.",
                        "hint"
                    );

                    $$(
                        ".decision-option"
                    ).forEach(
                        (option) => {
                            option
                                .classList
                                .toggle(
                                    "is-incorrect",
                                    option
                                        .dataset
                                        .decision ===
                                        state
                                            .selectedDecision
                                );
                        }
                    );

                    return;
                }

                if (
                    pathway.showReasons &&
                    reason.length <
                        pathway
                            .decisionMinimum
                ) {
                    setFeedback(
                        $("#decisionFeedback"),
                        `Your explanation needs at least ${pathway.decisionMinimum} characters. Use elevation, distance from the river and safe access as evidence.`,
                        "error"
                    );

                    return;
                }

                state.decisionComplete =
                    true;

                $$(
                    ".decision-option"
                ).forEach(
                    (option) => {
                        option.disabled =
                            true;

                        option
                            .classList
                            .toggle(
                                "is-correct",
                                option.dataset
                                    .decision ===
                                    "b"
                            );
                    }
                );

                $("#decisionReason")
                    .disabled = true;

                $("#submitDecisionButton")
                    .disabled = true;

                setFeedback(
                    $("#decisionFeedback"),
                    "Response accepted. Site B provides higher ground, lower flood exposure and safer access.",
                    "success"
                );

                updateJournalSummary();

                window.setTimeout(
                    () => {
                        unlockAndShow(
                            "decision",
                            "journal"
                        );
                    },
                    750
                );
            }
        );

            /* =====================================================
       JOURNAL
       ===================================================== */

    function renderJournal() {
        if (!state.pathway) {
            return;
        }

        const pathway =
            pathwaySettings();

        const container =
            $("#journalQuestionContainer");

        container.innerHTML = `
            <label class="journal-question">

                <span>
                    ${pathway.journalPrompt}
                </span>

                <textarea
                    id="journalReflection"
                    rows="6"
                    maxlength="650"
                    placeholder="${pathway.journalPlaceholder}"
                ></textarea>

            </label>
        `;
    }

    function updateJournalSummary() {
        $("#journalPathway")
            .textContent =
            pathwaySettings().title;

        $("#journalScore")
            .textContent =
            state.game.score;

        $("#journalEvidence")
            .textContent =
            `${state.game.evidenceTokens} tokens and ${state.game.waterSamples} samples`;

        $("#journalDecision")
            .textContent =
            state.decisionComplete
                ? "Site B · Raised community centre"
                : "Not submitted";
    }

    $("#completeQuestButton")
        ?.addEventListener(
            "click",
            () => {
                const reflection =
                    $("#journalReflection")
                        ?.value
                        .trim() ||
                    "";

                const requiredLength =
                    pathwaySettings()
                        .journalMinimum;

                if (
                    reflection.length <
                    requiredLength
                ) {
                    setFeedback(
                        $("#journalFeedback"),
                        `Add a little more detail. Your response needs at least ${requiredLength} characters.`,
                        "error"
                    );

                    return;
                }

                state.journalComplete =
                    true;

                markStageComplete(
                    "journal"
                );

                saveProgress();
                showResults();
            }
        );

    /* =====================================================
       REWARD
       ===================================================== */

    function ownsReward() {
        return getSavedStringArray(
            REWARD_STORAGE_KEY
        ).includes(
            REWARD_ID
        );
    }

    function showRewardCharacter() {
        $("#rewardPack")
            .classList.add(
                "hidden"
            );

        $("#rewardReveal")
            .classList.remove(
                "hidden",
                "is-revealing"
            );

        requestAnimationFrame(
            () => {
                $("#rewardReveal")
                    .classList.add(
                        "is-revealing"
                    );
            }
        );
    }

    function prepareReward() {
        $("#rewardPack")
            .classList.remove(
                "hidden",
                "is-opening"
            );

        $("#rewardReveal")
            .classList.add(
                "hidden"
            );

        $("#rewardReveal")
            .classList.remove(
                "is-revealing"
            );

        $("#rewardOwnedMessage")
            .classList.add(
                "hidden"
            );

        $("#viewCollectionButton")
            .classList.add(
                "hidden"
            );

        $("#claimGeoGogoButton")
            .classList.remove(
                "hidden"
            );

        $("#claimGeoGogoButton")
            .disabled = false;

        $("#claimGeoGogoButton")
            .textContent =
            "Add to my collection";

        $("#rewardCrateButton")
            .disabled = false;

        if (ownsReward()) {
            showRewardCharacter();

            $("#claimGeoGogoButton")
                .classList.add(
                    "hidden"
                );

            $("#rewardOwnedMessage")
                .classList.remove(
                    "hidden"
                );

            $("#viewCollectionButton")
                .classList.remove(
                    "hidden"
                );
        }
    }

    function showResults() {
        $("#resultPathway")
            .textContent =
            pathwaySettings().title;

        $("#resultFinalScore")
            .textContent =
            state.game.score;

        $("#resultFinalEvidence")
            .textContent =
            `${
                state.game
                    .evidenceTokens +
                state.game
                    .waterSamples
            } collected`;

        prepareReward();

        $("#resultsDialog")
            .showModal();

        document.body
            .classList
            .add(
                "dialog-open"
            );
    }

    let rewardOpening =
        false;

    $("#rewardCrateButton")
        ?.addEventListener(
            "click",
            () => {
                if (
                    rewardOpening ||
                    ownsReward()
                ) {
                    return;
                }

                rewardOpening =
                    true;

                $("#rewardPack")
                    .classList.add(
                        "is-opening"
                    );

                $("#rewardCrateButton")
                    .disabled = true;

                window.setTimeout(
                    () => {
                        showRewardCharacter();

                        rewardOpening =
                            false;

                        $("#rewardCrateButton")
                            .disabled =
                            false;
                    },
                    1450
                );
            }
        );

    $("#claimGeoGogoButton")
        ?.addEventListener(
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

                $("#claimGeoGogoButton")
                    .disabled = true;

                $("#claimGeoGogoButton")
                    .textContent =
                    "GeoGogo collected";

                $("#rewardOwnedMessage")
                    .classList.remove(
                        "hidden"
                    );

                $("#viewCollectionButton")
                    .classList.remove(
                        "hidden"
                    );
            }
        );

    /* =====================================================
       DIALOGS
       ===================================================== */

    function openDialog(dialog) {
        if (!dialog) {
            return;
        }

        dialog.showModal();

        document.body
            .classList
            .add(
                "dialog-open"
            );
    }

    function closeDialog(dialog) {
        if (!dialog) {
            return;
        }

        dialog.close();

        if (!$("dialog[open]")) {
            document.body
                .classList
                .remove(
                    "dialog-open"
                );
        }
    }

    $("#openInstructionsButton")
        ?.addEventListener(
            "click",
            () => {
                openDialog(
                    $("#instructionsDialog")
                );
            }
        );

    $("#openBookworkExampleButton")
        ?.addEventListener(
            "click",
            () => {
                openDialog(
                    $("#bookworkExampleDialog")
                );
            }
        );

    $$(
        "[data-close-dialog]"
    ).forEach(
        (button) => {
            button.addEventListener(
                "click",
                () => {
                    closeDialog(
                        $(
                            `#${button.dataset.closeDialog}`
                        )
                    );
                }
            );
        }
    );

    $$("dialog")
        .forEach(
            (dialog) => {
                dialog.addEventListener(
                    "click",
                    (event) => {
                        if (
                            event.target ===
                                dialog &&
                            !dialog
                                .classList
                                .contains(
                                    "results-dialog"
                                )
                        ) {
                            closeDialog(
                                dialog
                            );
                        }
                    }
                );

                dialog.addEventListener(
                    "close",
                    () => {
                        if (
                            !$(
                                "dialog[open]"
                            )
                        ) {
                            document.body
                                .classList
                                .remove(
                                    "dialog-open"
                                );
                        }
                    }
                );
            }
        );

            /* =====================================================
       RESET AND REPLAY
       ===================================================== */

    function restartQuest() {
        const restart =
            window.confirm(
                "Restart Quest 5? This will clear your Race the River progress on this browser."
            );

        if (!restart) {
            return;
        }

        localStorage.removeItem(
            PROGRESS_STORAGE_KEY
        );

        window.location.reload();
    }

    $("#restartQuestButton")
        ?.addEventListener(
            "click",
            restartQuest
        );

    $("#replayQuestButton")
        ?.addEventListener(
            "click",
            restartQuest
        );

    /* =====================================================
       RESTORE SAVED PROGRESS
       ===================================================== */

    function restoreSavedProgress() {
        const saved =
            readProgress();

        if (
            !saved ||
            !saved.pathway ||
            !PATHWAYS[
                saved.pathway
            ]
        ) {
            return;
        }

        state.pathway =
            saved.pathway;

        state.unlockedStageIndex =
            Math.min(
                Number(
                    saved
                        .unlockedStageIndex
                ) ||
                    0,
                STAGES.length - 1
            );

        state.completedStages =
            Array.isArray(
                saved.completedStages
            )
                ? saved
                      .completedStages
                      .filter(
                          (stage) =>
                              STAGES.includes(
                                  stage
                              )
                      )
                : [];

        state.riverPartsComplete =
            Boolean(
                saved
                    .riverPartsComplete
            );

        state.gameComplete =
            Boolean(
                saved.gameComplete
            );

        state.evidenceComplete =
            Boolean(
                saved
                    .evidenceComplete
            );

        state.bookworkComplete =
            Boolean(
                saved
                    .bookworkComplete
            );

        state.decisionComplete =
            Boolean(
                saved
                    .decisionComplete
            );

        state.journalComplete =
            Boolean(
                saved
                    .journalComplete
            );

        state.selectedDecision =
            saved.selectedDecision ||
            null;

        if (
            saved.game &&
            typeof saved.game ===
                "object"
        ) {
            state.game = {
                ...state.game,
                ...saved.game
            };
        }

        $$(
            "[data-pathway-card]"
        ).forEach(
            (card) => {
                card.classList.toggle(
                    "is-selected",
                    card.dataset
                        .pathwayCard ===
                        state.pathway
                );
            }
        );

        $$(
            "[data-select-pathway]"
        ).forEach(
            (button) => {
                button.textContent =
                    button.dataset
                        .selectPathway ===
                    state.pathway
                        ? "Continue this pathway"
                        : `Choose ${
                              PATHWAYS[
                                  button
                                      .dataset
                                      .selectPathway
                              ].title
                          }`;
            }
        );

        renderCurriculum();
        updateEvidenceResults();
        renderEvidenceCards();
        updateJournalSummary();

        $("#curriculumSection")
            .classList.remove(
                "hidden"
            );

        $("#missionLockedPanel")
            .classList.add(
                "hidden"
            );

        setFeedback(
            $("#pathwayMessage"),
            `${PATHWAYS[state.pathway].title} was previously selected. Select it again or continue below.`,
            "success"
        );
    }

    /* =====================================================
       INITIALISE
       ===================================================== */

    function initialiseQuest() {
        populateRiverSelects();
        renderDecisionOptions();
        restoreSavedProgress();

        game.health =
            PATHWAYS.standard
                .maxHealth;

        resetPlayer();
        updateGameDisplay();
        drawGame();
        updateStageNavigation();

        const pathway =
            state.pathway
                ? PATHWAYS[
                      state.pathway
                  ]
                : null;

        $("#decisionReasonLabel")
            .classList.toggle(
                "hidden",
                !pathway
                    ?.showReasons
            );
    }

    initialiseQuest();

    /* =====================================================
       RELIABLE PATHWAY LAUNCH
       Ensures Stage 00 always opens after pathway selection
       ===================================================== */

    document.addEventListener(
        "click",
        (event) => {
            const pathwayButton =
                event.target.closest(
                    "[data-select-pathway]"
                );

            if (!pathwayButton) {
                return;
            }

            const pathwayId =
                pathwayButton.dataset
                    .selectPathway;

            if (
                !PATHWAYS[
                    pathwayId
                ]
            ) {
                return;
            }

            /*
             * Run after the original pathway button code
             * has finished.
             */

            window.setTimeout(
                () => {
                    state.pathway =
                        pathwayId;

                    state.missionEntered =
                        true;

                    state.unlockedStageIndex =
                        Math.max(
                            state
                                .unlockedStageIndex,
                            0
                        );

                    $("#curriculumSection")
                        ?.classList.remove(
                            "hidden"
                        );

                    $("#missionLockedPanel")
                        ?.classList.add(
                            "hidden"
                        );

                    $("#lockedOverlay")
                        ?.classList.add(
                            "hidden"
                        );

                    $("#questContent")
                        ?.classList.remove(
                            "hidden",
                            "locked",
                            "is-locked"
                        );

                    /*
                     * Hide every activity except
                     * the first briefing.
                     */

                    $$("[data-stage]")
                        .forEach(
                            (section) => {
                                section
                                    .classList
                                    .toggle(
                                        "hidden",
                                        section
                                            .dataset
                                            .stage !==
                                            "briefing"
                                    );
                            }
                        );

                    updateStageNavigation();
                    saveProgress();

                    showStage(
                        "briefing",
                        false
                    );

                    scrollToElement(
                        $("#curriculumSection")
                    );
                },
                0
            );
        },
        true
    );

    /* =====================================================
       RIVER RUN LEVEL CHOICES AND RESULTS
       ===================================================== */

    function saveCurrentRiverRun() {
        updateRiverResults();

        state.gameComplete =
            true;

        state.game = {
            score:
                Math.round(
                    riverGame.score
                ),

            evidence:
                riverGame
                    .evidenceTokens,

            waterSamples:
                riverGame
                    .waterSamples,

            evidenceTokens:
                riverGame
                    .evidenceTokens,

            hazardsAvoided:
                riverGame
                    .hazardsAvoided,

            questionsCorrect:
                riverGame
                    .questionsCorrect,

            highestCombo:
                riverGame
                    .highestCombo,

            collisions:
                riverGame
                    .collisions,

            levelReached:
                Math.min(
                    5,
                    riverGame.level +
                        1
                ),

            rank:
                calculateRiverRank()
        };

        updateEvidenceResults();
        renderEvidenceCards();

        markStageComplete(
            "river-run"
        );

        saveProgress();
    }

    function showBankedRiverResults() {
        cancelAnimationFrame(
            riverGame.animationFrame
        );

        riverGame.mode =
            "complete";

        $("#levelUpOverlay")
            ?.classList.add(
                "hidden"
            );

        $("#riverQuestionOverlay")
            ?.classList.add(
                "hidden"
            );

        $("#riverCompleteOverlay")
            ?.classList.add(
                "hidden"
            );

        $("#gameOverOverlay")
            ?.classList.add(
                "hidden"
            );

        $("#pauseGameButton")
            .disabled = true;

        saveCurrentRiverRun();

        $("#riverRunResults")
            .classList.remove(
                "hidden"
            );

        setRiverStatus(
            `Run banked: ${Math.round(
                riverGame.score
            ).toLocaleString()} points.`
        );

        scrollToElement(
            $("#riverRunResults")
        );
    }

    const riverResultsPanel =
        $("#riverRunResults");

    if (
        riverResultsPanel &&
        !$("#riverResultsActions")
    ) {
        const resultActions =
            document.createElement(
                "div"
            );

        resultActions.id =
            "riverResultsActions";

        resultActions.className =
            "river-results-actions";

        resultActions.innerHTML = `
            <button
                class="primary-button"
                id="continueToEvidenceButton"
                type="button"
            >
                Continue to Evidence
            </button>

            <button
                class="secondary-button"
                id="replayFromResultsButton"
                type="button"
            >
                Play River Run Again
            </button>
        `;

        riverResultsPanel.append(
            resultActions
        );
    }

    $("#continueToEvidenceButton")
        ?.addEventListener(
            "click",
            () =>
                showStage(
                    "evidence"
                )
        );

    $("#replayFromResultsButton")
        ?.addEventListener(
            "click",
            startRiverRun
        );

    const originalFinishRiverButton =
        $("#finishRiverRunButton");

    if (
        originalFinishRiverButton
    ) {
        const cleanFinishRiverButton =
            originalFinishRiverButton
                .cloneNode(true);

        cleanFinishRiverButton
            .textContent =
            "View Final Score";

        originalFinishRiverButton
            .replaceWith(
                cleanFinishRiverButton
            );

        cleanFinishRiverButton
            .addEventListener(
                "click",
                showBankedRiverResults
            );
    }

    /* =====================================================
       SAVED PATHWAY CONTINUE OVERRIDE
       ===================================================== */

    document.addEventListener(
        "click",
        (event) => {
            const pathwayButton =
                event.target.closest(
                    "[data-select-pathway]"
                );

            if (!pathwayButton) {
                return;
            }

            const pathwayId =
                pathwayButton.dataset
                    .selectPathway;

            if (
                !PATHWAYS[
                    pathwayId
                ]
            ) {
                return;
            }

            const continuingSavedPathway =
                state.pathway ===
                    pathwayId &&
                (
                    state.completedStages
                        .length >
                        0 ||
                    state
                        .unlockedStageIndex >
                        0
                );

            window.setTimeout(
                () => {
                    state.pathway =
                        pathwayId;

                    state.missionEntered =
                        true;

                    const furthestCompleted =
                        state
                            .completedStages
                            .reduce(
                                (
                                    furthest,
                                    stageId
                                ) =>
                                    Math.max(
                                        furthest,
                                        STAGES.indexOf(
                                            stageId
                                        )
                                    ),
                                -1
                            );

                    state.unlockedStageIndex =
                        Math.max(
                            state
                                .unlockedStageIndex,
                            Math.min(
                                furthestCompleted +
                                    1,
                                STAGES.length -
                                    1
                            ),
                            0
                        );

                    $("#curriculumSection")
                        ?.classList.remove(
                            "hidden"
                        );

                    $("#missionLockedPanel")
                        ?.classList.add(
                            "hidden"
                        );

                    $("#lockedOverlay")
                        ?.classList.add(
                            "hidden"
                        );

                    $("#questContent")
                        ?.classList.remove(
                            "hidden",
                            "locked",
                            "is-locked"
                        );

                    let targetStage =
                        "briefing";

                    if (
                        continuingSavedPathway
                    ) {
                        const completedStages =
                            new Set(
                                state
                                    .completedStages
                            );

                        if (
                            state
                                .decisionComplete ||
                            completedStages
                                .has(
                                    "decision"
                                )
                        ) {
                            targetStage =
                                "journal";
                        } else if (
                            state
                                .bookworkComplete ||
                            completedStages
                                .has(
                                    "bookwork"
                                )
                        ) {
                            targetStage =
                                "decision";
                        } else if (
                            state
                                .evidenceComplete ||
                            completedStages
                                .has(
                                    "evidence"
                                )
                        ) {
                            targetStage =
                                "bookwork";
                        } else if (
                            state
                                .gameComplete ||
                            completedStages
                                .has(
                                    "river-run"
                                )
                        ) {
                            targetStage =
                                "evidence";
                        } else if (
                            state
                                .riverPartsComplete ||
                            completedStages
                                .has(
                                    "river-parts"
                                )
                        ) {
                            targetStage =
                                "river-run";
                        } else if (
                            completedStages
                                .has(
                                    "briefing"
                                )
                        ) {
                            targetStage =
                                "river-parts";
                        }
                    }

                    const targetIndex =
                        STAGES.indexOf(
                            targetStage
                        );

                    state.unlockedStageIndex =
                        Math.max(
                            state
                                .unlockedStageIndex,
                            targetIndex
                        );

                    updateStageNavigation();
                    saveProgress();

                    showStage(
                        targetStage,
                        false
                    );

                    scrollToElement(
                        continuingSavedPathway
                            ? $(
                                  `#${targetStage}`
                              )
                            : $(
                                  "#curriculumSection"
                              )
                    );
                },
                0
            );
        },
        true
    );

    /* =====================================================
       FORCE REMOVE MISSION LOCK AFTER PATHWAY SELECTION
       ===================================================== */

    function removeRiverMissionLock() {
        document
            .querySelectorAll(
                "#missionLockedPanel, .mission-locked-panel"
            )
            .forEach(
                (panel) => {
                    panel.classList.add(
                        "hidden"
                    );

                    panel.style
                        .setProperty(
                            "display",
                            "none",
                            "important"
                        );

                    panel.setAttribute(
                        "aria-hidden",
                        "true"
                    );
                }
            );

        const questContent =
            document.querySelector(
                "#questContent"
            );

        questContent
            ?.classList.remove(
                "hidden",
                "locked",
                "is-locked"
            );

        questContent
            ?.style
            .removeProperty(
                "display"
            );
    }

    document.addEventListener(
        "click",
        (event) => {
            const pathwayButton =
                event.target.closest(
                    "[data-select-pathway]"
                );

            if (!pathwayButton) {
                return;
            }

            removeRiverMissionLock();

            window.setTimeout(
                removeRiverMissionLock,
                100
            );
        },
        true
    );

    /* =====================================================
       RELIABLE SAVING AND CONTINUE-JOURNEY FIX
       ===================================================== */

    /*
     * Replace the original stage-unlock function so every
     * completed activity is saved immediately.
     */

    unlockAndShow = function (
        currentStage,
        nextStage
    ) {
        markStageComplete(
            currentStage
        );

        const nextStageIndex =
            STAGES.indexOf(
                nextStage
            );

        if (nextStageIndex >= 0) {
            state.unlockedStageIndex =
                Math.max(
                    state.unlockedStageIndex,
                    nextStageIndex
                );
        }

        saveProgress();
        updateStageNavigation();

        showStage(
            nextStage
        );
    };

    /*
     * Work out the first activity that has not yet
     * been completed.
     */

    function findSavedJourneyStage() {
        const completed =
            new Set(
                state.completedStages
            );

        if (
            state.journalComplete ||
            completed.has(
                "journal"
            )
        ) {
            return "journal";
        }

        if (
            state.decisionComplete ||
            completed.has(
                "decision"
            )
        ) {
            return "journal";
        }

        if (
            state.bookworkComplete ||
            completed.has(
                "bookwork"
            )
        ) {
            return "decision";
        }

        if (
            state.evidenceComplete ||
            completed.has(
                "evidence"
            )
        ) {
            return "bookwork";
        }

        if (
            state.gameComplete ||
            completed.has(
                "river-run"
            ) ||
            state.unlockedStageIndex >=
                STAGES.indexOf(
                    "evidence"
                )
        ) {
            return "evidence";
        }

        if (
            state.riverPartsComplete ||
            completed.has(
                "river-parts"
            ) ||
            state.unlockedStageIndex >=
                STAGES.indexOf(
                    "river-run"
                )
        ) {
            return "river-run";
        }

        if (
            completed.has(
                "briefing"
            ) ||
            state.unlockedStageIndex >=
                STAGES.indexOf(
                    "river-parts"
                )
        ) {
            return "river-parts";
        }

        return "briefing";
    }

    /*
     * This runs after the older pathway handlers and
     * makes the saved journey position authoritative.
     */

    document.addEventListener(
        "click",
        (event) => {
            const pathwayButton =
                event.target.closest(
                    "[data-select-pathway]"
                );

            if (!pathwayButton) {
                return;
            }

            const pathwayId =
                pathwayButton.dataset
                    .selectPathway;

            if (
                !PATHWAYS[
                    pathwayId
                ]
            ) {
                return;
            }

            window.setTimeout(
                () => {
                    state.pathway =
                        pathwayId;

                    state.missionEntered =
                        true;

                    const targetStage =
                        findSavedJourneyStage();

                    const targetIndex =
                        STAGES.indexOf(
                            targetStage
                        );

                    state.unlockedStageIndex =
                        Math.max(
                            state.unlockedStageIndex,
                            targetIndex
                        );

                    $("#curriculumSection")
                        ?.classList.remove(
                            "hidden"
                        );

                    $("#missionLockedPanel")
                        ?.classList.add(
                            "hidden"
                        );

                    $("#lockedOverlay")
                        ?.classList.add(
                            "hidden"
                        );

                    $("#questContent")
                        ?.classList.remove(
                            "hidden",
                            "locked",
                            "is-locked"
                        );

                    updateStageNavigation();
                    saveProgress();

                    showStage(
                        targetStage,
                        false
                    );

                    scrollToElement(
                        $(
                            `#${targetStage}`
                        )
                    );
                },
                150
            );
        },
        true
    );

})();