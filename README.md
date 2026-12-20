# Piread catalog

Novel and chapter content lives in `data.json`. The shared pages in `html/` render it, so adding a novel or chapter does not require a new HTML file.

## Run the site

Open the `Piread` folder with VS Code and start Live Server from `html/home.html`. The catalog uses `fetch()` and must be served over HTTP; opening the page directly with `file://` will not load `data.json`.

## Add a novel

Add an object to the `novels` array in `data.json`:

- Give it a unique `id`; use that same ID in likes, bookmarks, and page links.
- Set `title`, `cover` (a path such as `../images/cover.png`), `author`, `genres`, `status`, and `summary`.
- Set `featured` to `true` to show it on Home. `bookmarked` sets its initial bookmark state; later changes are saved in the browser's local storage.
- `cardSummary` and `cardMeta` control the Browse card description and optional Home metadata.
- Set `chapterCount`; add `views` when known.
- Start with `"chapters": []` if the novel has no readable chapters yet.

## Add a chapter

Add an object to that novel's `chapters` array:

```json
{
  "number": 1,
  "paragraphs": [
    "First paragraph.",
    "Second paragraph."
  ]
}
```

Use a unique chapter number within that novel and update `chapterCount`. The detail page lists available chapters, and the reader builds previous/next links from the array. No separate chapter HTML file is needed.
