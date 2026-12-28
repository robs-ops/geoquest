/* =========================================================
   GEOQUEST — COMPLETE HOMEPAGE JAVASCRIPT
   ========================================================= */

/* -------------------------
   PAGE ELEMENTS
   ------------------------- */

const header = document.querySelector(".site-header");

const menuButton = document.getElementById("menuButton");
const mainNavigation = document.getElementById("mainNavigation");

const carousel = document.getElementById("questCarousel");
const questCards = Array.from(
    document.querySelectorAll(".quest-card")
);

const previousButton =
    document.getElementById("previousQuest");

const nextButton =
    document.getElementById("nextQuest");

const questNavigation =
    document.getElementById("questNavigation");

const teacherHubButton =
    document.getElementById("teacherHubButton");

/* -------------------------
   CAROUSEL STATE
   ------------------------- */

let currentQuest = 0;
let carouselLocked = false;

const carouselTransitionTime = 480;

/* =========================================================
   QUEST NUMBER NAVIGATION
   ========================================================= */

function createQuestNavigation() {
    if (!questNavigation) {
        return;
    }

    questNavigation.innerHTML = "";

    questCards.forEach((card, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = index + 1;

        button.setAttribute(
            "aria-label",
            `Select Quest ${index + 1}`
        );

        button.addEventListener("click", () => {
            changeQuest(index);
        });

        questNavigation.appendChild(button);
    });
}

/* =========================================================
   CAROUSEL POSITIONING
   ========================================================= */

function updateCarousel() {
    const totalQuests = questCards.length;

    if (totalQuests === 0) {
        return;
    }

    const previousIndex =
        (currentQuest - 1 + totalQuests) % totalQuests;

    const nextIndex =
        (currentQuest + 1) % totalQuests;

    questCards.forEach((card, index) => {
        card.classList.remove(
            "active",
            "previous-card",
            "next-card",
            "hidden-card"
        );

        if (index === currentQuest) {
            card.classList.add("active");

            card.setAttribute("aria-hidden", "false");
            card.setAttribute("tabindex", "0");
        } else if (index === previousIndex) {
            card.classList.add("previous-card");

            card.setAttribute("aria-hidden", "false");
            card.setAttribute("tabindex", "-1");
        } else if (index === nextIndex) {
            card.classList.add("next-card");

            card.setAttribute("aria-hidden", "false");
            card.setAttribute("tabindex", "-1");
        } else {
            card.classList.add("hidden-card");

            card.setAttribute("aria-hidden", "true");
            card.setAttribute("tabindex", "-1");
        }
    });

    updateQuestNavigation();
}

/* =========================================================
   UPDATE NUMBER BUTTONS
   ========================================================= */

function updateQuestNavigation() {
    if (!questNavigation) {
        return;
    }

    const navigationButtons = Array.from(
        questNavigation.querySelectorAll("button")
    );

    navigationButtons.forEach((button, index) => {
        const isCurrentQuest = index === currentQuest;

        button.classList.toggle(
            "active",
            isCurrentQuest
        );

        if (isCurrentQuest) {
            button.setAttribute(
                "aria-current",
                "true"
            );
        } else {
            button.removeAttribute("aria-current");
        }
    });
}

/* =========================================================
   CHANGE QUEST
   ========================================================= */

function changeQuest(index) {
    if (
        carouselLocked ||
        questCards.length === 0 ||
        index === currentQuest
    ) {
        return;
    }

    carouselLocked = true;

    const totalQuests = questCards.length;

    currentQuest =
        (index + totalQuests) % totalQuests;

    updateCarousel();

    window.setTimeout(() => {
        carouselLocked = false;
    }, carouselTransitionTime);
}

/* =========================================================
   NEXT AND PREVIOUS QUEST
   ========================================================= */

function showNextQuest() {
    changeQuest(currentQuest + 1);
}

function showPreviousQuest() {
    changeQuest(currentQuest - 1);
}

if (nextButton) {
    nextButton.addEventListener(
        "click",
        showNextQuest
    );
}

if (previousButton) {
    previousButton.addEventListener(
        "click",
        showPreviousQuest
    );
}

/* =========================================================
   KEYBOARD CAROUSEL CONTROLS
   ========================================================= */

document.addEventListener("keydown", (event) => {
    const carouselIsVisible =
        carousel &&
        carousel.getBoundingClientRect().top <
            window.innerHeight &&
        carousel.getBoundingClientRect().bottom > 0;

    if (!carouselIsVisible) {
        return;
    }

    if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPreviousQuest();
    }

    if (event.key === "ArrowRight") {
        event.preventDefault();
        showNextQuest();
    }
});

/* =========================================================
   QUEST LAUNCH BUTTONS
   ========================================================= */

questCards.forEach((card, index) => {
    const launchButton =
        card.querySelector(".launch-quest");

    if (!launchButton) {
    return;
}

/*
 * Built quests use links and should open immediately.
 * Unbuilt quests still use buttons and show the message.
 */
if (
    launchButton.matches("a[href]")
) {
    return;
}

launchButton.addEventListener(
        "click",
        (event) => {
            event.stopPropagation();

            const questTitleElement =
                card.querySelector(".quest-title");

            const questTitle =
                questTitleElement
                    ? questTitleElement.textContent.trim()
                    : `Quest ${index + 1}`;

            /*
             * These temporary alerts will be replaced
             * with links when each quest page is built.
             */

            alert(
                `${questTitle} will open here once this quest has been built.`
            );
        }
    );
});

/* =========================================================
   MOBILE NAVIGATION
   ========================================================= */

function closeMobileMenu() {
    if (!mainNavigation || !menuButton) {
        return;
    }

    mainNavigation.classList.remove("open");
    document.body.classList.remove("menu-open");

    menuButton.setAttribute(
        "aria-expanded",
        "false"
    );
}

function toggleMobileMenu() {
    if (!mainNavigation || !menuButton) {
        return;
    }

    const menuIsOpen =
        mainNavigation.classList.toggle("open");

    document.body.classList.toggle(
        "menu-open",
        menuIsOpen
    );

    menuButton.setAttribute(
        "aria-expanded",
        menuIsOpen.toString()
    );
}

if (menuButton) {
    menuButton.addEventListener(
        "click",
        toggleMobileMenu
    );
}

if (mainNavigation) {
    const navigationLinks =
        mainNavigation.querySelectorAll("a");

    navigationLinks.forEach((link) => {
        link.addEventListener(
            "click",
            closeMobileMenu
        );
    });
}

/* Close mobile navigation if screen becomes larger */

window.addEventListener("resize", () => {
    if (window.innerWidth > 1100) {
        closeMobileMenu();
    }
});

/* =========================================================
   HEADER SCROLL EFFECT
   ========================================================= */

function updateHeader() {
    if (!header) {
        return;
    }

    header.classList.toggle(
        "scrolled",
        window.scrollY > 30
    );
}

window.addEventListener(
    "scroll",
    updateHeader,
    { passive: true }
);

/* =========================================================
   TEACHER HUB PLACEHOLDER
   ========================================================= */

if (teacherHubButton) {
    teacherHubButton.addEventListener(
        "click",
        (event) => {
            event.preventDefault();

            alert(
                "Teacher Base Camp will connect to your staff-only Google resource once it has been created."
            );
        }
    );
}

/* =========================================================
   SMOOTH INTERNAL LINKS
   ========================================================= */

const internalLinks =
    document.querySelectorAll('a[href^="#"]');

internalLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
        const destinationId =
            link.getAttribute("href");

        if (
            !destinationId ||
            destinationId === "#"
        ) {
            return;
        }

        const destination =
            document.querySelector(destinationId);

        if (!destination) {
            return;
        }

        event.preventDefault();

        destination.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
});

/* =========================================================
   INITIALISE HOMEPAGE
   ========================================================= */

function initialiseHomepage() {
    createQuestNavigation();
    updateCarousel();
    updateHeader();
}

initialiseHomepage();

/* =====================================================
   GEOGOGO HOMEPAGE COLLECTION
   ===================================================== */

(() => {
    const REWARD_STORAGE_KEY =
        "geoQuestRewards";

    const collectionSlots =
        document.querySelectorAll(
            "[data-reward-slot]"
        );

    const collectionCount =
        document.getElementById(
            "geogogoCollectionCount"
        );

    const collectionProgress =
        document.getElementById(
            "geogogoCollectionProgress"
        );

    const collectionMessage =
        document.getElementById(
            "geogogoCollectionMessage"
        );

    const collectionSection =
        document.getElementById(
            "geogogo-collection"
        );

        const knownRewards = {

                "wayfarer": {
        name: "Wayfarer",
        quest: "Quest 10"
    },

                "deadline": {
        name: "Deadline",
        quest: "Quest 09"
    },

                "landshaper": {
        name: "Landshaper",
        quest: "Quest 08"
    },
    
    "map-master": {
        name: "Map Master",
        quest: "Quest 01"
    },

    "death-zone-rescuer": {
        name: "Death Zone Rescuer",
        quest: "Quest 02"
    },

    "tectonic-titan": {
        name: "Tectonic Titan",
        quest: "Quest 03"
    },

    "landform-guardian": {
        name: "Landform Guardian",
        quest: "Quest 04"
    },

        "river-guardian": {
        name: "River Guardian",
        quest: "Quest 05"
    },

    "biome-guardian": {
        name: "Biome Guardian",
        quest: "Quest 06"
    },

    "settlement-sentinel": {
        name: "Settlement Sentinel",
        quest: "Quest 07"
    }
};


    function readCollectedRewards() {
        const rewards = [];

        try {
            const storedRewards = JSON.parse(
                localStorage.getItem(REWARD_STORAGE_KEY)
            );

            if (Array.isArray(storedRewards)) {
                rewards.push(...storedRewards);
            }
        } catch (error) {
            console.warn("GeoGogo collection could not be loaded.", error);
        }

        try {
            const biomeProgress = JSON.parse(
                localStorage.getItem("geoquest-biome-battles-v3")
            );

            if (
                biomeProgress?.completed === true &&
                !rewards.includes("biome-guardian")
            ) {
                rewards.push("biome-guardian");
            }
        } catch (error) {
            console.warn("Biome Battles progress could not be loaded.", error);
        }

        return rewards;
    }

    function renderGeoGogoCollection() {
        let collectedRewards =
            readCollectedRewards();

        /*
         * Testing mode:
         * Add ?collection-test=1 to the homepage URL
         * to preview the first two unlocked characters.
         */

        const collectionTestMode =
            new URLSearchParams(
                window.location.search
            ).get("collection-test");

        if (collectionTestMode === "1") {
            collectedRewards = [
                "map-master",
                "death-zone-rescuer"
            ];
        }

        let unlockedCount = 0;

        collectionSlots.forEach((slot) => {
            const rewardId =
                slot.dataset.rewardSlot;

            const isUnlocked =
                collectedRewards.includes(
                    rewardId
                );

            slot.classList.toggle(
                "unlocked",
                isUnlocked
            );

            slot.classList.toggle(
                "locked",
                !isUnlocked
            );

            if (isUnlocked) {
                unlockedCount += 1;

                const reward =
                    knownRewards[rewardId];

                if (reward) {
                    slot.setAttribute(
                        "aria-label",
                        `${reward.name} collected from ${reward.quest}`
                    );
                }
            }
        });

        if (collectionCount) {
            collectionCount.textContent =
                `${unlockedCount} / 10`;
        }

        if (collectionProgress) {
            const percentage =
                Math.min(
                    100,
                    (unlockedCount / 10) * 100
                );

            window.requestAnimationFrame(() => {
                collectionProgress.style.width =
                    `${percentage}%`;
            });
        }

        if (!collectionMessage) {
            return;
        }

        if (unlockedCount === 0) {
            collectionMessage.textContent =
                "Complete a GeoQuest to begin your GeoGogo collection.";
        } else if (unlockedCount === 1) {
            collectionMessage.textContent =
                "Your first GeoGogo has joined the expedition team. Nine characters remain undiscovered.";
        } else if (unlockedCount < 10) {
            const remaining =
                10 - unlockedCount;

            collectionMessage.textContent =
                `${unlockedCount} GeoGogos recovered. ${remaining} characters remain undiscovered.`;
        } else {
            collectionMessage.textContent =
                "Collection complete! You have recovered all ten GeoGogos and assembled the ultimate expedition team.";
        }
    }

        renderGeoGogoCollection();

    // Refresh rewards when returning from a quest.
    window.addEventListener(
        "pageshow",
        renderGeoGogoCollection
    );

    /*
     * Update the display if rewards change
     * in another browser tab.
     */

    window.addEventListener(
        "storage",
        (event) => {
            if (
                event.key ===
                REWARD_STORAGE_KEY
            ) {
                renderGeoGogoCollection();
            }
        }
    );

    /*
     * If the collection link is used from a quest,
     * bring the cabinet neatly into view.
     */

    if (
        window.location.hash ===
            "#geogogo-collection" &&
        collectionSection
    ) {
        window.setTimeout(() => {
            collectionSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }, 350);
    }
})();

/* =====================================================
   RESET ALL GEOQUEST PROGRESS
   ===================================================== */

(() => {
    const resetButton =
        document.getElementById("resetGeoQuest");

    if (!resetButton) return;

    const geoQuestSaveKeys = [
        "geoQuestRewards",
        "geoQuestCompletedQuests",
        "geoQuestRaceRiverProgress",
        "geoquest-biome-battles-v3",
        "geoquest-biome-simulator-quest6-v1",
        "geoquest7-kainga-2026-11-19-v3",
        "geoquest8-whose-whenua-v1",
        "geoquest9-newsroom-v1",
        "geoquest10-journeys-v1"
    ];

    resetButton.addEventListener("click", () => {
        const confirmed = window.confirm(
            "Reset all GeoQuest progress and GeoGogo rewards " +
            "saved on this browser?\n\n" +
            "Close any other open GeoQuest tabs first, so they " +
            "cannot save old progress again.\n\n" +
            "This cannot be undone. Your bookwork and progress " +
            "on other devices will not be affected."
        );

        if (!confirmed) return;

        try {
            geoQuestSaveKeys.forEach((key) => {
                localStorage.removeItem(key);
            });
        } catch (error) {
            console.error("GeoQuest reset failed:", error);

            window.alert(
                "The reset could not finish. Some progress may " +
                "already have been removed. Check your browser’s " +
                "storage settings before trying again."
            );

            return;
        }

        // Remove the old collection-preview URL option.
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete("collection-test");

        window.location.replace(cleanUrl.href);
    });
})();