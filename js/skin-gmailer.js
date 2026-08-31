/* ============================================================
   GMAILER skin — renders the webmail experience.
   Talks to the game through POL.game.open / POL.game.state.
   ============================================================ */
(function () {
  "use strict";
  const { esc, senderInitial } = POL.util;
  const I = POL.icon;

  const sk = {
    root: null,
    folder: "inbox",
    tab: "primary",
    q: "",
    stars: new Set(),
    view: "list",          /* list | thread */
    moreOpen: false,

    mount(stage) {
      const S = POL.game.state;
      const me = S.player;
      this.folder = "inbox"; this.tab = "primary"; this.q = ""; this.view = "list"; this.stars = new Set(); this.moreOpen = false;
      stage.innerHTML = `
      <div class="gm" id="gmRoot">
        <div class="gm-top">
          <button class="icbtn" data-act="drawer" aria-label="Main menu">${I.m("menu", 22)}</button>
          <div class="gm-logo">${I.gmailerLogo(26)}</div>
          <div class="gm-search">
            <button class="icbtn" aria-label="Search">${I.m("search", 20)}</button>
            <input id="gmQ" type="text" placeholder="Search mail" autocomplete="off">
            <button class="icbtn" aria-label="Search options">${I.m("tune", 20)}</button>
          </div>
          <div class="gm-topright">
            <button class="icbtn" data-act="sim" aria-label="Support">${I.m("help", 20)}</button>
            <button class="icbtn" data-act="sim" aria-label="Settings">${I.m("settings", 20)}</button>
            <button class="icbtn" data-act="sim" aria-label="Apps">${I.m("apps", 20)}</button>
            <div class="gm-avatar">${esc(POL.util.initials(me.first, me.last))}</div>
          </div>
        </div>
        <div class="gm-body">
          <div class="gm-side" id="gmSide"></div>
          <div class="gm-main" id="gmMain"></div>
        </div>
        <div class="gm-scrim" id="gmScrim"></div>
        <div class="gm-composewin" id="gmCompose">
          <div class="gm-composehead">New Message
            <button class="icbtn" data-act="compose-close" aria-label="Close">${I.m("close", 16)}</button>
          </div>
          <input type="text" placeholder="Recipients">
          <input type="text" placeholder="Subject">
          <textarea placeholder=""></textarea>
          <div class="gm-composefoot">
            <button class="gm-sendbtn" data-act="compose-send">Send</button>
            <button class="icbtn" data-act="compose-close" aria-label="Discard draft" style="margin-left:auto">${I.m("trash", 19)}</button>
          </div>
        </div>
      </div>`;
      this.root = stage.querySelector("#gmRoot");
      this.renderSide();
      this.renderList();
      this.wire();
    },

    /* ---------- left nav ---------- */
    renderSide() {
      const S = POL.game.state;
      const unread = S.order.filter((id) => !S.opened.has(id)).length;
      const item = (key, icon, label, ct, act) => `
        <div class="gm-navitem ${act ? "act" : ""}" data-folder="${key}">
          ${I.m(icon, 20)}<span>${label}</span>${ct ? `<span class="ct">${ct}</span>` : ""}
        </div>`;
      let html = `
        <button class="gm-compose" data-act="compose-open">${I.m("edit", 22)} Compose</button>
        <div class="gm-nav">
          ${item("inbox", "inbox", "Inbox", unread || "", this.folder === "inbox")}
          ${item("starred", "star", "Starred", "", this.folder === "starred")}
          ${item("snoozed", "schedule", "Snoozed", "", this.folder === "snoozed")}
          ${item("sent", "send", "Sent", "", this.folder === "sent")}
          ${item("drafts", "draft", "Drafts", POL.FOLDER_FILLER.drafts.length, this.folder === "drafts")}
          <div class="gm-navitem" data-act="more">${I.m(this.moreOpen ? "expandLess" : "expandMore", 20)}<span>${this.moreOpen ? "Less" : "More"}</span></div>
          ${this.moreOpen ? item("spam", "report", "Spam", "", this.folder === "spam") + item("trash", "trash", "Trash", "", this.folder === "trash") : ""}
        </div>
        <div class="gm-labelhead"><span>Labels</span><button class="icbtn" data-act="sim" style="width:32px;height:32px" aria-label="Create new label">${I.m("add", 18)}</button></div>
        <div class="gm-navitem" data-act="sim"><span class="gm-label-dot" style="background:#6FD3C7"></span><span>Expo leads</span></div>
        <div class="gm-navitem" data-act="sim"><span class="gm-label-dot" style="background:#B99AFF"></span><span>Vendors</span></div>`;
      this.root.querySelector("#gmSide").innerHTML = html;
    },

    /* ---------- list ---------- */
    gameRows() {
      const S = POL.game.state;
      let ids = S.order.slice();
      if (this.folder === "starred") ids = ids.filter((id) => this.stars.has(id));
      if (this.q) {
        const q = this.q.toLowerCase();
        ids = ids.filter((id) => {
          const e = POL.game.byId(id);
          return (e.fromName + " " + e.subject + " " + e.preview).toLowerCase().includes(q);
        });
      }
      return ids;
    },

    renderList() {
      this.view = "list";
      const S = POL.game.state;
      const main = this.root.querySelector("#gmMain");
      const inGame = this.folder === "inbox" || this.folder === "starred";

      let rowsHtml = "";
      let countLabel = "";
      if (inGame && this.tab !== "primary") {
        rowsHtml = this.empty("Nothing in " + (this.tab === "promotions" ? "Promotions" : "Social") + " — the action is in Primary.");
      } else if (inGame) {
        const ids = this.gameRows();
        countLabel = ids.length ? `1&ndash;${ids.length} of ${ids.length}` : "";
        rowsHtml = ids.map((id) => {
          const e = POL.game.byId(id);
          const opened = S.opened.has(id);
          const v = S.verdicts[e.id];
          const starred = this.stars.has(id);
          return `
          <div class="gm-row ${opened ? "" : "unread"}" data-open="${id}">
            <span class="rowbtn rb-check" data-act="sim">${I.m("checkbox", 18)}</span>
            <span class="rowbtn ${starred ? "starred" : ""}" data-star="${id}" aria-label="Star">${I.m(starred ? "starFill" : "star", 18)}</span>
            <span class="gm-from">${esc(e.fromName)}</span>
            <span class="gm-subjwrap"><span class="sj">${esc(e.subject)}</span><span class="pv"> &mdash; ${esc(e.preview)}</span></span>
            <span class="gm-vmark ${v === "phish" ? "phish" : v === "legit" ? "legit" : "none"}"></span>
            <span class="gm-time">${esc(e.time)}</span>
            <span class="gm-hoveracts">
              <span class="icbtn" data-act="locked" aria-label="Archive">${I.m("archive", 18)}</span>
              <span class="icbtn" data-act="locked" aria-label="Delete">${I.m("trash", 18)}</span>
              <span class="icbtn" data-act="locked" aria-label="Mark as read">${I.m("markUnread", 18)}</span>
              <span class="icbtn" data-act="locked" aria-label="Snooze">${I.m("schedule", 18)}</span>
            </span>
          </div>`;
        }).join("");
        if (!rowsHtml) rowsHtml = this.empty(this.q ? "No results for “" + esc(this.q) + "”." : "No starred messages yet. Tap the star next to a message.");
      } else if (this.folder === "sent" || this.folder === "drafts") {
        const items = POL.FOLDER_FILLER[this.folder];
        countLabel = `1&ndash;${items.length} of ${items.length}`;
        rowsHtml = items.map((f, i) => `
          <div class="gm-row" data-openfiller="${this.folder}:${i}">
            <span class="rowbtn rb-check" data-act="sim">${I.m("checkbox", 18)}</span>
            <span class="rowbtn" data-act="sim">${I.m("star", 18)}</span>
            <span class="gm-from">${this.folder === "drafts" ? '<span style="color:#D93025">Draft</span>' : esc(f.fromName)}</span>
            <span class="gm-subjwrap"><span class="sj">${esc(f.subject)}</span><span class="pv"> &mdash; ${esc(f.preview)}</span></span>
            <span class="gm-time">${esc(f.time)}</span>
          </div>`).join("");
      } else {
        rowsHtml = this.empty(
          this.folder === "spam" ? "Hooray, no spam here!" :
          this.folder === "trash" ? "No conversations in Trash." : "Nothing here yet.");
      }

      main.innerHTML = `
        <div class="gm-toolbar">
          <span class="gm-check icbtn" data-act="sim" style="width:auto;border-radius:8px;padding:0 4px">${I.m("checkbox", 18)}${I.m("expandMore", 16)}</span>
          <button class="icbtn" data-act="refresh" aria-label="Refresh">${I.m("refresh", 19)}</button>
          <button class="icbtn" data-act="sim" aria-label="More">${I.m("moreVert", 19)}</button>
          <span class="gm-count">${countLabel}</span>
          <button class="icbtn" data-act="sim" aria-label="Newer" ${countLabel ? "" : "disabled"}>${I.m("chevronLeft", 19)}</button>
          <button class="icbtn" data-act="sim" aria-label="Older" ${countLabel ? "" : "disabled"}>${I.m("chevronRight", 19)}</button>
        </div>
        ${inGame && this.folder === "inbox" ? `
        <div class="gm-tabs">
          <div class="gm-tab ${this.tab === "primary" ? "act" : ""}" data-tab="primary">${I.m("inbox", 19)} Primary</div>
          <div class="gm-tab ${this.tab === "promotions" ? "act" : ""}" data-tab="promotions">${I.m("tag", 19)} Promotions</div>
          <div class="gm-tab ${this.tab === "social" ? "act" : ""}" data-tab="social">${I.m("people", 19)} Social</div>
        </div>` : ""}
        <div class="gm-list">${rowsHtml}</div>`;
      POL.game.setActive(null);
    },

    empty(msg) {
      return `<div class="gm-empty">${I.m("mail", 44)}<div>${msg}</div></div>`;
    },

    /* ---------- thread ---------- */
    openEmail(id) {
      const S = POL.game.state;
      const e = POL.game.byId(id);
      const b = POL.BRANDS[e.brand];
      const me = S.player;
      const idx = S.order.indexOf(id) + 1;
      this.view = "thread";
      const starred = this.stars.has(id);
      this.root.querySelector("#gmMain").innerHTML = `
        <div class="gm-threadbar">
          <button class="icbtn" data-act="back" aria-label="Back to Inbox">${I.m("back", 20)}</button>
          <button class="icbtn" data-act="locked" aria-label="Archive">${I.m("archive", 19)}</button>
          <button class="icbtn" data-act="locked" aria-label="Report spam">${I.m("report", 19)}</button>
          <button class="icbtn" data-act="locked" aria-label="Delete">${I.m("trash", 19)}</button>
          <span style="width:1px;height:20px;background:#E9EBEF;margin:0 6px"></span>
          <button class="icbtn" data-act="locked" aria-label="Mark unread">${I.m("markUnread", 19)}</button>
          <button class="icbtn" data-act="locked" aria-label="Snooze">${I.m("schedule", 19)}</button>
          <button class="icbtn" data-act="sim" aria-label="More">${I.m("moreVert", 19)}</button>
          <span class="gm-count" style="margin-left:auto">${idx} of ${S.order.length}</span>
          <button class="icbtn" data-act="sim" aria-label="Newer">${I.m("chevronLeft", 19)}</button>
          <button class="icbtn" data-act="sim" aria-label="Older">${I.m("chevronRight", 19)}</button>
        </div>
        <div class="gm-thread">
          <div class="gm-thread-inner">
            <h2 class="gm-subject">${esc(e.subject)} <span class="lbl">Inbox</span></h2>
            <div class="gm-msghead">
              <div class="ava" style="background:${b.color}">${esc(senderInitial(e.fromName))}</div>
              <div class="who">
                <div><span class="nm">${esc(e.fromName)}</span> <span class="ad">&lt;${esc(e.fromAddr)}&gt;</span></div>
                <div class="tome">to ${e.toOverride ? esc(e.toOverride) : "me"} ${I.m("expandMore", 15)}</div>
              </div>
              <div class="when">
                <span>${esc(e.time)}<span class="ago"> (0 minutes ago)</span></span>
                <span class="icbtn" data-star="${id}" style="width:32px;height:32px" aria-label="Star">${I.m(starred ? "starFill" : "star", 18)}</span>
                <span class="icbtn" data-act="locked" style="width:32px;height:32px" aria-label="Reply">${I.m("reply", 18)}</span>
                <span class="icbtn" data-act="sim" style="width:32px;height:32px" aria-label="More">${I.m("moreVert", 18)}</span>
              </div>
            </div>
            <div class="mailbody">${e.body}</div>
            <div class="gm-replyrow">
              <button class="gm-replybtn" data-act="locked">${I.m("reply", 18)} Reply</button>
              <button class="gm-replybtn" data-act="locked">${I.m("forward", 18)} Forward</button>
            </div>
          </div>
        </div>`;
      this.root.querySelector(".gm-thread").scrollTop = 0;
    },

    openFiller(folder, i) {
      const f = POL.FOLDER_FILLER[folder][i];
      this.view = "thread";
      this.root.querySelector("#gmMain").innerHTML = `
        <div class="gm-threadbar">
          <button class="icbtn" data-act="back" aria-label="Back">${I.m("back", 20)}</button>
        </div>
        <div class="gm-thread"><div class="gm-thread-inner">
          <h2 class="gm-subject">${esc(f.subject)} <span class="lbl">${folder === "sent" ? "Sent" : "Draft"}</span></h2>
          <div class="mailbody"><p>${esc(f.preview)}</p><p class="small">${folder === "sent" ? "You sent this earlier. It's not part of the game." : "An unfinished draft. It's not part of the game."}</p></div>
        </div></div>`;
      POL.game.setActive(null);
    },

    closeEmail() { this.renderList(); this.renderSide(); },

    refresh() { if (this.view === "list") { this.renderList(); this.renderSide(); } },

    /* ---------- events ---------- */
    wire() {
      const root = this.root;
      const q = root.querySelector("#gmQ");
      q.addEventListener("input", () => { this.q = q.value.trim(); if (this.view === "list") this.renderList(); });

      root.addEventListener("click", (ev) => {
        const t = ev.target;
        const starBtn = t.closest("[data-star]");
        if (starBtn) {
          ev.stopPropagation();
          const id = +starBtn.dataset.star;
          this.stars.has(id) ? this.stars.delete(id) : this.stars.add(id);
          if (this.view === "list") this.renderList();
          else { const e2 = POL.game.state.current; if (e2) this.openEmail(e2); }
          return;
        }
        const act = t.closest("[data-act]");
        if (act) {
          ev.stopPropagation();
          const a = act.dataset.act;
          if (a === "drawer") { root.querySelector("#gmSide").classList.add("open"); root.querySelector("#gmScrim").classList.add("on"); }
          else if (a === "more") { this.moreOpen = !this.moreOpen; this.renderSide(); }
          else if (a === "back") { POL.game.closeEmail(); }
          else if (a === "refresh") { this.renderList(); this.renderSide(); POL.game.toast("Inbox is up to date"); }
          else if (a === "compose-open") { root.querySelector("#gmCompose").classList.add("on"); this.closeDrawer(); }
          else if (a === "compose-close") { root.querySelector("#gmCompose").classList.remove("on"); }
          else if (a === "compose-send") { root.querySelector("#gmCompose").classList.remove("on"); POL.game.toast("Simulation — nothing was actually sent 😉"); }
          else if (a === "locked") { POL.game.toast("Locked during the game — every email needs your verdict instead."); }
          else if (a === "sim") { POL.game.toast("Just for looks — this is a simulation."); }
          return;
        }
        if (t.closest("#gmScrim")) { this.closeDrawer(); return; }
        const nav = t.closest("[data-folder]");
        if (nav) { this.folder = nav.dataset.folder; this.closeDrawer(); this.renderSide(); this.renderList(); return; }
        const tab = t.closest("[data-tab]");
        if (tab) { this.tab = tab.dataset.tab; this.renderList(); return; }
        const filler = t.closest("[data-openfiller]");
        if (filler) { const [f, i] = filler.dataset.openfiller.split(":"); this.openFiller(f, +i); return; }
        const row = t.closest("[data-open]");
        if (row) { POL.game.open(+row.dataset.open); return; }
      });
    },

    closeDrawer() {
      this.root.querySelector("#gmSide").classList.remove("open");
      this.root.querySelector("#gmScrim").classList.remove("on");
    },
  };

  POL.skins = POL.skins || {};
  POL.skins.gmailer = sk;
})();
