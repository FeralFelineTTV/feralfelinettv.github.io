
// FeralFelineTTV — Latest YouTube Videos

(async () => {
    const gallery = document.getElementById("youtube-videos");

    if (!gallery) return;

    try {
        const response = await fetch("data/videos.json");

        if (!response.ok) {
            throw new Error("Could not retrieve video data.");
        }

        const videos = await response.json();
        const fragment = document.createDocumentFragment();

        videos.slice(0, 3).forEach(video => {

            if (!/^[A-Za-z0-9_-]{11}$/.test(video.id)) return;

            const card = document.createElement("article");
            card.className = "video-card";

            const link = document.createElement("a");
            link.href = `https://www.youtube.com/watch?v=${video.id}`;
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            const thumbnail = document.createElement("div");
            thumbnail.className = "video-thumbnail";

            const image = document.createElement("img");
            image.src = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
            image.alt = "";
            image.loading = "lazy";
            image.decoding = "async";

            const title = document.createElement("h3");
            title.textContent = video.title;

            thumbnail.appendChild(image);
            link.append(thumbnail, title);
            card.appendChild(link);
            fragment.appendChild(card);
        });

        if (!fragment.childElementCount) {
            throw new Error("No valid videos found.");
        }

        gallery.replaceChildren(fragment);

    } catch (error) {
        console.error("YouTube gallery:", error);

        const message = document.createElement("p");
        message.textContent =
            "Latest videos are temporarily unavailable.";

        gallery.replaceChildren(message);
    }
})();
