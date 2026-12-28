(() => {
    "use strict";

    const $ = (id) => document.getElementById(id);

    const storageKey = "geoquest9-newsroom-v1";

    /* =====================================================
       FICTIONAL INTERVIEWS
       ===================================================== */

    const people = [
        {
            id: "ana",
            name: "Ana",
            role: "Café owner",
            photo: "ana.png",
            time: "09:15",

            text:
                "Ash covered our outdoor tables. " +
                "We closed the café and waited for an update. " +
                "I am worried about losing a day of business. " +
                "I think our café is the best meeting place in town.",

            prompt:
                "What did Ana observe? Which part is her opinion? " +
                "How has the eruption affected her work?",

            note:
                "Observed ash on outdoor tables; closed the café. " +
                "Concern: lost business. “Best meeting place” is an opinion."
        },

        {
            id: "rangi",
            name: "Rangi",
            role: "Bus driver",
            photo: "rangi.png",
            time: "09:20",

            text:
                "My morning bus service was stopped. " +
                "I saw a barrier at the bay bridge, but I could not see " +
                "the whole bridge. A passenger said it had collapsed. " +
                "I did not see a collapse myself.",

            prompt:
                "What did Rangi see directly? What did he only hear " +
                "from someone else? What cannot he confirm?",

            note:
                "Saw a bridge barrier; service stopped. " +
                "Heard a collapse claim but did not witness one."
        },

        {
            id: "liam",
            name: "Liam",
            role: "School student",
            photo: "liam.png",
            time: "09:25",

            text:
                "Our teacher brought our class inside when ash began " +
                "falling. From the classroom, I could see grey dust on " +
                "the playground. My grandmother lives on the other side " +
                "of town. I do not know whether ash has reached her street.",

            prompt:
                "What can Liam report about his school? Why can he not " +
                "describe conditions at his grandmother’s home?",

            note:
                "Saw ash on the playground; class brought indoors. " +
                "Does not know conditions across town."
        },

        {
            id: "ellis",
            name: "Dr Ellis",
            role: "Volcanologist",
            photo: "ellis.png",
            time: "09:30",

            text:
                "Volcanic ash is made of tiny fragments of rock, " +
                "minerals and volcanic glass. It is not the soft ash " +
                "left by burning wood. In some eruptions, expanding gas " +
                "breaks magma and rock into small pieces. Wind can carry " +
                "fine ash away from the volcano. Places downwind may " +
                "experience ashfall even when lava does not reach them. " +
                "The amount of ash and its effects can differ between places.",

            prompt:
                "Why could ash affect a town away from the volcano? " +
                "Does ashfall prove lava has reached the town?",

            note:
                "Explains ash formation and wind transport. " +
                "Ashfall does not prove lava has reached town."
        }
    ];

    /* =====================================================
       FACT CHECK
       ===================================================== */

    const questions = [
        {
            id: "observed",

            statement:
                "Ana reported ash on the café’s outdoor tables.",

            answer: "supported",

            why:
                "Ana describes something she observed directly. " +
                "Attribute it to her; one account does not describe " +
                "every street."
        },

        {
            id: "opinion",

            statement:
                "Ana’s café is the best meeting place in town.",

            answer: "opinion",

            why:
                "“Best” is Ana’s judgement, not a measurement " +
                "established by the evidence."
        },

        {
            id: "rumour",

            statement:
                "The bay bridge has collapsed.",

            answer: "unconfirmed",

            why:
                "Rangi did not see a collapse. The 09:40 council " +
                "update says the bridge is standing but closed " +
                "for inspection."
        }
    ];

    const checkLabels = [
        "I wrote an accurate headline and an opening with what, where and when.",

        "I used a named eyewitness quote, an expert explanation and compared two people’s experiences.",

        "I explained effects on people and a community response, and added a labelled visual.",

        "I included the 09:40 bridge correction and checked that I did not present rumours as facts."
    ];

    /* =====================================================
       SAVED PROGRESS
       ===================================================== */

    let state = {
        sources: [],
        answers: {},
        update: false,
        checks: [],
        completed: false
    };

    let storageAvailable = true;

    try {
        const raw = JSON.parse(
            localStorage.getItem(storageKey) || "null"
        );

        if (raw && typeof raw === "object") {
            state.sources = Array.isArray(raw.sources)
                ? [
                    ...new Set(
                        raw.sources.filter((id) =>
                            people.some((person) => person.id === id)
                        )
                    )
                ]
                : [];

            state.answers = {};

            for (const question of questions) {
                if (
                    raw.answers?.[question.id] === question.answer
                ) {
                    state.answers[question.id] = question.answer;
                }
            }

            state.update = raw.update === true;

            state.checks = Array.isArray(raw.checks)
                ? [
                    ...new Set(
                        raw.checks.filter((number) =>
                            Number.isInteger(number) &&
                            number >= 0 &&
                            number < checkLabels.length
                        )
                    )
                ]
                : [];

            state.completed = raw.completed === true;
        }
    } catch {
        storageAvailable = false;
    }

    function save() {
        try {
            localStorage.setItem(
                storageKey,
                JSON.stringify(state)
            );
        } catch {
            storageAvailable = false;

            toast(
                "Progress cannot be saved in this browser. " +
                "You can still complete this session."
            );
        }
    }

    /* =====================================================
       STATUS MESSAGES
       ===================================================== */

    let toastTimer;

    function toast(message) {
        $("toast").textContent = message;
        $("toast").hidden = false;

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            $("toast").hidden = true;
        }, 5000);
    }

    /* =====================================================
       INTERVIEW PLAYBACK
       ===================================================== */

    let active = people[0];
    let timer = null;
    let character = 0;
    let revealed = false;
    let paused = false;
    let playback = 0;
    let utterance = null;
    let speechWatchdog = null;

    const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    function stopPlayback() {
        playback++;

        clearInterval(timer);
        clearTimeout(speechWatchdog);

        timer = null;

        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }

        utterance = null;
        paused = false;

        $("pauseAccount").textContent = "Pause";
        $("pauseAccount").disabled = true;
    }

    /* =====================================================
       PAGE NAVIGATION
       ===================================================== */

    function changeTab(id) {
        const validPages = [
            "desk",
            "witnesses",
            "facts",
            "paper"
        ];

        if (!validPages.includes(id)) {
            return;
        }

        stopPlayback();

        document.querySelectorAll(".page").forEach((page) => {
            page.hidden = page.id !== id;
        });

        document
            .querySelectorAll(".masthead [data-tab]")
            .forEach((button) => {
                if (button.dataset.tab === id) {
                    button.setAttribute("aria-current", "page");
                } else {
                    button.removeAttribute("aria-current");
                }
            });

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

        const heading = $(id).querySelector("h1");

        heading.tabIndex = -1;

        heading.focus({
            preventScroll: true
        });

        if (id === "facts" || id === "paper") {
            renderProgress();
        }
    }

    document.querySelectorAll("[data-tab]").forEach((button) => {
        button.addEventListener("click", () => {
            changeTab(button.dataset.tab);
        });
    });

    /* =====================================================
       WITNESS SELECTION
       ===================================================== */

    const tabs = $("witnessTabs");

    people.forEach((person) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "witness-tab";
        button.dataset.person = person.id;

        button.innerHTML = `
            <img
                src="../images/disaster-zone/${person.photo}"
                alt=""
            >

            <span>
                <b>${person.name}</b>
                <small>${person.role}</small>
            </span>
        `;

        button.addEventListener("click", () => {
            selectPerson(person);
        });

        tabs.append(button);
    });

    function selectPerson(person) {
        stopPlayback();

        active = person;
        character = 0;
        revealed = false;

        $("witnessPhoto").src =
            `../images/disaster-zone/${person.photo}`;

        $("witnessPhoto").alt =
            `Illustrative portrait of ${person.name}, ` +
            `fictional ${person.role.toLowerCase()}`;

        $("witnessName").textContent =
            `${person.name.toUpperCase()} — ` +
            `${person.role.toUpperCase()}`;

        const accountType = person.id === "ellis"
            ? "EXPERT EXPLANATION"
            : "EYEWITNESS ACCOUNT";

        $("witnessMeta").textContent =
            `${person.time} / ${accountType} / FICTIONAL SOURCE`;

        $("quote").textContent =
            "Select Play account to reveal this statement.";

        $("quote").setAttribute(
            "aria-label",
            "Account not yet revealed. " +
            "Use Play account or Show full text."
        );

        $("witnessPrompt").textContent = person.prompt;

        $("playStatus").textContent =
            "Press Play to reveal this account, " +
            "or show the full text.";

        $("playAccount").textContent = "Play account";

        document
            .querySelectorAll("[data-person]")
            .forEach((button) => {
                button.setAttribute(
                    "aria-pressed",
                    String(button.dataset.person === person.id)
                );
            });

        renderSaveButton();
    }

    function renderSaveButton() {
        const alreadySaved = state.sources.includes(active.id);

        $("saveWitness").disabled =
            !revealed || alreadySaved;

        $("saveWitness").textContent = alreadySaved
            ? "Source saved to notebook"
            : "Add source to evidence notebook";
    }

    function showFull() {
        stopPlayback();

        revealed = true;
        character = active.text.length;

        $("quote").textContent = `“${active.text}”`;
        $("quote").removeAttribute("aria-label");

        $("playStatus").textContent =
            "Full account displayed. " +
            "Read it before saving your source.";

        renderSaveButton();
    }

    /* =====================================================
       OPTIONAL READ-ALOUD
       ===================================================== */

    function speak(text, token) {
        if (!$("audioEnabled").checked) {
            return;
        }

        if (!("speechSynthesis" in window)) {
            $("playStatus").textContent =
                "This browser has no read-aloud feature. " +
                "The account is still shown as text.";

            return;
        }

        const voices = window.speechSynthesis.getVoices();

        if (!voices.length) {
            $("playStatus").textContent =
                "No speech voice is available here. " +
                "Text playback still works. Try Chrome or Edge " +
                "on your device for audio.";

            return;
        }

        utterance = new SpeechSynthesisUtterance(text);

        utterance.voice =
            voices.find((voice) => voice.lang === "en-NZ") ||
            voices.find((voice) => /^en/.test(voice.lang)) ||
            voices[0];

        utterance.lang = utterance.voice.lang;
        utterance.rate = 0.92;

        utterance.onstart = () => {
            if (token !== playback) {
                return;
            }

            clearTimeout(speechWatchdog);

            $("playStatus").textContent =
                "Reading account aloud. " +
                "You can pause or show the full text.";
        };

        utterance.onerror = () => {
            if (token !== playback) {
                return;
            }

            $("playStatus").textContent =
                "Audio was unavailable or interrupted. " +
                "The full account is available as text.";
        };

        utterance.onend = () => {
            if (token !== playback) {
                return;
            }

            $("playStatus").textContent =
                "Audio finished. Save this source when you are ready.";

            if (!timer) {
                $("pauseAccount").disabled = true;
            }
        };

        window.speechSynthesis.speak(utterance);

        speechWatchdog = setTimeout(() => {
            if (
                token === playback &&
                !window.speechSynthesis.speaking
            ) {
                $("playStatus").textContent =
                    "Audio did not start. Read the text, " +
                    "or try your device’s Chrome or Edge browser.";
            }
        }, 6500);
    }

    $("playAccount").onclick = () => {
        stopPlayback();

        character = 0;
        revealed = false;

        renderSaveButton();

        $("quote").textContent = "“";
        $("quote").setAttribute("aria-label", active.text);

        $("playAccount").textContent = "Replay account";
        $("pauseAccount").disabled = false;

        $("playStatus").textContent = $("audioEnabled").checked
            ? "Starting account…"
            : "Revealing text. Read aloud is off; " +
              "turn it on and replay for audio.";

        const token = playback;

        if (reduced) {
            $("quote").textContent = `“${active.text}”`;
            revealed = true;

            renderSaveButton();
        } else {
            timer = setInterval(() => {
                if (paused) {
                    return;
                }

                character = Math.min(
                    character + 3,
                    active.text.length
                );

                const closingQuote =
                    character === active.text.length ? "”" : "";

                $("quote").textContent =
                    `“${active.text.slice(0, character)}${closingQuote}`;

                if (character === active.text.length) {
                    clearInterval(timer);

                    timer = null;
                    revealed = true;

                    $("quote").removeAttribute("aria-label");

                    renderSaveButton();

                    if (!utterance) {
                        $("pauseAccount").disabled = true;
                    }

                    if (!$("audioEnabled").checked) {
                        $("pauseAccount").disabled = true;

                        $("playStatus").textContent =
                            "Full account displayed. " +
                            "Save your source when you are ready.";
                    }
                }
            }, 35);
        }

        speak(active.text, token);

        if (reduced && !utterance) {
            $("pauseAccount").disabled = true;
        }
    };

    $("pauseAccount").onclick = () => {
        paused = !paused;

        $("pauseAccount").textContent = paused
            ? "Continue"
            : "Pause";

        if (
            "speechSynthesis" in window &&
            $("audioEnabled").checked
        ) {
            if (paused) {
                window.speechSynthesis.pause();
            } else {
                window.speechSynthesis.resume();
            }
        }

        $("playStatus").textContent = paused
            ? "Playback paused."
            : "Playback continuing.";
    };

    $("fullText").onclick = showFull;

    $("audioEnabled").onchange = () => {
        if (
            !$("audioEnabled").checked &&
            "speechSynthesis" in window
        ) {
            window.speechSynthesis.cancel();
        }
    };

    $("saveWitness").onclick = () => {
        if (
            !revealed ||
            state.sources.includes(active.id)
        ) {
            return;
        }

        state.sources.push(active.id);
        state.completed = false;

        save();
        renderSaveButton();
        renderProgress();

        toast(
            `${active.name} added to your evidence notebook.`
        );
    };

    if ("speechSynthesis" in window) {
        window.speechSynthesis.getVoices();
    }

    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            return;
        }

        stopPlayback();

        if (!revealed) {
            $("playStatus").textContent =
                "Playback stopped while you were away. " +
                "Replay or show the full text.";
        }
    });

    window.addEventListener("pagehide", stopPlayback);

    /* =====================================================
       FACT-CHECK CARDS
       ===================================================== */

    function renderQuestions() {
        $("factQuestions").replaceChildren();

        questions.forEach((question, index) => {
            const card = document.createElement("article");

            card.className = "fact-question";

            card.innerHTML = `
                <p class="eyebrow">
                    STATEMENT ${index + 1} / CLASSIFY THE CLAIM
                </p>

                <p class="statement">
                    “${question.statement}”
                </p>

                <label for="answer-${question.id}">
                    How should an accurate reporter treat this?
                </label>

                <select id="answer-${question.id}">
                    <option value="">
                        Choose a category
                    </option>

                    <option value="supported">
                        Supported by evidence
                    </option>

                    <option value="opinion">
                        Someone’s opinion
                    </option>

                    <option value="unconfirmed">
                        Not yet confirmed
                    </option>
                </select>

                <button class="outline" type="button">
                    Check my decision
                </button>

                <div
                    class="feedback"
                    role="status"
                    hidden
                ></div>
            `;

            const select = card.querySelector("select");
            const feedback = card.querySelector(".feedback");

            function showCorrect() {
                feedback.hidden = false;
                feedback.className = "feedback correct";

                feedback.textContent =
                    "Correct. " + question.why;
            }

            if (
                state.answers[question.id] === question.answer
            ) {
                select.value = question.answer;
                showCorrect();
            }

            card.querySelector("button").onclick = () => {
                if (!select.value) {
                    feedback.hidden = false;
                    feedback.className = "feedback incorrect";
                    feedback.textContent =
                        "Choose a category first.";

                    return;
                }

                if (select.value === question.answer) {
                    state.answers[question.id] = question.answer;

                    save();
                    showCorrect();
                    renderProgress();
                } else {
                    delete state.answers[question.id];

                    state.completed = false;

                    save();

                    feedback.hidden = false;
                    feedback.className = "feedback incorrect";

                    feedback.textContent =
                        "Not quite. Ask: is this a direct report, " +
                        "a personal judgement, or a claim without " +
                        "supporting evidence? Check the accounts " +
                        "and try again.";

                    renderProgress();
                }
            };

            $("factQuestions").append(card);
        });
    }

    $("revealUpdate").onclick = () => {
        state.update = true;

        save();
        renderProgress();

        $("updateContent").scrollIntoView({
            block: "nearest",
            behavior: reduced ? "instant" : "smooth"
        });
    };

    /* =====================================================
       PROGRESS AND COMPLETION REQUIREMENTS
       ===================================================== */

    function requirements() {
        return {
            witnesses:
                state.sources.filter((id) => id !== "ellis").length >= 2,

            expert:
                state.sources.includes("ellis"),

            update:
                state.update,

            facts:
                questions.every(
                    (question) =>
                        state.answers[question.id] === question.answer
                ),

            book:
                state.checks.length === checkLabels.length
        };
    }

    function renderProgress() {
        $("updateContent").hidden = !state.update;

        $("revealUpdate").textContent = state.update
            ? "09:40 update opened"
            : "Open the 09:40 update";

        const required = requirements();

        const factCount = questions.filter(
            (question) =>
                state.answers[question.id] === question.answer
        ).length;

        const completedChecks =
            Number(required.witnesses) +
            Number(required.expert) +
            Number(required.update) +
            factCount +
            Number(required.book);

        $("progress").value = completedChecks;

        $("progressText").textContent =
            `${completedChecks} of 7 investigation checks complete.` +
            (
                storageAvailable
                    ? ""
                    : " Progress is session-only."
            );

        $("factSummary").textContent =
            `${factCount} of 3 statements checked correctly. ` +
            (
                state.update
                    ? "09:40 update opened."
                    : "Remember to open the 09:40 update."
            );

        $("savedSources").replaceChildren();

        if (!state.sources.length) {
            $("savedSources").textContent =
                "Your notebook is empty. Reveal an account, " +
                "then save the source.";
        }

        state.sources.forEach((id) => {
            const person = people.find(
                (person) => person.id === id
            );

            const source = document.createElement("div");

            source.className = "source-note";

            source.innerHTML = `
                <b>${person.name} · ${person.role}</b>
                <p>${person.note}</p>
            `;

            $("savedSources").append(source);
        });

        const missing = [];

        if (!required.witnesses) {
            missing.push("save two eyewitness sources");
        }

        if (!required.expert) {
            missing.push("save the expert source");
        }

        if (!required.update) {
            missing.push("open the 09:40 update");
        }

        if (!required.facts) {
            missing.push("correctly check all three statements");
        }

        if (!required.book) {
            missing.push("finish your bookwork checklist");
        }

        $("readyStatus").textContent = missing.length
            ? "Before filing: " + missing.join("; ") + "."
            : "Ready to file. Give your book one final read.";

        $("finishButton").textContent =
            state.completed && !missing.length
                ? "View filed report confirmation"
                : "File my report";
    }

    /* =====================================================
       BOOKWORK CHECKLIST
       ===================================================== */

    checkLabels.forEach((label, index) => {
        const row = document.createElement("label");

        row.className = "check-row";

        const input = document.createElement("input");

        input.type = "checkbox";
        input.checked = state.checks.includes(index);

        const text = document.createElement("span");

        text.textContent = label;

        row.append(input, text);

        $("bookChecks").append(row);

        input.onchange = () => {
            state.checks = input.checked
                ? [...new Set([...state.checks, index])]
                : state.checks.filter(
                    (number) => number !== index
                );

            state.completed = false;

            save();
            renderProgress();
        };
    });

    /* =====================================================
       SHARED DIALOG
       ===================================================== */

    let returnFocus;

    const dialog = $("infoDialog");

    function openInfo(title, html) {
        stopPlayback();

        returnFocus = document.activeElement;

        $("dialogTitle").textContent = title;
        $("dialogBody").innerHTML = html;

        if (!dialog.open) {
            dialog.showModal();
        }
    }

    $("closeDialog").onclick = () => {
        dialog.close();
    };

    dialog.addEventListener("close", () => {
        if (returnFocus?.isConnected) {
            returnFocus.focus();
        }
    });

    dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) {
            return;
        }

        const bounds = dialog.getBoundingClientRect();

        const outside =
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom;

        if (outside) {
            dialog.close();
        }
    });

    /* =====================================================
       PHOTO DESK AND EXPERT
       ===================================================== */

    $("openExpert").onclick = () => {
        changeTab("witnesses");
        selectPerson(people[3]);
        showFull();

        $("playAccount").focus();
    };

    $("openPhoto").onclick = () => {
        openInfo(
            "Photo desk: look carefully",
            `
                <img
                    class="dialog-photo"
                    src="../images/disaster-zone/bay.png"
                    alt="Illustrative fictional town and volcanic plume"
                >

                <p>
                    <strong>
                        This is an AI-generated illustration,
                        not a verified news photograph.
                    </strong>
                    Describe what is visible, then distinguish
                    it from what the picture cannot establish.
                </p>

                <ul>
                    <li>
                        Visible: a town, a bay, hills and
                        a plume above a volcano.
                    </li>

                    <li>
                        Not established by this image:
                        exact eruption time, injuries,
                        bridge condition or conditions
                        on every street.
                    </li>
                </ul>

                <p>
                    In real reporting, check who made an image,
                    when and where it was taken, and whether
                    it has been altered.
                </p>
            `
        );
    };

    /* =====================================================
       SIMPLE LOCATION MAP
       ===================================================== */

    const mapHtml = `
        <div class="map-wrap">

            <svg
                class="location-map"
                viewBox="0 0 800 440"
                role="img"
                aria-labelledby="mapTitle mapDesc"
            >

                <title id="mapTitle">
                    Kōwhai Bay schematic location map
                </title>

                <desc id="mapDesc">
                    Volcano in the northwest, wind carrying ash
                    east towards town, café and school south of
                    the ash area. Bridge crosses the stream in
                    the east. North is up. Not to scale;
                    not an evacuation map.
                </desc>

                <rect
                    width="800"
                    height="440"
                    fill="#edf2e8"
                />

                <path
                    d="M570 0Q500 140 620 230T620 440H800V0"
                    fill="#b8dce9"
                />

                <path
                    d="M20 340Q220 270 360 330T670 300"
                    fill="none"
                    stroke="#80bdde"
                    stroke-width="18"
                />

                <path
                    d="M180 350L560 350L640 270"
                    fill="none"
                    stroke="#66717f"
                    stroke-width="12"
                />

                <path
                    d="M90 160L165 40L240 160Z"
                    fill="#829078"
                />

                <path
                    d="M145 73L166 40L186 73"
                    fill="none"
                    stroke="#3e483b"
                    stroke-width="6"
                />

                <ellipse
                    cx="360"
                    cy="108"
                    rx="160"
                    ry="48"
                    fill="#a2a5ab"
                    opacity=".45"
                />

                <text x="80" y="195" font-size="22">
                    Volcano
                </text>

                <text x="260" y="65" font-size="20">
                    Wind carries ash east
                </text>

                <path
                    d="M270 85H440L425 75M440 85L425 95"
                    fill="none"
                    stroke="#333"
                    stroke-width="3"
                />

                <rect
                    x="410"
                    y="180"
                    width="30"
                    height="30"
                    fill="#d90819"
                />

                <text x="455" y="203" font-size="22">
                    Town / café
                </text>

                <rect
                    x="340"
                    y="250"
                    width="30"
                    height="30"
                    fill="#0759dc"
                />

                <text x="280" y="237" font-size="22">
                    School
                </text>

                <path
                    d="M540 317L562 330"
                    stroke="#222"
                    stroke-width="16"
                />

                <text x="555" y="382" font-size="21">
                    Bridge: closed
                </text>

                <text x="635" y="180" font-size="23">
                    Bay
                </text>

                <text x="725" y="40" font-size="23">
                    N
                </text>

                <path
                    d="M735 95V50L727 64M735 50L743 64"
                    stroke="#222"
                    stroke-width="3"
                    fill="none"
                />

                <text x="25" y="400" font-size="18">
                    Key: red = café / blue = school / grey line = road
                </text>

            </svg>

        </div>

        <p>
            <strong>
                Fictional schematic. Not to scale.
                Not an evacuation map.
            </strong>
            Use simple shapes when drawing.
            Labels and a key matter more than artistic detail.
        </p>
    `;

    $("mapButton").onclick = () => {
        openInfo(
            "Where is the story happening?",
            mapHtml
        );
    };

    /* =====================================================
       DIFFERENT-EVENT NEWSPAPER EXAMPLE
       ===================================================== */

    $("exampleButton").onclick = () => {
        openInfo(
            "Example front page — a different event",
            `
                <p class="no-print">
                    <strong>MODEL ONLY:</strong>
                    This fictional storm report demonstrates
                    structure. Your report must use the
                    Kōwhai Bay eruption evidence, not these words.
                </p>

                <article class="sample-paper">

                    <div class="newspaper-name">
                        THE HARBOUR HERALD
                    </div>

                    <div class="paper-rule">
                        FICTIONAL MODEL · STORM SCENARIO ·
                        BY SAM TAYLOR
                    </div>

                    <h2>
                        Fallen tree closes harbour road
                    </h2>

                    <div class="paper-columns">

                        <div>

                            <div class="sketch-space">

                                <svg
                                    viewBox="0 0 220 150"
                                    role="img"
                                    aria-label="Simple example sketch of fallen tree across road"
                                >

                                    <rect
                                        x="75"
                                        width="65"
                                        height="150"
                                        fill="#bbb"
                                    />

                                    <path
                                        d="M108 0V150"
                                        stroke="white"
                                        stroke-width="3"
                                        stroke-dasharray="12"
                                    />

                                    <path
                                        d="M35 75L190 115"
                                        stroke="#66503b"
                                        stroke-width="13"
                                    />

                                    <circle
                                        cx="45"
                                        cy="72"
                                        r="30"
                                        fill="#80936b"
                                    />

                                    <path
                                        d="M180 108L205 85M180 108L210 125"
                                        stroke="#66503b"
                                        stroke-width="5"
                                    />

                                </svg>

                                <small>
                                    Fallen tree across Harbour Road.
                                    <br>
                                    Illustrative sketch, not to scale.
                                </small>

                            </div>

                            <h3>
                                People at the scene
                            </h3>

                            <p>
                                “I could not open my shop on time,”
                                said local shopkeeper Mei Chen.
                                Meanwhile, resident Tom Hale said
                                his street still had road access.
                                The effects differed between streets.
                            </p>

                        </div>

                        <div>

                            <h3>
                                What happened?
                            </h3>

                            <p>
                                A tree fell across Harbour Road
                                during strong winds at 08:00 on
                                the fictional training day.
                                The council closed the road
                                while a crew assessed it.
                            </p>

                            <h3>
                                Why it happened
                            </h3>

                            <p>
                                Weather educator Jo Patel explained
                                that strong winds can damage trees.
                                However, the exact reason this tree
                                fell had not been established.
                            </p>

                        </div>

                        <div>

                            <h3>
                                Community response
                            </h3>

                            <p>
                                The council said a crew was checking
                                the site. The closure disrupted access
                                for some businesses, while other
                                streets remained open.
                            </p>

                            <h3>
                                Correction desk
                            </h3>

                            <p>
                                An early message claimed the whole
                                town had lost road access. At 09:10,
                                a council update confirmed that one
                                road was closed. The wider claim
                                was not supported.
                            </p>

                        </div>

                    </div>

                </article>

                <p class="no-print">
                    Notice the named sources, cautious explanation,
                    different experiences and correction.
                    Your drawing can be simple. Do not copy this
                    report or substitute only the place name.
                </p>
            `
        );
    };

    /* =====================================================
       PRINTABLE BLANK NEWSPAPER
       ===================================================== */

    $("templateButton").onclick = () => {
        stopPlayback();

        let printable = $("printLayout");

        if (!printable) {
            printable = document.createElement("div");

            printable.id = "printLayout";
            printable.className = "print-only";

            printable.innerHTML = `
                <article class="paper-preview">

                    <div class="newspaper-name">
                        ________________ NEWS
                    </div>

                    <div class="paper-rule">
                        KŌWHAI BAY · FICTIONAL TRAINING DAY ·
                        REPORTER: __________________
                    </div>

                    <h2>
                        Headline: ______________________________
                    </h2>

                    <div class="paper-columns">

                        <div>

                            <h3>
                                My labelled scene or map
                            </h3>

                            <p>
                                Include a caption and a key
                                if using symbols.
                            </p>

                        </div>

                        <div>

                            <h3>
                                What, where, when?
                            </h3>

                            <p>
                                ________________________
                            </p>

                            <h3>
                                Eyewitness quote &amp; comparison
                            </h3>

                            <p>
                                ________________________
                            </p>

                        </div>

                        <div>

                            <h3>
                                Science, effects &amp; response
                            </h3>

                            <p>
                                ________________________
                            </p>

                            <h3>
                                09:40 correction
                            </h3>

                            <p>
                                ________________________
                            </p>

                        </div>

                    </div>

                </article>
            `;

            document.body.append(printable);
        }

        document.body.classList.add("print-template");

        window.print();
    };

    window.addEventListener("afterprint", () => {
        document.body.classList.remove("print-template");
    });

    /* =====================================================
       FILE THE FINISHED REPORT
       ===================================================== */
    /* =====================================================
       DEADLINE REWARD
       ===================================================== */

    function openDeadlineReward() {
        if (!state.completed) {
            return;
        }

        const rewardId = "deadline";
        const rewardStorageKey = "geoQuestRewards";

        function readRewards() {
            const stored = localStorage.getItem(rewardStorageKey);

            if (stored === null) {
                return [];
            }

            const rewards = JSON.parse(stored);

            if (!Array.isArray(rewards)) {
                throw new Error("Reward collection could not be read.");
            }

            return rewards;
        }

        function saveReward() {
            try {
                const rewards = readRewards();

                if (!rewards.includes(rewardId)) {
                    rewards.push(rewardId);

                    localStorage.setItem(
                        rewardStorageKey,
                        JSON.stringify(rewards)
                    );
                }

                return true;
            } catch {
                return false;
            }
        }

        if (!document.getElementById("deadlineRewardStyles")) {
            const style = document.createElement("style");

            style.id = "deadlineRewardStyles";

            style.textContent = `
                .deadline-reward {
                    padding: 28px 20px;
                    border: 1px solid #333b47;
                    background:
                        radial-gradient(
                            ellipse at center,
                            #431522 0%,
                            #14171d 65%
                        );
                    color: white;
                    text-align: center;
                }

                .deadline-reward img {
                    display: block;
                    width: min(100%, 390px);
                    height: 350px;
                    margin: 10px auto 25px;
                    object-fit: contain;
                    filter: drop-shadow(0 0 22px #ed102744);
                }

                .deadline-reward h3 {
                    color: white;
                    font-size: 2rem;
                }

                .deadline-reward p {
                    max-width: 580px;
                    margin: 14px auto;
                }

                .deadline-reward .deadline-kicker {
                    color: #ffb4bd;
                    font-weight: 800;
                    letter-spacing: 0.12em;
                }

                .deadline-actions {
                    display: flex;
                    justify-content: center;
                    flex-wrap: wrap;
                    gap: 12px;
                    margin-top: 22px;
                }

                .deadline-opening {
                    animation: deadlineShake 0.16s linear infinite;
                }

                .deadline-revealed {
                    animation: deadlineReveal 0.65s ease-out both;
                }

                @keyframes deadlineShake {
                    0%, 100% {
                        transform: rotate(-2deg);
                    }

                    50% {
                        transform: rotate(2deg);
                    }
                }

                @keyframes deadlineReveal {
                    from {
                        opacity: 0;
                        transform: translateY(20px) scale(0.85);
                    }

                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .deadline-opening,
                    .deadline-revealed {
                        animation: none !important;
                    }
                }
            `;

            document.head.append(style);
        }

        openInfo(
            "Something is coming through…",
            `
                <div class="deadline-reward">

                    <p class="deadline-kicker">
                        QUEST 09 COMPLETE
                    </p>

                    <div id="deadlineRewardStage">

                        <img
                            id="deadlineRewardBox"
                            src="../images/rewards/deadline-reward-box.png"
                            alt="Black-and-red broadcast equipment reward case"
                        >

                        <h3>
                            An unexpected correspondent…
                        </h3>

                        <p>
                            You checked the sources, corrected
                            the rumours and filed your report.
                        </p>

                        <p>
                            Your newest GeoGogo is ready
                            to go on air.
                        </p>

                    </div>

                    <div
                        id="deadlineRewardActions"
                        class="deadline-actions"
                    >
                        <button
                            type="button"
                            class="red"
                            id="openDeadlineBox"
                        >
                            Open my reward
                        </button>
                    </div>

                </div>
            `
        );

        const stage = $("deadlineRewardStage");
        const actions = $("deadlineRewardActions");

        function showCharacter(saved) {
            $("dialogTitle").textContent =
                "DEADLINE HAS JOINED YOUR CREW";

            stage.innerHTML = `
                <img
                    class="deadline-revealed"
                    src="../images/rewards/reward-deadline.png"
                    alt="Deadline, the undead news correspondent GeoGogo"
                >

                <p class="deadline-kicker">
                    THE UNDEAD CORRESPONDENT
                </p>

                <h3>
                    Dig up the facts.<br>
                    Bury the rumours.
                </h3>

                <p>
                    Your reporting earned you Deadline:
                    a correspondent who never lets
                    a good fact stay buried.
                </p>

                <p
                    id="deadlineSaveStatus"
                    role="status"
                ></p>
            `;

            actions.replaceChildren();

            $("deadlineSaveStatus").textContent = saved
                ? "Deadline is saved to your GeoGogo collection."
                : "Deadline was revealed, but your collection could not be saved. Please retry before leaving.";

            if (!saved) {
                const retry = document.createElement("button");

                retry.type = "button";
                retry.textContent = "Retry saving reward";

                retry.onclick = () => {
                    if (saveReward()) {
                        $("deadlineSaveStatus").textContent =
                            "Deadline is saved to your GeoGogo collection.";

                        retry.remove();
                    } else {
                        $("deadlineSaveStatus").textContent =
                            "Saving is still unavailable. Keep this page open and check your browser’s storage settings.";
                    }
                };

                actions.append(retry);
            }

            const collection = document.createElement("button");

            collection.type = "button";
            collection.className = "red";
            collection.textContent = "View my collection";

            collection.onclick = () => {
                window.location.href =
                    "../index.html#geogogo-collection";
            };

            const back = document.createElement("button");

            back.type = "button";
            back.textContent = "Back to newsroom";

            back.onclick = () => {
                dialog.close();
            };

            actions.append(collection, back);

            collection.focus();
        }

        let alreadyCollected = false;

        try {
            alreadyCollected = readRewards().includes(rewardId);
        } catch {
            // Keep existing collection data unchanged if unreadable.
        }

        if (alreadyCollected) {
            showCharacter(true);
            return;
        }

        $("openDeadlineBox").onclick = () => {
            const button = $("openDeadlineBox");

            button.disabled = true;
            button.textContent = "Going on air…";

            $("deadlineRewardBox").classList.add(
                "deadline-opening"
            );

            window.setTimeout(() => {
                if (!dialog.open || !stage.isConnected) {
                    return;
                }

                showCharacter(saveReward());
            }, reduced ? 0 : 1200);
        };
    }

        $("finishButton").onclick = () => {
        const ready = Object.values(
            requirements()
        ).every(Boolean);

        if (!ready) {
            toast(
                "Not ready yet. Read the checklist above " +
                "the File button for your next step."
            );

            $("readyStatus").scrollIntoView({
                block: "center"
            });

            return;
        }

        state.completed = true;

        save();
        renderProgress();

        openDeadlineReward();
    };

    /* =====================================================
       TEACHER BRIEFING
       ===================================================== */

    $("teacherButton").onclick = () => {
        openInfo(
            "Teacher briefing & sources",
            `
                <h3>
                    Learning focus
                </h3>

                <p>
                    From your supplied learning outline:
                    volcanic hazards and effects on people;
                    differing vulnerability; community response;
                    interpreting images and maps; presenting
                    geographical information. Source evaluation
                    and attributed reporting support the
                    geography task.
                </p>

                <h3>
                    Suggested lesson
                </h3>

                <p>
                    Briefing and vocabulary: 5 minutes.
                    Investigation and fact check: 10–15 minutes.
                    Newspaper in books: 15–20 minutes.
                    Share and improve: 5 minutes.
                    Add the extension if time allows.
                    No timed pressure or injury imagery.
                </p>

                <h3>
                    Support
                </h3>

                <p>
                    Read aloud together, work in pairs, use the
                    sentence starters, or print the blank layout.
                    Core writing is three short paragraphs plus
                    a quote, simple visual and correction.
                    More confident students can compare additional
                    accounts and identify information still missing.
                </p>

                <h3>
                    Fiction and safety
                </h3>

                <p>
                    All people, place details, times, bulletins
                    and council statements are invented.
                    Photographs are AI-generated illustrations,
                    not authentic incident evidence.
                    This is not a real-time alert or emergency
                    decision simulator. For real events,
                    follow official local advice.
                </p>

                <h3>
                    Science references
                </h3>

                <div class="source-links">

                    <a
                        href="https://getready.govt.nz/emergency/volcanic-activity"
                        target="_blank"
                        rel="noopener"
                    >
                        NZ Civil Defence: volcanic activity
                    </a>

                    <a
                        href="https://www.geonet.org.nz/volcano/glossary"
                        target="_blank"
                        rel="noopener"
                    >
                        GeoNet: volcano glossary
                    </a>

                </div>

                <p>
                    General ash and impact concepts were checked
                    against these primary sources. The sources
                    do not verify the invented scenario.
                    Teacher answer guide is included in the
                    download, not as a secured teacher-only service.
                </p>

                <p>
                    Progress uses only this browser’s local storage.
                    No names, microphone access, student writing
                    or analytics are collected. System read-aloud
                    uses available device voices and may depend
                    on the browser or device service.
                    No microphone is used.
                </p>
            `
        );
    };

    /* =====================================================
       RESET ONLY THIS QUEST
       ===================================================== */

    $("resetButton").onclick = () => {
        const confirmed = window.confirm(
            "Reset this newsroom’s sources, checks and completion " +
            "on this browser? Other quests and rewards will not change."
        );

        if (!confirmed) {
            return;
        }

        try {
            localStorage.removeItem(storageKey);
        } catch {
            // The page can still reload if storage is unavailable.
        }

        window.location.reload();
    };

    /* =====================================================
       START
       ===================================================== */

    if (!Object.values(requirements()).every(Boolean)) {
        state.completed = false;
    }

    selectPerson(people[0]);
    renderQuestions();
    renderProgress();

})();