/* ============================================================
   OUTLOOKER skin — desktop three-pane webmail (folders / list /
   reading pane), slide-over reading on mobile.
   ============================================================ */
(function () {
  "use strict";
  const { esc, senderInitial } = POL.util;
  const I = POL.icon;

  const sk = {
    root: null,
    folder: "inbox",
    tab: "focused",
    q: "",
    flags: new Set(),
    selected: null,

    mount(stage) {
      const S = POL.game.state;
      const me = S.player;
      this.folder = "inbox"; this.tab = "focused"; this.q = ""; this.flags = new Set(); this.selected = null;
      stage.innerHTML = `
      <div class="ol" id="olRoot">
        <div class="ol-top">
          <button class="icbtn" data-act="drawer" aria-label="Navigation">${I.f("waffle", 20)}</button>
          <div class="ol-brand">${I.outlookerLogo(26)}</div>
          <div class="ol-search">${I.f("search", 16)}<input id="olQ" type="text" placeholder="Search" autocomplete="off"></div>
          <div class="ol-topright">
            <button class="icbtn" data-act="sim" aria-label="Meet now">${I.f("video", 19)}</button>
            <button class="icbtn" data-act="sim" aria-label="Notifications">${I.f("bell", 19)}</button>
            <button class="icbtn" data-act="sim" aria-label="Settings">${I.f("gear", 19)}</button>
            <button class="icbtn" data-act="sim" aria-label="Help">${I.f("help", 19)}</button>
            <div class="ol-avatar">${esc(POL.util.initials(me.first, me.last))}</div>
          </div>
        </div>
        <div class="ol-cmd">
          <button class="ol-newmail" data-act="compose-open">${I.f("mailAdd", 17)} New mail ${I.f("chevDown", 13)}</button>
          <span class="sep"></span>
          <button class="cmdbtn" data-act="locked">${I.f("del", 18)}<span>Delete</span></button>
          <button class="cmdbtn" data-act="locked">${I.f("archive", 18)}<span>Archive</span></button>
          <button class="cmdbtn" data-act="locked">${I.f("shield", 18)}<span>Report</span></button>
          <button class="cmdbtn" data-act="locked">${I.f("sweep", 18)}<span>Sweep</span></button>
          <button class="cmdbtn" data-act="locked">${I.f("folderArrow", 18)}<span>Move to</span></button>
          <span class="sep"></span>
          <button class="cmdbtn" data-act="locked">${I.f("reply", 18)}<span>Reply</span></button>
          <button class="cmdbtn" data-act="locked">${I.f("replyAll", 18)}<span>Reply all</span></button>
          <button class="cmdbtn" data-act="locked">${I.f("forward", 18)}<span>Forward</span></button>
          <span class="sep"></span>
          <button class="cmdbtn" data-act="locked">${I.f("read", 18)}<span>Read / Unread</span></button>
          <button class="cmdbtn" data-act="locked">${I.f("flag", 18)}<span>Flag / Unflag</span></button>
          <button class="cmdbtn" data-act="sim">${I.f("more", 18)}</button>
        </div>
        <div class="ol-body">
          <div class="ol-folders" id="olFolders"></div>
          <div class="ol-list">
            <div class="ol-listtop">
              <div class="ol-listtabs">
                <div class="ol-ltab ${this.tab === "focused" ? "act" : ""}" data-tab="focused">Focused</div>
                <div class="ol-ltab" data-tab="other">Other</div>
                <button class="ol-filter" data-act="sim">${I.f("filter", 16)} Filter</button>
              </div>
            </div>
            <div class="ol-rows" id="olRows"></div>
          </div>
          <div class="ol-read" id="olRead"></div>
        </div>
        <div class="ol-scrim" id="olScrim"></div>
        <div class="ol-composewin" id="olCompose">
          <div class="ol-composehead">New mail
            <button class="icbtn" data-act="compose-close" aria-label="Close">${I.f("close", 15)}</button>
          </div>
          <input type="text" placeholder="To">
          <input type="text" placeholder="Add a subject">
          <textarea placeholder=""></textarea>
          <div class="ol-composefoot">
            <button class="ol-sendbtn" data-act="compose-send">${I.f("send", 15)} Send</button>
            <button class="icbtn" data-act="compose-close" aria-label="Discard" style="margin-left:auto">${I.f("del", 17)}</button>
          </div>
        </div>
      </div>`;
      this.root = stage.querySelector("#olRoot");
      this.renderFolders();
      this.renderRows();
      this.renderReadEmpty();
      this.wire();
    },

    renderFolders() {
      const S = POL.game.state;
      const unread = S.order.filter((id) => !S.opened.has(id)).length;
      const item = (key, icon, label, ct) => `
        <div class="ol-navitem ${this.folder === key ? "act" : ""}" data-folder="${key}">
          ${I.f(icon, 17)}<span>${label}</span>${ct ? `<span class="ct">${ct}</span>` : ""}
        </div>`;
      this.root.querySelector("#olFolders").innerHTML = `
        <div class="ol-sect">${I.f("star", 14)} Favorites</div>
        ${item("inbox", "inbox", "Inbox", unread || "")}
        ${item("sent", "sent", "Sent Items", "")}
        ${item("drafts", "note", "Drafts", POL.FOLDER_FILLER.drafts.length)}
        <div class="ol-sect" style="margin-top:10px">${I.f("chevDown", 13)} ${esc(S.player.email || "Your mailbox")}</div>
        ${item("inbox2", "inbox", "Inbox", unread || "")}
        ${item("junk", "junk", "Junk Email", "")}
        ${item("drafts2", "note", "Drafts", "")}
        ${item("sent2", "sent", "Sent Items", "")}
        ${item("deleted", "del", "Deleted Items", "")}
        ${item("archive", "archive", "Archive", "")}
        ${item("notes", "note", "Notes", "")}`;
    },

    gameRows() {
      const S = POL.game.state;
      let ids = S.order.slice();
      if (this.q) {
        const q = this.q.toLowerCase();
        ids = ids.filter((id) => {
          const e = POL.game.byId(id);
          return (e.fromName + " " + e.subject + " " + e.preview).toLowerCase().includes(q);
        });
      }
      return ids;
    },

    renderRows() {
      const S = POL.game.state;
      const box = this.root.querySelector("#olRows");
      const fkey = this.folder.replace(/2$/, "");
      if (this.tab === "other" && fkey === "inbox") {
        box.innerHTML = this.empty("Nothing in Other. Focused has everything today.");
        return;
      }
      if (fkey === "inbox") {
        const ids = this.gameRows();
        box.innerHTML = ids.map((id) => {
          const e = POL.game.byId(id);
          const b = POL.BRANDS[e.brand];
          const opened = S.opened.has(id);
          const v = S.verdicts[e.id];
          return `
          <div class="ol-row ${opened ? "" : "unread"} ${this.selected === id ? "sel" : ""}" data-open="${id}">
            <div class="ol-rowava" style="background:${b.color}">${esc(senderInitial(e.fromName))}</div>
            <div class="ol-rowmain">
              <div class="ol-r1"><span class="fr">${esc(e.fromName)}</span><span class="tm">${esc(e.time)}</span></div>
              <div class="ol-r2">${esc(e.subject)}</div>
              <div class="ol-r3">${esc(e.preview)}</div>
            </div>
            <span class="ol-vmark ${v === "phish" ? "phish" : v === "legit" ? "legit" : ""}"></span>
          </div>`;
        }).join("") || this.empty(this.q ? "No results for “" + esc(this.q) + "”." : "All clear here.");
      } else if (fkey === "sent" || fkey === "drafts") {
        const items = POL.FOLDER_FILLER[fkey === "sent" ? "sent" : "drafts"];
        box.innerHTML = items.map((f, i) => `
          <div class="ol-row" data-openfiller="${fkey === "sent" ? "sent" : "drafts"}:${i}">
            <div class="ol-rowava" style="background:#5B5FC7">${esc(senderInitial(S.player.first || "M"))}</div>
            <div class="ol-rowmain">
              <div class="ol-r1"><span class="fr">${fkey === "drafts" ? '<span style="color:#C4314B">[Draft]</span>' : "Me"}</span><span class="tm">${esc(f.time)}</span></div>
              <div class="ol-r2">${esc(f.subject)}</div>
              <div class="ol-r3">${esc(f.preview)}</div>
            </div>
          </div>`).join("");
      } else {
        box.innerHTML = this.empty(
          fkey === "junk" ? "Junk is empty. Nice and tidy." :
          fkey === "deleted" ? "Nothing has been deleted." :
          fkey === "archive" ? "No archived items." : "Looks empty over here.");
      }
    },

    empty(msg) {
      return `<div class="ol-read-empty" style="display:flex;padding:50px 20px">${I.f("read", 40)}<div>${msg}</div></div>`;
    },

    renderReadEmpty() {
      this.root.querySelector("#olRead").innerHTML = `
        <div class="ol-read-empty">
          ${I.f("read", 52)}
          <div><b style="color:#242424;font-size:15px">Select an item to read</b><br><span style="font-size:13px">Every email in the Inbox needs your verdict.</span></div>
        </div>`;
      this.root.querySelector("#olRead").classList.remove("open");
    },

    openEmail(id) {
      const S = POL.game.state;
      const e = POL.game.byId(id);
      const b = POL.BRANDS[e.brand];
      this.selected = id;
      const read = this.root.querySelector("#olRead");
      read.innerHTML = `
        <div class="ol-readback">
          <button class="icbtn" data-act="back" aria-label="Back to list">${I.f("back", 19)}</button>
          <span style="font-size:14px;font-weight:600">Inbox</span>
        </div>
        <div class="ol-readscroll">
          <div class="ol-readinner">
            <h2 class="ol-subject">${esc(e.subject)}</h2>
            <div class="ol-msghead">
              <div class="ava" style="background:${b.color}">${esc(senderInitial(e.fromName))}</div>
              <div class="who">
                <div class="nm">${esc(e.fromName)}</div>
                <div class="ad">&lt;${esc(e.fromAddr)}&gt;</div>
                <div class="tome">To: ${e.toOverride ? esc(e.toOverride) : "You"}</div>
              </div>
              <div class="right">
                <div class="acts">
                  <button class="icbtn" data-act="locked" aria-label="Reply">${I.f("reply", 17)}</button>
                  <button class="icbtn" data-act="locked" aria-label="Reply all">${I.f("replyAll", 17)}</button>
                  <button class="icbtn" data-act="locked" aria-label="Forward">${I.f("forward", 17)}</button>
                  <button class="icbtn" data-flag="${id}" aria-label="Flag" style="color:${this.flags.has(id) ? "#C4314B" : "#424242"}">${I.f("flag", 17)}</button>
                  <button class="icbtn" data-act="sim" aria-label="More">${I.f("more", 17)}</button>
                </div>
                <div class="when">${esc(e.time)}</div>
              </div>
            </div>
            <div class="ol-mailbody-wrap"><div class="mailbody">${e.body}</div></div>
            <div class="ol-replyrow">
              <button class="ol-replybtn" data-act="locked">${I.f("reply", 16)} Reply</button>
              <button class="ol-replybtn" data-act="locked">${I.f("forward", 16)} Forward</button>
            </div>
          </div>
        </div>`;
      read.classList.add("open");
      read.querySelector(".ol-readscroll").scrollTop = 0;
      this.renderRows();
      this.renderFolders();
    },

    openFiller(folder, i) {
      const f = POL.FOLDER_FILLER[folder][i];
      const read = this.root.querySelector("#olRead");
      this.selected = null;
      read.innerHTML = `
        <div class="ol-readback">
          <button class="icbtn" data-act="back" aria-label="Back to list">${I.f("back", 19)}</button>
          <span style="font-size:14px;font-weight:600">${folder === "sent" ? "Sent Items" : "Drafts"}</span>
        </div>
        <div class="ol-readscroll"><div class="ol-readinner">
          <h2 class="ol-subject">${esc(f.subject)}</h2>
          <div class="mailbody"><p>${esc(f.preview)}</p><p class="small">${folder === "sent" ? "You sent this earlier — it's not part of the game." : "An unfinished draft — it's not part of the game."}</p></div>
        </div></div>`;
      read.classList.add("open");
      POL.game.setActive(null);
    },

    closeEmail() {
      this.selected = null;
      this.renderReadEmpty();
      this.renderRows();
      this.renderFolders();
    },

    refresh() { this.renderRows(); this.renderFolders(); },

    wire() {
      const root = this.root;
      const q = root.querySelector("#olQ");
      q.addEventListener("input", () => { this.q = q.value.trim(); this.renderRows(); });

      root.addEventListener("click", (ev) => {
        const t = ev.target;
        const flagBtn = t.closest("[data-flag]");
        if (flagBtn) {
          ev.stopPropagation();
          const id = +flagBtn.dataset.flag;
          this.flags.has(id) ? this.flags.delete(id) : this.flags.add(id);
          if (POL.game.state.current === id) this.openEmail(id);
          return;
        }
        const act = t.closest("[data-act]");
        if (act) {
          ev.stopPropagation();
          const a = act.dataset.act;
          if (a === "drawer") { root.querySelector("#olFolders").classList.add("open"); root.querySelector("#olScrim").classList.add("on"); }
          else if (a === "back") { POL.game.closeEmail(); }
          else if (a === "compose-open") { root.querySelector("#olCompose").classList.add("on"); this.closeDrawer(); }
          else if (a === "compose-close") { root.querySelector("#olCompose").classList.remove("on"); }
          else if (a === "compose-send") { root.querySelector("#olCompose").classList.remove("on"); POL.game.toast("Simulation — nothing was actually sent 😉"); }
          else if (a === "locked") { POL.game.toast("Locked during the game — give the email a verdict instead."); }
          else if (a === "sim") { POL.game.toast("Just for looks — this is a simulation."); }
          return;
        }
        if (t.closest("#olScrim")) { this.closeDrawer(); return; }
        const nav = t.closest("[data-folder]");
        if (nav) { this.folder = nav.dataset.folder; this.closeDrawer(); POL.game.setActive(null); this.selected = null; this.renderFolders(); this.renderRows(); this.renderReadEmpty(); return; }
        const tab = t.closest("[data-tab]");
        if (tab) {
          this.tab = tab.dataset.tab;
          root.querySelectorAll(".ol-ltab").forEach((x) => x.classList.toggle("act", x.dataset.tab === this.tab));
          this.renderRows(); return;
        }
        const filler = t.closest("[data-openfiller]");
        if (filler) { const [f, i] = filler.dataset.openfiller.split(":"); this.openFiller(f, +i); return; }
        const row = t.closest("[data-open]");
        if (row) { POL.game.open(+row.dataset.open); return; }
      });
    },

    closeDrawer() {
      this.root.querySelector("#olFolders").classList.remove("open");
      this.root.querySelector("#olScrim").classList.remove("on");
    },
  };

  POL.skins = POL.skins || {};
  POL.skins.outlooker = sk;
})();
