"use strict";

/* =========================================================
   GEOQUEST 01: MAP BREAKERS
   ========================================================= */

const levelConfig = {
    guided: {
        name: "Guided Explorer",
        badge: "Guided route · three campsites",
        candidates: ["A", "C", "D"],
        evidenceIndexes: [0, 2, 3],
        requiredComparisons: 1,
        summary:
            "Three campsites are active. Picture prompts, simple questions and the Clue Coach are available.",
        confirmation:
            "Three campsites, highlighted map features, instant hints and short sentence starters are now active.",
        journalCopy:
            "Use the word bank and sentence starters to write three short sentences.",
        journalTitle: "Guided rescue report",
        journalInstructions: `
            <div class="guided-word-bank"><strong>Word bank:</strong> E4 · northeast · bridge · River · gentle</div>
            <p class="sentence-frame">The team is in Grid ______.</p>
            <p class="sentence-frame">They went ______ and crossed the ______.</p>
            <p class="sentence-frame">I choose the ______ Route because the land is ______.</p>
        `,
        bookExample: `
            <div class="teacher-note"><strong>Practice example only:</strong> This uses a different imaginary map.</div>
            <p>
                <span class="example-label">Location:</span>
                The hikers are in Grid C3.
            </p>
            <p>
                <span class="example-label">Evidence:</span>
                They went east from Pine Station and crossed the footbridge.
            </p>
            <p>
                <span class="example-label">Decision:</span>
                I choose the Valley Route because the ground is gentle.
            </p>
        `
    },

    explorer: {
        name: "Field Explorer",
        badge: "Explorer route · five campsites",
        candidates: ["A", "B", "C", "D", "E"],
        evidenceIndexes: [0, 1, 2, 3],
        requiredComparisons: 2,
        summary:
            "Five possible campsites are active. Compare at least two locations before locking in your answer.",
        confirmation:
            "A fifth decoy campsite and an independent journal evidence paragraph are now active.",
        journalCopy:
            "Write one detailed paragraph using at least three pieces of map evidence.",
        journalTitle: "Expedition rescue report",
        journalInstructions: `
            <ol>
                <li>
                    State the expedition's final grid reference.
                </li>

                <li>
                    Describe its journey using compass directions and
                    the bridge.
                </li>

                <li>
                    Use Maunga Rahi and the waterfall as location evidence.
                </li>

                <li>
                    Recommend the safest rescue route and compare it with
                    one rejected route.
                </li>
            </ol>
        `,
        bookExample: `
            <div class="teacher-note"><strong>Practice example only:</strong> This uses a different imaginary map.</div>
            <p>
                The hikers are in <strong>Grid C3</strong> on the practice map.
                It is east of Pine Station and beyond the footbridge. Red Hill
                is north of the location. I recommend the Valley Route because
                its clear signs and gentle ground reduce the risk of getting lost.
            </p>
        `
    },

    navigator: {
        name: "Master Navigator",
        badge: "Navigator route · six campsites",
        candidates: ["A", "B", "C", "D", "E", "F"],
        evidenceIndexes: [0, 1, 2, 3],
        requiredComparisons: 3,
        summary:
            "Six possible campsites and reduced visibility are active. A grid-reference and distance checkpoint is required.",
        confirmation:
            "Two extra decoy campsites, weather interference and an advanced coordinate checkpoint are now active.",
        journalCopy:
            "Write a developed geographical justification that evaluates evidence and risk.",
        journalTitle: "Navigator's field report",
        journalInstructions: `
            <ol>
                <li>
                    Identify Grid E4 and estimate its direct distance
                    from Kauri Base.
                </li>

                <li>
                    Explain why all four clues support this location.
                </li>

                <li>
                    Evaluate the safest route using distance, terrain,
                    visibility and hazards.
                </li>

                <li>
                    Explain why at least two alternative routes are
                    less suitable.
                </li>
            </ol>
        `,
        bookExample: `
            <div class="teacher-note"><strong>Practice example only:</strong> This uses a completely different imaginary map.</div>
            <p>
                Grid <strong>C3</strong> is best supported on the practice map.
                It lies east of Pine Station, beyond the footbridge and south
                of Red Hill. The scale suggests a distance of three kilometres.
            </p>
            <p>
                The Valley Route is safest. Although it is longer, its gentle
                ground and clear signs reduce falls and navigation mistakes.
                The Cliff Route is shorter but much steeper.
            </p>
        `
    }
};

/*
 * Evidence order:
 *
 * 0 = northeast of Kauri Base
 * 1 = requires crossing the only bridge
 * 2 = Maunga Rahi is northwest
 * 3 = waterfall is southeast
 */

const candidateData = {
    A: {
        grid: "B2",
        evidence: [true, true, false, true],
        contradiction:
            "A fails Clue 03. Maunga Rahi is southeast of this location, not northwest."
    },

    B: {
        grid: "F2",
        evidence: [true, true, false, false],
        contradiction:
            "B fails Clues 03 and 04. Maunga Rahi is southwest, and the waterfall is not southeast."
    },

    C: {
        grid: "C5",
        evidence: [true, false, false, false],
        contradiction:
            "C remains on the same side of the awa as Kauri Base, so the expedition would not have crossed the bridge."
    },

    D: {
        grid: "E4",
        evidence: [true, true, true, true],
        contradiction:
            "D matches every recovered clue."
    },

    E: {
        grid: "D2",
        evidence: [true, true, false, true],
        contradiction:
            "E fails Clue 03. Maunga Rahi is southwest of this location rather than northwest."
    },

    F: {
        grid: "A4",
        evidence: [false, false, false, true],
        contradiction:
            "F is not northeast of Kauri Base and does not require the bridge crossing."
    }
};

const evidencePrompts = [
    "Is this location northeast of Kauri Base?",
    "Would reaching it require crossing the only bridge?",
    "Is Maunga Rahi northwest of this location?",
    "Is the waterfall southeast of this location?"
];

const curriculumConfig = {
    guided: {
        years: "Working around Years 4–5",
        objective: "Use a simple map to find a place and choose a safe route.",
        success: [
            "I can read a letter and number grid reference.",
            "I can use north, south, east and west.",
            "I can choose a route and give one reason."
        ],
        keywords: ["grid", "north", "bridge", "route", "safe"],
        evidence: "Match picture clues, find the campsite and complete three sentence starters."
    },
    explorer: {
        years: "Working around Years 6–7",
        objective: "Interpret grid references, compass directions, map features and route information.",
        success: [
            "I can combine several clues to locate a place.",
            "I can distinguish physical and human features.",
            "I can compare routes using evidence."
        ],
        keywords: ["grid reference", "compass", "scale", "physical", "human", "evidence"],
        evidence: "Analyse five locations and write a short evidence-based rescue report."
    },
    navigator: {
        years: "Working around Years 8–9",
        objective: "Evaluate spatial evidence, scale, terrain and risk to justify a rescue decision.",
        success: [
            "I can test all clues against competing locations.",
            "I can estimate distance using map scale.",
            "I can justify a decision and reject alternatives."
        ],
        keywords: ["coordinates", "scale", "terrain", "visibility", "hazard", "justify"],
        evidence: "Evaluate six locations, complete the distance checkpoint and write a developed justification."
    }
};

const state = {
    level: "",
    trainingComplete: false,
    selectedCandidate: "",
    analysedCandidates: new Set(),
    locationSolved: false,
    selectedRescueRoute: "",
    routeSolved: false,
    journalComplete: false,
    questComplete: false
};

/* =========================================================
   PAGE ELEMENTS
   ========================================================= */

const body =
    document.body;

const levelCards =
    [...document.querySelectorAll("[data-level-card]")];

const levelButtons =
    [...document.querySelectorAll("[data-level-choice]")];

const levelConfirmation =
    document.getElementById("levelConfirmation");

const levelConfirmationTitle =
    document.getElementById("levelConfirmationTitle");

const levelConfirmationCopy =
    document.getElementById("levelConfirmationCopy");

const trainingComplete =
    document.getElementById("trainingComplete");

const openMapButton =
    document.getElementById("openMapButton");

const missionLevelSummary =
    document.getElementById("missionLevelSummary");

const mapLevelBadge =
    document.getElementById("mapLevelBadge");

const comparisonRequirement =
    document.getElementById("comparisonRequirement");

const candidateButtons =
    [...document.querySelectorAll("[data-candidate]")];

const selectedCandidateLabel =
    document.getElementById("selectedCandidateLabel");

const selectionStatus =
    document.getElementById("selectionStatus");

const evidenceForm =
    document.getElementById("evidenceForm");

const evidenceQuestions =
    document.getElementById("evidenceQuestions");

const analyseCandidateButton =
    document.getElementById("analyseCandidateButton");

const mapFeedback =
    document.getElementById("mapFeedback");

const lockLocationButton =
    document.getElementById("lockLocationButton");

const comparisonCount =
    document.getElementById("comparisonCount");

const comparisonBar =
    document.getElementById("comparisonBar");

const toggleCoachButton =
    document.getElementById("toggleCoachButton");

const coachPanel =
    document.getElementById("coachPanel");

const advancedCheck =
    document.getElementById("advancedCheck");

const navigatorGrid =
    document.getElementById("navigatorGrid");

const navigatorDistance =
    document.getElementById("navigatorDistance");

const locatedCamp =
    document.getElementById("locatedCamp");

const rescueCards =
    [...document.querySelectorAll("[data-rescue-route]")];

const routeAdvantage =
    document.getElementById("routeAdvantage");

const routeRisk =
    document.getElementById("routeRisk");

const confirmRescueButton =
    document.getElementById("confirmRescueButton");

const rescueFeedback =
    document.getElementById("rescueFeedback");

const journalLock =
    document.getElementById("journalLock");

const journalLevelCopy =
    document.getElementById("journalLevelCopy");

const journalTaskTitle =
    document.getElementById("journalTaskTitle");

const journalInstructions =
    document.getElementById("journalInstructions");

const journalChecks =
    [...document.querySelectorAll(".journal-check")];

const journalProgress =
    document.getElementById("journalProgress");

const journalCompleteButton =
    document.getElementById("journalCompleteButton");

const openBookExampleButton =
    document.getElementById("openBookExampleButton");

const bookExampleDialog =
    document.getElementById("bookExampleDialog");

const closeBookExampleButton =
    document.getElementById("closeBookExampleButton");

const bookExampleContent =
    document.getElementById("bookExampleContent");

const exampleDialogTitle =
    document.getElementById("exampleDialogTitle");

const learningYearBand = document.getElementById("learningYearBand");
const learningMission = document.getElementById("learningMission");
const learningObjective = document.getElementById("learningObjective");
const successCriteria = document.getElementById("successCriteria");
const learningKeywords = document.getElementById("learningKeywords");
const learningEvidence = document.getElementById("learningEvidence");
const finalQuizInstructions = document.getElementById("finalQuizInstructions");
const quizQuestionThree = document.querySelector('[data-quiz-question="3"]');

const finalQuiz =
    document.getElementById("finalQuiz");

const quizFeedback =
    document.getElementById("quizFeedback");

const successDialog =
    document.getElementById("successDialog");

const reviewQuestButton =
    document.getElementById("reviewQuestButton");

const restartQuestButton =
    document.getElementById("restartQuestButton");

/* =========================================================
   GENERAL FUNCTIONS
   ========================================================= */

function setFeedback(
    element,
    message,
    type = ""
) {
    element.textContent = message;

    element.classList.remove(
        "is-success",
        "is-error",
        "is-info"
    );

    if (type) {
        element.classList.add(`is-${type}`);
    }
}

function getLevel() {
    return levelConfig[state.level] || null;
}

function scrollToSection(id) {
    document
        .getElementById(id)
        ?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
}

/* =========================================================
   LEVEL SELECTION
   ========================================================= */

function selectLevel(levelName) {
    if (
        state.locationSolved ||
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

        card.querySelector(
            ".level-button"
        ).textContent = selected
            ? `${levelConfig[levelName].name} selected`
            : `Choose ${card.dataset.levelCard}`;
    });

    levelConfirmation.classList.remove(
        "hidden"
    );

    levelConfirmationTitle.textContent =
        levelConfig[levelName].name;

    levelConfirmationCopy.textContent =
        levelConfig[levelName].confirmation;

    const curriculum = curriculumConfig[levelName];
    learningMission.classList.remove("hidden");
    learningYearBand.textContent = curriculum.years;
    learningObjective.textContent = curriculum.objective;
    successCriteria.innerHTML = curriculum.success
        .map((item) => `<li>${item}</li>`)
        .join("");
    learningKeywords.innerHTML = curriculum.keywords
        .map((item) => `<span>${item}</span>`)
        .join("");
    learningEvidence.textContent = curriculum.evidence;

    const guidedQuiz = levelName === "guided";
    quizQuestionThree.classList.toggle("hidden", guidedQuiz);
    quizQuestionThree.querySelectorAll("input").forEach((input) => {
        input.disabled = guidedQuiz || !state.journalComplete;
        if (guidedQuiz) input.checked = false;
    });
    finalQuizInstructions.textContent = guidedQuiz
        ? "Answer two short questions to complete Map Breakers."
        : "Answer all three questions to complete Map Breakers.";

    configureMapForLevel();
    configureJournal();
    updateTrainingGate();
}

levelButtons.forEach((button) => {
    button.addEventListener(
        "click",
        () => {
            selectLevel(
                button.dataset.levelChoice
            );
        }
    );
});

/* =========================================================
   TRAINING GATE
   ========================================================= */

function updateTrainingGate() {
    state.trainingComplete =
        Boolean(trainingComplete.checked);

    const ready =
        state.trainingComplete &&
        Boolean(state.level);

    openMapButton.classList.toggle(
        "is-disabled",
        !ready
    );

    openMapButton.setAttribute(
        "aria-disabled",
        String(!ready)
    );

    candidateButtons.forEach((button) => {
        if (
            !button.classList.contains(
                "is-eliminated"
            ) &&
            !state.locationSolved
        ) {
            button.disabled =
                !ready ||
                button.classList.contains(
                    "hidden"
                );
        }
    });
}

trainingComplete.addEventListener(
    "change",
    updateTrainingGate
);

openMapButton.addEventListener(
    "click",
    (event) => {
        if (
            openMapButton.classList.contains(
                "is-disabled"
            )
        ) {
            event.preventDefault();

            setFeedback(
                mapFeedback,
                state.level
                    ? "Tick the map-training box before opening the expedition map."
                    : "Choose your expedition level and complete map training first.",
                "error"
            );
        }
    }
);

/* =========================================================
   MAP CONFIGURATION
   ========================================================= */

function resetMapAnalysis() {
    state.selectedCandidate = "";
    state.analysedCandidates.clear();

    evidenceForm.classList.add(
        "hidden"
    );

    advancedCheck.classList.add(
        "hidden"
    );

    lockLocationButton.disabled = true;

    selectedCandidateLabel.textContent =
        "None";

    candidateButtons.forEach((button) => {
        button.classList.remove(
            "is-selected",
            "is-eliminated",
            "is-promising",
            "is-correct"
        );
    });
}

function configureMapForLevel() {
    const config = getLevel();

    resetMapAnalysis();

    if (!config) {
        return;
    }

    missionLevelSummary.textContent =
        config.summary;

    mapLevelBadge.textContent =
        config.badge;

    comparisonRequirement.textContent =
        `Analyse at least ${config.requiredComparisons} location${
            config.requiredComparisons === 1
                ? ""
                : "s"
        } before locking in an answer.`;

    candidateButtons.forEach((button) => {
        const active =
            config.candidates.includes(
                button.dataset.candidate
            );

        button.classList.toggle(
            "hidden",
            !active
        );

        button.disabled =
            !state.trainingComplete ||
            !active;
    });

    toggleCoachButton.classList.toggle(
        "hidden",
        state.level !== "guided"
    );

    coachPanel.classList.add(
        "hidden"
    );

    toggleCoachButton.textContent =
        "Open Clue Coach";

    updateComparisonMeter();

    setFeedback(
        mapFeedback,
        `${config.name} is ready. Complete map training, then select a campsite marker.`,
        "info"
    );
}

toggleCoachButton.addEventListener(
    "click",
    () => {
        const opening =
            coachPanel.classList.contains(
                "hidden"
            );

        coachPanel.classList.toggle(
            "hidden",
            !opening
        );

        toggleCoachButton.textContent =
            opening
                ? "Close Clue Coach"
                : "Open Clue Coach";
    }
);

/* =========================================================
   EVIDENCE ANALYSIS
   ========================================================= */

function renderEvidenceQuestions() {
    const indexes = getLevel()?.evidenceIndexes || [0, 1, 2, 3];
    evidenceQuestions.innerHTML =
        indexes
            .map(
                (promptIndex, displayIndex) => `
                    <div
                        class="evidence-question"
                        data-evidence-row="${promptIndex}"
                    >
                        <p>
                            ${displayIndex + 1}. ${evidencePrompts[promptIndex]}
                        </p>

                        <div class="evidence-options">
                            <label>
                                <input
                                    type="radio"
                                    name="evidence-${promptIndex}"
                                    value="true"
                                >

                                <span>Yes</span>
                            </label>

                            <label>
                                <input
                                    type="radio"
                                    name="evidence-${promptIndex}"
                                    value="false"
                                >

                                <span>No</span>
                            </label>
                        </div>
                    </div>
                `
            )
            .join("");
}

function selectCandidate(candidateName) {
    const config = getLevel();

    const marker =
        document.querySelector(
            `[data-candidate="${candidateName}"]`
        );

    if (
        !config ||
        !state.trainingComplete ||
        state.locationSolved ||
        !config.candidates.includes(
            candidateName
        ) ||
        marker.classList.contains(
            "is-eliminated"
        )
    ) {
        return;
    }

    state.selectedCandidate =
        candidateName;

    candidateButtons.forEach((button) => {
        button.classList.toggle(
            "is-selected",
            button.dataset.candidate ===
                candidateName
        );
    });

    const grid =
        candidateData[candidateName].grid;

    selectedCandidateLabel.textContent =
        `Campsite ${candidateName} · Grid ${grid}`;

    if (
        state.analysedCandidates.has(
            candidateName
        )
    ) {
        evidenceForm.classList.add(
            "hidden"
        );

        if (candidateName === "D") {
            setFeedback(
                mapFeedback,
                "D remains your strongest candidate. Complete the comparison requirement, then lock it in.",
                "info"
            );

            updateLockAvailability();
        }

        return;
    }

    renderEvidenceQuestions();

    evidenceForm.classList.remove(
        "hidden"
    );

    advancedCheck.classList.add(
        "hidden"
    );

    lockLocationButton.disabled = true;

    setFeedback(
        mapFeedback,
        `Analyse Campsite ${candidateName}. Decide whether it matches each clue before submitting your evidence.`,
        "info"
    );
}

candidateButtons.forEach((button) => {
    button.disabled = true;

    button.addEventListener(
        "click",
        () => {
            selectCandidate(
                button.dataset.candidate
            );
        }
    );
});

function updateComparisonMeter() {
    const config = getLevel();

    const target =
        config
            ? config.requiredComparisons
            : 0;

    const completed =
        state.analysedCandidates.size;

    const percentage =
        target
            ? Math.min(
                100,
                (completed / target) * 100
            )
            : 0;

    comparisonCount.textContent =
        `${completed} / ${target}`;

    comparisonBar.style.width =
        `${percentage}%`;
}

function markEvidenceRows(
    answers,
    correctAnswers
) {
    const indexes = getLevel()?.evidenceIndexes || [0, 1, 2, 3];
    answers.forEach(
        (answer, position) => {
            const index = indexes[position];
            const row =
                evidenceQuestions.querySelector(
                    `[data-evidence-row="${index}"]`
                );

            row.classList.remove(
                "is-right",
                "is-wrong"
            );

            row.classList.add(
                answer === correctAnswers[position]
                    ? "is-right"
                    : "is-wrong"
            );
        }
    );
}

function getEvidenceAnswers() {
    const indexes = getLevel()?.evidenceIndexes || [0, 1, 2, 3];
    return indexes.map(
        (index) => {
            const selected =
                evidenceForm.querySelector(
                    `input[name="evidence-${index}"]:checked`
                );

            return selected
                ? selected.value === "true"
                : null;
        }
    );
}

evidenceForm.addEventListener(
    "submit",
    (event) => {
        event.preventDefault();

        const candidateName =
            state.selectedCandidate;

        if (!candidateName) {
            return;
        }

        const answers =
            getEvidenceAnswers();

        if (answers.includes(null)) {
            const questionCount = getLevel()?.evidenceIndexes.length || 4;
            setFeedback(
                mapFeedback,
                `Answer all ${questionCount} evidence questions before analysing this location.`,
                "error"
            );

            return;
        }

        const indexes = getLevel()?.evidenceIndexes || [0, 1, 2, 3];
        const correctAnswers = indexes.map(
            (index) => candidateData[candidateName].evidence[index]
        );

        const analysisAccurate =
            answers.every(
                (answer, index) =>
                    answer ===
                    correctAnswers[index]
            );

        markEvidenceRows(
            answers,
            correctAnswers
        );

        if (!analysisAccurate) {
            setFeedback(
                mapFeedback,
                "One or more evidence decisions are incorrect. Use the red-outlined response to return to the map and reconsider that clue.",
                "error"
            );

            return;
        }

        const marker =
            document.querySelector(
                `[data-candidate="${candidateName}"]`
            );

        state.analysedCandidates.add(
            candidateName
        );

        updateComparisonMeter();

        evidenceForm.classList.add(
            "hidden"
        );

        if (candidateName === "D") {
            marker.classList.remove(
                "is-selected"
            );

            marker.classList.add(
                "is-promising"
            );

            const remaining =
                Math.max(
                    0,
                    getLevel()
                        .requiredComparisons -
                    state
                        .analysedCandidates
                        .size
                );

            if (remaining > 0) {
                setFeedback(
                    mapFeedback,
                    `D matches all four clues, but good geographers compare alternatives. Analyse ${remaining} more location${
                        remaining === 1
                            ? ""
                            : "s"
                    }, then return to D.`,
                    "success"
                );

                state.selectedCandidate =
                    "";

                selectedCandidateLabel
                    .textContent =
                    "D saved as strongest candidate";
            } else {
                setFeedback(
                    mapFeedback,
                    "D matches every clue and you have completed the comparison requirement. You may now lock it in.",
                    "success"
                );

                updateLockAvailability();
            }
        } else {
            marker.classList.remove(
                "is-selected"
            );

            marker.classList.add(
                "is-eliminated"
            );

            marker.disabled = true;

            setFeedback(
                mapFeedback,
                candidateData[
                    candidateName
                ].contradiction,
                "error"
            );

            state.selectedCandidate =
                "";

            selectedCandidateLabel
                .textContent =
                `Campsite ${candidateName} eliminated`;

            if (
                state
                    .analysedCandidates
                    .has("D") &&
                state
                    .analysedCandidates
                    .size >=
                    getLevel()
                        .requiredComparisons
            ) {
                mapFeedback.textContent +=
                    " D is still saved in blue. Select it again to lock in your answer.";
            }
        }
    }
);

/* =========================================================
   NAVIGATOR CHECKPOINT
   ========================================================= */

function navigatorCheckpointCorrect() {
    const gridCorrect =
        navigatorGrid
            .value
            .trim()
            .toUpperCase() === "E4";

    const distanceCorrect =
        ["4", "5"].includes(
            navigatorDistance.value
        );

    return (
        gridCorrect &&
        distanceCorrect
    );
}

function updateLockAvailability() {
    const config = getLevel();

    const comparisonComplete =
        config &&
        state.analysedCandidates.size >=
            config.requiredComparisons;

    const dSelected =
        state.selectedCandidate === "D" &&
        state.analysedCandidates.has("D");

    if (
        state.level === "navigator" &&
        dSelected &&
        comparisonComplete
    ) {
        advancedCheck.classList.remove(
            "hidden"
        );

        lockLocationButton.disabled =
            !navigatorCheckpointCorrect();
    } else {
        advancedCheck.classList.add(
            "hidden"
        );

        lockLocationButton.disabled =
            !(
                dSelected &&
                comparisonComplete
            );
    }
}

[
    navigatorGrid,
    navigatorDistance
].forEach((field) => {
    field.addEventListener(
        "input",
        updateLockAvailability
    );

    field.addEventListener(
        "change",
        updateLockAvailability
    );
});

lockLocationButton.addEventListener(
    "click",
    () => {
        if (
            lockLocationButton.disabled ||
            state.selectedCandidate !== "D"
        ) {
            return;
        }

        if (
            state.level === "navigator" &&
            !navigatorCheckpointCorrect()
        ) {
            setFeedback(
                mapFeedback,
                "Recheck the final grid reference and use the one-kilometre grid scale for your distance estimate.",
                "error"
            );

            return;
        }

        state.locationSolved = true;

        const correctMarker =
            document.querySelector(
                '[data-candidate="D"]'
            );

        correctMarker.classList.remove(
            "is-selected",
            "is-promising"
        );

        correctMarker.classList.add(
            "is-correct"
        );

        locatedCamp.classList.remove(
            "hidden"
        );

        advancedCheck.classList.add(
            "hidden"
        );

        lockLocationButton.disabled =
            true;

        lockLocationButton.textContent =
            "Expedition located · E4";

        candidateButtons.forEach(
            (button) => {
                button.disabled = true;
            }
        );

        levelButtons.forEach(
            (button) => {
                button.disabled = true;
            }
        );

        rescueCards.forEach(
            (card) => {
                card.disabled = false;
            }
        );

        setFeedback(
            mapFeedback,
            "Location confirmed. Grid E4 is northeast of Kauri Base, beyond the bridge, southeast of Maunga Rahi and northwest of the waterfall.",
            "success"
        );

        window.setTimeout(
            () => {
                scrollToSection(
                    "rescue"
                );
            },
            650
        );
    }
);

/* =========================================================
   RESCUE ROUTE
   ========================================================= */

rescueCards.forEach((card) => {
    card.disabled = true;

    card.addEventListener(
        "click",
        () => {
            if (
                !state.locationSolved ||
                state.routeSolved
            ) {
                return;
            }

            state.selectedRescueRoute =
                card.dataset.rescueRoute;

            if (state.level === "guided") {
                const guidedMatches = {
                    ridge: ["short", "exposed"],
                    river: ["gentle", "distance"],
                    bridge: ["vehicle", "damage"],
                    forest: ["shelter", "lost"]
                };
                [routeAdvantage.value, routeRisk.value] = guidedMatches[state.selectedRescueRoute];
            }

            rescueCards.forEach(
                (other) => {
                    other.classList.remove(
                        "is-selected",
                        "is-wrong"
                    );
                }
            );

            card.classList.add(
                "is-selected"
            );

            updateRescueConfirmation();

            setFeedback(
                rescueFeedback,
                state.level === "guided"
                    ? `${card.querySelector("h3").textContent} selected. We matched its helpful feature and risk for you. Read them, then confirm.`
                    : `${card.querySelector("h3").textContent} selected. Match its main advantage and risk before confirming.`,
                "info"
            );
        }
    );
});

function updateRescueConfirmation() {
    confirmRescueButton.disabled =
        !(
            state.selectedRescueRoute &&
            routeAdvantage.value &&
            routeRisk.value
        );
}

[
    routeAdvantage,
    routeRisk
].forEach((field) => {
    field.addEventListener(
        "change",
        updateRescueConfirmation
    );
});

confirmRescueButton.addEventListener(
    "click",
    () => {
        if (
            confirmRescueButton.disabled ||
            state.routeSolved
        ) {
            return;
        }

        const selectedCard =
            document.querySelector(
                `[data-rescue-route="${state.selectedRescueRoute}"]`
            );

        const correct =
            state.selectedRescueRoute ===
                "river" &&
            routeAdvantage.value ===
                "gentle" &&
            routeRisk.value ===
                "distance";

        if (!correct) {
            selectedCard.classList.add(
                "is-wrong"
            );

            const messages = {
                ridge:
                    "The Ridge Route is shortest, but its steep, exposed ground is too dangerous as the storm closes in.",

                bridge:
                    "The damaged bridge could stop the rescue team completely, even though the surrounding terrain is easier.",

                forest:
                    "The ngahere provides shelter, but poor visibility and no clear track create a serious navigation risk.",

                river:
                    "The River Route is the safest choice, but its advantage is gentle terrain and its disadvantage is the longer distance."
            };

            setFeedback(
                rescueFeedback,
                messages[
                    state
                        .selectedRescueRoute
                ],
                "error"
            );

            return;
        }

        state.routeSolved = true;

        selectedCard.classList.remove(
            "is-selected"
        );

        selectedCard.classList.add(
            "is-correct"
        );

        rescueCards.forEach(
            (card) => {
                card.disabled = true;
            }
        );

        routeAdvantage.disabled = true;
        routeRisk.disabled = true;

        confirmRescueButton.disabled =
            true;

        confirmRescueButton.textContent =
            "Rescue route confirmed";

        setFeedback(
            rescueFeedback,
            "Strong geographical decision. The River Route is longer, but its gentle terrain and clear visibility make it safer than the shorter alternatives.",
            "success"
        );

        unlockJournal();

        window.setTimeout(
            () => {
                scrollToSection(
                    "journal"
                );
            },
            650
        );
    }
);

/* =========================================================
   JOURNAL AND EXAMPLE
   ========================================================= */

function configureJournal() {
    const config = getLevel();

    if (!config) {
        return;
    }

    journalLevelCopy.textContent =
        config.journalCopy;

    journalTaskTitle.textContent =
        config.journalTitle;

    journalInstructions.innerHTML =
        config.journalInstructions;

    exampleDialogTitle.textContent =
        `${config.name} example`;

    bookExampleContent.innerHTML =
        config.bookExample;
}

function unlockJournal() {
    if (
        state.locationSolved &&
        state.routeSolved
    ) {
        journalLock.classList.add(
            "hidden"
        );
    }
}

function updateJournalProgress() {
    const complete =
        journalChecks.filter(
            (check) => check.checked
        ).length;

    const percentage =
        (
            complete /
            journalChecks.length
        ) * 100;

    journalProgress.style.width =
        `${percentage}%`;

    journalCompleteButton.disabled =
        complete !==
        journalChecks.length;
}

journalChecks.forEach((check) => {
    check.addEventListener(
        "change",
        updateJournalProgress
    );
});

journalCompleteButton.addEventListener(
    "click",
    () => {
        if (
            journalCompleteButton.disabled
        ) {
            return;
        }

        state.journalComplete = true;

        journalCompleteButton.disabled =
            true;

        journalCompleteButton.textContent =
            "Field journal recorded";

        setQuizEnabled(true);

        scrollToSection("finish");
    }
);

openBookExampleButton.addEventListener(
    "click",
    () => {
        configureJournal();

        bookExampleDialog.showModal();
    }
);

closeBookExampleButton.addEventListener(
    "click",
    () => {
        bookExampleDialog.close();
    }
);

bookExampleDialog.addEventListener(
    "click",
    (event) => {
        if (
            event.target ===
            bookExampleDialog
        ) {
            bookExampleDialog.close();
        }
    }
);

/* =========================================================
   FINAL QUIZ
   ========================================================= */

function setQuizEnabled(enabled) {
    finalQuiz
        .querySelectorAll(
            "input, button"
        )
        .forEach((control) => {
            control.disabled =
                !enabled;
        });

    if (state.level === "guided") {
        quizQuestionThree.querySelectorAll("input").forEach((input) => {
            input.disabled = true;
        });
    }

    if (!enabled) {
        setFeedback(
            quizFeedback,
            "Complete the map, rescue and field-journal stages to unlock the final check.",
            "info"
        );
    } else {
        setFeedback(
            quizFeedback,
            state.level === "guided"
                ? "Final check unlocked. Answer both questions."
                : "Final check unlocked. Answer all three questions.",
            "success"
        );
    }
}

finalQuiz.addEventListener(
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
            formData.get("q3")
        ];

        const requiredAnswers = state.level === "guided"
            ? answers.slice(0, 2)
            : answers;

        if (requiredAnswers.some((answer) => !answer)) {
            setFeedback(
                quizFeedback,
                state.level === "guided"
                    ? "Answer both questions before completing the quest."
                    : "Answer all three questions before completing the quest.",
                "error"
            );

            return;
        }

        const correct =
            answers[0] === "bridge" &&
            answers[1] === "letter" &&
            (state.level === "guided" || answers[2] === "hazards");

        if (!correct) {
            setFeedback(
                quizFeedback,
                "Not quite. Recheck which feature people built, the order used for grid references and why route hazards matter.",
                "error"
            );

            return;
        }

        state.questComplete = true;

        setFeedback(
            quizFeedback,
            "All coordinates correct. Map Breakers complete.",
            "success"
        );

        successDialog.showModal();
    }
);

reviewQuestButton.addEventListener(
    "click",
    () => {
        successDialog.close();

        scrollToSection("locate");
    }
);

/* =========================================================
   NAVIGATION AND RESET
   ========================================================= */

const observedSections =
    [...document.querySelectorAll("[data-stage]")];

const navLinks =
    [...document.querySelectorAll("[data-stage-link]")];

const sectionObserver =
    new IntersectionObserver(
        (entries) => {
            const visible =
                entries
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
                visible.target
                    .dataset.stage;

            navLinks.forEach(
                (link) => {
                    link.classList.toggle(
                        "is-active",
                        link.dataset.stageLink ===
                            stage
                    );
                }
            );
        },
        {
            rootMargin:
                "-38% 0px -48% 0px",

            threshold:
                [0, 0.15, 0.35]
        }
    );

observedSections.forEach(
    (section) => {
        sectionObserver.observe(
            section
        );
    }
);

restartQuestButton.addEventListener(
    "click",
    () => {
        const restart =
            window.confirm(
                "Restart Map Breakers? Your choices on this page will be cleared."
            );

        if (restart) {
            window.location.reload();
        }
    }
);

/* =========================================================
   INITIAL PAGE STATE
   ========================================================= */

renderEvidenceQuestions();
setQuizEnabled(false);
updateJournalProgress();
updateTrainingGate();

/* =====================================================
   MAP MASTER GEOGOGO REWARD
   ===================================================== */

(() => {
    const REWARD_STORAGE_KEY =
        "geoQuestRewards";

    const COMPLETION_STORAGE_KEY =
        "geoQuestCompletedQuests";

    const MAP_MASTER_REWARD_ID =
        "map-master";

    const MAP_BREAKERS_QUEST_ID =
        "quest-01";

    const mapSuccessDialog =
        document.getElementById(
            "successDialog"
        );

    const mapRewardPack =
        document.getElementById(
            "mapRewardPack"
        );

    const mapRewardCrateButton =
        document.getElementById(
            "mapRewardCrateButton"
        );

    const mapRewardReveal =
        document.getElementById(
            "mapRewardReveal"
        );

    const claimMapMasterButton =
        document.getElementById(
            "claimMapMasterButton"
        );

    const mapRewardOwnedMessage =
        document.getElementById(
            "mapRewardOwnedMessage"
        );

    function readStoredList(storageKey) {
        try {
            const storedList =
                JSON.parse(
                    localStorage.getItem(
                        storageKey
                    )
                );

            return Array.isArray(storedList)
                ? storedList
                : [];
        } catch (error) {
            console.warn(
                `Could not read ${storageKey}.`,
                error
            );

            return [];
        }
    }

    function saveStoredList(
        storageKey,
        storedList
    ) {
        try {
            localStorage.setItem(
                storageKey,
                JSON.stringify(storedList)
            );
        } catch (error) {
            console.warn(
                `Could not save ${storageKey}.`,
                error
            );
        }
    }

    function ownsMapMaster() {
        return readStoredList(
            REWARD_STORAGE_KEY
        ).includes(
            MAP_MASTER_REWARD_ID
        );
    }

    function resetMapRewardDisplay() {
        if (mapRewardPack) {
            mapRewardPack.classList.remove(
                "hidden",
                "is-opening"
            );

            mapRewardPack.style.display = "";
        }

        if (mapRewardCrateButton) {
            mapRewardCrateButton.disabled =
                false;

            delete mapRewardCrateButton
                .dataset.opening;
        }

        mapRewardReveal?.classList.add(
            "hidden"
        );

        mapRewardOwnedMessage?.classList.add(
            "hidden"
        );

        if (claimMapMasterButton) {
            claimMapMasterButton.classList.remove(
                "hidden"
            );

            claimMapMasterButton.disabled =
                false;
        }
    }

    function showMapMasterCharacter(
        alreadyCollected = false
    ) {
        if (mapRewardPack) {
            mapRewardPack.classList.add(
                "hidden"
            );

            mapRewardPack.style.display =
                "none";
        }

        mapRewardReveal?.classList.remove(
            "hidden"
        );

        if (alreadyCollected) {
            claimMapMasterButton?.classList.add(
                "hidden"
            );

            mapRewardOwnedMessage?.classList.remove(
                "hidden"
            );
        }
    }

    function prepareMapMasterReward() {
        resetMapRewardDisplay();

        if (ownsMapMaster()) {
            showMapMasterCharacter(true);
        }
    }

    mapRewardCrateButton?.addEventListener(
        "click",
        () => {
            if (
                mapRewardCrateButton.dataset
                    .opening === "true"
            ) {
                return;
            }

            mapRewardCrateButton.dataset
                .opening = "true";

            mapRewardCrateButton.disabled =
                true;

            mapRewardPack?.classList.add(
                "is-opening"
            );

            window.setTimeout(() => {
                showMapMasterCharacter(false);

                mapRewardReveal?.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            }, 750);
        }
    );

    claimMapMasterButton?.addEventListener(
        "click",
        () => {
            const collectedRewards =
                readStoredList(
                    REWARD_STORAGE_KEY
                );

            if (
                !collectedRewards.includes(
                    MAP_MASTER_REWARD_ID
                )
            ) {
                collectedRewards.push(
                    MAP_MASTER_REWARD_ID
                );

                saveStoredList(
                    REWARD_STORAGE_KEY,
                    collectedRewards
                );
            }

            const completedQuests =
                readStoredList(
                    COMPLETION_STORAGE_KEY
                );

            if (
                !completedQuests.includes(
                    MAP_BREAKERS_QUEST_ID
                )
            ) {
                completedQuests.push(
                    MAP_BREAKERS_QUEST_ID
                );

                saveStoredList(
                    COMPLETION_STORAGE_KEY,
                    completedQuests
                );
            }

            claimMapMasterButton.classList.add(
                "hidden"
            );

            claimMapMasterButton.disabled =
                true;

            mapRewardOwnedMessage?.classList.remove(
                "hidden"
            );

            mapRewardOwnedMessage?.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
        }
    );

    /*
     * Prepare the correct reward state whenever
     * Map Breakers loads.
     */

    prepareMapMasterReward();

    /*
     * Reward testing mode.
     *
     * This removes only Map Master during testing.
     * It will not remove the Death Zone Rescuer.
     */

    const mapRewardTestMode =
        new URLSearchParams(
            window.location.search
        ).get("reward-test");

    if (mapRewardTestMode === "1") {
        const testRewards =
            readStoredList(
                REWARD_STORAGE_KEY
            ).filter(
                (rewardId) =>
                    rewardId !==
                    MAP_MASTER_REWARD_ID
            );

        saveStoredList(
            REWARD_STORAGE_KEY,
            testRewards
        );

        const testCompletions =
            readStoredList(
                COMPLETION_STORAGE_KEY
            ).filter(
                (questId) =>
                    questId !==
                    MAP_BREAKERS_QUEST_ID
            );

        saveStoredList(
            COMPLETION_STORAGE_KEY,
            testCompletions
        );

        prepareMapMasterReward();

        window.setTimeout(() => {
            if (
                mapSuccessDialog &&
                !mapSuccessDialog.open
            ) {
                mapSuccessDialog.showModal();
            }
        }, 650);
    }
})();
