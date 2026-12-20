(function () {
    const storagePrefix = "pireadNovelLiked:";

    function updateButton(button, isLiked) {
        const novelId = button.dataset.novelId;
        const title = button.dataset.novelTitle || "truyện này";
        const heart = button.querySelector(".novel-like-heart");
        const label = button.querySelector(".novel-like-label");
        const count = button.querySelector(".novel-like-count");

        if (!novelId || !heart || !label || !count) {
            console.error("Novel like button is missing required data or elements.", button);
            return;
        }

        heart.textContent = isLiked ? "♥" : "♡";
        label.textContent = isLiked ? "Đã thích" : "Thích";
        count.textContent = isLiked ? "1" : "0";
        button.setAttribute("aria-pressed", String(isLiked));
        button.setAttribute("aria-label", `${isLiked ? "Bỏ thích" : "Thích"} ${title}`);
    }

    window.initializeNovelLikes = function (root) {
        const scope = root || document;

        scope.querySelectorAll(".novel-like").forEach((button) => {
            const novelId = button.dataset.novelId;
            if (!novelId) {
                console.error("Novel like button is missing its novel ID.", button);
                return;
            }

            updateButton(button, localStorage.getItem(`${storagePrefix}${novelId}`) === "true");
        });
    };

    document.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) {
            return;
        }

        const button = event.target.closest(".novel-like");
        if (!(button instanceof HTMLButtonElement)) {
            return;
        }

        const novelId = button.dataset.novelId;
        if (!novelId) {
            console.error("Novel like button is missing its novel ID.", button);
            return;
        }

        const storageKey = `${storagePrefix}${novelId}`;
        const isLiked = localStorage.getItem(storageKey) !== "true";
        if (isLiked) {
            localStorage.setItem(storageKey, "true");
        } else {
            localStorage.removeItem(storageKey);
        }

        updateButton(button, isLiked);
    });

    window.initializeNovelLikes();
})();
