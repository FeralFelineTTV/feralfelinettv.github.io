
// FeralFelineTTV — Mobile Navigation

(() => {
    const toggle = document.getElementById("menu-toggle");
    const nav = document.getElementById("main-nav");

    if (!toggle || !nav) return;

    toggle.closest(".header-content")
          .classList.add("menu-ready");

    function setMenu(open) {
        nav.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", String(open));
    }

    toggle.addEventListener("click", () => {
        setMenu(!nav.classList.contains("is-open"));
    });

    nav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            setMenu(false);
        });
    });

    document.addEventListener("keydown", event => {
        if (
            event.key === "Escape" &&
            nav.classList.contains("is-open")
        ) {
            setMenu(false);
            toggle.focus();
        }
    });

    window.matchMedia("(min-width: 600px)")
        .addEventListener("change", event => {
            if (event.matches) setMenu(false);
        });
})();
