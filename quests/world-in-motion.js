"use strict";

/* =====================================================
   WORLD IN MOTION
   CLEAN JAVASCRIPT: PART 1

   Includes:
   - Quest state
   - Difficulty selection
   - Stage navigation
   - Earth-layer task
   - True randomisation
   ===================================================== */

/* =====================================================
   SELECTOR HELPERS
   ===================================================== */

const $ = (selector, parent = document) =>
    parent.querySelector(selector);

const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

/* =====================================================
   QUEST CONFIGURATION
   ===================================================== */

const LEVEL_CONFIG = {
    guided: {
        name: "Guided Explorer",
        yearBand: "Years 4–5",
        requiredEvidence: 3,
        requireExtension: false,
        requireExpertWriting: false,

        learningObjective:
            "Learn how Earth moves and how this can cause earthquakes, volcanoes and large waves.",

        successCriteria: [
            "name the main layers inside Earth",
            "match plate movements with pictures",
            "find three important clues",
            "choose safe actions for people"
        ],

        vocabulary: [
            "crust",
            "mantle",
            "plate",
            "earthquake",
            "volcano",
            "tsunami"
        ],

        evidenceOfLearning:
            "Complete picture-matching activities, collect three clues and choose a safety plan."
    },

    explorer: {
        name: "Field Investigator",
        yearBand: "Years 6–7",
        requiredEvidence: 5,
        requireExtension: true,
        requireExpertWriting: false,

        learningObjective:
            "Understand how tectonic plate movement changes Earth and creates connected natural hazards.",

        successCriteria: [
            "identify and describe Earth’s main layers",
            "recognise three types of plate movement",
            "connect evidence with geological hazards",
            "recommend actions that protect communities"
        ],

        vocabulary: [
            "crust",
            "mantle",
            "outer core",
            "inner core",
            "tectonic plate",
            "plate boundary",
            "natural hazard"
        ],

        evidenceOfLearning:
            "Complete the full investigation, analyse five reports and record a geological report."
    },

    expert: {
        name: "Tectonic Expert",
        yearBand: "Years 8–9",
        requiredEvidence: 5,
        requireExtension: true,
        requireExpertWriting: true,

        learningObjective:
            "Analyse how interactions at tectonic plate boundaries produce geological processes, hazards and risks for communities.",

        successCriteria: [
            "explain the structure of Earth using scientific terminology",
            "compare convergent, divergent and transform boundaries",
            "analyse several sources of geological evidence",
            "justify an emergency response using connected evidence"
        ],

        vocabulary: [
            "lithosphere",
            "mantle",
            "outer core",
            "inner core",
            "convergent",
            "divergent",
            "transform",
            "seismic evidence",
            "secondary hazard"
        ],

        evidenceOfLearning:
            "Analyse every report, complete the extension challenges and justify the final warning using evidence."
    }
};

const LAYER_CONFIG = {
    crust: {
        name: "Crust",
        originalLabel: "Outer region"
    },

    mantle: {
        name: "Mantle",
        originalLabel: "Thick rocky region"
    },

    "outer-core": {
        name: "Outer core",
        originalLabel: "Liquid centre region"
    },

    "inner-core": {
        name: "Inner core",
        originalLabel: "Central region"
    }
};

/* =====================================================
   SHARED QUEST STATE
   ===================================================== */

const questState = {
    selectedLevel: "",
    knowledgeComplete: false,

    completedStages: new Set(),

    selectedLayer: "",
    placedLayers: new Set(),

    selectedBoundary: "",
    completedBoundaries: new Set(),
    boundaryAnalysisComplete: false,

    selectedEvidence: "",
    selectedEvidenceAnswerCorrect: false,
    collectedEvidence: new Set(),
    evidenceAssessmentComplete: false,

    selectedAction: "",
    deployedActions: new Set(),
    extensionComplete: false,

    selectedWarning: "",
    finalDecisionComplete: false,

    bookworkComplete: false,
    questComplete: false,
    rewardClaimed: false
};

/* =====================================================
   GENERAL HELPERS
   ===================================================== */

function shuffleArray(items) {
    const shuffled = [...items];

    for (
        let index = shuffled.length - 1;
        index > 0;
        index -= 1
    ) {
        const randomIndex =
            Math.floor(
                Math.random() *
                (index + 1)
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

function shuffleChildren(container) {
    if (!container) {
        return;
    }

    shuffleArray(
        [...container.children]
    ).forEach((child) => {
        container.appendChild(child);
    });
}

function shuffleSelectOptions(select) {
    if (!select) {
        return;
    }

    const placeholder =
        [...select.options].find(
            (option) =>
                option.value === ""
        );

    const answers =
        [...select.options].filter(
            (option) =>
                option.value !== ""
        );

    shuffleArray(answers).forEach(
        (option) => {
            select.appendChild(option);
        }
    );

    if (placeholder) {
        select.insertBefore(
            placeholder,
            select.firstChild
        );
    }

    select.value = "";
}

function setFeedback(
    element,
    message,
    type = "info"
) {
    if (!element) {
        return;
    }

    element.textContent = message;

    element.classList.remove(
        "info-feedback",
        "success-feedback",
        "error-feedback",
        "warning-feedback",
        "is-success",
        "is-error",
        "is-warning"
    );

    if (type === "success") {
        element.classList.add(
            "success-feedback",
            "is-success"
        );
    } else if (type === "error") {
        element.classList.add(
            "error-feedback",
            "is-error"
        );
    } else if (type === "warning") {
        element.classList.add(
            "warning-feedback",
            "is-warning"
        );
    } else {
        element.classList.add(
            "info-feedback"
        );
    }
}

function scrollToSection(sectionId) {
    document
        .getElementById(sectionId)
        ?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
}

function selectedLevelConfig() {
    return (
        LEVEL_CONFIG[
            questState.selectedLevel
        ] || null
    );
}

/* =====================================================
   LEVEL EXTENSIONS
   ===================================================== */

function updateLevelExtensions() {
    const levelOrder = {
        guided: 1,
        explorer: 2,
        expert: 3
    };

    const selectedOrder =
        levelOrder[
            questState.selectedLevel
        ] || 1;

    $$(".level-extension").forEach(
        (extension) => {
            const required =
                extension.dataset
                    .minimumLevel ||
                "explorer";

            extension.classList.toggle(
                "hidden",
                selectedOrder <
                    levelOrder[required]
            );
        }
    );
}

/* =====================================================
   STAGE LOCKING
   ===================================================== */

const stageUnlockRules = {
    "knowledge-briefing": () =>
        Boolean(
            questState.selectedLevel
        ),

    "earth-core": () =>
        questState.knowledgeComplete,

    "boundary-lab": () =>
        questState.completedStages.has(0),

    "evidence-board": () =>
        questState.completedStages.has(1),

    "protect-island": () =>
        questState.completedStages.has(2),

    "final-decision": () =>
        questState.completedStages.has(3)
};

function updateStageLocks() {
    Object.entries(
        stageUnlockRules
    ).forEach(
        ([sectionId, unlockRule]) => {
            const section =
                document.getElementById(
                    sectionId
                );

            if (!section) {
                return;
            }

            const unlocked =
                unlockRule();

            section.classList.toggle(
                "stage-locked",
                !unlocked
            );

            section.setAttribute(
                "aria-disabled",
                String(!unlocked)
            );
        }
    );

    updateProgressNavigation();
}

/* =====================================================
   PROGRESS NAVIGATION
   ===================================================== */

const progressButtons =
    $$(".progress-stage");

function targetIsUnlocked(target) {
    if (target === "mission-briefing") {
        return true;
    }

    if (target === "earth-core") {
        return questState
            .knowledgeComplete;
    }

    return (
        stageUnlockRules[target]?.() ||
        false
    );
}

function targetIsComplete(target) {
    const completedTargets = {
        "mission-briefing":
            questState.knowledgeComplete,

        "earth-core":
            questState
                .completedStages.has(0),

        "boundary-lab":
            questState
                .completedStages.has(1),

        "evidence-board":
            questState
                .completedStages.has(2),

        "protect-island":
            questState
                .completedStages.has(3),

        "final-decision":
            questState
                .completedStages.has(4)
    };

    return Boolean(
        completedTargets[target]
    );
}

function updateProgressNavigation() {
    progressButtons.forEach((button) => {
        const target =
            button.dataset.progressTarget;

        button.disabled =
            !targetIsUnlocked(target);

        button.classList.toggle(
            "completed",
            targetIsComplete(target)
        );
    });

    const progressFill =
        $("#missionProgressFill");

    if (progressFill) {
        const completedAmount =
            questState.completedStages.size +
            (
                questState
                    .knowledgeComplete
                    ? 1
                    : 0
            );

        progressFill.style.width =
            `${Math.min(
                100,
                completedAmount / 5 * 100
            )}%`;
    }
}

progressButtons.forEach((button) => {
    button.addEventListener("click", () => {
        if (button.disabled) {
            return;
        }

        progressButtons.forEach(
            (progressButton) => {
                progressButton.classList.remove(
                    "active"
                );
            }
        );

        button.classList.add("active");

        scrollToSection(
            button.dataset.progressTarget
        );
    });
});

function completeStage(
    stageNumber,
    nextSectionId
) {
    questState.completedStages.add(
        stageNumber
    );

    updateStageLocks();

    if (nextSectionId) {
        window.setTimeout(() => {
            scrollToSection(
                nextSectionId
            );
        }, 250);
    }
}

/* =====================================================
   LEVEL SELECTION
   ===================================================== */

const levelCards =
    $$(".level-card");

const confirmLevelButton =
    $("#confirmLevelButton");

const levelFeedback =
    $("#levelFeedback");

const selectedPathwayBadge =
    $("#selectedPathwayBadge");

const pathwayLearningObjective =
    $("#pathwayLearningObjective");

const pathwaySuccessCriteria =
    $("#pathwaySuccessCriteria");

const pathwayVocabularyList =
    $("#pathwayVocabularyList");

const pathwayEvidenceOfLearning =
    $("#pathwayEvidenceOfLearning");

/*
   Updates the visible curriculum information whenever
   a student chooses a pathway.
*/

function updatePathwayLearningMission(level) {
    const config =
        LEVEL_CONFIG[level];

    if (!config) {
        return;
    }

    if (selectedPathwayBadge) {
        selectedPathwayBadge.textContent =
            `${config.name} · ${config.yearBand}`;

        selectedPathwayBadge.classList.add(
            "pathway-selected"
        );
    }

    if (pathwayLearningObjective) {
        pathwayLearningObjective.textContent =
            config.learningObjective;
    }

    if (pathwaySuccessCriteria) {
        pathwaySuccessCriteria.innerHTML = "";

        config.successCriteria.forEach(
            (criterion) => {
                const listItem =
                    document.createElement("li");

                listItem.textContent =
                    criterion;

                pathwaySuccessCriteria.appendChild(
                    listItem
                );
            }
        );
    }

    if (pathwayVocabularyList) {
        pathwayVocabularyList.innerHTML = "";

        config.vocabulary.forEach(
            (word) => {
                const vocabularyTag =
                    document.createElement("span");

                vocabularyTag.textContent =
                    word;

                pathwayVocabularyList.appendChild(
                    vocabularyTag
                );
            }
        );
    }

    if (pathwayEvidenceOfLearning) {
        pathwayEvidenceOfLearning.textContent =
            config.evidenceOfLearning;
    }
}

levelCards.forEach((card) => {
    card.setAttribute(
        "aria-pressed",
        "false"
    );

    card.addEventListener("click", () => {
        const level =
            card.dataset.level;

        if (!LEVEL_CONFIG[level]) {
            return;
        }

        questState.selectedLevel =
            level;

        levelCards.forEach(
            (levelCard) => {
                const selected =
                    levelCard === card;

                levelCard.classList.toggle(
                    "selected",
                    selected
                );

                levelCard.classList.toggle(
                    "is-selected",
                    selected
                );

                levelCard.setAttribute(
                    "aria-pressed",
                    String(selected)
                );
            }
        );

        updatePathwayLearningMission(
            level
        );

        confirmLevelButton.disabled =
            false;

        setFeedback(
            levelFeedback,
            `${LEVEL_CONFIG[level].name} selected. Read your Learning Mission, then confirm your pathway.`,
            "success"
        );
    });
});

confirmLevelButton?.addEventListener(
    "click",
    () => {
        if (
            !questState.selectedLevel
        ) {
            setFeedback(
                levelFeedback,
                "Choose a pathway first.",
                "warning"
            );

            return;
        }

        updateLevelExtensions();
        updateStageLocks();

        setFeedback(
            levelFeedback,
            `${selectedLevelConfig().name} confirmed. Read the mission briefing before entering Earth’s core.`,
            "success"
        );

        window.setTimeout(() => {
            scrollToSection(
                "knowledge-briefing"
            );
        }, 250);
    }
);

/* =====================================================
   KNOWLEDGE BRIEFING
   ===================================================== */

const beginCoreMissionButton =
    $("#beginCoreMissionButton");

beginCoreMissionButton?.addEventListener(
    "click",
    () => {
        questState.knowledgeComplete =
            true;

        updateStageLocks();

        scrollToSection("earth-core");
    }
);

/* =====================================================
   STAGE 1: EARTH-LAYER ELEMENTS
   ===================================================== */

const layerCardBank =
    $("#layerCardBank");

const layerCards =
    $$(".layer-card");

const earthDropRegions =
    $$(".earth-drop-region");

const layerFeedback =
    $("#layerFeedback");

const layerProgressCount =
    $("#layerProgressCount");

const resetLayersButton =
    $("#resetLayersButton");

const completeLayerStageButton =
    $("#completeLayerStageButton");

const earthLegend =
    $("#earthLegend");

/* =====================================================
   STAGE 1 DISPLAY
   ===================================================== */

function updateLayerProgress() {
    const placed =
        questState.placedLayers.size;

    if (layerProgressCount) {
        layerProgressCount.textContent =
            `${placed} / 4`;
    }

    if (completeLayerStageButton) {
        completeLayerStageButton.disabled =
            placed !== 4;
    }
}

function selectLayer(layer) {
    if (
        !layer ||
        questState.placedLayers.has(
            layer
        )
    ) {
        return;
    }

    questState.selectedLayer = layer;

    layerCards.forEach((card) => {
        const selected =
            card.dataset.layerCard ===
            layer;

        card.classList.toggle(
            "selected",
            selected
        );

        card.classList.toggle(
            "is-selected",
            selected
        );

        card.setAttribute(
            "aria-pressed",
            String(selected)
        );
    });

    setFeedback(
        layerFeedback,
        `${LAYER_CONFIG[layer].name} selected. Now place it on the matching region inside Earth.`,
        "info"
    );
}

function revealLayerDiscovery(layer) {
    document
        .querySelector(
            `[data-layer-discovery="${layer}"]`
        )
        ?.classList.remove("locked");
}

/* =====================================================
   PLACE AN EARTH LAYER
   ===================================================== */

function placeLayer(layer, region) {
    if (!layer || !region) {
        return;
    }

    if (
        questState.placedLayers.has(
            layer
        )
    ) {
        setFeedback(
            layerFeedback,
            `${LAYER_CONFIG[layer].name} has already been installed.`,
            "warning"
        );

        return;
    }

    const correctLayer =
        region.dataset.layerDrop;

    earthDropRegions.forEach(
        (dropRegion) => {
            dropRegion.classList.remove(
                "drag-over",
                "is-targeted",
                "incorrect",
                "is-incorrect"
            );
        }
    );

    if (layer !== correctLayer) {
        region.classList.add(
            "incorrect",
            "is-incorrect"
        );

        setFeedback(
            layerFeedback,
            "That specimen does not belong there. Compare its shape and material with the visible parts of Earth.",
            "error"
        );

        window.setTimeout(() => {
            region.classList.remove(
                "incorrect",
                "is-incorrect"
            );
        }, 650);

        return;
    }

    questState.placedLayers.add(
        layer
    );

    questState.selectedLayer = "";

    region.classList.add(
        "correct",
        "is-correct"
    );

    region.innerHTML = `
        <span>
            ${LAYER_CONFIG[layer].name} ✓
        </span>
    `;

    const card =
        layerCards.find(
            (layerCard) =>
                layerCard.dataset
                    .layerCard === layer
        );

    if (card) {
        card.disabled = true;

        card.classList.remove(
            "selected",
            "is-selected",
            "dragging"
        );

        card.classList.add(
            "is-used"
        );

        card
            .querySelector(
                ".specimen-name"
            )
            ?.classList.remove(
                "hidden"
            );
    }

    revealLayerDiscovery(layer);
    updateLayerProgress();

    const remaining =
        4 -
        questState.placedLayers.size;

    if (remaining === 0) {
        earthLegend?.classList.remove(
            "hidden"
        );

        setFeedback(
            layerFeedback,
            "Earth reconstructed correctly. All four layers have been identified.",
            "success"
        );
    } else {
        setFeedback(
            layerFeedback,
            `${LAYER_CONFIG[layer].name} installed correctly. ${remaining} layer${remaining === 1 ? "" : "s"} remaining.`,
            "success"
        );
    }
}

/* =====================================================
   CLICK-TO-PLACE CONTROLS
   ===================================================== */

layerCards.forEach((card) => {
    card.setAttribute(
        "aria-pressed",
        "false"
    );

    card.addEventListener("click", () => {
        selectLayer(
            card.dataset.layerCard
        );
    });
});

earthDropRegions.forEach((region) => {
    region.addEventListener("click", () => {
        if (
            !questState.selectedLayer
        ) {
            setFeedback(
                layerFeedback,
                "Select a specimen image first.",
                "warning"
            );

            return;
        }

        placeLayer(
            questState.selectedLayer,
            region
        );
    });
});

/* =====================================================
   DRAG-AND-DROP CONTROLS
   ===================================================== */

layerCards.forEach((card) => {
    card.draggable = true;

    card.addEventListener(
        "dragstart",
        (event) => {
            const layer =
                card.dataset.layerCard;

            if (
                card.disabled ||
                questState
                    .placedLayers
                    .has(layer)
            ) {
                event.preventDefault();
                return;
            }

            questState.selectedLayer =
                layer;

            card.classList.add(
                "dragging",
                "is-selected"
            );

            if (event.dataTransfer) {
                event.dataTransfer.effectAllowed =
                    "move";

                event.dataTransfer.setData(
                    "text/plain",
                    layer
                );
            }
        }
    );

    card.addEventListener(
        "dragend",
        () => {
            card.classList.remove(
                "dragging"
            );

            earthDropRegions.forEach(
                (region) => {
                    region.classList.remove(
                        "drag-over",
                        "is-targeted"
                    );
                }
            );
        }
    );
});

earthDropRegions.forEach((region) => {
    region.addEventListener(
        "dragenter",
        (event) => {
            event.preventDefault();

            region.classList.add(
                "drag-over",
                "is-targeted"
            );
        }
    );

    region.addEventListener(
        "dragover",
        (event) => {
            event.preventDefault();

            region.classList.add(
                "drag-over",
                "is-targeted"
            );

            if (event.dataTransfer) {
                event.dataTransfer.dropEffect =
                    "move";
            }
        }
    );

    region.addEventListener(
        "dragleave",
        (event) => {
            if (
                region.contains(
                    event.relatedTarget
                )
            ) {
                return;
            }

            region.classList.remove(
                "drag-over",
                "is-targeted"
            );
        }
    );

    region.addEventListener(
        "drop",
        (event) => {
            event.preventDefault();

            const layer =
                event.dataTransfer
                    ?.getData(
                        "text/plain"
                    ) ||
                questState.selectedLayer;

            placeLayer(layer, region);
        }
    );
});

/* =====================================================
   RESET STAGE 1
   ===================================================== */

function resetLayerTask() {
    questState.selectedLayer = "";
    questState.placedLayers.clear();

    layerCards.forEach((card) => {
        card.disabled = false;
        card.draggable = true;

        card.classList.remove(
            "selected",
            "is-selected",
            "is-used",
            "dragging"
        );

        card.setAttribute(
            "aria-pressed",
            "false"
        );

        card
            .querySelector(
                ".specimen-name"
            )
            ?.classList.add("hidden");
    });

    earthDropRegions.forEach(
        (region) => {
            const layer =
                region.dataset.layerDrop;

            region.classList.remove(
                "correct",
                "incorrect",
                "is-correct",
                "is-incorrect",
                "drag-over",
                "is-targeted"
            );

            region.innerHTML = `
                <span>
                    ${LAYER_CONFIG[layer]
                        .originalLabel}
                </span>
            `;
        }
    );

    $$("[data-layer-discovery]")
        .forEach((discovery) => {
            discovery.classList.add(
                "locked"
            );
        });

    earthLegend?.classList.add(
        "hidden"
    );

    /*
       Genuine independent randomisation.
       The visual card order no longer matches
       the order of the drop regions.
    */

    shuffleChildren(layerCardBank);

    updateLayerProgress();

    setFeedback(
        layerFeedback,
        "The specimen order has been randomised. Select or drag a specimen onto its real position inside Earth.",
        "info"
    );
}

resetLayersButton?.addEventListener(
    "click",
    resetLayerTask
);

/* =====================================================
   COMPLETE STAGE 1
   ===================================================== */

completeLayerStageButton?.addEventListener(
    "click",
    () => {
        if (
            questState.placedLayers.size !==
            4
        ) {
            setFeedback(
                layerFeedback,
                "Install all four Earth layers before entering the Boundary Lab.",
                "warning"
            );

            return;
        }

        completeStage(
            0,
            "boundary-lab"
        );
    }
);

/* =====================================================
   INITIAL PAGE SETUP
   ===================================================== */

function initialisePartOne() {
    levelCards.forEach((card) => {
        card.classList.remove(
            "selected",
            "is-selected"
        );

        card.setAttribute(
            "aria-pressed",
            "false"
        );
    });

    if (confirmLevelButton) {
        confirmLevelButton.disabled =
            true;
    }

    /*
       Shuffle immediately when the page opens.
    */

    resetLayerTask();
    updateStageLocks();
}

initialisePartOne();

/* =====================================================
   END OF CLEAN JAVASCRIPT PART 1
   Paste Part 2 directly underneath.
   ===================================================== */

   /* =====================================================
   WORLD IN MOTION
   CLEAN JAVASCRIPT: PART 2

   Includes:
   - Plate Boundary Laboratory
   - Boundary teaching guide
   - Randomised boundary answers
   - Evidence terminal
   - Ordered equal reports
   - Correct evidence collection
   ===================================================== */

/* =====================================================
   STAGE 2: BOUNDARY DATA
   ===================================================== */

const BOUNDARY_CONFIG = {
    convergent: {
        controlName: "Move together",
        boundaryName: "Convergent",
        resultValue: "trench-volcano",
        title:
            "Subduction creates powerful hazards",
        explanation:
            "When plates move towards each other, one plate may be forced beneath another. This can create trenches, earthquakes and volcanoes.",
        image:
            "../images/world-in-motion-assets/boundary-result-convergent.png"
    },

    divergent: {
        controlName: "Move apart",
        boundaryName: "Divergent",
        resultValue: "new-crust",
        title:
            "Magma rises and creates new crust",
        explanation:
            "When plates move apart, magma rises through the gap. The magma cools to create new crust and a mid-ocean ridge.",
        image:
            "../images/world-in-motion-assets/boundary-result-divergent.png"
    },

    transform: {
        controlName: "Slide sideways",
        boundaryName: "Transform",
        resultValue: "fault-earthquake",
        title:
            "Pressure builds along a fault",
        explanation:
            "When plates slide sideways past each other, they can stick. A sudden release of pressure causes shallow earthquakes.",
        image:
            "../images/world-in-motion-assets/boundary-result-transform.png"
    }
};

/* =====================================================
   STAGE 2 ELEMENTS
   ===================================================== */

const movementControlBank =
    $("#movementControlBank");

const movementControls =
    $$(".movement-control");

const selectedMovementName =
    $("#selectedMovementName");

const runBoundaryButton =
    $("#runBoundarySimulationButton");

const boundaryFeedback =
    $("#boundaryFeedback");

const boundaryProgressCount =
    $("#boundaryProgressCount");

const boundarySimulator =
    $("#boundarySimulator");

const simulationHeading =
    $("#simulationHeading");

const simulationStatus =
    $(".simulation-status");

const simulationStatusText =
    $("#simulationStatusText");

const boundaryResultDisplay =
    $("#boundaryResultDisplay");

const boundaryResultImage =
    $("#boundaryResultImage");

const boundaryResultTitle =
    $("#boundaryResultTitle");

const boundaryResultExplanation =
    $("#boundaryResultExplanation");

const boundaryAnalysisCards =
    $$(".boundary-analysis-card");

const boundaryAnswerSelects =
    $$("[data-boundary-answer]");

const checkBoundaryAnswersButton =
    $("#checkBoundaryAnswersButton");

const boundaryAnswerFeedback =
    $("#boundaryAnswerFeedback");

const completeBoundaryStageButton =
    $("#completeBoundaryStageButton");

/* =====================================================
   BOUNDARY TEACHING GUIDE
   ===================================================== */

function createBoundaryTeachingGuide() {
    const analysisSection =
        $(".boundary-analysis-section");

    if (
        !analysisSection ||
        $("#boundaryTeachingGuide")
    ) {
        return;
    }

    const guide =
        document.createElement("section");

    guide.id = "boundaryTeachingGuide";
    guide.className =
        "boundary-teaching-guide";

    guide.innerHTML = `
        <div class="boundary-guide-heading">
            <div>
                <span>
                    Help before you answer
                </span>

                <h3>
                    How to identify each boundary
                </h3>
            </div>

            <p>
                First look at which direction the plates
                move. Then connect the movement to its
                name and geological result.
            </p>
        </div>

        <div class="boundary-guide-grid">

            <article>
                <div class="guide-arrows">
                    → ←
                </div>

                <span>
                    Plates move together
                </span>

                <h4>
                    Convergent
                </h4>

                <p>
                    One plate may be pushed underneath
                    another. This can form a trench,
                    earthquakes and volcanoes.
                </p>

                <strong>
                    Together = trench and volcanoes
                </strong>
            </article>

            <article>
                <div class="guide-arrows">
                    ← →
                </div>

                <span>
                    Plates move apart
                </span>

                <h4>
                    Divergent
                </h4>

                <p>
                    Magma rises through the gap and
                    cools. This forms new crust and may
                    create a mid-ocean ridge.
                </p>

                <strong>
                    Apart = new crust
                </strong>
            </article>

            <article>
                <div class="guide-arrows">
                    ↑ ↓
                </div>

                <span>
                    Plates slide sideways
                </span>

                <h4>
                    Transform
                </h4>

                <p>
                    The plates scrape past each other
                    along a fault. Released pressure
                    causes shallow earthquakes.
                </p>

                <strong>
                    Sideways = fault and earthquakes
                </strong>
            </article>

        </div>
    `;

    analysisSection.insertBefore(
        guide,
        analysisSection.firstChild
    );
}

/* =====================================================
   SELECT A PLATE MOVEMENT
   ===================================================== */

function selectBoundary(control) {
    const boundary =
        control.dataset.boundaryControl;

    if (!BOUNDARY_CONFIG[boundary]) {
        return;
    }

    questState.selectedBoundary =
        boundary;

    movementControls.forEach(
        (movementControl) => {
            const selected =
                movementControl === control;

            movementControl.classList.toggle(
                "selected",
                selected
            );

            movementControl.classList.toggle(
                "is-selected",
                selected
            );

            movementControl.setAttribute(
                "aria-pressed",
                String(selected)
            );
        }
    );

    selectedMovementName.textContent =
        BOUNDARY_CONFIG[
            boundary
        ].controlName;

    runBoundaryButton.disabled = false;

    setFeedback(
        boundaryFeedback,
        `${BOUNDARY_CONFIG[boundary].controlName} selected. Run the model and watch how both plates move.`,
        "info"
    );
}

movementControls.forEach((control) => {
    control.setAttribute(
        "aria-pressed",
        "false"
    );

    control.addEventListener(
        "click",
        () => selectBoundary(control)
    );
});

/* =====================================================
   RUN PLATE SIMULATION
   ===================================================== */

function unlockBoundaryCard(boundary) {
    const card =
        document.querySelector(
            `[data-boundary-analysis="${boundary}"]`
        );

    if (!card) {
        return;
    }

    card.classList.remove("locked");

    $$("select", card).forEach(
        (select) => {
            select.disabled = false;
        }
    );
}

function updateBoundaryProgress() {
    boundaryProgressCount.textContent =
        `${questState.completedBoundaries.size} / 3`;

    movementControls.forEach((control) => {
        const completed =
            questState.completedBoundaries
                .has(
                    control.dataset
                        .boundaryControl
                );

        control.classList.toggle(
            "completed",
            completed
        );

        control.classList.toggle(
            "is-complete",
            completed
        );
    });

    checkBoundaryAnswersButton.disabled =
        questState.completedBoundaries
            .size !== 3 ||
        questState
            .boundaryAnalysisComplete;
}

function finishBoundarySimulation(
    boundary
) {
    const result =
        BOUNDARY_CONFIG[boundary];

    questState.completedBoundaries.add(
        boundary
    );

    boundarySimulator.classList.remove(
        "is-running",
        "simulating"
    );

    boundarySimulator.classList.add(
        "is-active"
    );

    simulationStatus?.classList.remove(
        "running",
        "is-running"
    );

    simulationStatus?.classList.add(
        "complete",
        "is-complete"
    );

    simulationStatusText.textContent =
        "Test complete";

    simulationHeading.textContent =
        `${result.boundaryName} boundary`;

    boundaryResultImage.src =
        result.image;

    boundaryResultImage.alt =
        `${result.boundaryName} boundary result`;

    boundaryResultTitle.textContent =
        result.title;

    boundaryResultExplanation.textContent =
        result.explanation;

    boundaryResultDisplay.classList.remove(
        "hidden"
    );

    boundaryResultDisplay.classList.add(
        "revealed"
    );

    unlockBoundaryCard(boundary);
    updateBoundaryProgress();

    runBoundaryButton.disabled = false;

    const remaining =
        3 -
        questState.completedBoundaries.size;

    if (remaining === 0) {
        setFeedback(
            boundaryFeedback,
            "All three movements tested. Use the teaching guide and simulation results to complete the analysis.",
            "success"
        );
    } else {
        setFeedback(
            boundaryFeedback,
            `Simulation complete. Test ${remaining} more movement${remaining === 1 ? "" : "s"}.`,
            "success"
        );
    }
}

runBoundaryButton?.addEventListener(
    "click",
    () => {
        const boundary =
            questState.selectedBoundary;

        if (!BOUNDARY_CONFIG[boundary]) {
            setFeedback(
                boundaryFeedback,
                "Select a movement first.",
                "warning"
            );

            return;
        }

        runBoundaryButton.disabled = true;

        boundaryResultDisplay.classList.add(
            "hidden"
        );

        boundarySimulator.dataset.simulation =
            boundary;

        boundarySimulator.classList.remove(
            "is-active",
            "is-running",
            "simulating"
        );

        /*
           Forces the browser to restart the
           animation when an experiment is repeated.
        */

        void boundarySimulator.offsetWidth;

        boundarySimulator.classList.add(
            "is-running",
            "simulating"
        );

        simulationStatus?.classList.remove(
            "complete",
            "is-complete"
        );

        simulationStatus?.classList.add(
            "running",
            "is-running"
        );

        simulationStatusText.textContent =
            "Simulation running";

        simulationHeading.textContent =
            `Testing: ${
                BOUNDARY_CONFIG[
                    boundary
                ].controlName
            }`;

        setFeedback(
            boundaryFeedback,
            "Simulation running. Watch the direction and result of the plate movement.",
            "info"
        );

        window.setTimeout(() => {
            finishBoundarySimulation(
                boundary
            );
        }, 2500);
    }
);

/* =====================================================
   CHECK BOUNDARY ANALYSIS
   ===================================================== */

function checkBoundaryAnalysis() {
    let allAnswered = true;
    let allCorrect = true;

    boundaryAnalysisCards.forEach(
        (card) => {
            const boundary =
                card.dataset
                    .boundaryAnalysis;

            const nameSelect =
                $(
                    '[data-answer-type="name"]',
                    card
                );

            const resultSelect =
                $(
                    '[data-answer-type="result"]',
                    card
                );

            const answered =
                Boolean(
                    nameSelect?.value &&
                    resultSelect?.value
                );

            const correct =
                answered &&
                nameSelect.value ===
                    boundary &&
                resultSelect.value ===
                    BOUNDARY_CONFIG[
                        boundary
                    ].resultValue;

            if (!answered) {
                allAnswered = false;
            }

            if (!correct) {
                allCorrect = false;
            }

            card.classList.toggle(
                "correct",
                correct
            );

            card.classList.toggle(
                "is-correct",
                correct
            );

            card.classList.toggle(
                "incorrect",
                answered && !correct
            );

            card.classList.toggle(
                "is-incorrect",
                answered && !correct
            );
        }
    );

    if (!allAnswered) {
        setFeedback(
            boundaryAnswerFeedback,
            "Complete both dropdown boxes on all three experiment cards.",
            "warning"
        );

        return;
    }

    if (!allCorrect) {
        setFeedback(
            boundaryAnswerFeedback,
            "Some answers need another look. Use the arrows and the teaching guide above each card.",
            "error"
        );

        return;
    }

    questState.boundaryAnalysisComplete =
        true;

    boundaryAnswerSelects.forEach(
        (select) => {
            select.disabled = true;
        }
    );

    checkBoundaryAnswersButton.disabled =
        true;

    completeBoundaryStageButton.disabled =
        false;

    setFeedback(
        boundaryAnswerFeedback,
        "All three plate boundaries identified correctly. The Evidence Board is ready.",
        "success"
    );
}

checkBoundaryAnswersButton?.addEventListener(
    "click",
    checkBoundaryAnalysis
);

completeBoundaryStageButton?.addEventListener(
    "click",
    () => {
        if (
            !questState
                .boundaryAnalysisComplete
        ) {
            return;
        }

        completeStage(
            1,
            "evidence-board"
        );
    }
);

/* =====================================================
   INITIALISE BOUNDARY LAB
   ===================================================== */

function initialiseBoundaryLab() {
    /*
       Movement controls are randomised, but their
       labels remain clear.
    */

    shuffleChildren(movementControlBank);

    boundaryAnswerSelects.forEach(
        shuffleSelectOptions
    );

    boundaryAnalysisCards.forEach(
        (card) => {
            card.classList.add("locked");

            $$("select", card).forEach(
                (select) => {
                    select.disabled = true;
                }
            );
        }
    );

    runBoundaryButton.disabled = true;
    checkBoundaryAnswersButton.disabled =
        true;
    completeBoundaryStageButton.disabled =
        true;

    createBoundaryTeachingGuide();
    updateBoundaryProgress();
}

/* =====================================================
   STAGE 3: EVIDENCE REPORT DATA
   ===================================================== */

const EVIDENCE_CONFIG = {
    seismograph: {
        report: "01",
        shortName: "Seismic report",
        location:
            "Seismic monitoring station",
        title: "Strong ground movement",
        image:
            "../images/world-in-motion-assets/evidence-seismograph.png",
        observation:
            "The seismograph has recorded repeated waves of strong shaking beneath Te Motu Ahi. The readings are much stronger than normal background vibrations.",
        answers: [
            {
                text:
                    "Stress is being released as earthquakes",
                correct: true
            },
            {
                text:
                    "Ordinary weather is shaking the island",
                correct: false
            },
            {
                text:
                    "Rainfall is slowly wearing away the ground",
                correct: false
            }
        ]
    },

    "cracked-road": {
        report: "02",
        shortName: "Road report",
        location: "Central highway",
        title:
            "Road displaced across a fault",
        image:
            "../images/world-in-motion-assets/evidence-cracked-road.png",
        observation:
            "The highway has cracked and moved sideways. The yellow road markings no longer line up across the damaged ground.",
        answers: [
            {
                text:
                    "The ground has moved along a fault",
                correct: true
            },
            {
                text:
                    "Normal traffic has pushed the road sideways",
                correct: false
            },
            {
                text:
                    "Sunlight has caused the road to move",
                correct: false
            }
        ]
    },

    "volcanic-gas": {
        report: "03",
        shortName: "Gas report",
        location:
            "Summit monitoring station",
        title: "Volcanic gas increasing",
        image:
            "../images/world-in-motion-assets/evidence-volcanic-gas.png",
        observation:
            "Gas levels around the volcano have increased rapidly. Scientists monitor these gases because they can change when magma moves underground.",
        answers: [
            {
                text:
                    "Magma may be moving beneath the volcano",
                correct: true
            },
            {
                text:
                    "Cold air always creates volcanic gas",
                correct: false
            },
            {
                text:
                    "Nearby plants are producing all the gas",
                correct: false
            }
        ]
    },

    "retreating-sea": {
        report: "04",
        shortName: "Coastal report",
        location: "Coastal harbour",
        title: "Sea rapidly withdrawing",
        image:
            "../images/world-in-motion-assets/evidence-retreating-sea.png",
        observation:
            "The sea has suddenly pulled away from the harbour and exposed land that is normally underwater. This can be a natural warning of an approaching tsunami.",
        answers: [
            {
                text:
                    "Residents should move inland or to high ground",
                correct: true
            },
            {
                text:
                    "Residents should walk onto the exposed seabed",
                correct: false
            },
            {
                text:
                    "Residents should remain beside the water",
                correct: false
            }
        ]
    },

    "plate-map": {
        report: "05",
        shortName: "Plate survey",
        location:
            "Regional geological survey",
        title:
            "Nearby convergent boundary",
        image:
            "../images/world-in-motion-assets/evidence-plate-map.png",
        observation:
            "The survey map places Te Motu Ahi beside a boundary where two tectonic plates are moving towards one another.",
        answers: [
            {
                text:
                    "The island is near a convergent boundary",
                correct: true
            },
            {
                text:
                    "The island is near a divergent boundary",
                correct: false
            },
            {
                text:
                    "The map is showing a weather front",
                correct: false
            }
        ]
    }
};

const EVIDENCE_ORDER = [
    "seismograph",
    "cracked-road",
    "volcanic-gas",
    "retreating-sea",
    "plate-map"
];

/* =====================================================
   EVIDENCE ELEMENTS
   ===================================================== */

const evidenceCardGrid =
    $("#evidenceCardGrid");

const evidenceCards =
    $$(".evidence-card[data-evidence]");

const evidenceEmptyState =
    $("#evidenceEmptyState");

const activeEvidence =
    $("#activeEvidence");

const activeEvidenceImage =
    $("#activeEvidenceImage");

const activeEvidenceLocation =
    $("#activeEvidenceLocation");

const activeEvidenceTitle =
    $("#activeEvidenceTitle");

const activeEvidenceObservation =
    $("#activeEvidenceObservation");

const evidenceQuestionOptions =
    $("#evidenceQuestionOptions");

const evidenceFeedback =
    $("#evidenceFeedback");

const collectEvidenceButton =
    $("#collectEvidenceButton");

const evidenceProgressCount =
    $("#evidenceProgressCount");

const evidenceProgressFill =
    $("#evidenceProgressFill");

const hazardAssessment =
    $("#hazardAssessment");

const expertAssessment =
    $("#expertAssessment");

const expertEvidenceJustification =
    $("#expertEvidenceJustification");

const expertJustificationCount =
    $("#expertJustificationCount");

const assessmentFeedback =
    $("#assessmentFeedback");

const submitAssessmentButton =
    $("#submitAssessmentButton");

const completeEvidenceStageButton =
    $("#completeEvidenceStageButton");

/* =====================================================
   KEEP REPORTS IN ORDER
   ===================================================== */

function orderEvidenceCards() {
    if (!evidenceCardGrid) {
        return;
    }

    EVIDENCE_ORDER.forEach(
        (evidenceKey) => {
            const card =
                evidenceCards.find(
                    (evidenceCard) =>
                        evidenceCard.dataset
                            .evidence ===
                        evidenceKey
                );

            if (!card) {
                return;
            }

            const report =
                EVIDENCE_CONFIG[
                    evidenceKey
                ].report;

            const code =
                $(".evidence-code", card);

            if (code) {
                code.textContent =
                    `Report ${report}`;
            }

            evidenceCardGrid.appendChild(
                card
            );
        }
    );
}

/* =====================================================
   OPEN AN EVIDENCE REPORT
   ===================================================== */

function openEvidenceReport(
    evidenceKey
) {
    const report =
        EVIDENCE_CONFIG[evidenceKey];

    if (!report) {
        return;
    }

    questState.selectedEvidence =
        evidenceKey;

    questState
        .selectedEvidenceAnswerCorrect =
        false;

    evidenceCards.forEach((card) => {
        const selected =
            card.dataset.evidence ===
            evidenceKey;

        card.classList.toggle(
            "selected",
            selected
        );

        card.classList.toggle(
            "is-selected",
            selected
        );

        card.setAttribute(
            "aria-pressed",
            String(selected)
        );
    });

    evidenceEmptyState.classList.add(
        "hidden"
    );

    activeEvidence.classList.remove(
        "hidden"
    );

    activeEvidenceImage.src =
        report.image;

    activeEvidenceImage.alt =
        report.title;

    activeEvidenceLocation.textContent =
        report.location;

    activeEvidenceTitle.textContent =
        report.title;

    activeEvidenceObservation.textContent =
        report.observation;

    renderEvidenceOptions(
        evidenceKey
    );

    collectEvidenceButton.disabled =
        true;

    if (
        questState.collectedEvidence.has(
            evidenceKey
        )
    ) {
        setFeedback(
            evidenceFeedback,
            "This report has already been collected.",
            "success"
        );
    } else {
        setFeedback(
            evidenceFeedback,
            "Read the observation, then choose the strongest interpretation.",
            "info"
        );
    }
}

/* =====================================================
   RANDOMISED INTERPRETATIONS
   ===================================================== */

function renderEvidenceOptions(
    evidenceKey
) {
    const report =
        EVIDENCE_CONFIG[evidenceKey];

    const options =
        shuffleArray(report.answers);

    evidenceQuestionOptions.innerHTML =
        options.map((option) => `
            <button
                class="evidence-option"
                type="button"
                data-correct="${option.correct}"
            >
                ${option.text}
            </button>
        `).join("");

    $$(".evidence-option",
        evidenceQuestionOptions
    ).forEach((button) => {
        button.addEventListener(
            "click",
            () => {
                selectEvidenceAnswer(
                    button
                );
            }
        );
    });
}

function selectEvidenceAnswer(button) {
    const optionButtons =
        $$(".evidence-option",
            evidenceQuestionOptions
        );

    optionButtons.forEach((option) => {
        option.classList.remove(
            "selected",
            "is-selected",
            "correct",
            "is-correct",
            "incorrect",
            "is-incorrect"
        );
    });

    button.classList.add(
        "selected",
        "is-selected"
    );

    const correct =
        button.dataset.correct ===
        "true";

    questState
        .selectedEvidenceAnswerCorrect =
        correct;

    if (!correct) {
        button.classList.add(
            "incorrect",
            "is-incorrect"
        );

        collectEvidenceButton.disabled =
            true;

        setFeedback(
            evidenceFeedback,
            "Not quite. Look at the physical change described in the observation and try again.",
            "error"
        );

        return;
    }

    button.classList.add(
        "correct",
        "is-correct"
    );

    if (
        questState.collectedEvidence.has(
            questState.selectedEvidence
        )
    ) {
        collectEvidenceButton.disabled =
            true;

        setFeedback(
            evidenceFeedback,
            "Correct. This report is already stored in your case file.",
            "success"
        );
    } else {
        collectEvidenceButton.disabled =
            false;

        setFeedback(
            evidenceFeedback,
            "Correct. Now press Add Evidence to Case File.",
            "success"
        );
    }
}

/* =====================================================
   COLLECT EVIDENCE
   ===================================================== */

function collectSelectedEvidence() {
    const evidenceKey =
        questState.selectedEvidence;

    if (
        !evidenceKey ||
        !questState
            .selectedEvidenceAnswerCorrect ||
        questState.collectedEvidence.has(
            evidenceKey
        )
    ) {
        return;
    }

    questState.collectedEvidence.add(
        evidenceKey
    );

    const card =
        evidenceCards.find(
            (evidenceCard) =>
                evidenceCard.dataset
                    .evidence ===
                evidenceKey
        );

    card?.classList.add(
        "collected",
        "is-collected"
    );

    const cardStatus =
        $(".evidence-status", card);

    if (cardStatus) {
        cardStatus.textContent =
            "Collected ✓";
    }

    const slot =
        document.querySelector(
            `[data-evidence-slot="${evidenceKey}"]`
        );

    if (slot) {
        slot.classList.remove("empty");

        slot.classList.add(
            "filled",
            "is-filled"
        );

        const status =
            $("small", slot);

        if (status) {
            status.textContent =
                "Collected ✓";
        }
    }

    collectEvidenceButton.disabled =
        true;

    updateEvidenceCollection();

    setFeedback(
        evidenceFeedback,
        `Report ${
            EVIDENCE_CONFIG[evidenceKey]
                .report
        } added to the case file.`,
        "success"
    );
}

collectEvidenceButton?.addEventListener(
    "click",
    collectSelectedEvidence
);

evidenceCards.forEach((card) => {
    card.setAttribute(
        "aria-pressed",
        "false"
    );

    card.addEventListener("click", () => {
        openEvidenceReport(
            card.dataset.evidence
        );
    });
});

/* =====================================================
   EVIDENCE PROGRESS
   ===================================================== */

function updateEvidenceCollection() {
    const required =
        selectedLevelConfig()
            ?.requiredEvidence || 3;

    const collected =
        questState.collectedEvidence
            .size;

    evidenceProgressCount.textContent =
        `${Math.min(
            collected,
            required
        )} / ${required}`;

    evidenceProgressFill.style.width =
        `${Math.min(
            100,
            collected / required * 100
        )}%`;

    const enoughEvidence =
        collected >= required;

    hazardAssessment.disabled =
        !enoughEvidence;

    submitAssessmentButton.disabled =
        !enoughEvidence;

    if (enoughEvidence) {
        setFeedback(
            assessmentFeedback,
            "Required evidence collected. Use all the reports together to select the overall hazard.",
            "success"
        );
    }
}

/* =====================================================
   EXPERT EVIDENCE JUSTIFICATION
   ===================================================== */

expertEvidenceJustification
    ?.addEventListener(
        "input",
        () => {
            expertJustificationCount
                .textContent =
                String(
                    expertEvidenceJustification
                        .value.length
                );
        }
    );

/* =====================================================
   SUBMIT HAZARD ASSESSMENT
   ===================================================== */

submitAssessmentButton?.addEventListener(
    "click",
    () => {
        const required =
            selectedLevelConfig()
                ?.requiredEvidence || 3;

        if (
            questState.collectedEvidence
                .size < required
        ) {
            setFeedback(
                assessmentFeedback,
                `Collect ${required} reports before submitting your assessment.`,
                "warning"
            );

            return;
        }

        if (!hazardAssessment.value) {
            setFeedback(
                assessmentFeedback,
                "Choose an overall hazard assessment first.",
                "warning"
            );

            return;
        }

        if (
            hazardAssessment.value !==
            "connected-hazards"
        ) {
            setFeedback(
                assessmentFeedback,
                "The evidence shows several connected dangers, not just one isolated event. Try again.",
                "error"
            );

            return;
        }

        if (
            questState.selectedLevel ===
            "expert" &&
            expertEvidenceJustification
                .value.trim().length < 40
        ) {
            setFeedback(
                assessmentFeedback,
                "Tectonic Experts must explain how at least two reports support their decision.",
                "warning"
            );

            expertEvidenceJustification
                .focus();

            return;
        }

        questState
            .evidenceAssessmentComplete =
            true;

        hazardAssessment.disabled = true;
        submitAssessmentButton.disabled =
            true;

        expertEvidenceJustification.disabled =
            true;

        completeEvidenceStageButton.disabled =
            false;

        setFeedback(
            assessmentFeedback,
            "Assessment confirmed. Plate movement is creating connected earthquake, volcanic and tsunami hazards.",
            "success"
        );
    }
);

completeEvidenceStageButton?.addEventListener(
    "click",
    () => {
        if (
            !questState
                .evidenceAssessmentComplete
        ) {
            return;
        }

        completeStage(
            2,
            "protect-island"
        );
    }
);

/* =====================================================
   INITIALISE EVIDENCE BOARD
   ===================================================== */

function initialiseEvidenceBoard() {
    orderEvidenceCards();

    evidenceCards.forEach((card) => {
        card.classList.remove(
            "selected",
            "is-selected",
            "collected",
            "is-collected"
        );

        const status =
            $(".evidence-status", card);

        if (status) {
            status.textContent =
                "Investigate";
        }
    });

    $$("[data-evidence-slot]")
        .forEach((slot) => {
            slot.classList.add("empty");

            slot.classList.remove(
                "filled",
                "is-filled"
            );

            const status =
                $("small", slot);

            if (status) {
                status.textContent =
                    "Not collected";
            }
        });

    evidenceEmptyState.classList.remove(
        "hidden"
    );

    activeEvidence.classList.add(
        "hidden"
    );

    collectEvidenceButton.disabled = true;
    hazardAssessment.disabled = true;
    hazardAssessment.value = "";

    submitAssessmentButton.disabled = true;
    completeEvidenceStageButton.disabled =
        true;

    if (
        questState.selectedLevel ===
        "expert"
    ) {
        expertAssessment?.classList.remove(
            "hidden"
        );
    } else {
        expertAssessment?.classList.add(
            "hidden"
        );
    }

    updateEvidenceCollection();
}

/* =====================================================
   RUN PART 2 INITIALISATION
   ===================================================== */

initialiseBoundaryLab();
initialiseEvidenceBoard();

/* =====================================================
   END OF CLEAN JAVASCRIPT PART 2
   Paste Part 3 directly underneath.
   ===================================================== */

   /* =====================================================
   WORLD IN MOTION
   CLEAN JAVASCRIPT: PART 3

   Includes:
   - Stage 4 island protection
   - Stage 5 final decision
   - Bookwork example
   - Quest completion
   - Reward chest and collection storage
   ===================================================== */

/* =====================================================
   STAGE 4: PROTECT THE ISLAND
   ===================================================== */

const emergencyActionBank = $("#emergencyActionBank");
const emergencyActionCards = $$(".emergency-action-card");
const islandDropzones = $$(".island-dropzone");
const protectionFeedback = $("#protectionFeedback");
const protectionProgressCount = $("#protectionProgressCount");
const resetProtectionButton = $("#resetProtectionButton");
const completeProtectionButton = $("#completeProtectionButton");
const secondaryResponseChoices = $("#secondaryResponseChoices");
const secondaryResponseButtons = $$("[data-secondary-response]");
const secondaryResponseFeedback = $("#secondaryResponseFeedback");

function selectEmergencyAction(action) {
    if (questState.deployedActions.has(action)) return;

    questState.selectedAction = action;

    emergencyActionCards.forEach((card) => {
        const selected = card.dataset.emergencyAction === action;
        card.classList.toggle("selected", selected);
        card.classList.toggle("is-selected", selected);
        card.setAttribute("aria-pressed", String(selected));
    });

    islandDropzones.forEach((zone) => {
        zone.classList.toggle("is-targeted", Boolean(action));
    });

    const card = emergencyActionCards.find(
        (item) => item.dataset.emergencyAction === action
    );

    const name = $("strong", card)?.textContent.trim() || "Action";
    setFeedback(
        protectionFeedback,
        `${name} selected. Now choose its correct location on the island.`,
        "info"
    );
}

function updateProtectionProgress() {
    const total = questState.deployedActions.size;
    protectionProgressCount.textContent = `${total} / 4`;

    const actionsComplete = total === 4;
    const extensionRequired = selectedLevelConfig()?.requireExtension || false;
    const extensionReady = !extensionRequired || questState.extensionComplete;

    completeProtectionButton.disabled = !(actionsComplete && extensionReady);

    if (actionsComplete && !extensionReady) {
        setFeedback(
            protectionFeedback,
            "All four actions are deployed. Complete the investigator extension below.",
            "success"
        );
    } else if (actionsComplete) {
        setFeedback(
            protectionFeedback,
            "Protection plan ready. Confirm the plan to continue.",
            "success"
        );
    }
}

function deployEmergencyAction(action, zone) {
    if (!action || !zone || questState.deployedActions.has(action)) return;

    const correctLocation = zone.dataset.actionDropzone;

    if (action !== correctLocation) {
        zone.classList.add("incorrect", "is-incorrect");
        setFeedback(
            protectionFeedback,
            "That action belongs at a different location. Use the picture and location label as clues.",
            "error"
        );
        window.setTimeout(() => {
            zone.classList.remove("incorrect", "is-incorrect");
        }, 650);
        return;
    }

    const card = emergencyActionCards.find(
        (item) => item.dataset.emergencyAction === action
    );
    const sourceImage = $("img", card);
    const deployedImage = $(".deployed-action-image", zone);

    if (deployedImage && sourceImage) {
        deployedImage.style.backgroundImage = `url("${sourceImage.currentSrc || sourceImage.src}")`;
    }

    questState.deployedActions.add(action);
    questState.selectedAction = "";

    card?.classList.remove("selected", "is-selected");
    card?.classList.add("deployed");
    card?.setAttribute("aria-pressed", "false");
    if (card) card.disabled = true;

    zone.classList.remove("is-targeted", "drag-over");
    zone.classList.add("correct", "is-correct", "filled");
    zone.disabled = true;

    islandDropzones.forEach((item) => item.classList.remove("is-targeted"));

    setFeedback(
        protectionFeedback,
        "Correct. The emergency action has been deployed.",
        "success"
    );
    updateProtectionProgress();
}

emergencyActionCards.forEach((card) => {
    card.addEventListener("click", () => {
        selectEmergencyAction(card.dataset.emergencyAction);
    });

    card.addEventListener("dragstart", (event) => {
        const action = card.dataset.emergencyAction;
        if (questState.deployedActions.has(action)) {
            event.preventDefault();
            return;
        }
        questState.selectedAction = action;
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", action);
        card.classList.add("is-dragging");
    });

    card.addEventListener("dragend", () => {
        card.classList.remove("is-dragging");
        islandDropzones.forEach((zone) => zone.classList.remove("drag-over"));
    });
});

islandDropzones.forEach((zone) => {
    zone.addEventListener("click", () => {
        if (!questState.selectedAction) {
            setFeedback(
                protectionFeedback,
                "Select an emergency action first, then select a location.",
                "warning"
            );
            return;
        }
        deployEmergencyAction(questState.selectedAction, zone);
    });

    zone.addEventListener("dragover", (event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        zone.classList.add("drag-over");
    });

    zone.addEventListener("dragleave", () => zone.classList.remove("drag-over"));

    zone.addEventListener("drop", (event) => {
        event.preventDefault();
        zone.classList.remove("drag-over");
        const action = event.dataTransfer.getData("text/plain") || questState.selectedAction;
        deployEmergencyAction(action, zone);
    });
});

secondaryResponseButtons.forEach((button) => {
    button.addEventListener("click", () => {
        secondaryResponseButtons.forEach((item) => {
            item.classList.remove("selected", "is-selected", "correct", "is-correct", "incorrect", "is-incorrect");
        });

        const correct = button.dataset.secondaryResponse === "radio";
        button.classList.add("selected", "is-selected");

        if (!correct) {
            button.classList.add("incorrect", "is-incorrect");
            questState.extensionComplete = false;
            setFeedback(
                secondaryResponseFeedback,
                "That could increase the danger. Choose the response that lets emergency teams communicate safely.",
                "error"
            );
        } else {
            button.classList.add("correct", "is-correct");
            questState.extensionComplete = true;
            setFeedback(
                secondaryResponseFeedback,
                "Correct. Portable radios keep teams connected when the main network is damaged.",
                "success"
            );
        }

        updateProtectionProgress();
    });
});

function resetProtectionTask() {
    questState.selectedAction = "";
    questState.deployedActions.clear();
    questState.extensionComplete = false;

    emergencyActionCards.forEach((card) => {
        card.disabled = false;
        card.setAttribute("aria-pressed", "false");
        card.classList.remove("selected", "is-selected", "deployed", "is-dragging");
    });

    islandDropzones.forEach((zone) => {
        zone.disabled = false;
        zone.classList.remove("correct", "is-correct", "filled", "incorrect", "is-incorrect", "is-targeted", "drag-over");
        const image = $(".deployed-action-image", zone);
        if (image) image.style.backgroundImage = "";
    });

    secondaryResponseButtons.forEach((button) => {
        button.classList.remove("selected", "is-selected", "correct", "is-correct", "incorrect", "is-incorrect");
    });

    protectionProgressCount.textContent = "0 / 4";
    completeProtectionButton.disabled = true;

    setFeedback(
        protectionFeedback,
        "Select an emergency action and match it to the correct location on the island.",
        "info"
    );
    setFeedback(
        secondaryResponseFeedback,
        "Select the response that keeps emergency teams connected without increasing the danger.",
        "info"
    );

    shuffleChildren(emergencyActionBank);
    shuffleChildren(secondaryResponseChoices);
}

resetProtectionButton?.addEventListener("click", resetProtectionTask);

completeProtectionButton?.addEventListener("click", () => {
    if (questState.deployedActions.size !== 4) return;
    if (selectedLevelConfig()?.requireExtension && !questState.extensionComplete) return;

    completeProtectionButton.disabled = true;
    setFeedback(protectionFeedback, "Island protection plan confirmed.", "success");
    completeStage(3, "final-decision");
});

/* =====================================================
   STAGE 5: FINAL DECISION
   ===================================================== */

const warningLevelGrid = $("#warningLevelGrid");
const warningLevelCards = $$(".warning-level-card");
const warningLevelFeedback = $("#warningLevelFeedback");
const finalBoundaryAnswer = $("#finalBoundaryAnswer");
const finalHazardAnswer = $("#finalHazardAnswer");
const finalSafetyAnswer = $("#finalSafetyAnswer");
const expertFinalJustification = $("#expertFinalJustification");
const expertCharacterCount = $("#expertCharacterCount");
const checkFinalDecisionButton = $("#checkFinalDecisionButton");
const finalDecisionFeedback = $("#finalDecisionFeedback");
const finalMissionStatus = $("#finalMissionStatus");
const bookworkCompleteCheckbox = $("#bookworkCompleteCheckbox");
const completeQuestButton = $("#completeQuestButton");
const questCompletionFeedback = $("#questCompletionFeedback");

warningLevelCards.forEach((card) => {
    card.addEventListener("click", () => {
        questState.selectedWarning = card.dataset.warningLevel;
        warningLevelCards.forEach((item) => {
            const selected = item === card;
            item.classList.toggle("selected", selected);
            item.classList.toggle("is-selected", selected);
            item.setAttribute("aria-pressed", String(selected));
        });
        setFeedback(warningLevelFeedback, `${$("strong", card)?.textContent.trim()} warning selected.`, "info");
    });
});

expertFinalJustification?.addEventListener("input", () => {
    expertCharacterCount.textContent = String(expertFinalJustification.value.length);
});

function markFinalQuestion(select, correctValue) {
    const question = select.closest(".final-question");
    const correct = select.value === correctValue;
    question?.classList.toggle("correct", correct);
    question?.classList.toggle("is-correct", correct);
    question?.classList.toggle("incorrect", !correct);
    question?.classList.toggle("is-incorrect", !correct);
    return correct;
}

function updateQuestCompletionButton() {
    questState.bookworkComplete = Boolean(bookworkCompleteCheckbox?.checked);
    completeQuestButton.disabled = !(questState.finalDecisionComplete && questState.bookworkComplete);

    if (questState.finalDecisionComplete && !questState.bookworkComplete) {
        setFeedback(questCompletionFeedback, "Final decision complete. Finish your report and tick the confirmation box.", "info");
    } else if (questState.finalDecisionComplete && questState.bookworkComplete) {
        setFeedback(questCompletionFeedback, "Everything is complete. Finish the quest and recover your reward.", "success");
    }
}

checkFinalDecisionButton?.addEventListener("click", () => {
    if (!questState.selectedWarning) {
        setFeedback(finalDecisionFeedback, "Select an island warning level first.", "warning");
        return;
    }

    const boundaryCorrect = markFinalQuestion(finalBoundaryAnswer, "convergent");
    const hazardCorrect = markFinalQuestion(finalHazardAnswer, "combined");
    const safetyCorrect = markFinalQuestion(finalSafetyAnswer, "reliable");
    const warningCorrect = questState.selectedWarning === "evacuate";

    warningLevelCards.forEach((card) => {
        card.classList.toggle("correct", warningCorrect && card.dataset.warningLevel === "evacuate");
        card.classList.toggle("is-correct", warningCorrect && card.dataset.warningLevel === "evacuate");
    });

    if (!warningCorrect) {
        setFeedback(warningLevelFeedback, "The evidence shows immediate danger. Choose the warning that moves people away now.", "error");
    } else {
        setFeedback(warningLevelFeedback, "Correct. Evacuation protects people from the immediate hazards.", "success");
    }

    if (!boundaryCorrect || !hazardCorrect || !safetyCorrect || !warningCorrect) {
        setFeedback(finalDecisionFeedback, "Some answers need another look. Use the evidence and green feedback to correct them.", "error");
        return;
    }

    if (selectedLevelConfig()?.requireExpertWriting && expertFinalJustification.value.trim().length < 50) {
        setFeedback(finalDecisionFeedback, "Tectonic Experts must explain how two pieces of evidence support the warning. Write at least 50 characters.", "warning");
        expertFinalJustification.focus();
        return;
    }

    questState.finalDecisionComplete = true;
    finalMissionStatus.textContent = "Warning confirmed";
    checkFinalDecisionButton.disabled = true;
    [finalBoundaryAnswer, finalHazardAnswer, finalSafetyAnswer, expertFinalJustification].forEach((field) => {
        if (field) field.disabled = true;
    });
    warningLevelCards.forEach((card) => card.disabled = true);

    setFeedback(finalDecisionFeedback, "Final warning confirmed. Te Motu Ahi must evacuate the highest-risk areas.", "success");
    completeStage(4);
    updateQuestCompletionButton();
});

bookworkCompleteCheckbox?.addEventListener("change", updateQuestCompletionButton);

/* =====================================================
   BOOKWORK EXAMPLE DIALOG
   ===================================================== */

const bookworkExampleDialog = $("#bookworkExampleDialog");
const openBookworkExampleButton = $("#openBookworkExampleButton");
const closeBookworkExampleButton = $("#closeBookworkExampleButton");
const exampleUnderstoodButton = $("#exampleUnderstoodButton");

function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
}

function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
}

openBookworkExampleButton?.addEventListener("click", () => openDialog(bookworkExampleDialog));
closeBookworkExampleButton?.addEventListener("click", () => closeDialog(bookworkExampleDialog));
exampleUnderstoodButton?.addEventListener("click", () => closeDialog(bookworkExampleDialog));

/* =====================================================
   QUEST COMPLETION AND REWARD
   ===================================================== */

const questCompletionDialog = $("#questCompletionDialog");
const continueToRewardButton = $("#continueToRewardButton");
const rewardDialog = $("#rewardDialog");
const rewardChestScreen = $("#rewardChestScreen");
const rewardRevealScreen = $("#rewardRevealScreen");
const openRewardChestButton = $("#openRewardChestButton");
const claimRewardButton = $("#claimRewardButton");
const rewardCollectedMessage = $("#rewardCollectedMessage");
const reviewQuestButton = $("#reviewQuestButton");

function addStoredCollectionItem(key, item) {
    let stored;
    try {
        stored = JSON.parse(localStorage.getItem(key) || "[]");
    } catch (error) {
        stored = [];
    }

    if (Array.isArray(stored)) {
        if (!stored.includes(item)) stored.push(item);
    } else if (stored && typeof stored === "object") {
        stored[item] = true;
    } else {
        stored = [item];
    }

    localStorage.setItem(key, JSON.stringify(stored));
}

completeQuestButton?.addEventListener("click", () => {
    if (!questState.finalDecisionComplete || !bookworkCompleteCheckbox.checked) return;
    questState.questComplete = true;
    addStoredCollectionItem("geoQuestCompletedQuests", "world-in-motion");
    openDialog(questCompletionDialog);
});

continueToRewardButton?.addEventListener("click", () => {
    closeDialog(questCompletionDialog);
    rewardChestScreen.classList.remove("hidden");
    rewardRevealScreen.classList.add("hidden");
    openDialog(rewardDialog);
});

openRewardChestButton?.addEventListener("click", () => {
    rewardChestScreen.classList.add("hidden");
    rewardRevealScreen.classList.remove("hidden");
    rewardRevealScreen.scrollTop = 0;
});

claimRewardButton?.addEventListener("click", () => {
    addStoredCollectionItem("geoQuestRewards", "tectonic-titan");
    questState.rewardClaimed = true;
    claimRewardButton.disabled = true;
    claimRewardButton.classList.add("hidden");
    rewardCollectedMessage.classList.remove("hidden");
});

reviewQuestButton?.addEventListener("click", () => {
    closeDialog(rewardDialog);
    scrollToSection("mission-briefing");
});

[bookworkExampleDialog, questCompletionDialog, rewardDialog].forEach((dialog) => {
    dialog?.addEventListener("click", (event) => {
        if (event.target === dialog && dialog !== rewardDialog) closeDialog(dialog);
    });
});

/* =====================================================
   INITIALISE PART 3
   ===================================================== */

function initialiseProtectionAndDecision() {
    resetProtectionTask();
    shuffleChildren(warningLevelGrid);
    shuffleSelectOptions(finalBoundaryAnswer);
    shuffleSelectOptions(finalHazardAnswer);
    shuffleSelectOptions(finalSafetyAnswer);
    updateQuestCompletionButton();
    updateStageLocks();
}

initialiseProtectionAndDecision();

/* =====================================================
   END OF CLEAN JAVASCRIPT PART 3
   ===================================================== */

   /* =====================================================
   WORLD IN MOTION
   PATHWAY DIFFICULTY CONTROLLER

   Paste at the very bottom of world-in-motion.js
   ===================================================== */

const PATHWAY_TASK_CONTENT = {
    guided: {
        earth: {
            title: "Put Earth’s layers in place",
            description: "Choose a layer picture. Then choose the part of Earth where it belongs.",
            instruction: "Choose a picture, then choose its place",
            help: "Start with the thin crust on the outside. The inner core is the ball in the middle."
        },
        boundary: {
            title: "See how plates move",
            description: "Choose a plate movement. Watch the picture, then choose what happens.",
            instruction: "Try each of the three plate movements",
            help: "Together means plates push. Apart means plates separate. Sideways means plates slide."
        },
        evidence: {
            title: "Find three danger clues",
            description: "Open each picture. Read the short clue and choose what it could mean.",
            instruction: "Collect three correct clues",
            help: "Look for shaking ground, volcano signs and unusual movement of the sea."
        },
        protection: {
            title: "Help keep people safe",
            description: "Choose a safety picture. Then choose the place where people need that help.",
            instruction: "Match each safety picture to a place",
            help: "Use the names and pictures. For example, a broken road needs to be closed."
        },
        final: {
            title: "Choose the island warning",
            description: "Use the clues you collected to choose the safest warning for the island."
        }
    },

    explorer: {
        earth: {
            title: "Reconstruct the planet",
            description: "Examine each illustrated geological specimen and place it in the correct region of Earth.",
            instruction: "Drag or select an image",
            help: "Use each layer’s appearance and position to help reconstruct Earth."
        },
        boundary: {
            title: "Make the planet move",
            description: "Run each plate-boundary simulation and match the movement with its geological result.",
            instruction: "Test all three movements",
            help: "Compare the direction of the arrows with the landform or hazard that appears."
        },
        evidence: {
            title: "Investigate the warning signs",
            description: "Analyse five field reports and decide what each piece of evidence suggests.",
            instruction: "Compare all five reports",
            help: "Look for connections between ground movement, volcanic activity and coastal change."
        },
        protection: {
            title: "Protect Te Motu Ahi",
            description: "Deploy each emergency action where it will protect the most people.",
            instruction: "Deploy the emergency actions",
            help: "Match each response with the specific hazard and location shown on the map."
        },
        final: {
            title: "Issue the final island warning",
            description: "Use the boundary experiment, evidence reports and protection plan to make a final decision."
        }
    },

    expert: {
        earth: {
            title: "Reconstruct Earth’s internal structure",
            description: "Analyse the geological specimens and correctly position each layer within Earth’s internal structure.",
            instruction: "Classify and position each specimen",
            help: "Use composition, physical state and relative position when identifying each layer."
        },
        boundary: {
            title: "Analyse tectonic interactions",
            description: "Compare three plate interactions and connect each process with its resulting landforms and hazards.",
            instruction: "Analyse all three boundary processes",
            help: "Consider stress, crust formation, subduction and lateral movement."
        },
        evidence: {
            title: "Analyse the geological warning signs",
            description: "Evaluate every field report and determine how the evidence supports a connected hazard assessment.",
            instruction: "Evaluate and connect all evidence",
            help: "Distinguish between individual observations and the wider geological pattern."
        },
        protection: {
            title: "Coordinate the emergency response",
            description: "Deploy targeted responses and maintain communication while multiple hazards threaten the island.",
            instruction: "Develop a complete protection strategy",
            help: "Prioritise immediate risk, access, communication and community exposure."
        },
        final: {
            title: "Issue and justify the final warning",
            description: "Synthesize the geological evidence and justify an emergency warning for Te Motu Ahi."
        }
    }
};

const GUIDED_EVIDENCE = new Set([
    "seismograph",
    "volcanic-gas",
    "retreating-sea"
]);

function setStagePathwayText(sectionId, content) {
    const section = document.getElementById(sectionId);
    if (!section || !content) return;

    const headingBlock = $(".stage-heading > div:nth-child(2)", section);
    const title = $("h2", headingBlock);
    const description = $("h2 + p", headingBlock);
    const instructionTitle = $(".task-instruction-panel strong", section);

    if (title) title.textContent = content.title;
    if (description) description.textContent = content.description;
    if (instructionTitle && content.instruction) {
        instructionTitle.textContent = content.instruction;
    }

    let helpPanel = $(".pathway-help-panel", section);

    if (!helpPanel) {
        helpPanel = document.createElement("div");
        helpPanel.className = "pathway-help-panel";
        helpPanel.innerHTML = "<strong>Helpful clue</strong><p></p>";

        const instructionPanel = $(".task-instruction-panel", section);
        instructionPanel?.insertAdjacentElement("afterend", helpPanel);
    }

    const helpText = $("p", helpPanel);
    if (helpText) helpText.textContent = content.help || "";

    helpPanel.classList.toggle(
        "expert-help-panel",
        questState.selectedLevel === "expert"
    );
}

function updateAvailableEvidence(level) {
    const guided = level === "guided";

    evidenceCards.forEach((card) => {
        const available = !guided || GUIDED_EVIDENCE.has(card.dataset.evidence);
        card.hidden = !available;
    });

    $$("[data-evidence-slot]").forEach((slot) => {
        const available = !guided || GUIDED_EVIDENCE.has(slot.dataset.evidenceSlot);
        slot.hidden = !available;
    });

    const totalLabel = $("#evidenceProgressCount");
    if (totalLabel) {
        totalLabel.textContent = `0 / ${LEVEL_CONFIG[level].requiredEvidence}`;
    }
}

function setSelectOptionText(select, labels) {
    if (!select) return;

    Object.entries(labels).forEach(([value, text]) => {
        const option = [...select.options].find((item) => item.value === value);
        if (option) option.textContent = text;
    });
}

function updateFinalQuestionDifficulty(level) {
    const guided = level === "guided";

    const boundaryLabel = $("label[for='finalBoundaryAnswer']");
    const hazardLabel = $("label[for='finalHazardAnswer']");
    const safetyLabel = $("label[for='finalSafetyAnswer']");

    if (guided) {
        boundaryLabel.textContent = "The plates are pushing together. Which answer means this?";
        hazardLabel.textContent = "Which dangers do the three clues show?";
        safetyLabel.textContent = "Why should we use more than one clue?";

        setSelectOptionText(finalBoundaryAnswer, {
            transform: "The plates slide sideways",
            convergent: "The plates push together",
            divergent: "The plates move apart"
        });

        setSelectOptionText(finalHazardAnswer, {
            combined: "Earthquake, volcano and dangerous sea waves",
            weather: "Rain and normal waves",
            temperature: "Hot weather and dry ground"
        });

        setSelectOptionText(finalSafetyAnswer, {
            reliable: "More clues help us make a safer choice",
            speed: "Clues make hazards happen faster",
            appearance: "Clues make the page look better"
        });
    } else {
        boundaryLabel.textContent = "Which type of plate interaction best explains the strongest evidence?";
        hazardLabel.textContent = "Which combination of hazards presents the greatest danger to Te Motu Ahi?";
        safetyLabel.textContent = "Why must emergency teams use several pieces of evidence?";

        setSelectOptionText(finalBoundaryAnswer, {
            transform: "Plates sliding past one another",
            convergent: "Plates moving towards one another",
            divergent: "Plates moving away from one another"
        });

        setSelectOptionText(finalHazardAnswer, {
            combined: "Earthquake, volcanic and coastal hazards",
            weather: "Heavy rain and ordinary ocean waves",
            temperature: "Hot weather and dry soil"
        });

        setSelectOptionText(finalSafetyAnswer, {
            reliable: "Several connected clues make the decision more reliable",
            speed: "It makes every geological event happen more quickly",
            appearance: "It makes the control board look more complete"
        });
    }

    shuffleSelectOptions(finalBoundaryAnswer);
    shuffleSelectOptions(finalHazardAnswer);
    shuffleSelectOptions(finalSafetyAnswer);
}

function updateBookworkDifficulty(level) {
    const requirements = $$(".bookwork-requirement");
    const confirmationText = $(".bookwork-confirmation > span:last-child");
    const bookworkIntro = $("#bookworkMission .bookwork-heading p:last-child");

    requirements.forEach((requirement, index) => {
        requirement.hidden = level === "guided" && index > 2;
    });

    if (level === "guided") {
        bookworkIntro.textContent = "Complete three short tasks in your book. You may use words, labels and pictures.";
        confirmationText.textContent = "I have completed all three parts of my geological report.";

        const guidedContent = [
            ["Draw the plates", "Draw two plates with arrows. Show the plates pushing together."],
            ["Name one danger", "Finish this sentence: The island could have a ________."],
            ["Record two clues", "Draw or write two clues you found during the mission."]
        ];

        requirements.slice(0, 3).forEach((requirement, index) => {
            $("h3", requirement).textContent = guidedContent[index][0];
            $("p", requirement).textContent = guidedContent[index][1];
        });
    } else {
        bookworkIntro.textContent = "Use your own book or digital workbook. Your report should communicate the danger clearly to someone who has not completed the quest.";
        confirmationText.textContent = "I have completed all five parts of the geological report in my book or digital workbook.";

        const fullContent = [
            ["Draw the plate boundary", "Draw and label the two plates. Add arrows showing the direction in which they are moving."],
            ["Identify the likely event", "State the geological event most likely to affect Te Motu Ahi and explain why."],
            ["Record two pieces of evidence", "Describe two clues from the evidence board and explain what each clue suggests."],
            ["Mark the places at risk", "Identify the parts of the island most at risk and describe the hazard affecting each location."],
            ["Recommend three safety actions", "Write three actions emergency teams should take to protect residents."]
        ];

        requirements.forEach((requirement, index) => {
            $("h3", requirement).textContent = fullContent[index][0];
            $("p", requirement).textContent = fullContent[index][1];
        });
    }
}

function applyPathwayDifficulty(level) {
    const content = PATHWAY_TASK_CONTENT[level];
    if (!content) return;

    setStagePathwayText("earth-core", content.earth);
    setStagePathwayText("boundary-lab", content.boundary);
    setStagePathwayText("evidence-board", content.evidence);
    setStagePathwayText("protect-island", content.protection);

    const finalSection = $("#final-decision");
    const finalTitle = $(".stage-heading > div:nth-child(2) h2", finalSection);
    const finalDescription = $(".stage-heading > div:nth-child(2) h2 + p", finalSection);
    if (finalTitle) finalTitle.textContent = content.final.title;
    if (finalDescription) finalDescription.textContent = content.final.description;

    updateAvailableEvidence(level);
    updateFinalQuestionDifficulty(level);
    updateBookworkDifficulty(level);
}

levelCards.forEach((card) => {
    card.addEventListener("click", () => {
        applyPathwayDifficulty(card.dataset.level);
    });
});

/* =====================================================
   END OF PATHWAY DIFFICULTY CONTROLLER
   ===================================================== */

   /* =====================================================
   STAGE 1 PATHWAY SUPPORT
   ===================================================== */

const EARTH_LAYER_PATHWAY_LABELS = {
    guided: {
        crust: "1. Crust: outside",
        mantle: "2. Mantle: thick layer",
        "outer-core": "3. Outer core: liquid ring",
        "inner-core": "4. Inner core: middle ball"
    },

    explorer: {
        crust: "Outer region",
        mantle: "Thick rocky region",
        "outer-core": "Liquid centre region",
        "inner-core": "Central region"
    },

    expert: {
        crust: "Thin solid surface",
        mantle: "Slow-moving silicate region",
        "outer-core": "Liquid metallic region",
        "inner-core": "Solid metallic centre"
    }
};

const GUIDED_LAYER_FACTS = {
    crust:
        "The crust is Earth’s thin, hard outside layer. We live on the crust.",

    mantle:
        "The mantle is a very thick layer of hot rock. It moves very slowly.",

    "outer-core":
        "The outer core is made of very hot liquid metal.",

    "inner-core":
        "The inner core is the hot, solid ball at the centre of Earth."
};

const STANDARD_LAYER_FACTS = {
    crust:
        "Earth’s thin solid outer layer. It includes both continental and oceanic crust.",

    mantle:
        "A thick region of very hot rock beneath the crust. Mantle material moves slowly.",

    "outer-core":
        "A liquid metallic layer surrounding the inner core. Its movement helps create Earth’s magnetic field.",

    "inner-core":
        "A very hot, solid metallic sphere at Earth’s centre."
};

const EXPERT_LAYER_FACTS = {
    crust:
        "Earth’s thin, solid outer layer includes oceanic and continental crust with different thicknesses and compositions.",

    mantle:
        "The mantle is a thick silicate region where slow convection contributes to tectonic plate movement.",

    "outer-core":
        "The liquid iron and nickel outer core transfers heat and contributes to Earth’s magnetic field.",

    "inner-core":
        "Extreme pressure keeps the iron-rich inner core solid despite its very high temperature."
};

function updateEarthDropLabels(level) {
    const labels =
        EARTH_LAYER_PATHWAY_LABELS[level];

    if (!labels) {
        return;
    }

    Object.entries(labels).forEach(
        ([layer, label]) => {
            const region =
                document.querySelector(
                    `[data-layer-drop="${layer}"]`
                );

            if (
                region &&
                !questState.placedLayers.has(layer)
            ) {
                region.innerHTML = `
                    <span>${label}</span>
                `;
            }

            LAYER_CONFIG[layer].originalLabel =
                label;
        }
    );
}

function updateLayerCardNames(level) {
    layerCards.forEach((card) => {
        const specimenName =
            card.querySelector(
                ".specimen-name"
            );

        if (!specimenName) {
            return;
        }

        if (level === "guided") {
            specimenName.classList.remove(
                "hidden"
            );
        } else if (
            !questState.placedLayers.has(
                card.dataset.layerCard
            )
        ) {
            specimenName.classList.add(
                "hidden"
            );
        }
    });
}

function updateLayerDiscoveryFacts(level) {
    let facts =
        STANDARD_LAYER_FACTS;

    if (level === "guided") {
        facts = GUIDED_LAYER_FACTS;
    }

    if (level === "expert") {
        facts = EXPERT_LAYER_FACTS;
    }

    Object.entries(facts).forEach(
        ([layer, fact]) => {
            const discovery =
                document.querySelector(
                    `[data-layer-discovery="${layer}"]`
                );

            const paragraph =
                discovery?.querySelector("p");

            if (paragraph) {
                paragraph.textContent =
                    fact;
            }
        }
    );
}

function applyEarthLayerDifficulty(level) {
    updateEarthDropLabels(level);
    updateLayerCardNames(level);
    updateLayerDiscoveryFacts(level);

    const bankHeading =
        document.querySelector(
            ".layer-bank-panel .panel-heading h3"
        );

    if (bankHeading) {
        bankHeading.textContent =
            level === "guided"
                ? "Choose a named layer"
                : "Layer image bank";
    }

    if (level === "guided") {
        setFeedback(
            layerFeedback,
            "Step 1: Choose a named layer picture. Step 2: Choose the matching named place inside Earth.",
            "info"
        );
    }

    if (level === "explorer") {
        setFeedback(
            layerFeedback,
            "Choose a specimen picture, then match it with the correct region inside Earth.",
            "info"
        );
    }

    if (level === "expert") {
        setFeedback(
            layerFeedback,
            "Analyse each specimen and position it using its material, physical state and location.",
            "info"
        );
    }
}

levelCards.forEach((card) => {
    card.addEventListener(
        "click",
        () => {
            applyEarthLayerDifficulty(
                card.dataset.level
            );
        }
    );
});

/*
   The original reset runs first. This listener then
   restores the support for the selected pathway.
*/

resetLayersButton?.addEventListener(
    "click",
    () => {
        if (
            questState.selectedLevel
        ) {
            applyEarthLayerDifficulty(
                questState.selectedLevel
            );
        }
    }
);

/* =====================================================
   END OF STAGE 1 PATHWAY SUPPORT
   ===================================================== */

   /* =====================================================
   STAGE 2 PATHWAY SUPPORT
   ===================================================== */

const ORIGINAL_BOUNDARY_CONTENT = {
    convergent: {
        smallLabel: "Experiment A",
        title:
            "Subduction creates powerful hazards",
        explanation:
            "When plates move towards each other, one plate may be forced beneath another. This can create trenches, earthquakes and volcanoes."
    },

    divergent: {
        smallLabel: "Experiment B",
        title:
            "Magma rises and creates new crust",
        explanation:
            "When plates move apart, magma rises through the gap. The magma cools to create new crust and a mid-ocean ridge."
    },

    transform: {
        smallLabel: "Experiment C",
        title:
            "Pressure builds along a fault",
        explanation:
            "When plates slide sideways past each other, they can stick. A sudden release of pressure causes shallow earthquakes."
    }
};

const GUIDED_BOUNDARY_CONTENT = {
    convergent: {
        smallLabel: "Convergent boundary",
        title:
            "Together can make volcanoes",
        explanation:
            "The plates push together. One plate can go underneath the other. This can cause earthquakes and volcanoes."
    },

    divergent: {
        smallLabel: "Divergent boundary",
        title:
            "Apart can make new land",
        explanation:
            "The plates move apart. Hot melted rock rises into the gap and cools. This makes new crust."
    },

    transform: {
        smallLabel: "Transform boundary",
        title:
            "Sideways can make earthquakes",
        explanation:
            "The plates slide past each other. They can get stuck, then suddenly move and cause an earthquake."
    }
};

function updateBoundaryButtons(level) {
    movementControls.forEach((control) => {
        const boundary =
            control.dataset.boundaryControl;

        const smallLabel =
            control.querySelector("small");

        if (!smallLabel) {
            return;
        }

        if (level === "guided") {
            smallLabel.textContent =
                GUIDED_BOUNDARY_CONTENT[
                    boundary
                ].smallLabel;
        } else {
            smallLabel.textContent =
                ORIGINAL_BOUNDARY_CONTENT[
                    boundary
                ].smallLabel;
        }
    });
}

function updateBoundaryResultLanguage(level) {
    Object.keys(BOUNDARY_CONFIG).forEach(
        (boundary) => {
            const content =
                level === "guided"
                    ? GUIDED_BOUNDARY_CONTENT[
                        boundary
                    ]
                    : ORIGINAL_BOUNDARY_CONTENT[
                        boundary
                    ];

            BOUNDARY_CONFIG[
                boundary
            ].title =
                content.title;

            BOUNDARY_CONFIG[
                boundary
            ].explanation =
                content.explanation;
        }
    );
}

function updateBoundaryDropdownLanguage(level) {
    boundaryAnalysisCards.forEach(
        (card) => {
            const boundary =
                card.dataset.boundaryAnalysis;

            const nameSelect =
                card.querySelector(
                    '[data-answer-type="name"]'
                );

            const resultSelect =
                card.querySelector(
                    '[data-answer-type="result"]'
                );

            const heading =
                card.querySelector(
                    ".analysis-content h3"
                );

            if (heading) {
                heading.textContent =
                    level === "guided"
                        ? "What happened?"
                        : "Identify this boundary";
            }

            if (nameSelect) {
                const label =
                    nameSelect.closest("label");

                if (label) {
                    label.childNodes[0].textContent =
                        level === "guided"
                            ? "Boundary name "
                            : "Boundary type ";
                }
            }

            if (resultSelect) {
                const label =
                    resultSelect.closest("label");

                if (label) {
                    label.childNodes[0].textContent =
                        level === "guided"
                            ? "What can this movement make? "
                            : "Most likely result ";
                }

                const guidedLabels = {
                    "new-crust":
                        "New crust forms",

                    "trench-volcano":
                        "Earthquakes and volcanoes",

                    "fault-earthquake":
                        "A fault and earthquakes"
                };

                const standardLabels = {
                    "new-crust":
                        "New crust and a mid-ocean ridge",

                    "trench-volcano":
                        "A trench, earthquakes and volcanoes",

                    "fault-earthquake":
                        "A fault and shallow earthquakes"
                };

                const labels =
                    level === "guided"
                        ? guidedLabels
                        : standardLabels;

                Object.entries(labels).forEach(
                    ([value, text]) => {
                        const option =
                            [
                                ...resultSelect.options
                            ].find(
                                (item) =>
                                    item.value ===
                                    value
                            );

                        if (option) {
                            option.textContent =
                                text;
                        }
                    }
                );
            }

            /*
               If the student changes pathway before
               beginning, remove any assisted answer.
            */

            if (
                nameSelect &&
                !questState.completedBoundaries.has(
                    boundary
                )
            ) {
                nameSelect.value = "";
                nameSelect.disabled = true;
            }
        }
    );
}

function updateBoundaryTeachingGuide(level) {
    const guide =
        document.querySelector(
            "#boundaryTeachingGuide"
        );

    if (!guide) {
        return;
    }

    const heading =
        guide.querySelector(
            ".boundary-guide-heading h3"
        );

    const introduction =
        guide.querySelector(
            ".boundary-guide-heading p"
        );

    if (heading) {
        heading.textContent =
            level === "guided"
                ? "Three movements to remember"
                : "How to identify each boundary";
    }

    if (introduction) {
        introduction.textContent =
            level === "guided"
                ? "Look at the arrows. Remember: together, apart and sideways."
                : "First look at which direction the plates move. Then connect the movement to its name and geological result.";
    }

    const guideCards =
        [
            ...guide.querySelectorAll(
                ".boundary-guide-grid article"
            )
        ];

    const guidedText = [
        {
            paragraph:
                "The plates push together. This can cause earthquakes and volcanoes.",
            reminder:
                "Together = earthquakes and volcanoes"
        },

        {
            paragraph:
                "The plates move apart. Hot rock rises and makes new crust.",
            reminder:
                "Apart = new crust"
        },

        {
            paragraph:
                "The plates slide sideways. This can cause earthquakes.",
            reminder:
                "Sideways = earthquakes"
        }
    ];

    const standardText = [
        {
            paragraph:
                "One plate may be pushed underneath another. This can form a trench, earthquakes and volcanoes.",
            reminder:
                "Together = trench and volcanoes"
        },

        {
            paragraph:
                "Magma rises through the gap and cools. This forms new crust and may create a mid-ocean ridge.",
            reminder:
                "Apart = new crust"
        },

        {
            paragraph:
                "The plates scrape past each other along a fault. Released pressure causes shallow earthquakes.",
            reminder:
                "Sideways = fault and earthquakes"
        }
    ];

    const selectedText =
        level === "guided"
            ? guidedText
            : standardText;

    guideCards.forEach(
        (card, index) => {
            const paragraph =
                card.querySelector("p");

            const reminder =
                card.querySelector("strong");

            if (paragraph) {
                paragraph.textContent =
                    selectedText[
                        index
                    ].paragraph;
            }

            if (reminder) {
                reminder.textContent =
                    selectedText[
                        index
                    ].reminder;
            }
        }
    );
}

/*
   Keep the original simulation function, then add
   Guided Explorer support after each simulation.
*/

const runOriginalBoundaryResult =
    finishBoundarySimulation;

finishBoundarySimulation =
    function (boundary) {
        runOriginalBoundaryResult(
            boundary
        );

        if (
            questState.selectedLevel !==
            "guided"
        ) {
            return;
        }

        const analysisCard =
            document.querySelector(
                `[data-boundary-analysis="${boundary}"]`
            );

        const nameSelect =
            analysisCard?.querySelector(
                '[data-answer-type="name"]'
            );

        if (nameSelect) {
            nameSelect.value =
                boundary;

            nameSelect.disabled =
                true;

            nameSelect.closest(
                "label"
            )?.classList.add(
                "guided-answer-complete"
            );
        }

        setFeedback(
            boundaryFeedback,
            `${GUIDED_BOUNDARY_CONTENT[boundary].smallLabel} complete. Now choose what this movement can make.`,
            "success"
        );
    };

function applyBoundaryDifficulty(level) {
    updateBoundaryButtons(level);
    updateBoundaryResultLanguage(level);
    updateBoundaryDropdownLanguage(level);
    updateBoundaryTeachingGuide(level);

    if (level === "guided") {
        setFeedback(
            boundaryFeedback,
            "Choose together, apart or sideways. Then press Run plate simulation.",
            "info"
        );
    } else if (level === "explorer") {
        setFeedback(
            boundaryFeedback,
            "Select a plate movement and run the simulation. Compare the arrows and result.",
            "info"
        );
    } else {
        setFeedback(
            boundaryFeedback,
            "Test each interaction and analyse the resulting tectonic process.",
            "info"
        );
    }
}

levelCards.forEach((card) => {
    card.addEventListener(
        "click",
        () => {
            applyBoundaryDifficulty(
                card.dataset.level
            );
        }
    );
});

/* =====================================================
   END OF STAGE 2 PATHWAY SUPPORT
   ===================================================== */

   /* =====================================================
   STAGE 3 PATHWAY SUPPORT
   ===================================================== */

/*
   Store the original evidence so the full versions can
   be restored for Field Investigator and Tectonic Expert.
*/

const ORIGINAL_EVIDENCE_CONFIG =
    JSON.parse(
        JSON.stringify(
            EVIDENCE_CONFIG
        )
    );

const GUIDED_EVIDENCE_CONFIG = {
    seismograph: {
        location:
            "Ground movement station",

        title:
            "The ground is shaking",

        observation:
            "The machine has recorded strong shaking under the island.",

        answers: [
            {
                text:
                    "An earthquake may be happening",
                correct: true
            },

            {
                text:
                    "Normal rain is shaking the island",
                correct: false
            }
        ]
    },

    "volcanic-gas": {
        location:
            "Volcano station",

        title:
            "More gas is coming from the volcano",

        observation:
            "The volcano is releasing much more gas than normal. This can happen when melted rock moves underground.",

        answers: [
            {
                text:
                    "Melted rock may be moving",
                correct: true
            },

            {
                text:
                    "Cold air is making the gas",
                correct: false
            }
        ]
    },

    "retreating-sea": {
        location:
            "Coastal harbour",

        title:
            "The sea has suddenly moved away",

        observation:
            "The sea has quickly pulled away from the beach. This can be a warning that a tsunami is coming.",

        answers: [
            {
                text:
                    "Move inland or to high ground",
                correct: true
            },

            {
                text:
                    "Walk onto the empty seabed",
                correct: false
            }
        ]
    }
};

function restoreOriginalEvidenceContent() {
    Object.entries(
        ORIGINAL_EVIDENCE_CONFIG
    ).forEach(
        ([evidenceKey, originalReport]) => {
            EVIDENCE_CONFIG[
                evidenceKey
            ] =
                JSON.parse(
                    JSON.stringify(
                        originalReport
                    )
                );
        }
    );
}

function applyGuidedEvidenceContent() {
    Object.entries(
        GUIDED_EVIDENCE_CONFIG
    ).forEach(
        ([evidenceKey, guidedReport]) => {
            EVIDENCE_CONFIG[
                evidenceKey
            ].location =
                guidedReport.location;

            EVIDENCE_CONFIG[
                evidenceKey
            ].title =
                guidedReport.title;

            EVIDENCE_CONFIG[
                evidenceKey
            ].observation =
                guidedReport.observation;

            EVIDENCE_CONFIG[
                evidenceKey
            ].answers =
                guidedReport.answers;
        }
    );
}

function updateEvidenceCardLabels(level) {
    evidenceCards.forEach((card) => {
        const evidenceKey =
            card.dataset.evidence;

        const report =
            EVIDENCE_CONFIG[
                evidenceKey
            ];

        const location =
            card.querySelector(
                ".evidence-card-label span"
            );

        const title =
            card.querySelector(
                ".evidence-card-label strong"
            );

        if (location) {
            location.textContent =
                report.location;
        }

        if (title) {
            title.textContent =
                report.title;
        }
    });
}

function updateHazardAssessmentLanguage(level) {
    const assessmentPanel =
        document.querySelector(
            ".hazard-assessment-panel"
        );

    const heading =
        assessmentPanel?.querySelector(
            ".assessment-heading h3"
        );

    const instructions =
        assessmentPanel?.querySelector(
            ".assessment-heading + p"
        );

    const label =
        document.querySelector(
            'label[for="hazardAssessment"]'
        );

    const earthquakeOption =
        hazardAssessment?.querySelector(
            'option[value="earthquake-only"]'
        );

    const volcanoOption =
        hazardAssessment?.querySelector(
            'option[value="volcano-only"]'
        );

    const stormOption =
        hazardAssessment?.querySelector(
            'option[value="storm"]'
        );

    const connectedOption =
        hazardAssessment?.querySelector(
            'option[value="connected-hazards"]'
        );

    const placeholder =
        hazardAssessment?.querySelector(
            'option[value=""]'
        );

    if (level === "guided") {
        if (heading) {
            heading.textContent =
                "What dangers are threatening the island?";
        }

        if (instructions) {
            instructions.textContent =
                "Think about all three clues. Choose the answer that explains them together.";
        }

        if (label) {
            label.textContent =
                "Choose the best answer";
        }

        if (placeholder) {
            placeholder.textContent =
                "Collect three clues first";
        }

        /*
           Guided students choose between one sensible
           connected answer and one simple incorrect answer.
        */

        if (earthquakeOption) {
            earthquakeOption.hidden =
                true;
        }

        if (volcanoOption) {
            volcanoOption.hidden =
                true;
        }

        if (stormOption) {
            stormOption.hidden =
                false;

            stormOption.textContent =
                "A storm is causing everything";
        }

        if (connectedOption) {
            connectedOption.hidden =
                false;

            connectedOption.textContent =
                "Moving plates may cause earthquakes, volcanoes and a tsunami";
        }
    } else {
        if (heading) {
            heading.textContent =
                "What is threatening Te Motu Ahi?";
        }

        if (instructions) {
            instructions.textContent =
                "Use the collected reports together. Select the assessment that best explains the connected dangers facing the island.";
        }

        if (label) {
            label.textContent =
                "Primary hazard assessment";
        }

        if (placeholder) {
            placeholder.textContent =
                "Collect the required evidence first";
        }

        if (earthquakeOption) {
            earthquakeOption.hidden =
                false;

            earthquakeOption.textContent =
                "Only an inland earthquake is occurring";
        }

        if (volcanoOption) {
            volcanoOption.hidden =
                false;

            volcanoOption.textContent =
                "Only a volcanic eruption is possible";
        }

        if (stormOption) {
            stormOption.hidden =
                false;

            stormOption.textContent =
                "A severe ocean storm is causing the changes";
        }

        if (connectedOption) {
            connectedOption.hidden =
                false;

            connectedOption.textContent =
                "Plate movement is creating connected earthquake, volcanic and tsunami hazards";
        }
    }

    hazardAssessment.value = "";
}

function applyEvidenceDifficulty(level) {
    restoreOriginalEvidenceContent();

    if (level === "guided") {
        applyGuidedEvidenceContent();

        setFeedback(
            evidenceFeedback,
            "Choose a picture. Read the short clue, then choose one answer.",
            "info"
        );

        setFeedback(
            assessmentFeedback,
            "Collect all three clues before choosing what is threatening the island.",
            "info"
        );
    } else if (level === "explorer") {
        setFeedback(
            evidenceFeedback,
            "Open a report, analyse its observation and choose the strongest explanation.",
            "info"
        );

        setFeedback(
            assessmentFeedback,
            "Collect all five reports before completing the hazard assessment.",
            "info"
        );
    } else {
        setFeedback(
            evidenceFeedback,
            "Evaluate each report and distinguish reliable geological evidence from unsupported explanations.",
            "info"
        );

        setFeedback(
            assessmentFeedback,
            "Collect and connect all five reports, then justify the overall hazard assessment.",
            "info"
        );
    }

    updateEvidenceCardLabels(
        level
    );

    updateHazardAssessmentLanguage(
        level
    );
}

levelCards.forEach((card) => {
    card.addEventListener(
        "click",
        () => {
            applyEvidenceDifficulty(
                card.dataset.level
            );
        }
    );
});

/* =====================================================
   END OF STAGE 3 PATHWAY SUPPORT
   ===================================================== */

   /* =====================================================
   STAGE 4 PATHWAY SUPPORT
   ===================================================== */

const EMERGENCY_ACTION_PATHWAY_CONTENT = {
    guided: {
        "high-ground": {
            title:
                "01 Move people to high ground",

            description:
                "Match this with location 01: Northern high ground."
        },

        "road-closure": {
            title:
                "02 Close the broken road",

            description:
                "Match this with location 02: Fault road."
        },

        "volcano-evacuation": {
            title:
                "03 Move people away from the volcano",

            description:
                "Match this with location 03: Volcano settlement."
        },

        "emergency-supplies": {
            title:
                "04 Set up food, water and medicine",

            description:
                "Match this with location 04: Emergency field."
        }
    },

    explorer: {
        "high-ground": {
            title:
                "Move residents to high ground",

            description:
                "Protect people from water moving rapidly towards the coast."
        },

        "road-closure": {
            title:
                "Close the damaged road",

            description:
                "Stop vehicles entering an area where the ground has moved."
        },

        "volcano-evacuation": {
            title:
                "Evacuate the volcano zone",

            description:
                "Move residents away from gas, ash and possible volcanic activity."
        },

        "emergency-supplies": {
            title:
                "Establish an emergency supply point",

            description:
                "Place food, water and medical supplies somewhere safe and accessible."
        }
    },

    expert: {
        "high-ground": {
            title:
                "Order an immediate coastal evacuation",

            description:
                "Relocate exposed coastal communities beyond the tsunami inundation zone."
        },

        "road-closure": {
            title:
                "Restrict access across the fault zone",

            description:
                "Prevent traffic from entering infrastructure damaged by ground displacement."
        },

        "volcano-evacuation": {
            title:
                "Clear the volcanic hazard zone",

            description:
                "Remove residents exposed to volcanic gas, ash and possible eruptive activity."
        },

        "emergency-supplies": {
            title:
                "Establish a protected response centre",

            description:
                "Position medical supplies, water and food at a safe and accessible location."
        }
    }
};

function updateEmergencyActionCards(
    level
) {
    const pathwayContent =
        EMERGENCY_ACTION_PATHWAY_CONTENT[
            level
        ];

    if (!pathwayContent) {
        return;
    }

    emergencyActionCards.forEach(
        (card) => {
            const action =
                card.dataset
                    .emergencyAction;

            const content =
                pathwayContent[action];

            const title =
                card.querySelector(
                    ".action-card-content strong"
                );

            const description =
                card.querySelector(
                    ".action-card-content small"
                );

            if (title) {
                title.textContent =
                    content.title;
            }

            if (description) {
                description.textContent =
                    content.description;
            }
        }
    );
}

function updateIslandLocationLabels(
    level
) {
    const guidedLabels = {
        "high-ground":
            "01 Northern high ground",

        "road-closure":
            "02 Fault road",

        "volcano-evacuation":
            "03 Volcano settlement",

        "emergency-supplies":
            "04 Emergency field"
    };

    const standardLabels = {
        "high-ground":
            "Northern high ground",

        "road-closure":
            "Fault road",

        "volcano-evacuation":
            "Volcano settlement",

        "emergency-supplies":
            "Emergency field"
    };

    const labels =
        level === "guided"
            ? guidedLabels
            : standardLabels;

    islandDropzones.forEach(
        (zone) => {
            const action =
                zone.dataset
                    .actionDropzone;

            const label =
                zone.querySelector(
                    ".dropzone-label"
                );

            if (label) {
                label.textContent =
                    labels[action];
            }
        }
    );
}

function updateProtectionInstructions(
    level
) {
    const instructionText =
        document.querySelector(
            "#protect-island .task-instruction-panel p"
        );

    const actionBankHeading =
        document.querySelector(
            ".action-bank-panel .panel-heading h3"
        );

    const mapHeading =
        document.querySelector(
            ".island-control-panel .panel-heading h3"
        );

    if (level === "guided") {
        if (instructionText) {
            instructionText.textContent =
                "You do not need to drag. Click an action picture, then click the map location with the same number.";
        }

        if (actionBankHeading) {
            actionBankHeading.textContent =
                "Step 1: Choose an action";
        }

        if (mapHeading) {
            mapHeading.textContent =
                "Step 2: Choose the same number";
        }

        setFeedback(
            protectionFeedback,
            "Choose an action numbered 01, 02, 03 or 04. Then choose the map location with the same number.",
            "info"
        );
    } else if (level === "explorer") {
        if (instructionText) {
            instructionText.textContent =
                "Drag each action onto the correct island location. You can also select an action and then select a location.";
        }

        if (actionBankHeading) {
            actionBankHeading.textContent =
                "Available actions";
        }

        if (mapHeading) {
            mapHeading.textContent =
                "Select a response location";
        }

        setFeedback(
            protectionFeedback,
            "Match each emergency action with the location where it will protect the most people.",
            "info"
        );
    } else {
        if (instructionText) {
            instructionText.textContent =
                "Analyse the hazards and deploy each emergency response to its most effective location.";
        }

        if (actionBankHeading) {
            actionBankHeading.textContent =
                "Emergency response options";
        }

        if (mapHeading) {
            mapHeading.textContent =
                "Strategic deployment locations";
        }

        setFeedback(
            protectionFeedback,
            "Develop a complete emergency strategy based on hazard type, location and community exposure.",
            "info"
        );
    }
}

function applyProtectionDifficulty(
    level
) {
    updateEmergencyActionCards(
        level
    );

    updateIslandLocationLabels(
        level
    );

    updateProtectionInstructions(
        level
    );
}

levelCards.forEach((card) => {
    card.addEventListener(
        "click",
        () => {
            applyProtectionDifficulty(
                card.dataset.level
            );
        }
    );
});

/*
   Restore the correct wording after the protection
   activity is reset.
*/

resetProtectionButton?.addEventListener(
    "click",
    () => {
        if (
            questState.selectedLevel
        ) {
            applyProtectionDifficulty(
                questState.selectedLevel
            );
        }
    }
);

/* =====================================================
   END OF STAGE 4 PATHWAY SUPPORT
   ===================================================== */

   /* =====================================================
   STAGE 5 PATHWAY SUPPORT
   ===================================================== */

const WARNING_PATHWAY_CONTENT = {
    guided: {
        monitor: {
            title:
                "Keep watching",

            description:
                "Do not move people. Keep checking for danger."
        },

        prepare: {
            title:
                "Get ready",

            description:
                "Prepare helpers, but do not move people yet."
        },

        evacuate: {
            title:
                "Move people now",

            description:
                "Move people away from dangerous places now."
        }
    },

    explorer: {
        monitor: {
            title:
                "Monitor",

            description:
                "No immediate action. Continue collecting information."
        },

        prepare: {
            title:
                "Prepare",

            description:
                "Prepare emergency services, but do not move residents."
        },

        evacuate: {
            title:
                "Evacuate",

            description:
                "Move people away from the most dangerous locations immediately."
        }
    },

    expert: {
        monitor: {
            title:
                "Continue monitoring",

            description:
                "Maintain observation without activating an immediate community response."
        },

        prepare: {
            title:
                "Activate preparedness",

            description:
                "Mobilise emergency services while residents remain in place."
        },

        evacuate: {
            title:
                "Order targeted evacuation",

            description:
                "Immediately relocate communities exposed to the connected geological hazards."
        }
    }
};

function updateWarningCards(level) {
    const pathwayContent =
        WARNING_PATHWAY_CONTENT[
            level
        ];

    warningLevelCards.forEach(
        (card) => {
            const warning =
                card.dataset.warningLevel;

            const title =
                card.querySelector(
                    "strong"
                );

            const description =
                card.querySelector(
                    "small"
                );

            if (title) {
                title.textContent =
                    pathwayContent[
                        warning
                    ].title;
            }

            if (description) {
                description.textContent =
                    pathwayContent[
                        warning
                    ].description;
            }

            /*
               Guided Explorer chooses between the
               clearly safe and unsafe responses.
            */

            card.hidden =
                level === "guided" &&
                warning === "prepare";
        }
    );
}

function createGuidedFinalRecap() {
    const warningPanel =
        document.querySelector(
            ".warning-control-panel"
        );

    if (
        !warningPanel ||
        document.querySelector(
            "#guidedFinalRecap"
        )
    ) {
        return;
    }

    const recap =
        document.createElement("div");

    recap.id =
        "guidedFinalRecap";

    recap.className =
        "guided-final-recap hidden";

    recap.innerHTML = `
        <strong>
            Remember your three clues
        </strong>

        <ul>
            <li>
                The ground is shaking.
            </li>

            <li>
                More gas is coming from the volcano.
            </li>

            <li>
                The sea has suddenly moved away.
            </li>
        </ul>

        <p>
            These clues show that people may be in
            danger now.
        </p>
    `;

    const warningGrid =
        document.querySelector(
            "#warningLevelGrid"
        );

    warningPanel.insertBefore(
        recap,
        warningGrid
    );
}

function updateFinalDecisionInstructions(
    level
) {
    const warningPanelText =
        document.querySelector(
            ".warning-control-panel > p"
        );

    const analysisHeading =
        document.querySelector(
            ".geological-check-panel .panel-heading h3"
        );

    const finalButtonText =
        checkFinalDecisionButton;

    const guidedRecap =
        document.querySelector(
            "#guidedFinalRecap"
        );

    if (level === "guided") {
        if (warningPanelText) {
            warningPanelText.textContent =
                "Look at the three clues. Should people stay, or should they move away now?";
        }

        if (analysisHeading) {
            analysisHeading.textContent =
                "Answer three short questions";
        }

        if (finalButtonText) {
            finalButtonText.textContent =
                "Check my answers";
        }

        guidedRecap?.classList.remove(
            "hidden"
        );

        setFeedback(
            warningLevelFeedback,
            "Use the clue box to choose the safest warning.",
            "info"
        );

        setFeedback(
            finalDecisionFeedback,
            "Choose one answer in each box, then press Check my answers.",
            "info"
        );
    } else if (level === "explorer") {
        if (warningPanelText) {
            warningPanelText.textContent =
                "Which warning level best matches the evidence collected during the mission?";
        }

        if (analysisHeading) {
            analysisHeading.textContent =
                "Complete the final analysis";
        }

        if (finalButtonText) {
            finalButtonText.textContent =
                "Check final decision";
        }

        guidedRecap?.classList.add(
            "hidden"
        );

        setFeedback(
            warningLevelFeedback,
            "Compare all the evidence before issuing a warning.",
            "info"
        );

        setFeedback(
            finalDecisionFeedback,
            "Complete every section before submitting the island warning.",
            "info"
        );
    } else {
        if (warningPanelText) {
            warningPanelText.textContent =
                "Determine which warning level is justified by the combined geological evidence.";
        }

        if (analysisHeading) {
            analysisHeading.textContent =
                "Complete and justify the final analysis";
        }

        if (finalButtonText) {
            finalButtonText.textContent =
                "Submit expert decision";
        }

        guidedRecap?.classList.add(
            "hidden"
        );

        setFeedback(
            warningLevelFeedback,
            "Evaluate the severity, immediacy and reliability of the collected evidence.",
            "info"
        );

        setFeedback(
            finalDecisionFeedback,
            "Complete the analysis and justify the warning using at least two pieces of evidence.",
            "info"
        );
    }
}

function updateBookworkHeading(level) {
    const bookworkTitle =
        document.querySelector(
            "#bookworkMission .bookwork-heading h2"
        );

    const confirmation =
        document.querySelector(
            ".bookwork-confirmation > span:last-child"
        );

    if (level === "guided") {
        if (bookworkTitle) {
            bookworkTitle.textContent =
                "Complete three short book tasks";
        }

        if (confirmation) {
            confirmation.textContent =
                "I have completed the three short tasks in my book.";
        }

        completeQuestButton.querySelector(
            "span:first-child"
        ).textContent =
            "Finish my mission";
    } else if (level === "explorer") {
        if (bookworkTitle) {
            bookworkTitle.textContent =
                "Complete your geological report";
        }

        if (confirmation) {
            confirmation.textContent =
                "I have completed all five parts of the geological report in my book or digital workbook.";
        }

        completeQuestButton.querySelector(
            "span:first-child"
        ).textContent =
            "Complete World in Motion";
    } else {
        if (bookworkTitle) {
            bookworkTitle.textContent =
                "Produce your geological field report";
        }

        if (confirmation) {
            confirmation.textContent =
                "I have completed and justified all five parts of my geological report.";
        }

        completeQuestButton.querySelector(
            "span:first-child"
        ).textContent =
            "Submit expert mission";
    }
}

function applyFinalStageDifficulty(level) {
    createGuidedFinalRecap();

    updateWarningCards(
        level
    );

    updateFinalDecisionInstructions(
        level
    );

    updateBookworkHeading(
        level
    );
}

levelCards.forEach((card) => {
    card.addEventListener(
        "click",
        () => {
            applyFinalStageDifficulty(
                card.dataset.level
            );
        }
    );
});

/* =====================================================
   END OF STAGE 5 PATHWAY SUPPORT
   ===================================================== */

   /* Reset the analysis panel whenever a report is opened */

const evidenceAnalysisPanel =
    document.querySelector(
        "#evidenceAnalysisPanel"
    );

evidenceCards.forEach((card) => {
    card.addEventListener(
        "click",
        () => {
            window.setTimeout(() => {
                evidenceAnalysisPanel?.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });
            }, 50);
        }
    );
});

/* =====================================================
   DRAG AUTO-SCROLL
   Scrolls the page when a dragged item reaches an edge
   ===================================================== */

const DRAG_SCROLL_EDGE = 140;
const DRAG_SCROLL_MAX_SPEED = 26;

let dragAutoScrollActive = false;
let dragPointerY = 0;
let dragScrollAnimation = null;

function calculateDragScrollSpeed() {
    const screenHeight =
        window.innerHeight;

    /*
       Scroll upward when the pointer enters
       the top edge of the screen.
    */

    if (
        dragPointerY <
        DRAG_SCROLL_EDGE
    ) {
        const strength =
            (
                DRAG_SCROLL_EDGE -
                dragPointerY
            ) /
            DRAG_SCROLL_EDGE;

        return (
            -DRAG_SCROLL_MAX_SPEED *
            strength
        );
    }

    /*
       Scroll downward when the pointer enters
       the bottom edge of the screen.
    */

    if (
        dragPointerY >
        screenHeight -
        DRAG_SCROLL_EDGE
    ) {
        const strength =
            (
                dragPointerY -
                (
                    screenHeight -
                    DRAG_SCROLL_EDGE
                )
            ) /
            DRAG_SCROLL_EDGE;

        return (
            DRAG_SCROLL_MAX_SPEED *
            strength
        );
    }

    return 0;
}

function runDragAutoScroll() {
    if (!dragAutoScrollActive) {
        dragScrollAnimation = null;
        return;
    }

    const scrollSpeed =
        calculateDragScrollSpeed();

    if (scrollSpeed !== 0) {
        window.scrollBy(
            0,
            scrollSpeed
        );
    }

    dragScrollAnimation =
        window.requestAnimationFrame(
            runDragAutoScroll
        );
}

function startDragAutoScroll() {
    dragAutoScrollActive =
        true;

    if (!dragScrollAnimation) {
        dragScrollAnimation =
            window.requestAnimationFrame(
                runDragAutoScroll
            );
    }
}

function stopDragAutoScroll() {
    dragAutoScrollActive =
        false;

    if (dragScrollAnimation) {
        window.cancelAnimationFrame(
            dragScrollAnimation
        );

        dragScrollAnimation =
            null;
    }
}

/*
   Detect the beginning of any draggable activity.
*/

document.addEventListener(
    "dragstart",
    (event) => {
        const draggable =
            event.target.closest(
                '[draggable="true"]'
            );

        if (!draggable) {
            return;
        }

        dragPointerY =
            event.clientY;

        startDragAutoScroll();
    }
);

/*
   Continually record the vertical pointer position.
*/

document.addEventListener(
    "dragover",
    (event) => {
        if (!dragAutoScrollActive) {
            return;
        }

        event.preventDefault();

        dragPointerY =
            event.clientY;
    }
);

/*
   Stop scrolling as soon as dragging finishes.
*/

document.addEventListener(
    "dragend",
    stopDragAutoScroll
);

document.addEventListener(
    "drop",
    stopDragAutoScroll
);

window.addEventListener(
    "blur",
    stopDragAutoScroll
);

/* =====================================================
   END OF DRAG AUTO-SCROLL
   ===================================================== */
