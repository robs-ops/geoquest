/* ==================================================
   GEOQUEST · RESCUE ROUTE PUZZLE
   VERSION 2 · PART 1 OF 2

   Separate Rotate and Swap modes.
   Preserves the existing quest connection.
   ================================================== */

(() => {
    "use strict";

    const SIZE = 5;
    const START = 20;
    const FINISH = 24;
    const BRIDGE = 7;

    const DX = [0, 1, 0, -1];
    const DY = [-1, 0, 1, 0];
    const OPPOSITE = [2, 3, 0, 1];

    const terrain = {
        2: "river",
        7: "bridge",
        12: "river",
        17: "broken",
        22: "river",
        10: "habitat",
        18: "slope"
    };

    const clues = {
        bridge: {
            title: "Northern bridge",
            short: "Inspected crossing",
            symbol: "▤",
            text:
                "OPEN: engineers inspected this crossing. " +
                "Its road connects the west and east banks. " +
                "Use it to cross the flooded river."
        },

        broken: {
            title: "Damaged bridge",
            short: "Closed crossing",
            symbol: "⚠",
            text:
                "CLOSED: storm damage has weakened the eastern " +
                "bridge. A road through this crossing is unsafe, " +
                "even if its tiles connect."
        },

        habitat: {
            title: "Protected habitat",
            short: "Wildlife corridor",
            symbol: "🌿",
            text:
                "PROTECTED: this vegetation connects wildlife " +
                "habitat. Do not clear a shortcut through it. " +
                "Repair the existing trail network instead."
        },

        slope: {
            title: "Unstable slope",
            short: "Landslide risk",
            symbol: "⛰",
            text:
                "CLOSED: heavy rain has loosened the ground. " +
                "Keep the rescue team off this slope and " +
                "connect a route around it."
        },

        river: {
            title: "Flooded river",
            short: "No crossing",
            symbol: "≋",
            text:
                "Fast water separates the banks. Ordinary " +
                "road tiles cannot cross open water. " +
                "Find the inspected bridge."
        }
    };

    const REQUIRED_CLUES = [
        "bridge",
        "broken",
        "habitat",
        "slope"
    ];

    const solution = [
        20, 15, 16, 11, 6, 7,
        8, 13, 14, 19, 24
    ];

    let active = null;

    function element(tag, className, text) {
        const node = document.createElement(tag);

        if (className) {
            node.className = className;
        }

        if (text !== undefined) {
            node.textContent = text;
        }

        return node;
    }

    function coordinates(index) {
        return {
            x: index % SIZE,
            y: Math.floor(index / SIZE)
        };
    }

    function directionBetween(from, to) {
        const a = coordinates(from);
        const b = coordinates(to);

        return DX.findIndex(
            (dx, direction) =>
                a.x + dx === b.x &&
                a.y + DY[direction] === b.y
        );
    }

    function isBlocked(index) {
        return [
            "river",
            "broken",
            "habitat",
            "slope"
        ].includes(terrain[index]);
    }

    function isFixed(index) {
        return (
            index === START ||
            index === FINISH ||
            index === BRIDGE ||
            isBlocked(index)
        );
    }

    function connections(tile) {
        const base = tile.shape === "straight"
            ? [0, 2]
            : [0, 1];

        return base.map(
            (direction) =>
                (direction + tile.rotation) % 4
        );
    }

    function tileForDirections(directions) {
        for (const shape of ["straight", "corner"]) {
            for (let rotation = 0; rotation < 4; rotation++) {
                const tile = {
                    shape,
                    rotation
                };

                const exits = connections(tile);

                if (
                    directions.every(
                        (direction) =>
                            exits.includes(direction)
                    )
                ) {
                    return tile;
                }
            }
        }

        throw new Error("Invalid road connection.");
    }

    function shuffle(items) {
        const result = [...items];

        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(
                Math.random() * (i + 1)
            );

            [result[i], result[j]] =
                [result[j], result[i]];
        }

        return result;
    }

    function createBoard() {
        const tiles = Array.from(
            { length: 25 },
            () => ({
                shape:
                    Math.random() < 0.5
                        ? "straight"
                        : "corner",
                rotation:
                    Math.floor(Math.random() * 4)
            })
        );

        solution.forEach((index, position) => {
            const incoming = position === 0
                ? 3
                : directionBetween(
                    index,
                    solution[position - 1]
                );

            const outgoing =
                position === solution.length - 1
                    ? 1
                    : directionBetween(
                        index,
                        solution[position + 1]
                    );

            tiles[index] = tileForDirections([
                incoming,
                outgoing
            ]);
        });

        const positions = tiles
            .map((tile, index) => index)
            .filter((index) => !isFixed(index));

        const mixed = shuffle(
            positions.map((index) => ({
                shape: tiles[index].shape,
                rotation:
                    Math.floor(Math.random() * 4)
            }))
        );

        positions.forEach((index, position) => {
            tiles[index] = mixed[position];
        });

        /*
           Fixed tiles retain their exact orientation.
           Only editable tiles are shuffled.
        */
        return tiles;
    }

    function roadSVG(tile) {
        const path = tile.shape === "straight"
            ? "M50 0 V100"
            : "M50 0 V30 Q50 50 70 50 H100";

        return `
            <svg
                viewBox="0 0 100 100"
                aria-hidden="true"
                focusable="false"
            >
                <g transform="rotate(
                    ${tile.rotation * 90} 50 50
                )">
                    <path
                        d="${path}"
                        fill="none"
                        stroke="#162b23"
                        stroke-width="36"
                    />
                    <path
                        d="${path}"
                        fill="none"
                        stroke="#9d7950"
                        stroke-width="29"
                    />
                    <path
                        d="${path}"
                        fill="none"
                        stroke="#d7bc84"
                        stroke-width="23"
                    />
                    <path
                        d="${path}"
                        fill="none"
                        stroke="#fff1c6"
                        stroke-width="2"
                        stroke-dasharray="5 6"
                    />
                </g>
            </svg>
        `;
    }

    function installStyles() {
        /*
           Remove the earlier module's style if present.
           This does not alter the main quest stylesheet.
        */
        document.getElementById(
            "routePuzzleStyles"
        )?.remove();

        const style = element("style");
        style.id = "routePuzzleStyles";

        style.textContent = `
            .rq-dialog {
                width: min(1200px, calc(100vw - 24px));
                max-width: calc(100vw - 24px);
                height: min(880px, calc(100dvh - 24px));
                max-height: calc(100dvh - 24px);
                margin: auto;
                padding: 0;
                overflow: hidden;
                border: 1px solid #536b64;
                border-top: 4px solid #e8b55b;
                border-radius: 18px;
                background: #081b20;
                color: #edf6ef;
                font-family: Arial, sans-serif;
                box-shadow: 0 30px 100px #000b;
            }

            .rq-dialog::backdrop {
                background: #01090ee8;
            }

            .rq-dialog *,
            .rq-dialog *::before,
            .rq-dialog *::after {
                box-sizing: border-box;
            }

            .rq-shell {
                height: 100%;
                display: flex;
                flex-direction: column;
            }

            .rq-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 16px;
                padding: 15px 22px;
                border-bottom: 1px solid #3a514d;
                background:
                    linear-gradient(110deg, #17352e, #0a2028);
            }

            .rq-eyebrow {
                margin: 0 0 5px;
                color: #d8b777;
                font-size: 10px;
                font-weight: 800;
                letter-spacing: 2px;
                text-transform: uppercase;
            }

            .rq-header h2 {
                margin: 0;
                color: #f7f1df;
                font-size: clamp(21px, 2.5vw, 30px);
                line-height: 1.15;
            }

            .rq-layout {
                flex: 1;
                min-height: 0;
                display: grid;
                grid-template-columns: minmax(0, 1fr) 290px;
                gap: 18px;
                padding: 18px;
            }

            .rq-map-panel {
                min-width: 0;
                min-height: 0;
                display: flex;
                flex-direction: column;
                gap: 10px;
            }

            .rq-map-heading {
                display: flex;
                justify-content: space-between;
                gap: 10px;
                color: #c7d4cc;
                font-size: 11px;
                text-transform: uppercase;
                letter-spacing: 1px;
            }

            .rq-map-space {
                flex: 1;
                min-height: 0;
                display: grid;
                place-items: center;
                padding: 8px;
                border: 1px solid #617064;
                border-radius: 12px;
                background:
                    repeating-radial-gradient(
                        ellipse at 20% 25%,
                        transparent 0 24px,
                        #bdd0b418 25px 26px,
                        transparent 27px 43px
                    ),
                    #213c30;
                overflow: hidden;
            }

            .rq-board {
                display: grid;
                grid-template-columns: repeat(5, 1fr);
                gap: 5px;
                width: min(100%, var(--rq-board-size, 500px));
                aspect-ratio: 1;
            }

            .rq-tile {
                position: relative;
                width: 100%;
                min-width: 0;
                min-height: 0;
                padding: 0;
                aspect-ratio: 1;
                overflow: hidden;
                border: 1px solid #789378;
                border-radius: 7px;
                background:
                    radial-gradient(
                        ellipse at 20% 15%,
                        #81916465,
                        transparent 60%
                    ),
                    repeating-radial-gradient(
                        ellipse at 80% 70%,
                        transparent 0 9px,
                        #c4d5a513 10px 11px,
                        transparent 12px 19px
                    ),
                    #3c5940;
                color: #fff;
                cursor: pointer;
                font-family: inherit;
                transition:
                    border-color 120ms,
                    box-shadow 120ms;
            }

            .rq-tile svg {
                display: block;
                width: 100%;
                height: 100%;
            }

            .rq-tile:hover {
                border-color: #fff0bd;
            }

            .rq-tile.rq-selected {
                border-color: #ffda75;
                box-shadow: inset 0 0 0 3px #ffda75;
            }

            .rq-tile.rq-river,
            .rq-tile.rq-bridge,
            .rq-tile.rq-broken {
                border-color: #6ba8b2;
                background:
                    repeating-linear-gradient(
                        160deg,
                        transparent 0 12px,
                        #c2f6ff30 13px 15px,
                        transparent 16px 26px
                    ),
                    linear-gradient(90deg, #125469, #2a8490);
            }

            .rq-tile.rq-bridge::before {
                content: "";
                position: absolute;
                inset: 29% 0;
                border-block: 4px solid #8c6139;
                background:
                    repeating-linear-gradient(
                        90deg,
                        #c1a16b 0 8px,
                        #866940 9px 11px
                    );
                pointer-events: none;
            }

            .rq-tile.rq-bridge svg {
                position: relative;
            }

            .rq-tile.rq-habitat {
                background:
                    radial-gradient(
                        circle at 25% 30%,
                        #679442,
                        transparent 38%
                    ),
                    radial-gradient(
                        circle at 70% 65%,
                        #466c2c,
                        transparent 45%
                    ),
                    #183d29;
            }

            .rq-tile.rq-slope {
                background:
                    repeating-linear-gradient(
                        140deg,
                        #645b4b 0 12px,
                        #a59a7d 13px 15px,
                        #7b725e 16px 27px
                    );
            }

            .rq-tile.rq-endpoint {
                border: 2px solid #7ce3bb;
            }

            .rq-symbol {
                position: absolute;
                inset: 0;
                display: grid;
                place-items: center;
                font-size: clamp(22px, 3vw, 38px);
                text-shadow: 0 3px 5px #0009;
                pointer-events: none;
            }

            .rq-badge {
                position: absolute;
                inset: auto 2px 2px;
                padding: 3px 1px;
                border-radius: 3px;
                background: #041a1eea;
                color: #fff1bf;
                font-size: clamp(7px, 0.7vw, 10px);
                font-weight: 800;
                line-height: 1.1;
                text-align: center;
                pointer-events: none;
            }

            .rq-tile.rq-traced {
                box-shadow: inset 0 0 0 3px #77edc0;
            }

            .rq-tile.rq-problem {
                box-shadow: inset 0 0 0 3px #ff9494;
            }

            .rq-tile.rq-marker::after {
                content: "";
                position: absolute;
                left: 39%;
                top: 39%;
                width: 22%;
                height: 22%;
                border: 2px solid white;
                border-radius: 50%;
                background: #ffc64e;
                box-shadow: 0 0 18px #ffde78;
                pointer-events: none;
            }

            .rq-controls {
                display: flex;
                flex-wrap: wrap;
                gap: 7px;
            }

            .rq-button {
                min-height: 39px;
                padding: 9px 12px;
                border: 1px solid #58736c;
                border-radius: 7px;
                background: #18332f;
                color: #f1f5e9;
                font: 700 12px Arial, sans-serif;
                cursor: pointer;
            }

            .rq-button[aria-pressed="true"] {
                border-color: #f3c766;
                background: #f3c766;
                color: #243027;
            }

            .rq-button:disabled {
                opacity: 0.45;
                cursor: not-allowed;
            }

            .rq-primary {
                background: #47d1aa;
                border-color: #47d1aa;
                color: #06271f;
                margin-left: auto;
            }

            .rq-button:focus-visible,
            .rq-tile:focus-visible {
                outline: 3px solid #ffe28b;
                outline-offset: 2px;
            }

            .rq-feedback {
                min-height: 52px;
                padding: 10px 13px;
                border-left: 3px solid #82c8dc;
                border-radius: 0 7px 7px 0;
                background: #132e34;
                color: #e0ece8;
                font-size: 12px;
                line-height: 1.55;
            }

            .rq-feedback.rq-success {
                border-color: #47d1aa;
            }

            .rq-feedback.rq-error {
                border-color: #ff9494;
            }

            .rq-side {
                min-height: 0;
                overflow-y: auto;
                scrollbar-width: thin;
                padding: 3px 5px 5px 2px;
            }

            .rq-side h3 {
                margin: 0 0 10px;
                color: #f3d394;
                font-size: 18px;
            }

            .rq-side p {
                color: #c5d3cc;
                font-size: 12px;
                line-height: 1.6;
            }

            .rq-report-list {
                display: grid;
                gap: 7px;
                margin: 15px 0;
            }

            .rq-report {
                width: 100%;
                text-align: left;
                border-left: 3px solid #be9c58;
            }

            .rq-report.rq-read {
                border-left-color: #47d1aa;
                color: #a6f0d4;
            }

            .rq-clue {
                padding: 15px;
                margin: 14px 0;
                border: 1px solid #aa9262;
                border-radius: 8px;
                background:
                    repeating-linear-gradient(
                        transparent 0 23px,
                        #816e4220 24px 25px
                    ),
                    #e5d7b4;
                color: #3c382a;
                box-shadow: 0 5px 15px #0003;
            }

            .rq-clue h4 {
                margin: 0 0 8px;
                color: #4b3e25;
                font: 700 17px Georgia, serif;
            }

            .rq-clue p {
                margin: 0;
                color: #413c2e;
                font: 14px/1.7 Georgia, serif;
            }

            .rq-book {
                padding-top: 13px;
                border-top: 1px solid #3a514d;
            }

            @media (max-width: 760px) {
                .rq-dialog {
                    height: calc(100dvh - 12px);
                    max-height: calc(100dvh - 12px);
                }

                .rq-layout {
                    display: block;
                    overflow-y: auto;
                    padding: 12px;
                }

                .rq-map-panel {
                    display: block;
                }

                .rq-map-space {
                    margin: 10px 0;
                    min-height: 280px;
                }

                .rq-board {
                    width: min(100%, 470px);
                }

                .rq-side {
                    overflow: visible;
                    margin-top: 18px;
                }

                .rq-controls {
                    margin: 10px 0;
                }

                .rq-header {
                    padding: 12px;
                }
            }
        `;

        document.head.append(style);
    }

    /*
       END OF REPLACEMENT PART 1.
       Paste replacement Part 2 underneath.
       Do not test until both parts are added.
    */

       /* ==================================================
   VERSION 2 · PART 2 OF 2
   Validation, explicit interaction modes and saving.
   ================================================== */

    function traceRoute(tiles) {
        const path = [];
        const visited = new Set();

        let index = START;
        let incoming = 3;

        for (let step = 0; step < 26; step++) {
            if (isBlocked(index)) {
                return {
                    ok: false,
                    path,
                    problem: index,
                    message:
                        "The route enters a closed or protected " +
                        "square. Inspect its report and go around it."
                };
            }

            if (visited.has(index)) {
                return {
                    ok: false,
                    path,
                    problem: index,
                    message:
                        "The road loops back on itself instead " +
                        "of reaching the rescue clearing."
                };
            }

            visited.add(index);
            path.push(index);

            const exits = connections(tiles[index]);

            if (!exits.includes(incoming)) {
                return {
                    ok: false,
                    path,
                    problem: index,
                    message:
                        "The road does not join the previous tile. " +
                        "Rotate this tile or swap in another shape."
                };
            }

            const outgoing = exits.find(
                (direction) => direction !== incoming
            );

            if (
                index === FINISH &&
                outgoing === 1
            ) {
                return {
                    ok: path.includes(BRIDGE),
                    path,
                    problem: null,
                    message: path.includes(BRIDGE)
                        ? "The road connects BASE to RESCUE " +
                          "through the inspected bridge."
                        : "The route must use the inspected bridge."
                };
            }

            const position = coordinates(index);

            const nextX =
                position.x + DX[outgoing];

            const nextY =
                position.y + DY[outgoing];

            if (
                nextX < 0 ||
                nextX >= SIZE ||
                nextY < 0 ||
                nextY >= SIZE
            ) {
                return {
                    ok: false,
                    path,
                    problem: index,
                    message:
                        "The road leaves the map here. Turn it " +
                        "back towards the rescue clearing."
                };
            }

            const nextIndex =
                nextY * SIZE + nextX;

            if (isBlocked(nextIndex)) {
                return {
                    ok: false,
                    path,
                    problem: nextIndex,
                    message:
                        "The road leads into unsafe terrain or " +
                        "protected habitat. Find another connection."
                };
            }

            if (
                !connections(tiles[nextIndex]).includes(
                    OPPOSITE[outgoing]
                )
            ) {
                return {
                    ok: false,
                    path,
                    problem: nextIndex,
                    message:
                        "There is a gap between these road ends. " +
                        "The highlighted tile needs an entrance " +
                        "facing the connected road."
                };
            }

            index = nextIndex;
            incoming = OPPOSITE[outgoing];
        }

        return {
            ok: false,
            path,
            problem: index,
            message:
                "The route does not reach the rescue clearing."
        };
    }

    function newUnsolvedBoard() {
        for (let attempt = 0; attempt < 30; attempt++) {
            const tiles = createBoard();

            if (!traceRoute(tiles).ok) {
                return tiles;
            }
        }

        const tiles = createBoard();

        // A horizontal tile here disconnects the base.
        tiles[15] = {
            shape: "straight",
            rotation: 1
        };

        return tiles;
    }

    function validSavedTiles(tiles) {
        return (
            Array.isArray(tiles) &&
            tiles.length === 25 &&
            tiles.every(
                (tile) =>
                    tile &&
                    ["straight", "corner"].includes(
                        tile.shape
                    ) &&
                    Number.isInteger(tile.rotation) &&
                    tile.rotation >= 0 &&
                    tile.rotation < 4
            )
        );
    }

    function openPuzzle(options = {}) {
        if (active) {
            active.dialog.focus();
            return;
        }

        installStyles();

        const originalFocus =
            document.activeElement;

        const previousOverflow =
            document.body.style.overflow;

        const saved = options.draft;

        let tiles = newUnsolvedBoard();

        /*
           Restore old and new drafts without moving
           the fixed endpoint or bridge tiles.
        */
        if (validSavedTiles(saved?.tiles)) {
            tiles = tiles.map((tile, index) =>
                isFixed(index)
                    ? tile
                    : {
                        shape: saved.tiles[index].shape,
                        rotation:
                            saved.tiles[index].rotation
                    }
            );
        }

        const session = {
            dialog: element("dialog", "rq-dialog"),
            tiles,
            mode: "rotate",
            selected: null,
            lastRotated: null,

            moves: Number.isInteger(saved?.moves)
                ? Math.max(0, saved.moves)
                : 0,

            inspected: new Set(
                Array.isArray(saved?.inspected)
                    ? saved.inspected.filter(
                        (key) =>
                            REQUIRED_CLUES.includes(key)
                    )
                    : []
            ),

            buttons: [],
            reports: new Map(),
            busy: false,
            solved: false,
            closed: false,
            timer: null,
            observer: null
        };

        active = session;

        const dialog = session.dialog;

        const titleId =
            "rq-title-" +
            Math.random().toString(36).slice(2);

        dialog.setAttribute(
            "aria-labelledby",
            titleId
        );

        const shell =
            element("div", "rq-shell");

        const header =
            element("div", "rq-header");

        const heading = element("div");

        const title = element(
            "h2",
            "",
            "Restore the extraction route"
        );

        title.id = titleId;

        heading.append(
            element(
                "p",
                "rq-eyebrow",
                "Research station · Rescue operations"
            ),
            title
        );

        const exitButton = element(
            "button",
            "rq-button",
            "Save & close"
        );

        exitButton.type = "button";

        header.append(heading, exitButton);

        const layout =
            element("div", "rq-layout");

        const mapPanel =
            element("div", "rq-map-panel");

        const mapHeading =
            element("div", "rq-map-heading");

        const moveCounter = element("span");
        const clueCounter = element("span");

        mapHeading.append(
            moveCounter,
            clueCounter
        );

        const mapSpace =
            element("div", "rq-map-space");

        const board =
            element("div", "rq-board");

        board.setAttribute(
            "role",
            "group"
        );

        board.setAttribute(
            "aria-label",
            "Five by five rescue route puzzle"
        );

        mapSpace.append(board);

        const controls =
            element("div", "rq-controls");

        function makeButton(text, className = "") {
            const button = element(
                "button",
                "rq-button " + className,
                text
            );

            button.type = "button";

            return button;
        }

        const rotateMode = makeButton(
            "↻ Rotate mode"
        );

        const swapMode = makeButton(
            "⇄ Swap mode"
        );

        const cancelButton = makeButton(
            "Cancel selection"
        );

        const resetButton = makeButton(
            "Reshuffle"
        );

        const testButton = makeButton(
            "Test rescue route",
            "rq-primary"
        );

        controls.append(
            rotateMode,
            swapMode,
            cancelButton,
            resetButton,
            testButton
        );

        const modeHelp = element(
            "div",
            "rq-feedback",
            "ROTATE MODE: click a road tile to turn it " +
            "clockwise. Clicking a different tile will " +
            "not move the first one."
        );

        const feedback = element(
            "div",
            "rq-feedback",
            "Repair a route from BASE to RESCUE. " +
            "Unconnected roads elsewhere on the map " +
            "do not need to be used."
        );

        feedback.setAttribute(
            "role",
            "status"
        );

        mapPanel.append(
            mapHeading,
            mapSpace,
            controls,
            modeHelp,
            feedback
        );

        const side =
            element("aside", "rq-side");

        side.append(
            element(
                "p",
                "rq-eyebrow",
                "Field operations"
            ),
            element(
                "h3",
                "",
                "Connect. Inspect. Extract."
            ),
            element(
                "p",
                "",
                "BASE leaves north. RESCUE is entered " +
                "from the north. The endpoints and river " +
                "crossings are fixed."
            )
        );

        const reportList =
            element("div", "rq-report-list");

        const clueCard =
            element("div", "rq-clue");

        const clueTitle = element(
            "h4",
            "",
            "Recovered field reports"
        );

        const clueText = element(
            "p",
            "",
            "Open the four reports below or inspect " +
            "their marked squares on the map. Your road " +
            "can be tested before every report is read."
        );

        clueCard.append(
            clueTitle,
            clueText
        );

        side.append(
            reportList,
            clueCard,
            element(
                "p",
                "rq-book",
                "In your book: sketch your finished route. " +
                "Explain one safety decision and one way " +
                "your route protects wildlife habitat."
            )
        );

        layout.append(
            mapPanel,
            side
        );

        shell.append(
            header,
            layout
        );

        dialog.append(shell);

        function setFeedback(text, style = "") {
            feedback.textContent = text;

            feedback.className =
                "rq-feedback" +
                (style ? ` rq-${style}` : "");
        }

        function persist() {
            if (
                typeof options.onSave !== "function"
            ) {
                return;
            }

            const draft = {
                version: 2,

                tiles: session.tiles.map(
                    (tile) => ({
                        shape: tile.shape,
                        rotation: tile.rotation
                    })
                ),

                moves: session.moves,

                inspected: [
                    ...session.inspected
                ]
            };

            try {
                options.onSave(draft);
            } catch (error) {
                console.warn(
                    "Route draft could not be saved:",
                    error
                );

                setFeedback(
                    "Your changes are available in this " +
                    "window, but could not be saved. " +
                    "Keep the puzzle open.",
                    "error"
                );
            }
        }

        function updateControls() {
            moveCounter.textContent =
                `Repairs: ${session.moves}`;

            clueCounter.textContent =
                `Reports: ${session.inspected.size} / 4`;

            rotateMode.setAttribute(
                "aria-pressed",
                String(session.mode === "rotate")
            );

            swapMode.setAttribute(
                "aria-pressed",
                String(session.mode === "swap")
            );

            rotateMode.disabled =
                session.busy || session.solved;

            swapMode.disabled =
                session.busy || session.solved;

            cancelButton.disabled =
                session.busy ||
                session.solved ||
                session.selected === null;

            resetButton.disabled =
                session.busy || session.solved;

            testButton.disabled = session.busy;

            testButton.textContent =
                session.solved
                    ? "Recover final code"
                    : "Test rescue route";

            session.reports.forEach(
                (button, type) => {
                    const read =
                        session.inspected.has(type);

                    button.classList.toggle(
                        "rq-read",
                        read
                    );

                    button.textContent =
                        (read ? "✓ " : "○ ") +
                        clues[type].title;
                }
            );
        }

        function clearTrace() {
            session.buttons.forEach(
                (button) => {
                    button.classList.remove(
                        "rq-traced",
                        "rq-problem",
                        "rq-marker"
                    );
                }
            );
        }

        function inspect(type) {
            const clue = clues[type];

            if (!clue) return;

            clueTitle.textContent = clue.title;
            clueText.textContent = clue.text;

            if (REQUIRED_CLUES.includes(type)) {
                session.inspected.add(type);
            }

            updateControls();
            persist();
        }

        REQUIRED_CLUES.forEach((type) => {
            const button = makeButton(
                clues[type].title,
                "rq-report"
            );

            button.addEventListener(
                "click",
                () => inspect(type)
            );

            session.reports.set(type, button);
            reportList.append(button);
        });

        function setMode(mode) {
            if (
                session.busy ||
                session.solved
            ) {
                return;
            }

            session.mode = mode;
            session.selected = null;

            clearTrace();

            modeHelp.textContent =
                mode === "rotate"
                    ? "ROTATE MODE: click a road tile to turn " +
                      "it clockwise. No tiles are swapped."
                    : "SWAP MODE: select one road tile, then " +
                      "another. Their positions are exchanged; " +
                      "their rotations stay with them.";

            renderBoard();
        }

        function rotateTile(index) {
            if (
                session.busy ||
                session.solved ||
                isFixed(index)
            ) {
                return;
            }

            clearTrace();

            session.tiles[index].rotation =
                (
                    session.tiles[index].rotation + 1
                ) % 4;

            session.moves++;
            session.lastRotated = index;

            /*
               Rotation does not leave a pending swap.
            */
            session.selected = null;

            renderBoard();
            persist();

            session.buttons[index].focus({
                preventScroll: true
            });
        }

        function activateTile(index) {
            if (
                session.busy ||
                session.solved
            ) {
                return;
            }

            const type = terrain[index];

            if (type) {
                inspect(type);
                return;
            }

            if (
                index === START ||
                index === FINISH
            ) {
                clueTitle.textContent =
                    index === START
                        ? "Research station · BASE"
                        : "Extraction clearing · RESCUE";

                clueText.textContent =
                    index === START
                        ? "The team leaves this fixed tile " +
                          "through its northern road end."
                        : "The team must enter this fixed " +
                          "tile from the north.";

                return;
            }

            if (session.mode === "rotate") {
                rotateTile(index);
                return;
            }

            clearTrace();

            if (session.selected === index) {
                session.selected = null;
            } else if (
                session.selected === null
            ) {
                session.selected = index;
            } else {
                const first = session.selected;

                [
                    session.tiles[first],
                    session.tiles[index]
                ] = [
                    session.tiles[index],
                    session.tiles[first]
                ];

                session.moves++;
                session.selected = null;

                persist();
            }

            renderBoard();

            session.buttons[index].focus({
                preventScroll: true
            });
        }

        function renderBoard() {
            board.replaceChildren();
            session.buttons = [];

            session.tiles.forEach(
                (tile, index) => {
                    const type = terrain[index];

                    const position =
                        coordinates(index);

                    const button = element(
                        "button",
                        "rq-tile"
                    );

                    button.type = "button";

                    if (type) {
                        button.classList.add(
                            `rq-${type}`
                        );
                    }

                    if (
                        index === START ||
                        index === FINISH
                    ) {
                        button.classList.add(
                            "rq-endpoint"
                        );
                    }

                    button.classList.toggle(
                        "rq-selected",
                        session.selected === index
                    );

                    const description =
                        index === START
                            ? "Base, fixed exit north"
                            : index === FINISH
                                ? "Rescue, fixed entrance north"
                                : type
                                    ? clues[type].title
                                    : tile.shape + " road tile";

                    button.setAttribute(
                        "aria-label",
                        `Row ${position.y + 1}, ` +
                        `column ${position.x + 1}: ` +
                        description +
                        (
                            !isFixed(index)
                                ? session.mode === "rotate"
                                    ? ". Activate to rotate."
                                    : ". Activate to select for swapping."
                                : ". Activate to inspect."
                        )
                    );

                    if (
                        !isFixed(index) &&
                        session.mode === "swap"
                    ) {
                        button.setAttribute(
                            "aria-pressed",
                            String(
                                session.selected === index
                            )
                        );
                    }

                    if (!isBlocked(index)) {
                        button.innerHTML =
                            roadSVG(tile);
                    } else {
                        const symbol = element(
                            "span",
                            "rq-symbol",
                            clues[type].symbol
                        );

                        symbol.setAttribute(
                            "aria-hidden",
                            "true"
                        );

                        button.append(symbol);
                    }

                    const badge =
                        index === START
                            ? "BASE ↑"
                            : index === FINISH
                                ? "RESCUE"
                                : type === "bridge"
                                    ? "OPEN BRIDGE"
                                    : type === "broken"
                                        ? "CLOSED"
                                        : type === "habitat"
                                            ? "PROTECTED"
                                            : type === "slope"
                                                ? "UNSTABLE"
                                                : "";

                    if (badge) {
                        button.append(
                            element(
                                "span",
                                "rq-badge",
                                badge
                            )
                        );
                    }

                    button.addEventListener(
                        "click",
                        () => activateTile(index)
                    );

                    session.buttons.push(button);
                    board.append(button);
                }
            );

            updateControls();
        }

        function finishTest(result) {
            if (session.closed) return;

            session.busy = false;

            session.buttons.forEach(
                (button) => {
                    button.classList.remove(
                        "rq-marker"
                    );
                }
            );

            if (!result.ok) {
                if (
                    result.problem !== null &&
                    session.buttons[result.problem]
                ) {
                    session.buttons[
                        result.problem
                    ].classList.add("rq-problem");
                }

                setFeedback(
                    result.message,
                    "error"
                );

                updateControls();
                return;
            }

            const missing =
                REQUIRED_CLUES.filter(
                    (type) =>
                        !session.inspected.has(type)
                );

            if (missing.length) {
                setFeedback(
                    "ROAD CORRECT. Keep your tiles as they are. " +
                    "Before authorising rescue, inspect: " +
                    missing.map(
                        (type) => clues[type].title
                    ).join(", ") +
                    ". Then test again.",
                    "success"
                );

                updateControls();

                session.reports.get(
                    missing[0]
                )?.focus({
                    preventScroll: true
                });

                return;
            }

            session.solved = true;
            persist();

            setFeedback(
                "RESCUE ROUTE VERIFIED. The road connects " +
                "BASE to RESCUE through the inspected bridge, " +
                "avoiding closed terrain and protected habitat. " +
                "Recover your final code.",
                "success"
            );

            updateControls();

            testButton.focus({
                preventScroll: true
            });
        }

        const reducedMotion =
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

        function animateTest(result, step = 0) {
            if (session.closed) return;

            session.buttons.forEach(
                (button) => {
                    button.classList.remove(
                        "rq-marker"
                    );
                }
            );

            if (step >= result.path.length) {
                finishTest(result);
                return;
            }

            const index =
                result.path[step];

            session.buttons[index].classList.add(
                "rq-traced",
                "rq-marker"
            );

            session.timer = window.setTimeout(
                () => animateTest(
                    result,
                    step + 1
                ),
                reducedMotion ? 0 : 240
            );
        }

        function testRoute() {
            if (session.busy) return;

            if (session.solved) {
                /*
                   Close this dialog before the main
                   quest opens its code dialog.
                */
                dialog.close();

                if (
                    typeof options.onComplete ===
                    "function"
                ) {
                    options.onComplete();
                }

                return;
            }

            session.selected = null;

            renderBoard();
            clearTrace();

            session.busy = true;
            updateControls();

            setFeedback(
                "Testing the road… Follow the rescue " +
                "marker from BASE."
            );

            animateTest(
                traceRoute(session.tiles)
            );
        }

        rotateMode.addEventListener(
            "click",
            () => setMode("rotate")
        );

        swapMode.addEventListener(
            "click",
            () => setMode("swap")
        );

        cancelButton.addEventListener(
            "click",
            () => {
                session.selected = null;
                renderBoard();
            }
        );

        resetButton.addEventListener(
            "click",
            () => {
                if (
                    session.busy ||
                    session.solved
                ) {
                    return;
                }

                const confirmed = window.confirm(
                    "Reshuffle the road tiles? " +
                    "Your inspected reports will stay recorded."
                );

                if (!confirmed) return;

                session.tiles =
                    newUnsolvedBoard();

                session.selected = null;
                session.lastRotated = null;
                session.moves = 0;

                renderBoard();
                persist();

                setFeedback(
                    "New tile arrangement ready. The board " +
                    "is solvable. Your reports are retained."
                );
            }
        );

        testButton.addEventListener(
            "click",
            testRoute
        );

        exitButton.addEventListener(
            "click",
            () => {
                persist();
                dialog.close();
            }
        );

        dialog.addEventListener(
            "cancel",
            (event) => {
                event.preventDefault();
                persist();
                dialog.close();
            }
        );

        dialog.addEventListener(
            "keydown",
            (event) => {
                if (
                    event.ctrlKey ||
                    event.metaKey ||
                    event.altKey ||
                    event.repeat
                ) {
                    return;
                }

                if (
                    event.key.toLowerCase() === "r" &&
                    session.mode === "rotate"
                ) {
                    const focusedIndex =
                        session.buttons.indexOf(
                            document.activeElement
                        );

                    if (
                        focusedIndex >= 0 &&
                        !isFixed(focusedIndex)
                    ) {
                        event.preventDefault();
                        rotateTile(focusedIndex);
                    }
                }

                /*
                   Arrow keys move keyboard focus
                   around the map without moving tiles.
                */
                const direction = {
                    ArrowUp: 0,
                    ArrowRight: 1,
                    ArrowDown: 2,
                    ArrowLeft: 3
                }[event.key];

                const index =
                    session.buttons.indexOf(
                        document.activeElement
                    );

                if (
                    direction === undefined ||
                    index < 0
                ) {
                    return;
                }

                event.preventDefault();

                const position =
                    coordinates(index);

                const x =
                    position.x + DX[direction];

                const y =
                    position.y + DY[direction];

                if (
                    x >= 0 &&
                    x < SIZE &&
                    y >= 0 &&
                    y < SIZE
                ) {
                    session.buttons[
                        y * SIZE + x
                    ].focus({
                        preventScroll: true
                    });
                }
            }
        );

        function fitBoard() {
            if (
                session.closed ||
                window.matchMedia(
                    "(max-width: 760px)"
                ).matches
            ) {
                board.style.removeProperty(
                    "--rq-board-size"
                );
                return;
            }

            const width =
                mapSpace.clientWidth - 18;

            const height =
                mapSpace.clientHeight - 18;

            const size = Math.max(
                0,
                Math.floor(
                    Math.min(width, height)
                )
            );

            board.style.setProperty(
                "--rq-board-size",
                `${size}px`
            );
        }

        function cleanup() {
            if (session.closed) return;

            session.closed = true;

            if (session.timer !== null) {
                window.clearTimeout(
                    session.timer
                );
            }

            session.observer?.disconnect();

            window.removeEventListener(
                "resize",
                fitBoard
            );

            document.body.style.overflow =
                previousOverflow;

            dialog.remove();

            if (active === session) {
                active = null;
            }

            if (
                !session.solved &&
                originalFocus?.isConnected
            ) {
                originalFocus.focus({
                    preventScroll: true
                });
            }
        }

        dialog.addEventListener(
            "close",
            cleanup,
            { once: true }
        );

        renderBoard();

        document.body.append(dialog);
        document.body.style.overflow = "hidden";

        dialog.showModal();

        window.addEventListener(
            "resize",
            fitBoard
        );

        if ("ResizeObserver" in window) {
            session.observer =
                new ResizeObserver(fitBoard);

            session.observer.observe(mapSpace);
        }

        requestAnimationFrame(fitBoard);

        rotateMode.focus({
            preventScroll: true
        });
    }

    window.GeoQuestRoutePuzzle = Object.freeze({
        open: openPuzzle
    });

})();