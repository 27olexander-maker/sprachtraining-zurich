/* static-render helper: ?render hides the sticky CTA for screenshots */
if (/render/.test(location.search)) document.body.classList.add("render");

document.documentElement.classList.remove("nojs");document.documentElement.classList.add("js");
