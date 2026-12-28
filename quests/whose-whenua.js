/* =========================================================
   GEOQUEST 08 — WHOSE WHENUA?
   ========================================================= */

(() => {
    "use strict";

    const $ = id => document.getElementById(id);

    const KEY = "geoquest8-whose-whenua-v1";

    /* =====================================================
       PROPOSAL CARDS
       ===================================================== */

    const proposals = [
        {
            id: "park",
            title: "Adventure park",
            line: "Bring visitors. Look after the place.",
            symbol: "△ A",
            helps:
                "Creates recreation and jobs for guides and local businesses.",
            needs:
                "Suitable trails, safe access, toilets and a plan for busy days.",
            risk:
                "Visitors can disturb wildlife. Trails can wear away soil. More cars can affect nearby homes.",
            choice:
                "Could trails use already-cleared land? Which areas should stay quiet?",
            manage:
                "Keep trails away from sensitive habitats, provide toilets and limit visitor numbers where needed.",
            land: "Medium",
            traffic: "Medium",
            jobs: "Some"
        },
        {
            id: "forestry",
            title: "Timber forestry",
            line: "Grow a resource. Plan for the harvest.",
            symbol: "▥",
            helps:
                "Produces timber for building and supports planting, harvesting and transport jobs.",
            needs:
                "Suitable land, years for trees to grow, and safe truck access.",
            risk:
                "Harvesting can leave soil exposed. Soil and woody debris can reach streams if poorly managed. Trucks bring noise and traffic.",
            choice:
                "Could you use the existing plantation instead of clearing native bush?",
            manage:
                "Keep planted buffers beside streams, manage harvest debris and avoid unstable steep land.",
            land: "High",
            traffic: "High at harvest",
            jobs: "Some"
        },
        {
            id: "quarry",
            title: "Small quarry",
            line: "Find useful stone. Consider the cost.",
            symbol: "◇ Q",
            helps:
                "Provides stone for roads and buildings, and some local jobs.",
            needs:
                "Usable rock, safe access and a suitable route for trucks.",
            risk:
                "Removing rock changes the land. Noise, dust and habitat loss may affect neighbours. Runoff can carry sediment into streams.",
            choice:
                "Where is the rock? How could trucks avoid the existing homes?",
            manage:
                "Set back from homes and streams, control dust and dirty water, and plan how the site will be restored.",
            land: "High",
            traffic: "High",
            jobs: "Some"
        },
        {
            id: "reserve",
            title: "Nature reserve",
            line: "Protect habitats. Plan for ongoing care.",
            symbol: "○ N",
            helps:
                "Protects native habitats and gives people a place to learn and enjoy nature.",
            needs:
                "Funding, pest and weed control, and carefully managed access.",
            risk:
                "Care costs money. Some land will not be available for homes or industry. Poorly placed tracks can still disturb wildlife.",
            choice:
                "Which habitats connect? Where could people visit without causing too much disturbance?",
            manage:
                "Protect linked habitat areas, use suitable tracks and include a realistic ongoing care plan.",
            land: "Depends on area",
            traffic: "Low–medium",
            jobs: "Some"
        },
        {
            id: "homes",
            title: "More homes",
            line: "Make room for people. Think beyond the house.",
            symbol: "□ □",
            helps:
                "Gives more families a place to live and can support local services.",
            needs:
                "Roads, water supply, wastewater services and suitable land.",
            risk:
                "Clearing bush can remove habitats. More traffic affects neighbours. New services cost money. Low ground may also flood.",
            choice:
                "Could homes go near existing roads on already-cleared, suitable land?",
            manage:
                "Protect bush and stream edges, plan services and walking access, and check natural hazards.",
            land: "Medium",
            traffic: "Medium",
            jobs: "Some"
        }
    ];

    /* =====================================================
       LANDSCAPE FEATURES
       ===================================================== */

    const features = [
        {
            id: "open",
            n: 1,
            x: 58,
            y: 56,
            title: "Open valley land",
            text:
                "This area is already cleared. It could suit some new activities, but the stream runs through it.",
            detail:
                "Think about stream edges, access and how much space each proposal needs."
        },
        {
            id: "plantation",
            n: 2,
            x: 25,
            y: 48,
            title: "Existing pine plantation",
            text:
                "These trees were planted in rows for timber. A plantation is not the same as native bush.",
            detail:
                "Using an existing plantation avoids clearing more native bush. Harvesting still needs careful soil and water management."
        },
        {
            id: "rock",
            n: 3,
            x: 82,
            y: 40,
            title: "Rocky outcrop",
            text:
                "There is exposed rock here. A quarry would need useful rock, safe working conditions and truck access.",
            detail:
                "Nearby rock does not automatically make a site suitable. Ask where dust, noise and dirty runoff could go."
        },
        {
            id: "bush",
            n: 4,
            x: 18,
            y: 22,
            title: "Native bush and steep hills",
            text:
                "Native plants provide habitats. Roots help hold soil. The ground here is steep.",
            detail:
                "Clearing steep land can increase erosion. Think about protecting habitat connections and avoiding unstable slopes."
        },
        {
            id: "homes",
            n: 5,
            x: 15,
            y: 80,
            title: "Existing homes and road",
            text:
                "People already live here. The road and bridge connect this community to other places.",
            detail:
                "A proposal may create work but also bring extra trucks, cars or noise. Listen to people who already use the place."
        }
    ];

    /* =====================================================
       FICTIONAL COMMUNITY VIEWPOINTS
       ===================================================== */

    const people = [
        {
            id: "resident",
            role: "A local resident",
            heading: "A good place to live",
            quote:
                "“New jobs could help our families. I also want our children to walk safely and our homes to stay peaceful.”",
            question:
                "How will your plan manage traffic near homes?"
        },
        {
            id: "business",
            role: "A local business owner",
            heading: "Work that lasts",
            quote:
                "“Visitors and useful resources could support local work. We also need to care for the landscape that makes this valley special.”",
            question:
                "Who could gain work, and what would that work depend on?"
        },
        {
            id: "mana",
            role: "A mana whenua community member",
            heading: "A relationship with this place",
            quote:
                "“This place matters to our community. We want to help shape decisions, care for the land and water, and create opportunities for future generations.”",
            question:
                "How would mana whenua help shape and care for the plan?"
        },
        {
            id: "care",
            role: "A stream-care volunteer",
            heading: "Healthy water and habitats",
            quote:
                "“Soil washed into the stream can harm habitats. Development needs a plan to protect water and wildlife, not just a promise.”",
            question:
                "What will stop soil or dirty water reaching the stream?"
        }
    ];

    /* =====================================================
       VOCABULARY
       ===================================================== */

    const words = {
        habitat:
            "A place where a plant or animal lives and finds what it needs.",

        erosion:
            "Soil or rock being worn away and moved by water, wind or ice.",

        runoff:
            "Water flowing over the ground. It can carry soil and other material into streams.",

        "trade-off":
            "Gaining something useful while giving up something else. A plan may help in one way and cause a problem in another.",

        sediment:
            "Small pieces of soil or rock carried by water or wind.",

        kaitiakitanga:
            "Responsibilities and practices of care and guardianship, grounded in Māori relationships with the natural world. Its meaning and practice are place-specific; mana whenua should help shape local learning."
    };

    /* =====================================================
       SAVED PROGRESS
       ===================================================== */

    const blank = () => ({
        shortlist: [],
        explored: [],
        concern: null,
        checks: [],
        completed: false
    });

    let state = blank();
    let storageAvailable = true;

    try {
        const saved = JSON.parse(
            localStorage.getItem(KEY) || "null"
        );

        if (saved && typeof saved === "object") {
            state.shortlist = [
                ...new Set(
                    (
                        Array.isArray(saved.shortlist)
                            ? saved.shortlist
                            : []
                    ).filter(id =>
                        proposals.some(p => p.id === id)
                    )
                )
            ];

            state.explored = [
                ...new Set(
                    (
                        Array.isArray(saved.explored)
                            ? saved.explored
                            : []
                    ).filter(id =>
                        features.some(f => f.id === id)
                    )
                )
            ];

            state.concern = people.some(
                p => p.id === saved.concern
            )
                ? saved.concern
                : null;

            state.checks = [
                ...new Set(
                    (
                        Array.isArray(saved.checks)
                            ? saved.checks
                            : []
                    ).filter(n =>
                        Number.isInteger(n) &&
                        n >= 0 &&
                        n < 4
                    )
                )
            ];

            state.completed = saved.completed === true;
        }
    } catch {
        storageAvailable = false;
    }

    let activeCard = null;
    let flipped = false;
    let selectedFeature = null;
    let toastTimer;

    const cardDialog = $("cardDialog");
    const infoDialog = $("infoDialog");

    let returnFocus = null;

    function persist() {
        try {
            localStorage.setItem(
                KEY,
                JSON.stringify(state)
            );

            storageAvailable = true;
        } catch {
            storageAvailable = false;
        }

        renderSave();
    }

    function renderSave() {
        $("saveStatus").textContent = storageAvailable
            ? "Your shortlist and checklist are saved on this browser. No student account needed."
            : "Storage is unavailable. You can still use the activity; progress will not persist.";
    }

    /* =====================================================
       NOTIFICATIONS
       ===================================================== */

    function toast(text) {
        $("toast").textContent = text;
        $("toast").classList.add("show");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            $("toast").classList.remove("show");
        }, 3000);
    }

    /* =====================================================
       READ ALOUD
       ===================================================== */

    let activeUtterance = null;
    let speechTimer = null;
    let voiceTimer = null;
    let speechGeneration = 0;

    function speechNotice(title, message) {
        const panel = $("speechPanel");

        const host =
            document.querySelector(
                "dialog[open] .dialog-shell"
            ) || document.body;

        if (panel.parentElement !== host) {
            host.append(panel);
        }

        panel.hidden = false;

        $("speechTitle").textContent = title;
        $("speechStatus").textContent = message;
    }

    function stopSpeech() {
        speechGeneration++;

        clearTimeout(speechTimer);
        clearTimeout(voiceTimer);

        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }

        activeUtterance = null;
    }

    function speak(text) {
        stopSpeech();

        const generation = speechGeneration;

        if (
            !("speechSynthesis" in window) ||
            !("SpeechSynthesisUtterance" in window)
        ) {
            speechNotice(
                "Read-aloud unavailable",
                "This preview does not provide browser speech. Download this HTML and open it directly in Chrome or Edge. The text is always available on screen."
            );

            return;
        }

        const synth = window.speechSynthesis;

        function begin() {
            if (generation !== speechGeneration) return;

            const voices = synth.getVoices();

            const english = voices.filter(v =>
                /^en(?:-|_)/i.test(v.lang)
            );

            const voice =
                english.find(v =>
                    /^en[-_]NZ/i.test(v.lang)
                ) ||
                english.find(v => v.default) ||
                english.find(v => v.localService) ||
                english[0];

            if (!voice) {
                speechNotice(
                    "No English voice available",
                    "This browser returned " +
                        voices.length +
                        " speech voices, but no English voice. Try the downloaded file in Chrome or Edge with an English system voice enabled. This can happen in a preview or remote browser."
                );

                return;
            }

            const utterance =
                new SpeechSynthesisUtterance(text);

            activeUtterance = utterance;

            utterance.voice = voice;
            utterance.lang = voice.lang;
            utterance.rate = 0.9;
            utterance.volume = 1;

            let started = false;

            speechNotice(
                "Starting read-aloud…",
                voice.name + " · " + voice.lang
            );

            utterance.onstart = () => {
                if (generation !== speechGeneration) return;

                started = true;
                clearTimeout(speechTimer);

                speechNotice(
                    "Reading aloud",
                    voice.name +
                        " · If you cannot hear it, check the tab and device volume."
                );
            };

            utterance.onend = () => {
                if (generation !== speechGeneration) return;

                clearTimeout(speechTimer);
                activeUtterance = null;

                speechNotice(
                    "Reading finished",
                    "Select another card or note to listen again."
                );
            };

            utterance.onerror = event => {
                if (generation !== speechGeneration) return;

                clearTimeout(speechTimer);
                activeUtterance = null;

                speechNotice(
                    "Speech did not play",
                    "Browser message: " +
                        (event.error || "unavailable") +
                        ". Try the downloaded file in Chrome or Edge and check sound settings."
                );
            };

            synth.resume();
            synth.speak(utterance);

            speechTimer = setTimeout(() => {
                if (
                    generation !== speechGeneration ||
                    started
                ) {
                    return;
                }

                synth.cancel();
                activeUtterance = null;

                speechNotice(
                    "Read-aloud did not start",
                    "This browser did not begin playback. Try the downloaded HTML in Chrome or Edge. Check that the tab is not muted."
                );
            }, 6500);
        }

        if (synth.getVoices().length) {
            begin();
        } else {
            speechNotice(
                "Loading speech voices…",
                "Waiting briefly for voices from this browser."
            );

            voiceTimer = setTimeout(begin, 1200);
        }
    }

    $("speechStop").onclick = () => {
        stopSpeech();

        speechNotice(
            "Reading stopped",
            "Select Read aloud when you are ready."
        );
    };

    $("speechDismiss").onclick = () => {
        stopSpeech();
        $("speechPanel").hidden = true;
    };

    $("soundButton").onclick = () => {
        speak(
            "Kia ora. Welcome to GeoQuest. If you can hear this, read aloud is ready."
        );
    };

    /* =====================================================
       DIALOGS
       ===================================================== */

    function openDialog(dialog) {
        returnFocus = document.activeElement;
        stopSpeech();
        dialog.showModal();
    }

    function closeDialog(dialog) {
        stopSpeech();
        dialog.close();

        if (returnFocus?.isConnected) {
            returnFocus.focus();
        }
    }

    [cardDialog, infoDialog].forEach(dialog => {
        dialog.querySelector("[data-close]").onclick =
            () => closeDialog(dialog);

        dialog.addEventListener("cancel", () => {
            stopSpeech();
        });

        dialog.addEventListener("click", event => {
            if (event.target !== dialog) return;

            const rect = dialog.getBoundingClientRect();

            if (
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom
            ) {
                closeDialog(dialog);
            }
        });
    });

    function info(
        title,
        body,
        tag = "FIELD GUIDE",
        actions = []
    ) {
        $("infoTitle").textContent = title;
        $("infoTag").textContent = tag;
        $("infoBody").innerHTML = body;
        $("infoActions").replaceChildren();

        for (const [label, action] of actions) {
            const button = document.createElement("button");

            button.className = "gold";
            button.textContent = label;
            button.onclick = action;

            $("infoActions").append(button);
        }

        openDialog(infoDialog);
    }

    /* =====================================================
       PAGE SECTIONS
       ===================================================== */

    function showView(id) {
        if (
            !["explore", "proposals", "people", "book"]
                .includes(id)
        ) {
            return;
        }

        stopSpeech();

        document.querySelectorAll(".view").forEach(view => {
            view.hidden = view.id !== id;
        });

        document.querySelectorAll("[data-view]")
            .forEach(button => {
                if (button.dataset.view === id) {
                    button.setAttribute(
                        "aria-current",
                        "step"
                    );
                } else {
                    button.removeAttribute("aria-current");
                }
            });

        if (id === "book") renderBook();

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });
    }

    document.querySelectorAll("[data-view]")
        .forEach(button => {
            button.onclick = () => {
                showView(button.dataset.view);
            };
        });

    document.querySelectorAll("[data-go]")
        .forEach(button => {
            button.onclick = () => {
                showView(button.dataset.go);
            };
        });

    /* =====================================================
       LANDSCAPE MARKERS
       ===================================================== */

    function renderFeatures() {
        const area = $("hotspots");
        area.replaceChildren();

        features.forEach(feature => {
            const button = document.createElement("button");

            button.className =
                "hotspot" +
                (
                    state.explored.includes(feature.id)
                        ? " visited"
                        : ""
                ) +
                (
                    selectedFeature === feature.id
                        ? " active"
                        : ""
                );

            button.style.left = feature.x + "%";
            button.style.top = feature.y + "%";
            button.textContent = feature.n;

            button.setAttribute(
                "aria-label",
                `Explore ${feature.title}`
            );

            button.setAttribute(
                "aria-pressed",
                String(selectedFeature === feature.id)
            );

            button.onclick = () => {
                selectedFeature = feature.id;

                if (!state.explored.includes(feature.id)) {
                    state.explored.push(feature.id);
                }

                $("featureTitle").textContent =
                    feature.title;

                $("featureText").textContent =
                    feature.text;

                $("featureDetail").innerHTML = `
                    <span class="tiny">
                        EVIDENCE FOR YOUR PLAN
                    </span>
                    <p></p>
                `;

                $("featureDetail").querySelector("p")
                    .textContent = feature.detail;

                persist();
                renderFeatures();
            };

            area.append(button);
        });

        $("exploredCount").textContent =
            `${state.explored.length} of 5 places explored`;
    }

    $("featureRead").onclick = () => {
        speak(
            $("featureTitle").textContent +
            ". " +
            $("featureText").textContent +
            ". " +
            $("featureDetail").textContent
        );
    };

    document.querySelectorAll("[data-word]")
        .forEach(button => {
            button.onclick = () => {
                info(
                    button.textContent,
                    `<p>${words[button.dataset.word]}</p>`,
                    "WORD TOOLKIT"
                );
            };
        });

    /* =====================================================
       PROPOSAL TILES
       ===================================================== */

    function tile(proposal, large = false) {
        const button = document.createElement("button");

        const selected =
            state.shortlist.includes(proposal.id);

        button.className =
            "proposal-tile" + (selected ? " selected" : "");

        button.setAttribute(
            "aria-label",
            `Open ${proposal.title} proposal card`
        );

        button.innerHTML = `
            <div
                class="proposal-art ${proposal.id}"
                aria-hidden="true"
            ></div>

            <div class="tile-copy">

                <strong>${proposal.title}</strong>

                ${large ? `<p>${proposal.line}</p>` : ""}

                <small
                    class="${selected ? "selected-label" : ""}"
                >
                    ${
                        selected
                            ? "✓ Shortlisted"
                            : "Open proposal card"
                    }
                </small>

            </div>
        `;

        button.onclick = () => openCard(proposal.id);

        return button;
    }

    function renderProposals() {
        ["proposalStrip", "proposalGrid"].forEach(
            (id, index) => {
                $(id).replaceChildren(
                    ...proposals.slice(0, 4).map(
                        proposal => tile(proposal, !!index)
                    )
                );
            }
        );

        $("shortlistCount").textContent =
            `${state.shortlist.length} proposal` +
            (state.shortlist.length === 1 ? "" : "s") +
            " shortlisted";

        $("homeCard").textContent =
            state.shortlist.includes("homes")
                ? "Housing shortlisted · open card"
                : "Open housing card";
    }

    /* =====================================================
       FLIPPING COLLECTIBLE CARDS
       ===================================================== */

    function openCard(id) {
        activeCard = proposals.find(
            proposal => proposal.id === id
        );

        if (!activeCard) return;

        flipped = false;

        const proposal = activeCard;

        cardDialog.dataset.theme = proposal.id;

        const serial = String(
            proposals.indexOf(proposal) + 1
        ).padStart(2, "0");

        $("cardTitle").textContent = proposal.title;

        const stats = `
            <div class="card-stats">

                <div>
                    <span>LAND CHANGE</span>
                    <strong>${proposal.land}</strong>
                </div>

                <div>
                    <span>ROAD TRAFFIC</span>
                    <strong>${proposal.traffic}</strong>
                </div>

                <div>
                    <span>LOCAL JOBS</span>
                    <strong>${proposal.jobs}</strong>
                </div>

            </div>
        `;

        $("cardFront").innerHTML = `
            <div
                class="proposal-art ${proposal.id}"
                aria-hidden="true"
            ></div>

            <div class="collector-top">
                <span>GEOQUEST / FIELD DECK</span>
                <b>${serial}</b>
            </div>

            <div class="front-label">

                <span class="card-category">
                    LAND-USE PROPOSAL
                </span>

                <h3>${proposal.title}</h3>

                <p>${proposal.line}</p>

                ${stats}

                <span class="flip-cue">
                    TURN OVER · DISCOVER THE TRADE-OFF
                </span>

            </div>
        `;

        const facts = [
            ["Helps", proposal.helps],
            ["Needs", proposal.needs],
            ["Watch out", proposal.risk],
            ["Your decision", proposal.choice]
        ];

        $("cardBack").innerHTML = `
            <div class="back-banner">

                <div
                    class="proposal-art ${proposal.id}"
                    aria-hidden="true"
                ></div>

                <span>THE FIELD REPORT</span>
                <h3>${proposal.title}</h3>

            </div>

            <div class="back-facts">

                ${facts.map(([title, text], index) => `
                    <div class="fact-row fact-${index}">

                        <span
                            class="fact-icon"
                            aria-hidden="true"
                        >
                            ${["+", "⌖", "!", "?"][index]}
                        </span>

                        <div>
                            <span class="tiny">
                                ${title}
                            </span>
                            <p>${text}</p>
                        </div>

                    </div>
                `).join("")}

            </div>

            <div class="back-footer">
                NO PERFECT ANSWER. MAKE A STRONG CASE.
            </div>
        `;

        syncFlip();
        syncChoose();
        openDialog(cardDialog);
    }

    function syncFlip() {
        $("flipCard").classList.toggle(
            "flipped",
            flipped
        );

        $("cardFront").inert = flipped;
        $("cardBack").inert = !flipped;

        $("cardFront").setAttribute(
            "aria-hidden",
            String(flipped)
        );

        $("cardBack").setAttribute(
            "aria-hidden",
            String(!flipped)
        );

        $("flipButton").textContent = flipped
            ? "Show the artwork"
            : "Flip to the facts";

        $("flipButton").setAttribute(
            "aria-pressed",
            String(flipped)
        );
    }

    function syncChoose() {
        const chosen =
            state.shortlist.includes(activeCard?.id);

        $("chooseCard").textContent = chosen
            ? "Remove from shortlist"
            : "Add to shortlist";

        $("chooseCard").setAttribute(
            "aria-pressed",
            String(chosen)
        );
    }

    $("flipButton").onclick = () => {
        flipped = !flipped;
        syncFlip();
    };

    $("readCard").onclick = () => {
        if (!activeCard) return;

        const proposal = activeCard;

        speak(
            `${proposal.title}. ` +
            `Helps: ${proposal.helps} ` +
            `Needs: ${proposal.needs} ` +
            `Watch out: ${proposal.risk} ` +
            `Your choice: ${proposal.choice}`
        );
    };

    $("chooseCard").onclick = () => {
        if (!activeCard) return;

        const id = activeCard.id;

        if (state.shortlist.includes(id)) {
            state.shortlist =
                state.shortlist.filter(item => item !== id);

            toast("Removed from your shortlist.");
        } else {
            state.shortlist.push(id);

            toast(
                state.shortlist.length === 2
                    ? "Two choices ready. You can add more or hear the people."
                    : "Added to your shortlist."
            );
        }

        state.completed = false;

        persist();
        syncChoose();
        renderProposals();
        renderBook();
    };

    $("homeCard").onclick = () => openCard("homes");

    /* =====================================================
       COMPARE SHORTLIST
       ===================================================== */

    $("compareButton").onclick = () => {
        const selected = proposals.filter(
            proposal => state.shortlist.includes(proposal.id)
        );

        if (!selected.length) {
            toast(
                "Open a card and add an idea to your shortlist first."
            );

            return;
        }

        info(
            "Can your choices work together?",
            `
                <div class="compare-grid">

                    ${selected.map(proposal => `
                        <div class="compare-item">

                            <strong>${proposal.title}</strong>

                            <p>
                                <b>Benefit:</b>
                                ${proposal.helps}
                            </p>

                            <p>
                                <b>Concern:</b>
                                ${proposal.risk}
                            </p>

                            <p>
                                <b>A possible response:</b>
                                ${proposal.manage}
                            </p>

                        </div>
                    `).join("")}

                </div>

                <div class="note-box">
                    <p>
                        Think about neighbours. Could quarry
                        trucks affect park visitors? Could
                        forestry runoff affect a reserve?
                        Extra ideas need extra explanations.
                    </p>
                </div>
            `,
            "COMPARE YOUR SHORTLIST",
            [
                ["Hear the people", () => {
                    closeDialog(infoDialog);
                    showView("people");
                }]
            ]
        );
    };

    /* =====================================================
       COMMUNITY CARDS
       ===================================================== */

    function renderPeople() {
        $("peopleGrid").replaceChildren();

        people.forEach(person => {
            const element =
                document.createElement("article");

            const selected = state.concern === person.id;

            element.className =
                "person-card" + (selected ? " selected" : "");

            element.innerHTML = `
                <p class="eyebrow">
                    ${person.role}
                </p>

                <h3>${person.heading}</h3>

                <blockquote>
                    ${person.quote}
                </blockquote>

                <p class="question">
                    ${person.question}
                </p>

                <div class="info-actions">

                    <button class="quiet read">
                        Read aloud
                    </button>

                    <button
                        class="quiet pick"
                        aria-pressed="${selected}"
                    >
                        ${
                            selected
                                ? "✓ Responding to this concern"
                                : "Respond to this concern"
                        }
                    </button>

                </div>
            `;

            element.querySelector(".read").onclick = () => {
                speak(
                    `${person.role}. ` +
                    `${person.quote} ` +
                    person.question
                );
            };

            element.querySelector(".pick").onclick = () => {
                state.concern =
                    state.concern === person.id
                        ? null
                        : person.id;

                state.completed = false;

                persist();
                renderPeople();
                renderBook();
            };

            $("peopleGrid").append(element);
        });
    }

    /* =====================================================
       SIMPLE OUTLINE MAP
       ===================================================== */

    function outlineMap({ grid = true } = {}) {
        return `
            <svg
                class="schematic"
                viewBox="0 0 720 540"
                role="img"
                aria-label="Kōwhai Valley blank planning map. Existing bush upper left, plantation left center, stream through the middle, rock outcrop right, road and homes below. Not to scale."
                xmlns="http://www.w3.org/2000/svg"
            >

                <rect
                    width="720"
                    height="540"
                    fill="#f5f1df"
                />

                <path
                    d="M0 0H720V115Q610 73 550 145Q480 99 400 150Q310 75 250 140Q130 60 0 160Z"
                    fill="#e0e6ca"
                />

                <path
                    d="M25 35Q90 0 200 44Q260 68 230 140Q250 211 170 213Q63 229 28 170Q0 110 25 35Z"
                    fill="#91b77c"
                    stroke="#446b46"
                    stroke-width="3"
                />

                <text
                    x="73"
                    y="98"
                    font-size="21"
                    fill="#25472f"
                >Native bush</text>

                <text
                    x="75"
                    y="126"
                    font-size="17"
                    fill="#25472f"
                >Steep hills</text>

                <rect
                    x="65"
                    y="248"
                    width="175"
                    height="110"
                    rx="12"
                    fill="#c4d3a0"
                    stroke="#668456"
                    stroke-width="2"
                />

                ${[85, 115, 145, 175, 205].map(x =>
                    [269, 300].map(y => `
                        <path
                            d="M${x} ${y - 11}l-9 18h18Z"
                            fill="#4c7952"
                        />
                    `).join("")
                ).join("")}

                <text
                    x="85"
                    y="340"
                    font-size="18"
                    fill="#28462e"
                >Pine plantation</text>

                <path
                    d="M380 -10Q330 60 390 112T365 218T395 320T350 430T375 550"
                    fill="none"
                    stroke="#559eb4"
                    stroke-width="17"
                />

                <text
                    x="406"
                    y="247"
                    fill="#2b697e"
                    font-size="19"
                >Stream</text>

                <path
                    d="M525 145l32-45 38 22 22 54-26 36-58-7Z M590 202l24-46 39 27 14 35-36 24Z"
                    fill="#c4c6bd"
                    stroke="#6f756c"
                    stroke-width="3"
                />

                <path
                    d="M557 100l11 65 23 47M614 156l-2 53"
                    fill="none"
                    stroke="#93978c"
                    stroke-width="2"
                />

                <text
                    x="510"
                    y="277"
                    font-size="19"
                    fill="#4b5148"
                >Rock outcrop</text>

                <path
                    d="M-10 460Q160 375 260 420Q330 450 390 421Q500 363 735 400"
                    fill="none"
                    stroke="#727772"
                    stroke-width="16"
                />

                <path
                    d="M-10 460Q160 375 260 420Q330 450 390 421Q500 363 735 400"
                    fill="none"
                    stroke="#f9f6e8"
                    stroke-width="2"
                    stroke-dasharray="12 9"
                />

                <path
                    d="M338 433l47-11M340 448l49-12"
                    stroke="#3c4848"
                    stroke-width="5"
                />

                ${[
                    [100, 451],
                    [145, 470],
                    [195, 450]
                ].map(([x, y]) => `
                    <rect
                        x="${x}"
                        y="${y}"
                        width="20"
                        height="18"
                        fill="#f7f3e7"
                        stroke="#5a5544"
                        stroke-width="3"
                    />
                `).join("")}

                <text
                    x="86"
                    y="513"
                    font-size="18"
                    fill="#344c43"
                >Existing homes</text>

                <text
                    x="489"
                    y="432"
                    font-size="18"
                    fill="#344c43"
                >Existing road</text>

                <path
                    d="M670 76V29l-10 16m10-16 10 16"
                    fill="none"
                    stroke="#23493e"
                    stroke-width="3"
                />

                <text
                    x="662"
                    y="21"
                    font-size="19"
                    fill="#23493e"
                >N</text>

                ${
                    grid
                        ? `
                            <g
                                class="guide-lines"
                                stroke="#8a8b7b"
                                stroke-dasharray="7 8"
                                opacity=".55"
                            >
                                <path
                                    d="M360 0V540M0 270H720"
                                />
                            </g>
                        `
                        : ""
                }

            </svg>
        `;
    }

    /* =====================================================
       ILLUSTRATED MAP AND DRAWING CONTROLS
       ===================================================== */

    let guides = true;
    let mapMode = "illustrated";

    function baseMap({ grid = true } = {}) {
        if (mapMode === "outline") {
            return outlineMap({ grid });
        }

        return `
            <svg
                class="schematic illustrated-map"
                viewBox="0 0 720 540"
                role="img"
                aria-label="Illustrated top-down drawing reference of Kōwhai Valley. Bush on upper-left hills, plantation left, stream through the middle, rocky ridge right and existing road and homes below. Not to scale."
                xmlns="http://www.w3.org/2000/svg"
            >

                <image
                    href="../images/whose-whenua/drawing-map.png"
                    width="720"
                    height="540"
                    preserveAspectRatio="xMidYMid slice"
                />

                <g
                    class="map-labels"
                    font-family="system-ui,sans-serif"
                    font-size="16"
                    font-weight="600"
                    fill="#173f3e"
                    stroke="#fffdf3"
                    stroke-width="5"
                    paint-order="stroke"
                >
                    <text x="58" y="97">
                        Native bush
                    </text>

                    <text
                        x="61"
                        y="121"
                        font-size="13"
                    >
                        Steep hills
                    </text>

                    <text x="66" y="333">
                        Pine plantation
                    </text>

                    <text x="503" y="221">
                        Rocky ridge
                    </text>

                    <text x="361" y="294">
                        Stream
                    </text>

                    <text x="467" y="456">
                        Existing road
                    </text>

                    <text x="67" y="509">
                        Existing homes
                    </text>
                </g>

                <g
                    transform="translate(674 32)"
                    stroke="#193d36"
                    fill="none"
                    stroke-width="3"
                >
                    <path d="M0 48V10L-9 25M0 10L9 25"/>
                </g>

                <text
                    x="668"
                    y="28"
                    font-size="17"
                    font-family="system-ui"
                    fill="#193d36"
                    stroke="#fffdf3"
                    stroke-width="3"
                    paint-order="stroke"
                >N</text>

                ${
                    grid
                        ? `
                            <g
                                class="guide-lines"
                                stroke="#fffdf3"
                                stroke-width="3"
                                stroke-dasharray="8 7"
                                opacity=".8"
                            >
                                <path
                                    d="M360 0V540M0 270H720"
                                />
                            </g>
                        `
                        : ""
                }

            </svg>
        `;
    }

    function refreshMaps() {
        $("bookMap").innerHTML = baseMap({
            grid: guides
        });

        $("simpleOverlay").innerHTML = baseMap({
            grid: guides
        });

        $("illustratedMode").setAttribute(
            "aria-pressed",
            String(mapMode === "illustrated")
        );

        $("outlineMode").setAttribute(
            "aria-pressed",
            String(mapMode === "outline")
        );
    }

    $("illustratedMode").onclick = () => {
        mapMode = "illustrated";
        refreshMaps();
    };

    $("outlineMode").onclick = () => {
        mapMode = "outline";
        refreshMaps();
    };

    $("bookMap").innerHTML = baseMap();
    $("simpleOverlay").innerHTML = baseMap();

    $("drawToggle").onclick = () => {
        const showing = $("simpleOverlay").hidden;

        $("simpleOverlay").hidden = !showing;
        $("hotspots").hidden = showing;

        $("drawToggle").textContent = showing
            ? "Back to landscape"
            : "Simple map to copy";

        $("drawToggle").setAttribute(
            "aria-pressed",
            String(showing)
        );
    };

    $("gridToggle").onclick = () => {
        guides = !guides;

        refreshMaps();

        $("gridToggle").textContent = guides
            ? "Hide guide lines"
            : "Show guide lines";

        $("gridToggle").setAttribute(
            "aria-pressed",
            String(guides)
        );
    };

    /* =====================================================
       BOOKWORK STEPS
       ===================================================== */

    const steps = [
        {
            title: "Copy the simple map",
            body:
                "Use half a page or a full page. Copy one guide section at a time. Keep the stream, road, homes, bush, plantation and rock outcrop. Add a title and north arrow. No realistic trees or shading needed.",
            check:
                "My base map has the existing features, a title and north arrow."
        },
        {
            title: "Add at least two proposals",
            body:
                "Draw easy symbols where you think your choices could work. Make a key that explains the symbols. Use the site evidence: a quarry needs rock; trucks need road access. Your placement is your decision.",
            check:
                "I added at least two choices and a key."
        },
        {
            title: "Explain each choice",
            body:
                "For EACH proposal, write one benefit, one possible problem and one way to reduce the problem. Add three “Here because…” arrows across your map to explain locations. Respond to one community concern.",
            check:
                "Each choice has a benefit, problem and response. I explained locations and a community concern."
        },
        {
            title: "Challenge and improve",
            body:
                "Swap with a partner. Ask: “Who benefits? Who might disagree? What could go wrong?” Make one improvement in a different colour and explain why. Working alone? Read your plan from a community member’s viewpoint and make an improvement.",
            check:
                "I improved one part of my plan and explained why."
        }
    ];

    $("bookSteps").innerHTML = steps.map(
        (step, index) => `
            <details
                class="book-step"
                ${index === 0 ? "open" : ""}
            >

                <summary>
                    <span class="step-num">
                        ${index + 1}
                    </span>
                    ${step.title}
                </summary>

                <div class="step-content">

                    <p>${step.body}</p>

                    <label>
                        <input
                            type="checkbox"
                            data-check="${index}"
                        >
                        ${step.check}
                    </label>

                </div>

            </details>
        `
    ).join("");

    document.querySelectorAll("[data-check]")
        .forEach(checkbox => {
            checkbox.onchange = () => {
                const index =
                    Number(checkbox.dataset.check);

                state.checks = checkbox.checked
                    ? [...new Set([...state.checks, index])]
                    : state.checks.filter(
                        item => item !== index
                    );

                state.completed = false;

                persist();
                renderBook();

                if (checkbox.checked) {
                    const next = checkbox
                        .closest("details")
                        .nextElementSibling;

                    if (next?.tagName === "DETAILS") {
                        next.open = true;
                    }
                }
            };
        });

    function renderBook() {
        document.querySelectorAll("[data-check]")
            .forEach(checkbox => {
                checkbox.checked =
                    state.checks.includes(
                        Number(checkbox.dataset.check)
                    );
            });

        const selected = proposals.filter(
            proposal => state.shortlist.includes(proposal.id)
        );

        const person = people.find(
            item => item.id === state.concern
        );

        $("shortlistSummary").innerHTML = `
            <span class="tiny">
                YOUR SHORTLIST
            </span>

            <p>
                ${
                    selected.length
                        ? selected.map(proposal => `
                            <strong>
                                ${proposal.symbol}
                                ${proposal.title}
                            </strong>
                        `).join(" · ")
                        : "No ideas shortlisted yet. You can return to the cards at any time."
                }
            </p>

            <p>
                ${
                    person
                        ? `Community concern: ${person.question}`
                        : "Choose a community concern in “Hear the people”."
                }
            </p>
        `;

        $("completionStatus").textContent =
            state.completed
                ? "Activity checked. Your teacher will review the reasoning in your book."
                : `${state.checks.length} of 4 book steps checked. These are your own checks, not an automatic mark.`;
    }

    /* =====================================================
       PRINT MAP
       ===================================================== */

    $("printMap").onclick = () => {
        let print = document.getElementById("printArea");

        if (!print) {
            print = document.createElement("section");
            print.id = "printArea";
            print.className = "print-only";

            document.body.append(print);
        }

        print.innerHTML = `
            <h1>
                Kōwhai Valley — my land-use plan
            </h1>

            <p>
                Name: _____________________
                &nbsp;
                Date: ______________
            </p>

            ${baseMap({ grid: guides })}

            <p>
                Schematic map — not to scale.
                Keep existing features.
                Draw your proposals and add a key.
            </p>

            <p>
                My key:
                __________________________________________________
            </p>

            <p>
                Here because:
                _____________________________________________
            </p>
        `;

        document.body.classList.add("print-map");

        window.print();
    };

    window.addEventListener("afterprint", () => {
        document.body.classList.remove("print-map");
    });

    /* =====================================================
       DIFFERENT-LOCATION EXAMPLE
       ===================================================== */

    $("exampleButton").onclick = () => {
        info(
            "An example — not your solution",
            `
                <div class="example-sheet">

                    <p class="example-label">
                        DIFFERENT FICTIONAL PLACE · FERN HEAD
                    </p>

                    <h3>
                        Small visitor hub + habitat link
                    </h3>

                    <svg
                        class="schematic"
                        viewBox="0 0 600 260"
                        role="img"
                        aria-label="Example map for a different coastal place: bay to left, bush upper right, existing road below and a small visitor hub beside the road."
                        xmlns="http://www.w3.org/2000/svg"
                    >

                        <rect
                            width="600"
                            height="260"
                            fill="#efe9d3"
                        />

                        <path
                            d="M0 0H170Q90 90 175 155Q205 200 125 260H0Z"
                            fill="#9bc7d3"
                        />

                        <path
                            d="M370 15Q470-10 560 50V125Q430 160 360 80Z"
                            fill="#93b980"
                            stroke="#446b46"
                            stroke-width="3"
                        />

                        <path
                            d="M180 250Q270 170 390 200T610 210"
                            fill="none"
                            stroke="#79827c"
                            stroke-width="12"
                        />

                        <rect
                            x="270"
                            y="152"
                            width="44"
                            height="34"
                            fill="#e0ae61"
                            stroke="#674b2b"
                            stroke-width="3"
                        />

                        <text
                            x="284"
                            y="177"
                            font-size="22"
                        >A</text>

                        <path
                            d="M361 75Q330 95 336 151"
                            fill="none"
                            stroke="#40956b"
                            stroke-width="8"
                            stroke-dasharray="8 5"
                        />

                        <text
                            x="30"
                            y="100"
                            font-size="20"
                        >Bay</text>

                        <text
                            x="401"
                            y="68"
                            font-size="20"
                        >Bush</text>

                        <text
                            x="205"
                            y="135"
                            font-size="18"
                        >Visitor hub</text>

                        <text
                            x="398"
                            y="244"
                            font-size="18"
                        >Existing road</text>

                        <path
                            d="M558 190v-40l-7 12m7-12 7 12"
                            stroke="#23493e"
                            fill="none"
                            stroke-width="3"
                        />

                        <text
                            x="551"
                            y="143"
                            font-size="17"
                        >N</text>

                    </svg>

                    <p>
                        <b>Key:</b>
                        A = visitor hub ·
                        green dots = habitat link ·
                        grey line = road.
                    </p>

                    <p>
                        <b>Here because:</b>
                        The hub is beside the existing road,
                        on already-cleared land.
                    </p>

                    <p>
                        <b>Benefit:</b>
                        Visitors could support local guiding jobs.
                    </p>

                    <p>
                        <b>Problem:</b>
                        Too many visitors could disturb wildlife.
                    </p>

                    <p>
                        <b>Response:</b>
                        Keep visitor tracks away from nesting areas.
                    </p>

                    <p>
                        <b>Reserve trade-off:</b>
                        The habitat link needs ongoing care and
                        funding; it cannot also be used for buildings.
                    </p>

                    <p>
                        <b>Community concern:</b>
                        Residents want safe access.
                        Add a separated walking route.
                    </p>

                    <div class="example-note">

                        <b>Partner asks:</b>
                        Where will visitors leave their cars?

                        <br>

                        <b>Improvement:</b>
                        Add a small parking area beside the hub,
                        away from the bush.

                    </div>

                </div>

                <p style="margin-top:1rem">
                    Use the structure, not the solution.
                    Your valley has different features.
                    Your full plan needs a benefit, problem
                    and response for each choice.
                </p>
            `,
            "BOOKWORK EXAMPLE"
        );
    };

    /* =====================================================
       REVIEW QUESTIONS
       ===================================================== */

    const questions = [
        {
            q:
                "Why might a resident and a business owner prefer different plans?",
            answers: [
                "They may have different needs and concerns.",
                "One of them must be wrong.",
                "The landscape does not matter."
            ],
            correct: 0,
            feedback:
                "People can value the same place but weigh benefits and problems differently."
        },
        {
            q:
                "What could happen when soil is left bare on a steep slope?",
            answers: [
                "It always becomes safer.",
                "Rain can wash soil into the stream.",
                "The stream stops flowing."
            ],
            correct: 1,
            feedback:
                "Removing vegetation can increase erosion. Soil carried into water can affect habitats."
        },
        {
            q:
                "What makes a stronger plan?",
            answers: [
                "Choosing the idea with the nicest picture.",
                "Adding everything without explaining it.",
                "Using site evidence and responding to a real concern."
            ],
            correct: 2,
            feedback:
                "A strong plan explains locations, benefits, problems and sensible responses."
        }
    ];

    $("reviewButton").onclick = () => {
        info(
            "Check your thinking",
            `
                <p>
                    These questions check ideas, not which
                    proposal you chose. Your book shows
                    the reasoning.
                </p>

                ${questions.map((question, index) => `
                    <section class="check-question">

                        <h3>${question.q}</h3>

                        <div class="answer-buttons">

                            ${question.answers.map(
                                (answer, answerIndex) => `
                                    <button
                                        data-answer="${index}:${answerIndex}"
                                    >
                                        ${answer}
                                    </button>
                                `
                            ).join("")}

                        </div>

                        <p
                            class="answer-feedback"
                            id="feedback${index}"
                            role="status"
                        ></p>

                    </section>
                `).join("")}

                <p
                    id="reviewMessage"
                    role="status"
                ></p>
            `,
            "QUICK REVIEW",
            [
                ["Finish my review", finishReview]
            ]
        );

        const correct = new Set();

        infoDialog.dataset.correct = "0";

        infoDialog.querySelectorAll("[data-answer]")
            .forEach(button => {
                button.onclick = () => {
                    const [index, answerIndex] =
                        button.dataset.answer
                            .split(":")
                            .map(Number);

                    if (correct.has(index)) return;

                    if (
                        answerIndex ===
                        questions[index].correct
                    ) {
                        button.classList.add("correct");

                        correct.add(index);

                        infoDialog.dataset.correct =
                            String(correct.size);

                        button.parentElement
                            .querySelectorAll("button")
                            .forEach(item => {
                                item.disabled = true;
                            });

                        $("feedback" + index).textContent =
                            "Correct. " +
                            questions[index].feedback;
                    } else {
                        button.classList.add("wrong");

                        $("feedback" + index).textContent =
                            "Not quite. Try another answer.";
                    }
                };
            });
    };

    /* =====================================================
       QUEST 08 — LANDSHAPER REWARD
       ===================================================== */

    function openLandshaperReward() {
        if (!state.completed) return;

        const rewardId = "landshaper";
        const storageKey = "geoQuestRewards";

        function readRewards() {
            const rewards = JSON.parse(
                localStorage.getItem(storageKey) || "[]"
            );

            if (!Array.isArray(rewards)) {
                throw new Error(
                    "The saved collection could not be read."
                );
            }

            return rewards;
        }

        function saveReward() {
            try {
                const rewards = readRewards();

                if (!rewards.includes(rewardId)) {
                    rewards.push(rewardId);
                }

                localStorage.setItem(
                    storageKey,
                    JSON.stringify(rewards)
                );

                return true;
            } catch (error) {
                console.warn(
                    "Landshaper could not be saved.",
                    error
                );

                return false;
            }
        }

        let alreadyCollected = false;

        try {
            alreadyCollected =
                readRewards().includes(rewardId);
        } catch {
            // The reveal still works if storage is unavailable.
        }

        function showCharacter(saved) {
            $("infoTag").textContent =
                "QUEST 08 · GEOGOGO UNLOCKED";

            $("infoTitle").textContent =
                "Landshaper";

            $("landshaperStage").innerHTML = `
                <img
                    class="landshaper-reveal"
                    src="../images/rewards/reward-landshaper.png"
                    alt="Landshaper, a powerful little creature carrying timber and a living sapling"
                >

                <h3>Build wisely. Care for the land.</h3>

                <p>
                    You explored the choices, considered
                    different viewpoints and completed
                    your planning challenge.
                </p>

                <p>
                    <strong>
                        Landshaper has joined your
                        expedition team.
                    </strong>
                </p>

                <p
                    id="landshaperSaveMessage"
                    role="status"
                ></p>
            `;

            $("landshaperSaveMessage").textContent =
                saved
                    ? "Saved to your GeoGogo collection on this browser."
                    : "Unlocked! This browser could not save your reward yet.";

            $("infoActions").replaceChildren();

            if (!saved) {
                const retry =
                    document.createElement("button");

                retry.type = "button";
                retry.className = "quiet";
                retry.textContent = "Try saving again";

                retry.onclick = () => {
                    if (saveReward()) {
                        $("landshaperSaveMessage")
                            .textContent =
                            "Saved to your GeoGogo collection on this browser.";

                        retry.remove();
                    } else {
                        $("landshaperSaveMessage")
                            .textContent =
                            "Still unable to save. Check that browser storage is allowed.";
                    }
                };

                $("infoActions").append(retry);
            }

            const collection =
                document.createElement("button");

            collection.type = "button";
            collection.className = "gold";
            collection.textContent = "View my collection";

            collection.onclick = () => {
                window.location.href =
                    "../index.html#geogogo-collection";
            };

            const returnButton =
                document.createElement("button");

            returnButton.type = "button";
            returnButton.className = "quiet";
            returnButton.textContent = "Back to my plan";

            returnButton.onclick = () => {
                closeDialog(infoDialog);
            };

            $("infoActions").append(
                collection,
                returnButton
            );

            collection.focus();
        }

        info(
            "Your Landshaper awaits…",
            `
                <style>
                    .landshaper-stage {
                        text-align: center;
                        padding: 1rem 0;
                    }

                    .landshaper-stage img {
                        display: block;
                        width: min(100%, 350px);
                        height: 310px;
                        object-fit: contain;
                        margin: 0 auto 1.2rem;

                        filter: drop-shadow(
                            0 0 24px rgba(147, 210, 111, .25)
                        );
                    }

                    .landshaper-stage p {
                        max-width: 470px;
                        margin: .8rem auto;
                    }

                    .landshaper-opening {
                        animation:
                            landshaperShake .18s
                            ease-in-out infinite alternate;
                    }

                    .landshaper-reveal {
                        animation:
                            landshaperAppear .7s ease-out both;
                    }

                    @keyframes landshaperShake {
                        from {
                            transform:
                                translateX(-4px)
                                rotate(-2deg);
                        }

                        to {
                            transform:
                                translateX(4px)
                                rotate(2deg);
                        }
                    }

                    @keyframes landshaperAppear {
                        from {
                            opacity: 0;
                            transform:
                                translateY(24px)
                                scale(.75);
                        }

                        to {
                            opacity: 1;
                            transform:
                                translateY(0)
                                scale(1);
                        }
                    }

                    @media (prefers-reduced-motion: reduce) {
                        .landshaper-opening,
                        .landshaper-reveal {
                            animation: none;
                        }
                    }
                </style>

                <div
                    class="landshaper-stage"
                    id="landshaperStage"
                >
                    <img
                        id="landshaperBox"
                        src="../images/rewards/landshaper-reward-box.png"
                        alt="A stone reward box wrapped in roots with a glowing green lid"
                    >

                    <p>
                        Your plan is complete.
                        Your review is passed.
                    </p>

                    <p>
                        <strong>
                            Something powerful is waiting inside.
                        </strong>
                    </p>
                </div>
            `,
            "QUEST 08 COMPLETE",
            [
                ["Open my reward", () => {
                    const stage =
                        $("landshaperStage");

                    const button =
                        $("infoActions")
                            .querySelector("button");

                    button.disabled = true;
                    button.textContent = "Opening…";

                    $("landshaperBox").classList.add(
                        "landshaper-opening"
                    );

                    window.setTimeout(() => {
                        // Do not reveal into a different
                        // screen if this dialog was closed.
                        if (
                            !infoDialog.open ||
                            !stage.isConnected
                        ) {
                            return;
                        }

                        showCharacter(saveReward());
                    }, 1200);
                }]
            ]
        );

        if (alreadyCollected) {
            showCharacter(true);
        }
    }


    function finishReview() {
        const reasons = [];

        if (Number(infoDialog.dataset.correct) !== 3) {
            reasons.push(
                "answer all three review questions"
            );
        }

        if (state.shortlist.length < 2) {
            reasons.push(
                "shortlist at least two proposals"
            );
        }

        if (!state.concern) {
            reasons.push(
                "choose a community concern"
            );
        }

        if (state.checks.length < 4) {
            reasons.push(
                "check your four book steps"
            );
        }

        if (reasons.length) {
            $("reviewMessage").textContent =
                "Before finishing: " +
                reasons.join(", ") +
                ". You can close this panel and return at any time.";

            return;
        }

                state.completed = true;

        persist();
        closeDialog(infoDialog);
        renderBook();

        openLandshaperReward();
    }

    /* =====================================================
       HELP
       ===================================================== */

    $("helpButton").onclick = () => {
        info(
            "Your mission, in four moves",
            `
                <p>
                    <b>Explore:</b>
                    Read the five landscape clues.
                </p>

                <p>
                    <b>Open the cards:</b>
                    Flip them to see the facts.
                    Choose at least two.
                </p>

                <p>
                    <b>Hear the people:</b>
                    Choose one concern to respond to.
                </p>

                <p>
                    <b>Plan in your book:</b>
                    Copy the simple map, add symbols
                    and explain your thinking.
                </p>

                <div class="note-box">
                    <p>
                        You are not building a village in
                        this activity. You are deciding how
                        land could be used. There is no
                        single perfect plan.
                    </p>
                </div>

                <p>
                    Choose more than two proposals if you
                    finish early. Every extra choice needs
                    an explanation.
                </p>
            `,
            "START HERE"
        );
    };

    /* =====================================================
       TEACHER NOTES
       ===================================================== */

    $("teacherButton").onclick = () => {
        info(
            "Teacher field guide",
            `
                <p>
                    <b>Suggested timing:</b>
                    5–7 minutes exploring cards and viewpoints;
                    15–20 minutes bookwork; 3–5 minutes partner
                    feedback and review. Split across sessions
                    if needed.
                </p>

                <h3>
                    Links to your supplied learning outline
                </h3>

                <ul>
                    <li>
                        How people use and modify landscapes
                        through forestry, mining, tourism,
                        settlement and infrastructure.
                    </li>

                    <li>
                        Different perspectives on use and
                        protection of environments.
                    </li>

                    <li>
                        Human activity, habitat loss
                        and soil erosion.
                    </li>

                    <li>
                        Map keys, symbols and compass direction,
                        revisited through a simple planning map.
                    </li>
                </ul>

                <p>
                    <b>Progression from Quest 7:</b>
                    Move beyond settlement location and
                    flood safety to competing land uses,
                    employment, transport, erosion,
                    water quality and ongoing care.
                </p>

                <p>
                    <b>Success:</b>
                    At least two proposals; suitable locations;
                    a key and north arrow; a benefit, concern
                    and response for each proposal; three
                    location annotations; one community concern;
                    one explained improvement.
                </p>

                <p>
                    <b>Support:</b>
                    Print the blank map, let students use
                    simple symbols, work in pairs, use
                    read-aloud and sentence starters.
                    Students needing a reduced task can
                    explain one proposal first, then add
                    the second with support.
                    Assess reasoning, not drawing quality.
                </p>

                <p>
                    <b>Extend:</b>
                    Add proposals; explain conflicts between
                    them; consider who pays for mitigation
                    or ongoing care.
                </p>

                <div class="note-box">
                    <p>
                        <b>Cultural care:</b>
                        Kōwhai Valley and all speakers are
                        fictional. The mana whenua card is
                        not a quotation from a real iwi or
                        hapū and does not describe a specific
                        place or sacred site. Localise this
                        with appropriate mana whenua input
                        and school review. Kaitiakitanga is
                        not simply an environmental score.
                        Explore relationships, authority,
                        participation and ongoing responsibilities.
                    </p>
                </div>

                <p>
                    <b>Limits:</b>
                    Card indicators are qualitative scenario
                    prompts, not measured forecasts.
                    The map is schematic, not to scale.
                    This is not an environmental consent
                    assessment. No personal data is sent;
                    shortlists and checkboxes stay in this
                    browser. Completion is self-reported
                    plus a short review, not teacher marking.
                    No GeoGogo reward is connected yet.
                </p>

                <button
                    id="kaitiakiDefinition"
                    class="quiet"
                >
                    Discuss kaitiakitanga
                </button>
            `,
            "TEACHER NOTES"
        );
    };

    infoDialog.addEventListener("click", event => {
        if (event.target.id === "kaitiakiDefinition") {
            const paragraph =
                document.createElement("p");

            paragraph.textContent = words.kaitiakitanga;

            event.target.replaceWith(paragraph);
        }
    });

    /* =====================================================
       RESET THIS ACTIVITY ONLY
       ===================================================== */

    $("resetButton").onclick = () => {
        info(
            "Start a fresh plan?",
            `
                <p>
                    This clears this activity’s shortlist,
                    explored places and checklist on this
                    browser. It does not affect other
                    GeoQuest games or rewards.
                </p>
            `,
            "RESET ACTIVITY",
            [
                ["Keep my plan", () => {
                    closeDialog(infoDialog);
                }],

                ["Reset Quest 8", () => {
                    state = blank();
                    selectedFeature = null;

                    persist();
                    renderAll();

                    $("featureTitle").textContent =
                        "Every place has a story.";

                    $("featureText").textContent =
                        "Select a marker on the landscape to find useful evidence for your plan.";

                    $("featureDetail").innerHTML = `
                        <span class="tiny">
                            THINK ABOUT
                        </span>

                        <p>
                            Who gains jobs?
                            What happens to wildlife?
                            How will the land change?
                        </p>
                    `;

                    closeDialog(infoDialog);
                    showView("explore");

                    toast(
                        "Quest 8 reset. Other quests are unchanged."
                    );
                }]
            ]
        );
    };

    /* =====================================================
       INITIALISE
       ===================================================== */

    function renderAll() {
        renderFeatures();
        renderProposals();
        renderPeople();
        renderBook();
        renderSave();
    }

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) stopSpeech();
    });

    renderAll();
})();

/* =====================================================
   VISIBLE BOOKWORK EXAMPLE
   ===================================================== */

(() => {
    const exampleImage =
        "../images/whose-whenua/bookwork-example.png";

    const style = document.createElement("style");

    style.textContent = `
        .book-example-banner {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1.2rem;
            padding: 1rem 1.2rem;
            margin: 0 0 1.5rem;
            border: 1px solid #efbc62;
            border-radius: 14px;
            background: linear-gradient(
                120deg,
                #203b46,
                #102630
            );
        }

        .book-example-banner img {
            width: 155px;
            height: 100px;
            object-fit: cover;
            border-radius: 8px;
            border: 1px solid #b79961;
        }

        .book-example-banner h2 {
            font-size: 1.3rem;
            margin-bottom: .4rem;
        }

        .book-example-banner p {
            margin: 0;
        }

        #infoDialog.book-example-open {
            width: min(1100px, 94vw);
            max-width: 94vw;
        }

        .large-book-example {
            display: block;
            width: 100%;
            height: auto;
            border-radius: 10px;
            margin: 1rem 0;
        }

        @media (max-width: 760px) {
            .book-example-banner {
                flex-wrap: wrap;
            }

            .book-example-banner img {
                width: 110px;
                height: 75px;
            }

            .book-example-banner > div {
                flex: 1;
                min-width: 160px;
            }

            .book-example-banner > button {
                width: 100%;
            }
        }
    `;

    document.head.append(style);

    const banner = document.createElement("section");

    banner.className = "book-example-banner";

    banner.innerHTML = `
        <img
            src="${exampleImage}"
            alt="Preview of an example geography book plan"
        >

        <div>
            <p class="eyebrow">BEFORE YOU START</p>

            <h2>What should my bookwork look like?</h2>

            <p>
                See a map, key, choices and explanations.
                Then create your own plan.
            </p>
        </div>

        <button
            id="bookExampleTop"
            class="gold"
            type="button"
        >
            See the book example
        </button>
    `;

    document.querySelector(".intro")
        .insertAdjacentElement("afterend", banner);

    function showBookExample() {
        const dialog =
            document.getElementById("infoDialog");

        const previousFocus = document.activeElement;

        document.getElementById("infoTag").textContent =
            "BOOKWORK EXAMPLE";

        document.getElementById("infoTitle").textContent =
            "Your map. Your choices. Your reasons.";

        document.getElementById("infoBody").innerHTML = `
            <p>
                This example uses a different place.
                Follow the structure, but use your own
                valley, choices and explanations.
            </p>

            <a
                href="${exampleImage}"
                target="_blank"
                rel="noopener"
                aria-label="Open the bookwork example full size"
            >
                <img
                    class="large-book-example"
                    src="${exampleImage}"
                    alt="Example bookwork showing a labelled map, north arrow, map key, two proposals, benefits, problems, responses and a partner-inspired improvement."
                >
            </a>

            <p>
                <strong>Click the image to see it full size.</strong>
            </p>

            <div class="note-box">
                <p><strong>Your book needs:</strong></p>

                <ul>
                    <li>A map title, north arrow and key.</li>
                    <li>At least two proposals on your map.</li>
                    <li>Three “Here because…” annotations.</li>
                    <li>
                        A benefit, problem and response
                        for each proposal.
                    </li>
                    <li>
                        One community concern and an
                        improvement to your plan.
                    </li>
                </ul>

                <p>
                    Simple shapes are enough.
                    You are being assessed on your
                    thinking—not your drawing talent.
                </p>
            </div>
        `;

        const actions =
            document.getElementById("infoActions");

        actions.replaceChildren();

        const closeButton =
            document.createElement("button");

        closeButton.type = "button";
        closeButton.className = "gold";
        closeButton.textContent = "Back to my activity";

        closeButton.onclick = () => dialog.close();

        actions.append(closeButton);

        dialog.classList.add("book-example-open");

        dialog.addEventListener(
            "close",
            () => {
                dialog.classList.remove(
                    "book-example-open"
                );

                if (previousFocus?.isConnected) {
                    previousFocus.focus();
                }
            },
            { once: true }
        );

        if (!dialog.open) {
            dialog.showModal();
        }

        closeButton.focus();
    }

    document.getElementById("bookExampleTop").onclick =
        showBookExample;

    document.getElementById("exampleButton").onclick =
        showBookExample;
})();