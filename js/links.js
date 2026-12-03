let links = [];

const grid = document.querySelector("#link-grid");
const search = document.querySelector("#link-search");
const count = document.querySelector("#link-count");

function normalizeUrl(value) {
    return typeof value === "string" && /^https?:\/\//i.test(value) ? value : null;
}

async function loadLinks() {
    const response = await fetch("js/raindrop-links.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Raindrop manifest could not be loaded.");

    const manifest = await response.json();
    if (!Array.isArray(manifest.links)) throw new Error("Invalid Raindrop manifest.");

    links = manifest.links.filter((link) => {
        if (!link || typeof link.title !== "string") return false;
        return Boolean(normalizeUrl(link.link));
    }).map((link) => ({
        title: link.title,
        link: normalizeUrl(link.link),
        excerpt: typeof link.excerpt === "string" ? link.excerpt : "",
        tags: Array.isArray(link.tags) ? link.tags.filter((tag) => typeof tag === "string") : [],
        domain: typeof link.domain === "string" ? link.domain : "",
    }));
}

function render(query = "") {
    const needle = query.trim().toLowerCase();
    const visible = links.filter((link) => {
        if (!needle) return true;
        const haystack = [link.title, link.excerpt, link.domain, ...link.tags].join(" ").toLowerCase();
        return haystack.includes(needle);
    });

    grid.replaceChildren();
    count.textContent = visible.length === 1 ? "1 link" : `${visible.length} links`;

    if (!visible.length) {
        const empty = document.createElement("p");
        empty.className = "empty-state";
        empty.textContent = links.length ? "No links match that search." : "Links will appear after the Raindrop sync runs.";
        grid.append(empty);
        return;
    }

    visible.forEach((link) => {
        const card = document.createElement("a");
        card.className = "link-card";
        card.href = link.link;
        card.target = "_blank";
        card.rel = "noopener noreferrer";

        const title = document.createElement("h2");
        title.textContent = link.title;

        const excerpt = document.createElement("p");
        excerpt.textContent = link.excerpt || link.domain;

        const meta = document.createElement("div");
        meta.className = "link-meta";
        meta.textContent = link.domain;

        card.append(title, excerpt, meta);

        if (link.tags.length) {
            const tags = document.createElement("div");
            tags.className = "link-tags";
            link.tags.slice(0, 5).forEach((tag) => {
                const badge = document.createElement("span");
                badge.className = "link-tag";
                badge.textContent = tag;
                tags.append(badge);
            });
            card.append(tags);
        }

        grid.append(card);
    });
}

search.addEventListener("input", () => render(search.value));

loadLinks()
    .then(() => render())
    .catch((error) => {
        console.error(error);
        grid.replaceChildren();
        const empty = document.createElement("p");
        empty.className = "empty-state";
        empty.textContent = "The Raindrop link list is unavailable right now.";
        grid.append(empty);
    });
