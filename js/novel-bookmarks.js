(function () {
    const storageKey = "pireadBookmarkedNovels";
    let defaultBookmarkedIds = [];

    function showBookmarkError(error) {
        console.error("Unable to update novel bookmarks.", error);
        const errorElement = document.getElementById("catalogError");
        if (errorElement) {
            errorElement.textContent = "Không thể lưu truyện. Hãy kiểm tra bộ nhớ cục bộ của trình duyệt và thử lại.";
            errorElement.classList.remove("d-none");
        }
    }

    function getBookmarkedIds() {
        const storedIds = localStorage.getItem(storageKey);
        if (storedIds === null) {
            localStorage.setItem(storageKey, JSON.stringify(defaultBookmarkedIds));
            return new Set(defaultBookmarkedIds);
        }

        const parsedIds = JSON.parse(storedIds);
        if (!Array.isArray(parsedIds) || !parsedIds.every((id) => typeof id === "string")) {
            throw new TypeError("Saved novel bookmarks must be an array of novel IDs.");
        }
        return new Set(parsedIds);
    }

    function updateButton(button, isBookmarked) {
        const title = button.dataset.novelTitle || "truyện này";
        const icon = button.querySelector(".novel-bookmark-icon");
        const label = button.querySelector(".novel-bookmark-label");

        if (!button.dataset.novelId || !icon || !label) {
            console.error("Novel bookmark button is missing required data or elements.", button);
            return;
        }

        icon.textContent = isBookmarked ? "★" : "☆";
        label.textContent = isBookmarked ? "Đã lưu" : "Lưu";
        button.setAttribute("aria-pressed", String(isBookmarked));
        button.setAttribute("aria-label", `${isBookmarked ? "Bỏ lưu" : "Lưu"} ${title}`);
    }

    window.isNovelBookmarked = function (novelId) {
        return getBookmarkedIds().has(novelId);
    };

    window.initializeNovelBookmarks = function (novels, root) {
        if (Array.isArray(novels)) {
            defaultBookmarkedIds = novels.filter((novel) => novel.bookmarked).map((novel) => novel.id);
        }

        const scope = root || document;
        const bookmarkedIds = getBookmarkedIds();
        scope.querySelectorAll(".novel-bookmark").forEach((button) => {
            updateButton(button, bookmarkedIds.has(button.dataset.novelId));
        });
    };

    document.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) {
            return;
        }

        const button = event.target.closest(".novel-bookmark");
        if (!(button instanceof HTMLButtonElement)) {
            return;
        }

        const novelId = button.dataset.novelId;
        if (!novelId) {
            console.error("Novel bookmark button is missing its novel ID.", button);
            return;
        }

        try {
            const bookmarkedIds = getBookmarkedIds();
            const isBookmarked = !bookmarkedIds.has(novelId);
            if (isBookmarked) {
                bookmarkedIds.add(novelId);
            } else {
                bookmarkedIds.delete(novelId);
            }
            localStorage.setItem(storageKey, JSON.stringify(Array.from(bookmarkedIds)));

            document.querySelectorAll(".novel-bookmark").forEach((item) => {
                if (item.dataset.novelId === novelId) {
                    updateButton(item, isBookmarked);
                }
            });
            window.dispatchEvent(new CustomEvent("novelbookmarkchange", {
                detail: { novelId, isBookmarked }
            }));
        } catch (error) {
            showBookmarkError(error);
        }
    });
})();
