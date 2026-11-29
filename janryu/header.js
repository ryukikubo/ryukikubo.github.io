"use strict";

const appHeader = document.getElementById("app-header");
const headerToggle = document.getElementById("header-toggle");

headerToggle.addEventListener("click", () => {
    appHeader.hidden = !appHeader.hidden;
    const label = appHeader.hidden ? "ヘッダーを表示" : "ヘッダーを非表示";
    headerToggle.setAttribute("aria-expanded", String(!appHeader.hidden));
    headerToggle.setAttribute("aria-label", label);
    headerToggle.title = label;
});
