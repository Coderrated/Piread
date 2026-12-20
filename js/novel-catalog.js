(function () {
    const page = document.body.dataset.catalogPage;
    const novelPageUrl = (novelId) => `novel.html?id=${encodeURIComponent(novelId)}`;
    const chapterPageUrl = (novelId, chapterNumber) =>
        `chapter.html?novel=${encodeURIComponent(novelId)}&chapter=${encodeURIComponent(chapterNumber)}`;

    function showCatalogError(error) {
        console.error("Unable to load the Piread catalog.", error);
        const errorElement = document.getElementById("catalogError");
        if (errorElement) {
            errorElement.textContent = "Không thể tải dữ liệu truyện. Hãy kiểm tra data.json và mở trang bằng Live Server hoặc máy chủ HTTP.";
            errorElement.classList.remove("d-none");
        }
    }

    function validateCatalog(catalog) {
        if (!catalog || !Array.isArray(catalog.novels)) {
            throw new TypeError("data.json must contain a novels array.");
        }

        const seenIds = new Set();
        catalog.novels.forEach((novel) => {
            if (
                typeof novel.id !== "string" ||
                !novel.id ||
                typeof novel.title !== "string" ||
                !novel.title ||
                typeof novel.cover !== "string" ||
                !novel.cover ||
                !Array.isArray(novel.genres) ||
                !novel.genres.every((genre) => typeof genre === "string") ||
                !Array.isArray(novel.chapters)
            ) {
                throw new TypeError("Each novel must have an id, title, cover, genres array, and chapters array.");
            }
            if (seenIds.has(novel.id)) {
                throw new TypeError(`Duplicate novel ID: ${novel.id}`);
            }
            seenIds.add(novel.id);

            const chapterNumbers = new Set();
            novel.chapters.forEach((chapter) => {
                if (
                    !Number.isInteger(chapter.number) ||
                    chapter.number < 1 ||
                    !Array.isArray(chapter.paragraphs) ||
                    !chapter.paragraphs.every((paragraph) => typeof paragraph === "string")
                ) {
                    throw new TypeError(`Novel ${novel.id} has an invalid chapter entry.`);
                }
                if (chapterNumbers.has(chapter.number)) {
                    throw new TypeError(`Novel ${novel.id} has duplicate chapter number ${chapter.number}.`);
                }
                chapterNumbers.add(chapter.number);
            });
        });
    }

    function makeLikeButton(novel) {
        const button = document.createElement("button");
        const heart = document.createElement("span");
        const label = document.createElement("span");
        const count = document.createElement("span");

        button.type = "button";
        button.className = "btn btn-outline-light novel-like";
        button.dataset.novelId = novel.id;
        button.dataset.novelTitle = novel.title;
        button.setAttribute("aria-pressed", "false");

        heart.className = "novel-like-heart";
        heart.setAttribute("aria-hidden", "true");
        label.className = "novel-like-label";
        count.className = "novel-like-count";
        label.classList.add("visually-hidden");
        count.classList.add("visually-hidden");

        button.append(heart, label, count);
        return button;
    }

    function makeBookmarkButton(novel) {
        const button = document.createElement("button");
        const icon = document.createElement("span");
        const label = document.createElement("span");

        button.type = "button";
        button.className = "btn btn-outline-light novel-bookmark";
        button.dataset.novelId = novel.id;
        button.dataset.novelTitle = novel.title;
        button.setAttribute("aria-pressed", "false");

        icon.className = "novel-bookmark-icon";
        icon.setAttribute("aria-hidden", "true");
        label.className = "novel-bookmark-label";
        label.classList.add("visually-hidden");

        button.append(icon, label);
        return button;
    }

    function makeNovelCard(novel, variant) {
        const column = document.createElement("div");
        const card = document.createElement("article");
        const body = document.createElement("div");
        const title = document.createElement("h5");
        const titleLink = document.createElement("a");
        const summary = document.createElement("p");
        const actions = document.createElement("div");
        const likeButton = makeLikeButton(novel);
        const bookmarkButton = makeBookmarkButton(novel);

        column.className = "col-md-3";
        card.className = variant === "bookmarks" ? "card h-100 bookmark-card novel-card" : "card novel-card";
        body.className = "card-body";
        title.className = "card-title";
        titleLink.className = "novel-title stretched-link";
        titleLink.href = novelPageUrl(novel.id);
        titleLink.textContent = novel.title;
        title.appendChild(titleLink);

        summary.className = "card-text";
        summary.textContent = novel.cardSummary || novel.summary;

        const cover = document.createElement("div");
        const image = document.createElement("img");
        cover.className = "book-cover";
        image.src = novel.cover;
        image.alt = `Bìa ${novel.title}`;
        cover.appendChild(image);
        card.appendChild(cover);

        body.append(title, summary);

        if (variant === "home" && novel.cardMeta) {
            const meta = document.createElement("p");
            meta.className = "text-muted novel-card-meta";
            meta.textContent = novel.cardMeta;
            body.appendChild(meta);
        }

        actions.className = "novel-card-actions";
        actions.append(bookmarkButton, likeButton);
        body.appendChild(actions);
        card.appendChild(body);
        column.appendChild(card);

        return column;
    }

    function renderCards(container, novels, variant) {
        container.replaceChildren();
        novels.forEach((novel) => container.appendChild(makeNovelCard(novel, variant)));
        window.initializeNovelLikes(container);
        window.initializeNovelBookmarks(null, container);
    }

    function renderHome(novels) {
        const container = document.getElementById("featuredNovels");
        renderCards(container, novels.filter((novel) => novel.featured), "home");
    }

    function renderBrowse(novels) {
        const form = document.getElementById("searchForm");
        const input = document.getElementById("novelSearch");
        const grid = document.getElementById("novelGrid");
        const noResults = document.getElementById("noResults");
        const params = new URLSearchParams(window.location.search);
        input.value = params.get("search") || "";

        const render = () => {
            const query = input.value.trim().toLocaleLowerCase();
            const results = novels.filter((novel) => {
                const searchable = [novel.title, novel.author, novel.summary, ...novel.genres]
                    .join(" ")
                    .toLocaleLowerCase();
                return searchable.includes(query);
            });
            renderCards(grid, results, "browse");
            noResults.classList.toggle("d-none", results.length > 0);
        };

        input.addEventListener("input", render);
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            const url = new URL(window.location.href);
            const query = input.value.trim();
            if (query) {
                url.searchParams.set("search", query);
            } else {
                url.searchParams.delete("search");
            }
            window.history.replaceState(null, "", url);
            render();
        });
        render();
    }

    function renderBookmarks(novels) {
        const container = document.getElementById("bookmarkGrid");
        const savedNovels = novels.filter((novel) => window.isNovelBookmarked(novel.id));
        const emptyMessage = document.getElementById("noBookmarks");
        renderCards(container, savedNovels, "bookmarks");
        emptyMessage.classList.toggle("d-none", savedNovels.length > 0);
        window.addEventListener("novelbookmarkchange", () => {
            const updatedNovels = novels.filter((novel) => window.isNovelBookmarked(novel.id));
            renderCards(container, updatedNovels, "bookmarks");
            emptyMessage.classList.toggle("d-none", updatedNovels.length > 0);
        });
    }

    function renderNovelDetail(novels) {
        const novelId = new URLSearchParams(window.location.search).get("id");
        const novel = novels.find((item) => item.id === novelId);
        const profile = document.getElementById("novelProfile");
        const notFound = document.getElementById("novelNotFound");

        if (!novel) {
            notFound.classList.remove("d-none");
            return;
        }

        profile.classList.remove("d-none");
        document.title = `${novel.title} - Piread`;
        document.getElementById("novelTitle").textContent = novel.title;
        const genreContainer = document.getElementById("novelGenres");
        genreContainer.replaceChildren(...novel.genres.map((genre) => {
            const tag = document.createElement("span");
            tag.className = "novel-genre-tag";
            tag.textContent = genre;
            return tag;
        }));
        document.getElementById("novelStatus").textContent = novel.status || "Đang cập nhật";
        document.getElementById("novelAuthor").textContent = novel.author || "Chưa cập nhật";
        document.getElementById("novelChapterCount").textContent =
            Number.isInteger(novel.chapterCount) && novel.chapterCount > 0
                ? `${novel.chapterCount} chương`
                : "Chưa có chương";
        document.getElementById("novelViews").textContent = novel.views || "—";
        document.getElementById("novelSummary").textContent = novel.summary || "";

        const cover = document.getElementById("novelCover");
        cover.src = novel.cover;
        cover.alt = `Bìa ${novel.title}`;

        const readLink = document.getElementById("readFirstChapter");
        if (novel.chapters.length > 0) {
            readLink.href = chapterPageUrl(novel.id, novel.chapters[0].number);
        } else {
            readLink.removeAttribute("href");
            readLink.classList.add("disabled");
            readLink.setAttribute("aria-disabled", "true");
            readLink.textContent = "Chưa có chương";
        }

        const likeButton = document.getElementById("detailLikeButton");
        likeButton.dataset.novelId = novel.id;
        likeButton.dataset.novelTitle = novel.title;
        const bookmarkButton = document.getElementById("detailBookmarkButton");
        bookmarkButton.dataset.novelId = novel.id;
        bookmarkButton.dataset.novelTitle = novel.title;
        window.initializeNovelLikes(profile);
        window.initializeNovelBookmarks(null, profile);

        const chapterList = document.getElementById("novelChapterList");
        const chapterListSection = document.getElementById("chapterListSection");
        chapterList.replaceChildren();
        if (novel.chapters.length > 0) {
            chapterListSection.classList.remove("d-none");
            novel.chapters
                .slice()
                .sort((a, b) => a.number - b.number)
                .forEach((chapter) => {
                    const item = document.createElement("li");
                    const link = document.createElement("a");
                    item.className = "list-group-item";
                    link.href = chapterPageUrl(novel.id, chapter.number);
                    link.textContent = `Chương ${chapter.number}`;
                    item.appendChild(link);
                    chapterList.appendChild(item);
                });
        }
    }

    function renderChapter(novels) {
        const params = new URLSearchParams(window.location.search);
        const novelId = params.get("novel");
        const chapterNumber = Number(params.get("chapter"));
        const novel = novels.find((item) => item.id === novelId);
        const chapter = novel && novel.chapters.find((item) => item.number === chapterNumber);
        const reader = document.getElementById("chapterReader");
        const notFound = document.getElementById("chapterNotFound");

        if (!novel || !chapter) {
            notFound.classList.remove("d-none");
            return;
        }

        reader.classList.remove("d-none");
        document.title = `${novel.title} - Chương ${chapter.number}`;
        document.getElementById("chapterNovelTitle").textContent = novel.title;
        document.getElementById("chapterHeading").textContent = `Chương ${chapter.number}`;
        const novelLink = document.getElementById("chapterNovelLink");
        novelLink.href = novelPageUrl(novel.id);
        novelLink.classList.remove("d-none");

        const content = document.getElementById("chapterContent");
        content.replaceChildren();
        chapter.paragraphs.forEach((paragraph) => {
            const element = document.createElement("p");
            element.textContent = paragraph;
            content.appendChild(element);
        });

        const sortedChapters = novel.chapters.slice().sort((a, b) => a.number - b.number);
        const chapterIndex = sortedChapters.findIndex((item) => item.number === chapter.number);
        const previous = document.getElementById("previousChapter");
        const next = document.getElementById("nextChapter");

        if (chapterIndex > 0) {
            previous.href = chapterPageUrl(novel.id, sortedChapters[chapterIndex - 1].number);
            previous.classList.remove("d-none");
        }
        if (chapterIndex < sortedChapters.length - 1) {
            next.href = chapterPageUrl(novel.id, sortedChapters[chapterIndex + 1].number);
            next.classList.remove("d-none");
        }
    }

    fetch("../data.json")
        .then((response) => {
            if (!response.ok) {
                throw new Error(`Catalog request failed with status ${response.status}.`);
            }
            return response.json();
        })
        .then((catalog) => {
            validateCatalog(catalog);
            window.initializeNovelBookmarks(catalog.novels);
            if (page === "home") {
                renderHome(catalog.novels);
            } else if (page === "browse") {
                renderBrowse(catalog.novels);
            } else if (page === "bookmarks") {
                renderBookmarks(catalog.novels);
            } else if (page === "novel") {
                renderNovelDetail(catalog.novels);
            } else if (page === "chapter") {
                renderChapter(catalog.novels);
            }
        })
        .catch(showCatalogError);
})();
