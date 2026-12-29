
// FeralFelineTTV — Featured Game Reviews

(async () => {
    const gallery = document.getElementById("featured-reviews");

    if (!gallery) return;

    try {
        const response = await fetch("data/reviews.json");

        if (!response.ok) {
            throw new Error("Could not retrieve game reviews.");
        }

        const reviews = await response.json();

        const fragment = document.createDocumentFragment();

        reviews.forEach(review => {

            const card = document.createElement("article");
            card.className = "review-card";

            const artwork = document.createElement("div");
            artwork.className = "review-artwork";

            const image = document.createElement("img");

            image.src = review.image ||
    `https://cdn.cloudflare.steamstatic.com/steam/apps/${review.appId}/header.jpg`;

            image.alt = review.title;
            image.loading = "lazy";
            image.decoding = "async";

            image.addEventListener("error", () => {
                image.remove();
                artwork.textContent = review.title;
            });

            artwork.appendChild(image);

            const content = document.createElement("div");
            content.className = "review-content";

            const genre = document.createElement("p");
            genre.className = "review-genre";
            genre.textContent = review.genre;

            const title = document.createElement("h3");
            title.textContent = review.title;

            const excerpt = document.createElement("p");
            excerpt.className = "review-excerpt";
            excerpt.textContent = review.excerpt;

            content.append(genre, title);

            if (review.partner) {
                const partner = document.createElement("span");
                partner.className = "partner-badge";
                partner.textContent = "Kristala Partner";
                content.appendChild(partner);
            }

            content.appendChild(excerpt);

            const link = document.createElement("a");
            link.className = "button button-outline";
            link.href = review.url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Read Review";
            link.setAttribute(
                "aria-label",
                `Read Feral's review of ${review.title}`
            );

            content.appendChild(link);
            card.append(artwork, content);
            fragment.appendChild(card);
        });

        gallery.replaceChildren(fragment);

    } catch (error) {
        console.error("Game reviews:", error);
        gallery.textContent =
            "Game reviews are temporarily unavailable.";
    }
})();
