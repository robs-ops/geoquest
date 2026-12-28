(() => {
    "use strict";

    const $ = (id) => document.getElementById(id);

    const key = "geoquest10-journeys-v1";
    const assets = "../images/people-on-the-move/";

    /* =====================================================
       FICTIONAL JOURNEYS
       ===================================================== */

    const journeys = [
        {
            id: "mele",
            name: "Mele",
            route: "Apia, Samoa · Auckland, New Zealand",
            type: "A move between countries",

            context:
                "Mele is 12. In this fictional story, she moves from " +
                "Apia to Auckland with her mother. Her aunt already " +
                "lives there. The family has arranged the move; this " +
                "activity does not describe visa rules or a real family.",

            summary:
                "I am excited about joining my aunt and starting at a " +
                "new school. I also miss my cousins. Moving does not " +
                "mean I stop belonging to the people and places I love.",

            stops: [
                ["Apia", "Samoa"],
                ["Auckland", "New Zealand"]
            ],

            objects: [
                {
                    id: "photo",
                    label: "Family photo",
                    title: "A connection that travels",

                    text:
                        "This photo reminds me of the people I love " +
                        "in Apia. We plan to call each week. Joining " +
                        "my aunt in Auckland does not mean I want " +
                        "to forget my cousins or my home.",

                    prompt:
                        "What connection does Mele want to keep? " +
                        "Does moving mean she no longer belongs " +
                        "to her family?",

                    note:
                        "Mele keeps strong family connections with " +
                        "Apia and wants to stay in touch."
                },

                {
                    id: "letter",
                    label: "A letter",
                    title: "Someone waiting at arrival",

                    text:
                        "My aunt wrote to say that she would help " +
                        "us settle in Auckland. I have a place at " +
                        "a new school and I am looking forward " +
                        "to its art club. My mother has also " +
                        "been offered a job there.",

                    prompt:
                        "Which attractions at the destination " +
                        "are supported by this letter?",

                    note:
                        "Her aunt’s support, a school place, art club " +
                        "and a job offer attract the family to Auckland."
                },

                {
                    id: "notebook",
                    label: "My notebook",
                    title: "More than one reason",

                    text:
                        "Before we moved, my mother’s paid work " +
                        "hours were reduced. It became harder to " +
                        "cover our regular costs. That pressure " +
                        "was one reason we considered leaving. " +
                        "We did not think everything in Apia was bad.",

                    prompt:
                        "What pressure encouraged this family to leave? " +
                        "Why should we not generalise this to " +
                        "everyone in Samoa?",

                    note:
                        "Reduced work hours created financial pressure " +
                        "for this particular family."
                },

                {
                    id: "bracelet",
                    label: "A bracelet",
                    title: "New beginnings, old friendships",

                    text:
                        "My cousin made this bracelet. At my new " +
                        "school I am learning different routines " +
                        "and trying to make friends. I can feel " +
                        "hopeful and homesick at the same time.",

                    prompt:
                        "Which challenges are about settling in, " +
                        "rather than reasons that caused the move?",

                    note:
                        "Mele faces unfamiliar school routines, " +
                        "making friends and homesickness."
                }
            ],

            sort: [
                {
                    object: "notebook",
                    quote:
                        "My mother’s paid work hours were reduced.",
                    answer: "push",
                    why:
                        "This pressure at the place of origin helped " +
                        "encourage the family to leave."
                },

                {
                    object: "letter",
                    quote:
                        "My aunt offered support in Auckland, " +
                        "and my mother had a job offer.",
                    answer: "pull",
                    why:
                        "These opportunities and connections at " +
                        "the destination attracted the family."
                },

                {
                    object: "bracelet",
                    quote:
                        "At my new school I am learning different " +
                        "routines and trying to make friends.",
                    answer: "challenge",
                    why:
                        "This describes a difficulty after arriving, " +
                        "not a pressure that first caused the move."
                }
            ]
        },

        {
            id: "ari",
            name: "Ari",
            route: "Whangārei · Hamilton / Aotearoa New Zealand",
            type: "A move within one country",

            context:
                "Ari is 13. In this fictional story, he moves from " +
                "Whangārei to Hamilton with his dad. It is internal " +
                "migration: both places are in the same country. " +
                "His connections to Northland remain important.",

            summary:
                "I did not cross a national border, but moving still " +
                "changed my everyday life. Dad has new work in Hamilton. " +
                "I miss my friends and the river near home. I can build " +
                "new connections without giving up old ones.",

            stops: [
                ["Whangārei", "Aotearoa New Zealand"],
                ["Hamilton", "Aotearoa New Zealand"]
            ],

            objects: [
                {
                    id: "photo",
                    label: "River photo",
                    title: "A place that still matters",

                    text:
                        "I took this photo near home in Northland. " +
                        "My whānau and our places are still important " +
                        "to me even though I now live in Hamilton. " +
                        "We hope to visit when we can.",

                    prompt:
                        "How can Ari remain connected to a place " +
                        "without living there every day?",

                    note:
                        "Ari keeps connections with whānau " +
                        "and places in Northland."
                },

                {
                    id: "letter",
                    label: "A job offer",
                    title: "A new opportunity",

                    text:
                        "Dad was offered work in Hamilton. My uncle " +
                        "lives nearby and offered to help us find our " +
                        "way around. Those connections made the new " +
                        "place feel more possible for us.",

                    prompt:
                        "Which parts are pull factors: " +
                        "attractions in Hamilton?",

                    note:
                        "A job offer and an uncle’s support " +
                        "attract the family to Hamilton."
                },

                {
                    id: "notebook",
                    label: "My sketchbook",
                    title: "What changed at home",

                    text:
                        "Dad’s previous workplace closed. He looked " +
                        "for other work nearby but had not found a " +
                        "suitable role. That pressure helped lead " +
                        "to our decision to move.",

                    prompt:
                        "What changed in the place they left? " +
                        "Is Ari moving to another country?",

                    note:
                        "A workplace closure and difficulty finding " +
                        "suitable work created pressure to leave."
                },

                {
                    id: "bracelet",
                    label: "A bracelet",
                    title: "Finding my way",

                    text:
                        "My friend gave me this before I left. " +
                        "In Hamilton, I have to learn a new route " +
                        "to school and get to know people. I still " +
                        "message friends from Whangārei.",

                    prompt:
                        "How can moving within a country " +
                        "still bring challenges?",

                    note:
                        "Ari is learning a new school route and making " +
                        "friends, while keeping old friendships."
                }
            ],

            sort: [
                {
                    object: "notebook",
                    quote:
                        "Dad’s previous workplace closed.",
                    answer: "push",
                    why:
                        "The loss of work at the origin " +
                        "created pressure to leave."
                },

                {
                    object: "letter",
                    quote:
                        "Dad was offered work in Hamilton, " +
                        "where my uncle could help us.",
                    answer: "pull",
                    why:
                        "Work and family support at the " +
                        "destination attracted the family."
                },

                {
                    object: "bracelet",
                    quote:
                        "I have to learn a new route to school " +
                        "and get to know people.",
                    answer: "challenge",
                    why:
                        "These are adjustments after moving. " +
                        "Crossing a border is not required " +
                        "for moving to be difficult."
                }
            ]
        },

        {
            id: "noor",
            name: "Noor",

            route:
                "Aleppo, Syria · a stay in Jordan · " +
                "Wellington, New Zealand",

            type:
                "A fictional refugee resettlement journey",

            context:
                "Noor is 12. This fictional, non-graphic story involves " +
                "leaving conflict. Her family first sought safety in " +
                "Jordan and later resettled in Wellington. This is a " +
                "simplified sequence, not a direct flight, typical route " +
                "or explanation of legal procedures. You may choose " +
                "another story at any time.",

            summary:
                "My family had to leave because it was unsafe to stay. " +
                "After a period in Jordan, we later made a new home " +
                "in Wellington. I love chess and drawing. My story " +
                "is more than the difficult part of my journey.",

            stops: [
                ["Aleppo", "Syria"],
                ["A stay in Jordan", "Seeking safety"],
                ["Wellington", "New Zealand"]
            ],

            objects: [
                {
                    id: "photo",
                    label: "Chess photo",
                    title: "More than a label",

                    text:
                        "This picture reminds me of playing chess " +
                        "with my grandfather. I still enjoy chess " +
                        "and drawing. I am a person with interests " +
                        "and ideas, not only someone who had " +
                        "to leave home.",

                    prompt:
                        "What does this clue tell you about Noor " +
                        "beyond her reason for leaving?",

                    note:
                        "Noor enjoys chess and drawing and values " +
                        "her connection with her grandfather."
                },

                {
                    id: "letter",
                    label: "A family letter",
                    title: "Support in a new place",

                    text:
                        "After our time in Jordan, we later resettled " +
                        "in Wellington. My aunt was already there. " +
                        "Being near her and having a place to attend " +
                        "school gave us something to look forward to.",

                    prompt:
                        "Which attractions helped the family look ahead? " +
                        "Does the letter mean they could simply " +
                        "choose any country?",

                    note:
                        "An aunt’s support and access to school " +
                        "are attractions in this particular " +
                        "resettlement story."
                },

                {
                    id: "notebook",
                    label: "My notebook",
                    title: "When staying is not a safe choice",

                    text:
                        "Conflict made our home area unsafe. " +
                        "My family left to seek protection. " +
                        "This was not the same as deciding to move " +
                        "just because we preferred a different " +
                        "school or job.",

                    prompt:
                        "How does the amount of choice differ " +
                        "from the other journeys?",

                    note:
                        "Conflict and lack of safety forced the " +
                        "family to leave. This is not an ordinary " +
                        "preference-based move."
                },

                {
                    id: "bracelet",
                    label: "A bracelet",
                    title: "Starting again takes support",

                    text:
                        "A friend gave me this bracelet. At my new " +
                        "school I am learning classroom English " +
                        "and different routines. A buddy helps me " +
                        "find my classes. I want people to ask about " +
                        "my interests, not expect me to tell " +
                        "difficult memories.",

                    prompt:
                        "What would make a welcome respectful? " +
                        "What should classmates avoid demanding?",

                    note:
                        "Learning classroom English and routines " +
                        "takes support. Noor should not be pressured " +
                        "to share difficult experiences."
                }
            ],

            sort: [
                {
                    object: "notebook",
                    quote:
                        "Conflict made our home area unsafe, " +
                        "so my family left to seek protection.",
                    answer: "push",
                    why:
                        "Danger forced departure. Calling it a push " +
                        "factor does not mean the family had " +
                        "an easy or free choice."
                },

                {
                    object: "letter",
                    quote:
                        "My aunt’s support and a school place gave us " +
                        "something to look forward to in Wellington.",
                    answer: "pull",
                    why:
                        "These are attractions at the later destination. " +
                        "Resettlement is not simply booking " +
                        "a preferred destination."
                },

                {
                    object: "bracelet",
                    quote:
                        "At my new school I am learning classroom " +
                        "English and different routines.",
                    answer: "challenge",
                    why:
                        "This is a settling-in challenge. It does not " +
                        "describe every refugee’s experience."
                }
            ]
        }
    ];

    /* =====================================================
       BOOKWORK AND COMMUNITY CHANGE
       ===================================================== */

    const checkLabels = [
        "My route has labelled places, direction, a key and “not to scale”.",

        "I drew three belongings and explained each using the clues.",

        "My postcard explains a push, a pull, a challenge and a connection that continues.",

        "I compared another journey and explained a destination change with evidence."
    ];

    const changeScenario =
        "In this fictional town, several new families join a school. " +
        "Some bring additional languages and start a lunchtime chess " +
        "group with existing students. The school adds a language-support " +
        "session and needs more places in the bus service.";

    const changeOptions = [
        "The community changes through shared activities and languages, " +
        "and the school and bus service may need to respond to changing needs.",

        "Only the newcomers change. Existing students and local services " +
        "are unaffected.",

        "Everyone who arrives has the same language, interests and needs."
    ];

    const storyById = (id) =>
        journeys.find((journey) => journey.id === id);

    const validClues = journeys.flatMap((journey) =>
        journey.objects.map(
            (object) => `${journey.id}:${object.id}`
        )
    );

    /* =====================================================
       LOCAL PROGRESS
       ===================================================== */

    let state = {
        primary: "mele",
        selected: "mele",
        explored: [],
        answers: {},
        change: false,
        checks: [],
        completed: false
    };

    let storageOK = true;

    try {
        const old = JSON.parse(
            localStorage.getItem(key) || "null"
        );

        if (old && typeof old === "object") {
            if (storyById(old.primary)) {
                state.primary = old.primary;
            }

            if (storyById(old.selected)) {
                state.selected = old.selected;
            }

            state.explored = Array.isArray(old.explored)
                ? [
                    ...new Set(
                        old.explored.filter(
                            (clue) => validClues.includes(clue)
                        )
                    )
                ]
                : [];

            for (const journey of journeys) {
                journey.sort.forEach((question, index) => {
                    const answerId = `${journey.id}:${index}`;

                    if (
                        old.answers?.[answerId] === question.answer
                    ) {
                        state.answers[answerId] = question.answer;
                    }
                });
            }

            state.change = old.change === true;

            state.checks = Array.isArray(old.checks)
                ? [
                    ...new Set(
                        old.checks.filter(
                            (number) =>
                                Number.isInteger(number) &&
                                number >= 0 &&
                                number < checkLabels.length
                        )
                    )
                ]
                : [];

            state.completed = old.completed === true;
        }
    } catch {
        storageOK = false;
    }

    let toastTimer;

    function toast(text) {
        $("toast").textContent = text;
        $("toast").hidden = false;

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            $("toast").hidden = true;
        }, 5500);
    }

    function persist() {
        try {
            localStorage.setItem(key, JSON.stringify(state));
            storageOK = true;
        } catch {
            storageOK = false;

            toast(
                "Browser storage is unavailable. You can continue, " +
                "but progress may not survive closing the page."
            );
        }
    }

    /* =====================================================
       PLAYBACK STATE
       ===================================================== */

    const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let active = storyById(state.selected);
    let currentObject = null;

    let revealTimer = null;
    let audioToken = 0;
    let retainedVoice = null;
    let speechTimer = null;

    function stopSpeech() {
        audioToken++;

        clearInterval(revealTimer);
        clearTimeout(speechTimer);

        revealTimer = null;

        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }

        retainedVoice = null;
    }

    /* =====================================================
       PAGE NAVIGATION
       ===================================================== */

    function setPage(id) {
        const validPages = [
            "departures",
            "unpack",
            "reasons",
            "journal"
        ];

        if (!validPages.includes(id)) {
            return;
        }

        stopSpeech();

        document.querySelectorAll(".page").forEach((page) => {
            page.hidden = page.id !== id;
        });

        document.querySelectorAll("[data-page]").forEach((button) => {
            if (!button.closest("nav")) {
                return;
            }

            if (button.dataset.page === id) {
                button.setAttribute("aria-current", "page");
            } else {
                button.removeAttribute("aria-current");
            }
        });

        if (id === "reasons") {
            renderReasons();
        }

        if (id === "journal") {
            renderJournal();
        }

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

        const heading = $(id).querySelector("h1");

        heading.tabIndex = -1;

        heading.focus({
            preventScroll: true
        });
    }

    document.querySelectorAll("[data-page]").forEach((button) => {
        button.onclick = () => {
            setPage(button.dataset.page);
        };
    });

    document.querySelectorAll("[data-story]").forEach((button) => {
        button.onclick = () => {
            selectStory(button.dataset.story);
            setPage("unpack");
        };
    });

    $("startButton").onclick = () => {
        selectStory(state.selected);
        setPage("unpack");
    };

    /* =====================================================
       STORY SELECTOR
       ===================================================== */

    for (const journey of journeys) {
        const button = document.createElement("button");

        button.type = "button";
        button.dataset.switch = journey.id;

        button.innerHTML = `
            <img
                src="${assets}${journey.id}.png"
                alt=""
            >
            <span>${journey.name}</span>
        `;

        button.onclick = () => {
            selectStory(journey.id);
        };

        $("storySwitch").append(button);
    }

    function selectStory(id) {
        const journey = storyById(id);

        if (!journey) {
            return;
        }

        stopSpeech();

        active = journey;
        state.selected = journey.id;
        currentObject = null;

        persist();

        $("storyPortrait").src =
            assets + journey.id + ".png";

        $("storyPortrait").alt =
            `Illustrative portrait of ${journey.name}, ` +
            "a fictional young person";

        $("suitcaseImage").src =
            assets + journey.id + "-suitcase.png";

        $("suitcaseImage").alt =
            `Illustrative suitcase for ${journey.name}. ` +
            "Use the four labelled object buttons to read the clues.";

        $("storyTitle").textContent =
            journey.name.toUpperCase() + "’S STORY";

        $("storyRoute").textContent =
            journey.route + " · " + journey.type;

        $("storyContext").textContent = journey.context;

        document
            .querySelectorAll("[data-switch]")
            .forEach((button) => {
                button.setAttribute(
                    "aria-pressed",
                    String(button.dataset.switch === id)
                );
            });

        $("objectType").textContent =
            "A VOICE BEHIND THE LUGGAGE";

        $("objectTitle").textContent =
            "Every belonging has a story";

        $("storyText").textContent =
            "“" + journey.summary + "”";

        $("objectPrompt").textContent =
            "Open each of the four belongings. What can the person’s " +
            "own words tell you—and what should you not assume?";

        $("speechStatus").textContent =
            "Select a belonging, or play this introduction. " +
            "Full text is always available.";

        $("hotspots").replaceChildren();

        const positions = [
            [36, 55],
            [64, 55],
            [36, 77],
            [64, 77]
        ];

        journey.objects.forEach((object, index) => {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "hotspot";
            button.dataset.object = object.id;

            button.style.left = positions[index][0] + "%";
            button.style.top = positions[index][1] + "%";

            button.textContent = object.label;

            button.setAttribute(
                "aria-label",
                `Open ${object.label}: ${object.title}`
            );

            button.onclick = () => {
                openObject(object);
            };

            $("hotspots").append(button);
        });

        renderObjectProgress();
    }

    /* =====================================================
       OPEN BELONGINGS
       ===================================================== */

    function openObject(object) {
        stopSpeech();

        currentObject = object;

        $("objectType").textContent =
            active.name.toUpperCase() +
            " / " +
            object.label.toUpperCase();

        $("objectTitle").textContent = object.title;

        $("storyText").textContent =
            "“" + object.text + "”";

        $("objectPrompt").textContent = object.prompt;

        $("speechStatus").textContent =
            "Clue opened. Read the account, or press Play story.";

        const clue = active.id + ":" + object.id;

        if (!state.explored.includes(clue)) {
            state.explored.push(clue);
            state.completed = false;

            persist();
        }

        document
            .querySelectorAll("[data-object]")
            .forEach((button) => {
                button.setAttribute(
                    "aria-pressed",
                    String(button.dataset.object === object.id)
                );
            });

        renderObjectProgress();
    }

    function renderObjectProgress() {
        const count = active.objects.filter((object) =>
            state.explored.includes(
                active.id + ":" + object.id
            )
        ).length;

        $("objectProgress").textContent =
            `${count} of 4 belongings explored for ${active.name}. ` +
            "Green markers show opened clues.";

        document
            .querySelectorAll("[data-object]")
            .forEach((button) => {
                button.dataset.read = String(
                    state.explored.includes(
                        active.id + ":" + button.dataset.object
                    )
                );
            });

        $("useStory").textContent =
            state.primary === active.id
                ? "Chosen for my book"
                : "Use this journey for my book";
    }

    $("useStory").onclick = () => {
        if (state.primary !== active.id) {
            state.primary = active.id;
            state.checks = [];
            state.completed = false;

            document
                .querySelectorAll("#journalChecks input")
                .forEach((input) => {
                    input.checked = false;
                });

            persist();
        }

        renderObjectProgress();

        toast(
            active.name +
            " is your chosen bookwork journey. " +
            "You can still explore the others."
        );
    };

    /* =====================================================
       TEXT REVEAL AND OPTIONAL AUDIO
       ===================================================== */

    function fullText() {
        stopSpeech();

        $("storyText").textContent =
            "“" + (currentObject?.text || active.summary) + "”";

        $("speechStatus").textContent =
            "Full text displayed.";
    }

    $("readFull").onclick = fullText;

    $("stopStory").onclick = () => {
        stopSpeech();

        $("speechStatus").textContent =
            "Audio and text reveal stopped. " +
            "Read full text or replay whenever you like.";
    };

    async function playAccount() {
        stopSpeech();

        const text = currentObject?.text || active.summary;
        const token = audioToken;

        if (reduced) {
            $("storyText").textContent = "“" + text + "”";
        } else {
            let number = 0;

            $("storyText").textContent = "“";

            revealTimer = setInterval(() => {
                number = Math.min(number + 3, text.length);

                $("storyText").textContent =
                    "“" +
                    text.slice(0, number) +
                    (number === text.length ? "”" : "");

                if (number === text.length) {
                    clearInterval(revealTimer);
                    revealTimer = null;
                }
            }, 35);
        }

        if (!$("readAloud").checked) {
            $("speechStatus").textContent =
                "Revealing text. Tick Read aloud and replay " +
                "if you want device audio.";

            return;
        }

        if (!("speechSynthesis" in window)) {
            $("speechStatus").textContent =
                "This browser has no speech feature. " +
                "Text remains available.";

            return;
        }

        $("speechStatus").textContent =
            "Looking for a device voice…";

        let voices = window.speechSynthesis.getVoices();

        if (!voices.length) {
            await new Promise((resolve) => {
                let done = false;

                const finish = () => {
                    if (done) {
                        return;
                    }

                    done = true;

                    window.speechSynthesis.removeEventListener(
                        "voiceschanged",
                        finish
                    );

                    resolve();
                };

                window.speechSynthesis.addEventListener(
                    "voiceschanged",
                    finish
                );

                setTimeout(finish, 1200);
            });
        }

        if (token !== audioToken) {
            return;
        }

        voices = window.speechSynthesis.getVoices();

        if (!voices.length) {
            $("speechStatus").textContent =
                "No speech voice is available in this browser. " +
                "Read the text, or try Chrome or Edge " +
                "on your own device.";

            return;
        }

        retainedVoice = new SpeechSynthesisUtterance(text);

        retainedVoice.voice =
            voices.find((voice) => voice.lang === "en-NZ") ||
            voices.find((voice) => /^en/.test(voice.lang)) ||
            voices[0];

        retainedVoice.lang = retainedVoice.voice.lang;
        retainedVoice.rate = 0.92;

        retainedVoice.onstart = () => {
            if (token !== audioToken) {
                return;
            }

            clearTimeout(speechTimer);

            $("speechStatus").textContent =
                "Reading the fictional account aloud.";
        };

        retainedVoice.onend = () => {
            if (token === audioToken) {
                $("speechStatus").textContent =
                    "Account finished. You can replay " +
                    "or open another belonging.";
            }
        };

        retainedVoice.onerror = () => {
            if (token === audioToken) {
                $("speechStatus").textContent =
                    "Audio was unavailable or interrupted. " +
                    "Use the full text instead.";
            }
        };

        window.speechSynthesis.speak(retainedVoice);

        speechTimer = setTimeout(() => {
            if (
                token === audioToken &&
                !window.speechSynthesis.speaking
            ) {
                $("speechStatus").textContent =
                    "Audio did not start. Full text is available.";
            }
        }, 6500);
    }

    $("playStory").onclick = playAccount;

    $("readAloud").onchange = () => {
        if (!$("readAloud").checked) {
            stopSpeech();
        }
    };

    if ("speechSynthesis" in window) {
        window.speechSynthesis.getVoices();
    }

    window.addEventListener("pagehide", stopSpeech);

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            stopSpeech();
        }
    });

    /* =====================================================
       COMPLETION REQUIREMENTS
       ===================================================== */

    function requirements() {
        const journey = storyById(state.primary);

        return {
            objects: journey.objects.every((object) =>
                state.explored.includes(
                    journey.id + ":" + object.id
                )
            ),

            compare: state.explored.some(
                (clue) => !clue.startsWith(journey.id + ":")
            ),

            sort: journey.sort.every((question, index) =>
                state.answers[journey.id + ":" + index] ===
                question.answer
            ),

            place: state.change,

            book: state.checks.length === checkLabels.length
        };
    }

    /* =====================================================
       REASON CHECKS
       ===================================================== */

    function renderReasons() {
        const journey = storyById(state.primary);

        $("reasonIntro").textContent =
            `Your bookwork journey: ${journey.name}. ` +
            "Use the actual belongings to explain the reasons. " +
            "You can change your chosen person on the suitcase page.";

        $("reasonQuestions").replaceChildren();

        journey.sort.forEach((question, index) => {
            const answerId = journey.id + ":" + index;

            const object = journey.objects.find(
                (item) => item.id === question.object
            );

            const card = document.createElement("article");

            card.className = "reason-question";

            card.innerHTML = `
                <blockquote>
                    “${question.quote}”

                    <span class="source">
                        ${journey.name} · ${object.label}
                    </span>
                </blockquote>

                <div>
                    <label for="reason-${index}">
                        Which category fits this clue?
                    </label>

                    <select id="reason-${index}">
                        <option value="">
                            Choose a category
                        </option>

                        <option value="push">
                            Push factor
                        </option>

                        <option value="pull">
                            Pull factor
                        </option>

                        <option value="challenge">
                            Settling-in challenge
                        </option>
                    </select>

                    <button type="button">
                        Check my reasoning
                    </button>
                </div>

                <p
                    class="feedback"
                    role="status"
                    hidden
                ></p>
            `;

            const select = card.querySelector("select");
            const feedback = card.querySelector(".feedback");

            function correct() {
                feedback.hidden = false;
                feedback.className = "feedback correct";

                feedback.textContent =
                    "Yes. " + question.why;
            }

            if (state.answers[answerId] === question.answer) {
                select.value = question.answer;
                correct();
            }

            card.querySelector("button").onclick = () => {
                feedback.hidden = false;

                if (select.value === question.answer) {
                    state.answers[answerId] = question.answer;
                    correct();
                } else {
                    delete state.answers[answerId];

                    state.completed = false;

                    feedback.className = "feedback incorrect";

                    feedback.textContent = select.value
                        ? "Try again. Ask where and when the factor " +
                          "acts: pressure at the origin, attraction " +
                          "at the destination, or a difficulty " +
                          "after arrival?"
                        : "Choose a category first.";
                }

                persist();
                updateConnectionStatus();
            };

            $("reasonQuestions").append(card);
        });

        const others = journeys.filter(
            (other) =>
                other.id !== journey.id &&
                state.explored.some(
                    (clue) => clue.startsWith(other.id + ":")
                )
        );

        $("comparisonStatus").textContent = others.length
            ? "You have opened clues from another journey. " +
              "Use one comparison in your journal."
            : "Open at least one belonging from another person, " +
              "then compare. You do not have to explore every story.";

        $("compareNotes").replaceChildren();

        others.forEach((other) => {
            const opened = other.objects.filter((object) =>
                state.explored.includes(
                    other.id + ":" + object.id
                )
            );

            const note = document.createElement("div");

            note.className = "compare-item";

            note.innerHTML = `
                <b>${other.name} · ${other.type}</b>
                <p>
                    ${opened.map((object) => object.note).join(" ")}
                </p>
            `;

            $("compareNotes").append(note);
        });

        $("placeScenario").textContent = changeScenario;

        updateConnectionStatus();
    }

    function updateConnectionStatus() {
        const required = requirements();
        const missing = [];

        if (!required.objects) {
            missing.push(
                "open all four belongings for your chosen person"
            );
        }

        if (!required.compare) {
            missing.push(
                "open a belonging from another person"
            );
        }

        if (!required.sort) {
            missing.push(
                "check all three reasons correctly"
            );
        }

        if (!required.place) {
            missing.push(
                "check the community-change explanation"
            );
        }

        $("connectionStatus").textContent = missing.length
            ? "Next: " + missing.join("; ") + "."
            : "Investigation ready. Take your evidence into your book.";
    }

    $("compareButton").onclick = () => {
        const other = journeys.find(
            (journey) => journey.id !== state.primary
        );

        selectStory(other.id);
        setPage("unpack");
    };

    /* =====================================================
       COMMUNITY-CHANGE QUESTION
       ===================================================== */

    changeOptions.forEach((text, index) => {
        const label = document.createElement("label");

        const input = document.createElement("input");

        input.type = "radio";
        input.name = "place-change";
        input.value = String(index);
        input.checked = state.change && index === 0;

        const description = document.createElement("span");

        description.textContent = text;

        label.append(input, description);

        $("placeOptions").append(label);
    });

    $("checkPlace").onclick = () => {
        const value = document.querySelector(
            'input[name="place-change"]:checked'
        )?.value;

        state.change = value === "0";

        if (!state.change) {
            state.completed = false;
        }

        persist();

        $("placeFeedback").className =
            "feedback " +
            (state.change ? "correct" : "incorrect");

        if (state.change) {
            $("placeFeedback").textContent =
                "Yes. The scenario shows shared activities and " +
                "languages, plus changing demand for services. " +
                "That is evidence—not a claim that every " +
                "newcomer has the same needs.";
        } else if (value === undefined) {
            $("placeFeedback").textContent =
                "Choose an explanation first.";
        } else {
            $("placeFeedback").textContent =
                "Try again. Look for both contributions and " +
                "changing service needs in the scenario.";
        }

        updateConnectionStatus();
    };

    /* =====================================================
       SHARED DIALOG
       ===================================================== */

    let previousFocus;

    const dialog = $("infoDialog");

    function info(title, html) {
        stopSpeech();

        previousFocus = document.activeElement;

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
        if (previousFocus?.isConnected) {
            previousFocus.focus();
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
       ACTIVITY GUIDE
       ===================================================== */

    $("guideButton").onclick = () => {
        info(
            "Unpack a story, not a stereotype",
            `
                <ol>
                    <li>
                        Choose a fictional person. Open all four
                        belongings and read their words.
                    </li>

                    <li>
                        Use “Use this journey for my book” if
                        you want to change your main person.
                    </li>

                    <li>
                        Open at least one clue from another
                        person to compare.
                    </li>

                    <li>
                        Check push, pull and settling-in clues,
                        then consider how a destination changes.
                    </li>

                    <li>
                        Create your journal in your book.
                        Use the visible example for structure,
                        not answers.
                    </li>
                </ol>

                <p>
                    No timer, no packing limit and no scoring
                    someone’s suffering. You can choose a different
                    story. No one has to share personal experiences.
                </p>

                <p>
                    Migration can take place within a country or
                    across borders. People seeking safety can have
                    very different levels of choice from people
                    moving for work or family. These stories do
                    not determine anyone’s real immigration status.
                </p>
            `
        );
    };

    /* =====================================================
       ROUTE GUIDE
       ===================================================== */

    function routeHtml(journey) {
        const stops = journey.stops.map((stop, index) => {
            const connection = index
                ? `
                    <span class="route-link">
                        then travelled to
                    </span>
                `
                : "";

            return `
                ${connection}

                <div class="route-stop">
                    ${stop[0]}
                    <small>${stop[1]}</small>
                </div>
            `;
        }).join("");

        return `
            <p>
                <b>${journey.name} · ${journey.type}</b>
            </p>

            <div class="route-strip">
                ${stops}
            </div>

            <p class="route-key">
                <b>Key:</b>
                a labelled stop represents a place;
                the sequence shows direction of travel.

                <b>Schematic: not to scale.</b>

                This is not a precise geographic map
                or a list of flight connections.
            </p>

            <p>
                In your book, use labelled dots joined in order.
                If you draw a geographic map, use an atlas for
                the outlines and locations—do not guess distances
                from this diagram.
            </p>

            ${
                journey.id === "noor"
                    ? `
                        <p>
                            Noor’s story includes a stay in Jordan
                            before later resettlement. Times,
                            transport connections and legal steps
                            are deliberately not specified.
                            It is not a typical route for everyone.
                        </p>
                    `
                    : ""
            }
        `;
    }

    $("routeButton").onclick = () => {
        info(
            "A simple route you can draw",
            routeHtml(storyById(state.primary))
        );
    };

    /* =====================================================
       JOURNAL CHECKLIST
       ===================================================== */

    checkLabels.forEach((text, index) => {
        const label = document.createElement("label");

        label.className = "check-row";

        const box = document.createElement("input");

        box.type = "checkbox";
        box.checked = state.checks.includes(index);

        const description = document.createElement("span");

        description.textContent = text;

        label.append(box, description);

        $("journalChecks").append(label);

        box.onchange = () => {
            state.checks = box.checked
                ? [...new Set([...state.checks, index])]
                : state.checks.filter(
                    (number) => number !== index
                );

            state.completed = false;

            persist();
            renderJournal();
        };
    });

    function renderJournal() {
        const journey = storyById(state.primary);

        $("journalChoice").textContent =
            `Your chosen person: ${journey.name}. ` +
            "Use their clues, and compare with one other journey. " +
            "Write about the fictional person—not your own history " +
            "unless you freely choose to.";

        const required = requirements();
        const missing = [];

        if (!required.objects) {
            missing.push("four main-person belongings");
        }

        if (!required.compare) {
            missing.push("one other person’s clue");
        }

        if (!required.sort) {
            missing.push("three correct reason checks");
        }

        if (!required.place) {
            missing.push("community-change check");
        }

        if (!required.book) {
            missing.push("your four bookwork checks");
        }

        $("finishStatus").textContent = missing.length
            ? "Still to finish: " +
              missing.join("; ") +
              "." +
              (
                  !storageOK
                      ? " Browser saving is unavailable."
                      : ""
              )
            : "Ready to share your journal with your teacher.";

        $("finishButton").textContent =
            state.completed && !missing.length
                ? "View journey completion"
                : "Complete my journey";
    }

    /* =====================================================
       FINISHED EXAMPLE — DIFFERENT JOURNEY
       ===================================================== */

    $("exampleButton").onclick = () => {
        info(
            "A finished example — not your person’s story",
            `
                <p>
                    <b>MODEL ONLY:</b>
                    Jess and this journey are invented and separate
                    from the three activity stories.
                    Copy the structure, not the wording.
                </p>

                <div class="example-spread">

                    <article class="journal-page">

                        <span class="handwritten">
                            What I left behind…
                        </span>

                        <h2>
                            Jess: a new chapter
                        </h2>

                        <div class="mini-route">

                            <b>
                                Dunedin · then Christchurch
                            </b>

                            <p>
                                Key: names = places;
                                order = direction.<br>
                                Schematic, not to scale.
                            </p>

                        </div>

                        <div class="object-doodles">
                            <span>Photo</span>
                            <span>Book</span>
                            <span>Wristband</span>
                        </div>

                        <p>
                            <b>A photo of my friend:</b>
                            I want to keep this friendship
                            through calls. Moving does not erase it.
                        </p>

                        <p>
                            <b>A sketchbook:</b>
                            My notes record that Mum’s contract
                            ended. That pressure helped lead
                            to the move.
                        </p>

                        <p>
                            <b>A sports wristband:</b>
                            It reminds me of my old team.
                            I hope to join a new one.
                        </p>

                    </article>

                    <article class="journal-page">

                        <span class="handwritten">
                            What lies ahead…
                        </span>

                        <h2>
                            Dear Aroha,
                        </h2>

                        <p>
                            We moved after Mum’s contract ended in
                            Dunedin. Her new job and my uncle’s
                            support pulled us towards Christchurch.
                            I miss our team and feel nervous about
                            learning a new school routine.
                            I will keep drawing and staying in
                            touch with you. I hope to make friends
                            without losing old ones.
                        </p>

                        <h3>
                            Another journey
                        </h3>

                        <p>
                            Unlike a person forced to leave danger,
                            Jess’s family had time to compare work
                            options. Both might miss people
                            they care about.
                        </p>

                        <h3>
                            Places change, too
                        </h3>

                        <p>
                            In this invented school, new families
                            helped start a weekend sports group
                            with existing families. The school also
                            added a bus stop. This shows shared
                            activities and changing service needs—not
                            just changes to the newcomers.
                        </p>

                        <p class="stamp">
                            CONNECTIONS CONTINUE
                        </p>

                    </article>

                </div>

                <p>
                    Your person’s facts must come from their
                    belongings. An imagined continuation must
                    be labelled as imagined.
                </p>
            `
        );
    };

    /* =====================================================
       PRINTABLE JOURNAL GUIDE
       ===================================================== */

    $("printButton").onclick = () => {
        stopSpeech();

        let guide = $("printGuide");

        if (!guide) {
            guide = document.createElement("div");

            guide.id = "printGuide";
            guide.className = "print-only";

            guide.innerHTML = `
                <div class="journal-preview">

                    <article class="journal-page">

                        <span class="handwritten">
                            My chosen person: __________________
                        </span>

                        <h2>
                            What I left behind / what I carry
                        </h2>

                        <div class="draw-space">
                            Route diagram: places, direction, key.
                            <br>
                            Write “not to scale”.
                        </div>

                        <div class="object-doodles">
                            <span>Belonging 1 + evidence</span>
                            <span>Belonging 2 + evidence</span>
                            <span>Belonging 3 + evidence</span>
                        </div>

                    </article>

                    <article class="journal-page">

                        <span class="handwritten">
                            What lies ahead…
                        </span>

                        <h2>
                            My arrival postcard
                        </h2>

                        <p>
                            Push · pull · challenge ·
                            connection · hope
                        </p>

                        <div class="writing-lines"></div>

                        <h3>
                            A comparison with another journey
                        </h3>

                        <br>

                        <h3>
                            A change in the destination + evidence
                        </h3>

                    </article>

                </div>
            `;

            document.body.append(guide);
        }

        document.body.classList.add("printing");

        window.print();
    };

    window.addEventListener("afterprint", () => {
        document.body.classList.remove("printing");
    });

    /* =====================================================
       COMPLETE THE QUEST
       ===================================================== */

           /* =====================================================
       WAYFARER REWARD
       ===================================================== */

    function openWayfarerReward() {
        if (!state.completed) {
            return;
        }

        const rewardId = "wayfarer";
        const rewardKey = "geoQuestRewards";

        function readRewards() {
            const stored = localStorage.getItem(rewardKey);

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
                        rewardKey,
                        JSON.stringify(rewards)
                    );
                }

                return true;
            } catch {
                return false;
            }
        }

        if (!document.getElementById("wayfarerRewardStyles")) {
            const style = document.createElement("style");

            style.id = "wayfarerRewardStyles";

            style.textContent = `
                .wayfarer-reward {
                    padding: 30px 20px;
                    border-radius: 35px 65px 30px 55px;
                    background:
                        radial-gradient(
                            ellipse at center,
                            #16474c,
                            #172039 75%
                        );
                    color: white;
                    text-align: center;
                }

                .wayfarer-reward img {
                    display: block;
                    width: min(100%, 410px);
                    height: 360px;
                    margin: 15px auto 25px;
                    object-fit: contain;
                    filter: drop-shadow(0 0 22px #32dfd344);
                }

                .wayfarer-reward h3 {
                    color: #ffe176;
                    font-size: 2rem;
                }

                .wayfarer-reward p {
                    max-width: 580px;
                    margin: 14px auto;
                }

                .wayfarer-reward .reward-kicker {
                    color: #a6eee3;
                    font-weight: 800;
                    letter-spacing: 0.12em;
                }

                .wayfarer-actions {
                    display: flex;
                    justify-content: center;
                    flex-wrap: wrap;
                    gap: 12px;
                    margin-top: 24px;
                }

                .wayfarer-actions button {
                    background: #fff8e7;
                    border-color: #fff8e7;
                    color: #23163e;
                }

                .wayfarer-actions .sun {
                    background: #ffe176;
                    border-color: #ffe176;
                }

                .wayfarer-opening {
                    animation: wayfarerShake 0.18s linear infinite;
                }

                .wayfarer-revealed {
                    animation: wayfarerReveal 0.65s ease-out both;
                }

                @keyframes wayfarerShake {
                    0%, 100% {
                        transform: rotate(-2deg);
                    }

                    50% {
                        transform: rotate(2deg);
                    }
                }

                @keyframes wayfarerReveal {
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
                    .wayfarer-opening,
                    .wayfarer-revealed {
                        animation: none !important;
                    }
                }
            `;

            document.head.append(style);
        }

        info(
            "One more traveller is waiting…",
            `
                <div class="wayfarer-reward">

                    <p class="reward-kicker">
                        QUEST 10 COMPLETE
                    </p>

                    <div id="wayfarerStage">

                        <img
                            id="wayfarerBox"
                            src="../images/rewards/wayfarer-reward-box.png"
                            alt="Midnight-blue travel trunk with glowing turquoise seams"
                        >

                        <h3>
                            Every journey carries a story.
                        </h3>

                        <p>
                            You explored the belongings,
                            explained the reasons and
                            completed your journal.
                        </p>

                        <p>
                            A new Journey Keeper is
                            ready to join your crew.
                        </p>

                    </div>

                    <div
                        id="wayfarerActions"
                        class="wayfarer-actions"
                    >

                        <button
                            type="button"
                            class="sun"
                            id="openWayfarerBox"
                        >
                            Open my reward
                        </button>

                    </div>

                </div>
            `
        );

        const stage = $("wayfarerStage");
        const actions = $("wayfarerActions");

        function showCharacter(saved) {
            $("dialogTitle").textContent =
                "WAYFARER HAS JOINED YOUR CREW";

            stage.innerHTML = `
                <img
                    class="wayfarer-revealed"
                    src="../images/rewards/reward-wayfarer.png"
                    alt="Wayfarer, the turtle-like Journey Keeper GeoGogo"
                >

                <p class="reward-kicker">
                    THE JOURNEY KEEPER
                </p>

                <h3>
                    New places.<br>
                    Lasting connections.
                </h3>

                <p>
                    Wayfarer carries memories, friendships
                    and stories wherever the next
                    journey takes him.
                </p>

                <p
                    id="wayfarerSaveStatus"
                    role="status"
                ></p>
            `;

            actions.replaceChildren();

            $("wayfarerSaveStatus").textContent = saved
                ? "Wayfarer is saved to your GeoGogo collection."
                : "Wayfarer was revealed, but your collection could not be saved. Please retry before leaving.";

            if (!saved) {
                const retry = document.createElement("button");

                retry.type = "button";
                retry.textContent = "Retry saving reward";

                retry.onclick = () => {
                    if (saveReward()) {
                        $("wayfarerSaveStatus").textContent =
                            "Wayfarer is saved to your GeoGogo collection.";

                        retry.remove();
                    } else {
                        $("wayfarerSaveStatus").textContent =
                            "Saving is still unavailable. Keep this page open and check your browser’s storage settings.";
                    }
                };

                actions.append(retry);
            }

            const collection = document.createElement("button");

            collection.type = "button";
            collection.className = "sun";
            collection.textContent = "View my collection";

            collection.onclick = () => {
                window.location.href =
                    "../index.html#geogogo-collection";
            };

            const back = document.createElement("button");

            back.type = "button";
            back.textContent = "Back to my journal";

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
            // Leave existing reward data untouched if unreadable.
        }

        if (alreadyCollected) {
            showCharacter(true);
            return;
        }

        $("openWayfarerBox").onclick = () => {
            const button = $("openWayfarerBox");

            button.disabled = true;
            button.textContent = "A new journey begins…";

            $("wayfarerBox").classList.add(
                "wayfarer-opening"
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
                "A few steps remain. Read the list " +
                "above the completion button."
            );

            $("finishStatus").scrollIntoView({
                block: "center"
            });

            return;
        }

        state.completed = true;

        persist();
        renderJournal();

        openWayfarerReward();
    };

    /* =====================================================
       TEACHER GUIDE
       ===================================================== */

    $("teacherButton").onclick = () => {
        info(
            "Teacher guide & curriculum links",
            `
                <h3>
                    Learning from your supplied outline
                </h3>

                <p>
                    Push and pull factors; internal and international
                    migration; changes to culture, services and places;
                    geographical presentation through route diagrams
                    and annotated objects. Continuing connections
                    relate to belonging and place.
                    These are links to Rob’s supplied outline,
                    not a verified national-curriculum code mapping.
                </p>

                <h3>
                    A manageable lesson
                </h3>

                <p>
                    Briefing and vocabulary: 5 minutes.
                    Four objects for one person and at least one
                    comparison clue: 8–12 minutes.
                    Reason checks and place change: 5 minutes.
                    Book journal: about 15–20 minutes, flexible.
                    Share and improve: 5 minutes.
                    Students can do a single page, work in pairs,
                    use sentence starters or dictate to a scribe.
                </p>

                <h3>
                    Respectful teaching
                </h3>

                <p>
                    Preview Noor’s conflict-related story before
                    using it. Do not invite disclosure, assign
                    students to represent an ethnicity or ask
                    them to simulate traumatic escape.
                    Students may choose another person at any
                    point and still complete the quest.
                    All characters are fictional individuals,
                    not representative of everyone from a place.
                </p>

                <p>
                    Do not use “refugee” and “migrant” as
                    interchangeable legal categories.
                    Noor’s story is a fictional resettlement
                    sequence, not a lesson on current eligibility
                    or immigration procedures.
                    Other moves also involve constraints;
                    avoid a simple “all voluntary versus all
                    forced” binary.
                </p>

                <h3>
                    References
                </h3>

                <p>
                    <a
                        href="https://www.unhcr.org/teaching-about-refugees"
                        target="_blank"
                        rel="noopener"
                    >
                        UNHCR teaching resources
                    </a>

                    <br>

                    <a
                        href="https://www.unhcr.org/what-is-a-refugee"
                        target="_blank"
                        rel="noopener"
                    >
                        UNHCR: refugees and protection
                    </a>
                </p>

                <p>
                    All photos are AI-generated illustrations.
                    Route diagrams show only story order,
                    not distances or transport connections.
                    This page is not a secured teacher-only area.
                </p>

                <h3>
                    Privacy and completion
                </h3>

                <p>
                    Only local browser progress is saved.
                    No student names or written work are collected.
                    Book checks are self-reported.
                    Optional system speech depends on device
                    voices and may use the browser’s speech service.
                    No microphone is used.
                    No reward character is connected yet.
                </p>
            `
        );
    };

    /* =====================================================
       RESET ONLY QUEST 10
       ===================================================== */

    $("resetButton").onclick = () => {
        const confirmed = window.confirm(
            "Reset only Quest 10’s choices, clues and checks " +
            "on this browser? Other quests and rewards " +
            "will remain unchanged."
        );

        if (!confirmed) {
            return;
        }

        try {
            localStorage.removeItem(key);
        } catch {
            // Reload still works if browser storage is unavailable.
        }

        window.location.reload();
    };

    /* =====================================================
       START
       ===================================================== */

    if (!Object.values(requirements()).every(Boolean)) {
        state.completed = false;
    }

    selectStory(state.selected);
    renderReasons();
    renderJournal();

})();