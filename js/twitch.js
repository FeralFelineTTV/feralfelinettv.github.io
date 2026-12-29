
// FeralFelineTTV — Twitch Integration

(() => {
    const channel = "feralfeline";
    const container = document.getElementById("twitch-player");
    const status = document.getElementById("stream-status");

    if (!container || !status) return;

    let player = null;

    function setStatus(state, message) {
        status.dataset.state = state;
        status.textContent = message;
    }

    function showFallback(message) {
        player = null;
        container.classList.remove("player-active");

        const link = document.createElement("a");

        link.href = `https://www.twitch.tv/${channel}`;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = message;

        container.replaceChildren(link);

        setStatus("unknown", "Check Twitch");
    }

    function loadPlayer() {
        // Twitch requires a web server, not a local HTML file.
        if (window.location.protocol === "file:") {
            showFallback("Watch on Twitch");
            return;
        }

        // Respect Twitch's minimum player dimensions.
        if (container.clientWidth < 400) {
            if (player || !container.querySelector("a")) {
                showFallback("Watch on Twitch");
            }
            return;
        }

        if (player) return;

        if (!window.Twitch || !window.Twitch.Player) {
            showFallback("Open stream on Twitch");
            return;
        }

        container.replaceChildren();
        container.classList.add("player-active");

        setStatus("unknown", "Checking status…");

        try {
            const currentPlayer = new Twitch.Player(
                "twitch-player",
                {
                    channel: channel,
                    width: "100%",
                    height: "100%",
                    parent: [window.location.hostname],
                    autoplay: false
                }
            );

            player = currentPlayer;

            currentPlayer.addEventListener(
                Twitch.Player.ONLINE,
                () => {
                    if (player === currentPlayer) {
                        setStatus("live", "LIVE NOW");
                    }
                }
            );

            currentPlayer.addEventListener(
                Twitch.Player.OFFLINE,
                () => {
                    if (player === currentPlayer) {
                        setStatus("offline", "OFFLINE");
                    }
                }
            );

            window.setTimeout(() => {
                if (
                    player === currentPlayer &&
                    status.dataset.state === "unknown"
                ) {
                    setStatus("unknown", "Status on Twitch");
                }
            }, 15000);

        } catch (error) {
            console.error("Twitch player:", error);
            showFallback("Open stream on Twitch");
        }
    }

    loadPlayer();

    if ("ResizeObserver" in window) {
        const observer = new ResizeObserver(loadPlayer);
        observer.observe(container);
    } else {
        window.addEventListener("resize", loadPlayer);
    }
})();
