// Room details stay in the fragment. Never look up a room from the website.
const byId = id => document.getElementById(id);
const play = byId("install").href;
let currentCode = "";

function showInvite() {
  const url = new URL(location.href);
  const valid = url.href === url.origin + "/reactor/join/" + url.hash &&
    /^#[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}\.[a-f0-9]{32}$/.test(url.hash);
  currentCode = valid ? url.hash.slice(1, 9) : "";
  byId("status").textContent = "";
  byId("invite").hidden = !valid;
  byId("code").textContent = currentCode;
  byId("heading").textContent = valid ? "You’re invited!" : "Join a room";
  byId("help").textContent = valid
    ? "If the game doesn’t open, copy the code first."
    : "Ask the host for a fresh link or the eight-character room code.";
  const open = byId("open");
  open.hidden = !valid || !/Android/i.test(navigator.userAgent);
  open.removeAttribute("href");
  if (!open.hidden) {
    open.href = "intent://prankulsingh.in/reactor/join/" + url.hash +
      "#Intent;scheme=https;package=in.prankulsingh.reactor;S.browser_fallback_url=" +
      encodeURIComponent(play) + ";end";
  }
}

byId("copy").addEventListener("click", async () => {
  const code = currentCode;
  if (!code) return;
  try {
    await navigator.clipboard.writeText(code);
    if (currentCode === code) byId("status").textContent = "Copied!";
  } catch {
    if (currentCode !== code) return;
    window.getSelection()?.selectAllChildren(byId("code"));
    byId("status").textContent = "Select the code and copy it manually.";
  }
});
window.addEventListener("hashchange", showInvite);
showInvite();
