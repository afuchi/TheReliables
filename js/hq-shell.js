(() => {
  const q = s => document.querySelector(s);
  const W = {
    b: null,
    t: { dispatch: "contracts", personnel: "staff", workshop: "upgrades", records: "ledger" },
  };
  const DEF = {
    dispatch: "contracts",
    personnel: "staff",
    workshop: "upgrades",
    guild: "guild",
    records: "ledger",
    clinic: "clinic",
  };
  const B = [
    ["dispatch", "01", "Dispatch office", "Expeditions & deployment"],
    ["personnel", "02", "Personnel quarters", "Crew & recruitment"],
    ["workshop", "03", "Workshop", "Projects & upgrades"],
    ["guild", "04", "Guild office", "Standing, dues & perks"],
    ["records", "05", "Records archive", "Reports & company history"],
    ["clinic", "06", "Village clinic", "Beds & recovery"],
  ];
  const MENU = {
    dispatch: [
      ["contracts", "Dispatch"],
      ["records", "Departure records"],
    ],
    personnel: [
      ["staff", "Staff"],
      ["work", "Work"],
      ["records", "People & history"],
    ],
    workshop: [
      ["upgrades", "Upgrades"],
      ["projects", "Projects"],
      ["favours", '"Staff favours"'],
    ],
    guild: [["guild", "Standing & perks"]],
    records: [
      ["ledger", "Company ledger"],
      ["memorial", "Memorial"],
      ["charter", "Permanent Charter"],
    ],
    clinic: [["clinic", "Welfare"]],
  };
  const MAXC = () => 8 + (S.projects && S.projects.hq ? 1 : 0);
  const clr = () => {
    S.inspect = null;
    S.deptWin = null;
    S.favourShop = false;
    S.recruitShop = false;
  };
  const measureTop = () => {
    const t = q("#hqtop");
    if (!t || t.style.display === "none") return;
    document.documentElement.style.setProperty(
      "--topH",
      Math.round(t.getBoundingClientRect().bottom) + "px",
    );
  };
  let hovId = null;
  const applyYard = () => {
    document
      .querySelectorAll("#yard .lbl")
      .forEach(l => l.classList.toggle("hov", l.dataset.b === hovId));
    document
      .querySelectorAll("#yard .bd")
      .forEach(g => g.classList.toggle("sel", g.dataset.b === W.b));
  };
  function runDepartmentClose(action) {
    if (action === "personnel-close") {
      S.inspect = null;
      sfx("panelClose");
      render();
    } else if (action === "dept-close") closeDeptWin();
    else if (action === "rep-close") closeRep();
    else if (action === "recruitment-close") {
      S.recruitShop = false;
      W.b = null;
      sfx("panelClose");
      render();
    } else if (action === "favours-close") {
      S.favourShop = false;
      W.b = null;
      sfx("panelClose");
      render();
    }
  }
  const setHov = id => {
    if (id === hovId) return;
    hovId = id;
    applyYard();
  };
  const swipeClose = (el, cls, dir) => {
    let x0 = 0,
      y0 = 0,
      on = false;
    el.addEventListener(
      "touchstart",
      e => {
        const t = e.touches[0];
        x0 = t.clientX;
        y0 = t.clientY;
        on = true;
      },
      { passive: true },
    );
    el.addEventListener(
      "touchend",
      e => {
        if (!on) return;
        on = false;
        const t = e.changedTouches[0],
          dx = t.clientX - x0,
          dy = t.clientY - y0;
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6 && Math.sign(dx) === dir)
          document.body.classList.remove(cls);
      },
      { passive: true },
    );
  };
  const syncDrawers = () => {
    const c = document.body.classList;
    [
      ["#navtab", "#hqnav", "navopen"],
      ["#sidetab", "#sidedrawer", "sideopen"],
    ].forEach(([t, d, k]) => {
      const tb = q(t),
        dr = q(d),
        open = c.contains(k);
      if (tb) {
        tb.setAttribute("aria-expanded", open);
        tb.setAttribute("aria-controls", d.slice(1));
      }
      if (dr) dr.inert = !open;
    });
  };
  const syncDockH = () => {
    const d = q("#dock");
    if (d) document.documentElement.style.setProperty("--dockH", (d.offsetHeight || 44) + "px");
  };

  /* HQ controls use delegated actions so freshly rendered panels need no inline JS. */
  document.addEventListener("keydown", e => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const el = e.target.closest('[data-action][role="button"]');
    if (!el) return;
    e.preventDefault();
    el.click();
  });
  /*
   * THE click handler for the whole game. Any element with data-action="name" ends up in the
   * switch below. To add a button: put data-action="my-thing" (plus data-id / data-value if you
   * need them) in the HTML you render, then add a `case "my-thing":` here.
   */
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    switch (el.dataset.action) {
      case "hq-go":
        window.hqGo(el.dataset.value);
        break;
      case "hq-close":
        window.hqClose();
        break;
      case "desk-supplies":
        W.b = "workshop";
        W.t.workshop = "upgrades";
        S.screen = "base";
        sfx("panelOpen");
        render();
        document.querySelector("#ws #supply-station")?.scrollIntoView({ behavior: "smooth", block: "center" });
        break;
      case "desk-clinic":
        window.hqGo("clinic");
        break;
      case "desk-personnel":
        window.hqGo("personnel");
        break;
      case "hq-open-projects":
        document.body.classList.remove("navopen");
        clr();
        W.b = "workshop";
        W.t.workshop = "projects";
        S.screen = "base";
        sfx("panelOpen");
        render();
        break;
      case "hq-open-favours":
        document.body.classList.remove("navopen");
        clr();
        W.b = "workshop";
        W.t.workshop = "favours";
        S.screen = "base";
        S.favourShop = true;
        sfx("panelOpen");
        render();
        break;
      case "hq-tab":
        window.hqTab(el.dataset.value);
        break;
      case "settings-toggle":
        settingsOpen = !settingsOpen;
        resetConfirm = false;
        sfx(settingsOpen ? "panelOpen" : "panelClose");
        render();
        break;
      case "records-toggle":
        S.screen = S.screen === "rec" ? "base" : "rec";
        sfx("paperClick");
        render();
        break;
      case "settings-overlay-close":
        if (e.target === el) {
          settingsOpen = false;
          resetConfirm = false;
          sfx("panelClose");
          render();
        }
        break;
      case "settings-close":
        settingsOpen = false;
        resetConfirm = false;
        sfx("panelClose");
        render();
        break;
      case "mute-toggle":
        toggleMute();
        break;
      case "theme-toggle":
        toggleTheme();
        break;
      case "new-company-confirm":
        settingsOpen = false;
        resetConfirm = false;
        init();
        break;
      case "reset-cancel":
        resetConfirm = false;
        sfx("paperClick");
        render();
        break;
      case "reset-start":
        resetConfirm = true;
        sfx("paperClick");
        render();
        break;
      case "dept-overlay-close":
        if (e.target === el) runDepartmentClose(el.dataset.closeAction);
        break;
      case "dept-close":
        runDepartmentClose(el.dataset.closeAction);
        break;
      case "crew-toggle":
        tog(Number(el.dataset.id));
        break;
      case "select-contract":
        S.selectedContract = el.dataset.value;
        sfx("paperClick");
        render();
        break;
      case "inspect-crew":
        document.body.classList.remove("sideopen");
        inspect(Number(el.dataset.id));
        break;
      case "deploy":
        go();
        break;
      case "oil-depart-confirm":
        S.oilDeparturePrompt = false;
        S.oilDepartureAck = `${S.day}:${S.oil}:${S.oilDepartureAmount}`;
        go();
        break;
      case "oil-depart-cancel":
        S.oilDeparturePrompt = false;
        W.b = "workshop";
        W.t.workshop = "upgrades";
        S.screen = "base";
        sfx("paperClick");
        render();
        document
          .querySelector("#ws #supply-station")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
        break;
      case "nav-go":
        document.body.classList.remove("navopen");
        window.hqGo(el.dataset.value);
        break;
      case "open-rep":
        document.body.classList.remove("sideopen");
        openRep(el.dataset.value);
        break;
      case "close-side":
        document.body.classList.remove("sideopen");
        break;
      case "journal-filter":
        jSet(el.dataset.section, el.dataset.value);
        break;
      case "journal-page":
        jGo(el.dataset.section, Number(el.dataset.page));
        break;
      case "journal-jump":
        S.screen = "journal";
        S.jFilter = el.dataset.value;
        sfx("paperClick");
        render();
        break;
      case "journal-tab":
        jTab(el.dataset.value);
        break;
      case "claim-retired-favour":
        claimRetiredFavour(Number(el.dataset.index));
        break;
      case "personnel-assign":
        pdAssign(Number(el.dataset.id), el.dataset.value);
        break;
      case "personnel-assign-confirm":
        pdAssignConfirm();
        break;
      case "personnel-assign-cancel":
        pdAssignCancel();
        break;
      case "crew-relations-open":
        document.body.classList.add("sideopen");
        sfx("panelOpen");
        break;
      case "personnel-recover":
        pdRecover(Number(el.dataset.id), el.dataset.value);
        break;
      case "personnel-recover-confirm":
        pdRecoverConfirm();
        break;
      case "personnel-recover-cancel":
        pdRecoverCancel();
        break;
      case "personnel-rest":
        pdRestWorker(Number(el.dataset.id));
        break;
      case "personnel-train":
        pdTrain(Number(el.dataset.id));
        break;
      case "personnel-mentor":
        pdMentor(Number(el.dataset.index), Number(el.dataset.id));
        break;
      case "personnel-event":
        pdEventResolve(Number(el.dataset.id), el.dataset.value);
        break;
      case "clinic-admit":
        clinicAdmit(Number(el.dataset.id));
        break;
      case "clinic-release":
        clinicRelease(Number(el.dataset.id));
        break;
      case "grant-charter":
        grantCharter();
        break;
      case "build-prestige":
        buildPrestige(el.dataset.value);
        break;
      case "set-charter-tier":
        setCharterTier(Number(el.dataset.value));
        break;
      case "request-favor":
        requestFavor(el.dataset.value);
        break;
      case "hire-candidate":
        hireCandidate(Number(el.dataset.id));
        break;
      case "encounter-choice":
        choose(Number(el.dataset.index));
        break;
      case "take-deal":
        takeDeal();
        break;
      case "lost-member-choice":
        lostMemberChoice(el.dataset.value);
        break;
      case "fight-event":
        fightEvent();
        break;
      case "retreat-event":
        retreatEvent();
        break;
      case "company-tab":
        if (el.dataset.value === "journal") S.screen = "journal";
        else {
          S.tab = el.dataset.value;
          S.inspect = null;
          S.screen = "base";
        }
        sfx("paperClick");
        render();
        break;
      case "close-report":
        closeReport();
        break;
      case "toggle-log":
        toggleLog();
        break;
      case "buy-perk":
        buyPk(el.dataset.value);
        break;
      case "choose-speciality":
        chooseSpeciality(Number(el.dataset.id), Number(el.dataset.slot), el.dataset.value);
        break;
      case "retire-crew":
        retireCrewMember(Number(el.dataset.id));
        break;
      case "build-project":
        buildProject(el.dataset.value);
        break;
      case "resolve-dialogue":
        resolveDialogue(Number(el.dataset.index));
        break;
      case "new-company":
        init();
        break;
      case "continue-collections":
        continueCollections();
        break;
      case "bank":
        bank(el.dataset.value);
        break;
      case "bank-advance":
        requestBankAdvance();
        break;
      case "return-company":
        S.screen = "base";
        sfx("paperClick");
        render();
        break;
      case "open-department":
        window.openDeptWin(el.dataset.value);
        break;
      case "toggle-favours":
        toggleFavours();
        break;
      case "toggle-recruitment":
        toggleRecruitment();
        break;
      case "go-deeper":
        deeper();
        break;
      case "extract":
        home();
        break;
      case "steady-crew":
        steady();
        break;
      case "safe-extract":
        home(1);
        break;
      case "fight":
        clash(el.dataset.value);
        break;
      case "stranger-choice":
        strangerChoice(el.dataset.value);
        break;
      case "guild-dues":
        guildAdvance("gold");
        break;
      case "guild-command": {
        const value = el.dataset.value;
        switch (el.dataset.command) {
          case "guildAdvance":
            guildAdvance(value);
            break;
          case "setBounty":
            setBounty(value);
            break;
          case "buyGear":
            buyGear(value);
            break;
          case "guildReferral":
            guildReferral();
            break;
          case "guildReinstate":
            guildReinstate(value);
            break;
          case "toggleInsurance":
            toggleInsurance();
            break;
        }
        break;
      }
      case "buy":
        buy(el.dataset.value);
        break;
      case "rest-day":
        rest();
        break;
      case "contest-rival":
        contestRival();
        break;
      case "take-obligation":
        takeObl(Number(el.dataset.index));
        break;
    }
  });

  window.hqGo = b => {
    if (!S || S.trip) return;
    clr();
    W.b = b;
    W.t[b] = DEF[b];
    S.screen = b === "records" ? "journal" : "base";
    sfx("panelOpen");
    render();
  };
  window.hqClose = () => {
    clr();
    W.b = null;
    S.screen = "base";
    sfx("panelClose");
    render();
  };
  window.hqTab = t => {
    clr();
    W.t[W.b] = t;
    if (W.b === "personnel" && t === "recruit") {
      toggleRecruitment();
      return;
    }
    if (W.b === "workshop" && t === "favours") {
      toggleFavours();
      return;
    }
    sfx("paperClick");
    render();
  };
  window.openDeptWin = k => {
    clr();
    if (k === "guild") W.b = "guild";
    else if (k === "charter") {
      W.b = "records";
      W.t.records = "charter";
      S.screen = "journal";
    } else {
      W.b = "workshop";
      W.t.workshop = "projects";
    }
    sfx("panelOpen");
    render();
  };
  window.closeDeptWin = () => window.hqClose();

  /* ---------- The Yard: Isometric Map ---------- */
  const pt = (x, y, z) => [400 + (x - y) * 22.5, 150 + (x + y) * 13 - z * 26];
  const pp = a =>
    a
      .map(p =>
        pt(...p)
          .map(Math.round)
          .join(","),
      )
      .join(" ");
  const P = (a, f, s = "#2a1d14", w = 1.4) =>
    `<polygon points="${pp(a)}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const L = (a, b, c = "#5a3f2b", w = 2) => {
    const p = pt(...a),
      r = pt(...b);
    return `<line x1="${Math.round(p[0])}" y1="${Math.round(p[1])}" x2="${Math.round(r[0])}" y2="${Math.round(r[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  };

  function house(id, x, y, w, d, h, r, rf) {
    const glass = ({ dispatch: "#b7c8c0", personnel: "#d0d0b4", workshop: "#d78a4c", guild: "#d9bd79", records: "#a9b79a", clinic: "#d9c8b0" })[id] || "#E0A93C";
    const m = y + d / 2,
      e = x + w,
      f = y + d;
    const Wn = (a, b, z0, z1, face) =>
      face
        ? P(
            [
              [a, f, z0],
              [b, f, z0],
              [b, f, z1],
              [a, f, z1],
            ],
            glass,
            "#3a2616",
            1.2,
          )
        : P(
            [
              [e, a, z0],
              [e, b, z0],
              [e, b, z1],
              [e, a, z1],
            ],
            glass,
            "#3a2616",
            1.2,
          );
    const walls = {
      dispatch: ["#b8c2b5", "#87978d"],
      personnel: ["#c2bba5", "#928d7c"],
      workshop: ["#282e2a", "#353c36"],
      guild: ["#d0bd91", "#a9946c"],
      records: ["#aeb69a", "#7f8c70"],
      clinic: ["#e1d7c0", "#bcb39e"],
    };
    const [frontWall, sideWall] = walls[id] || ["#E6DAB6", "#CDBE97"];
    let s = `<g class="bd" data-b="${id}" data-action="hq-go" data-value="${id}" role="button" tabindex="0">`;
    s += P(
      [
        [x, y, h],
        [e, y, h],
        [e, m, h + r],
        [x, m, h + r],
      ],
      "#6f3f2e",
    );
    s += P(
      [
        [e, y, 0],
        [e, f, 0],
        [e, f, h],
        [e, m, h + r],
        [e, y, h],
      ],
      sideWall,
    );
    s += P(
      [
        [x, f, 0],
        [e, f, 0],
        [e, f, h],
        [x, f, h],
      ],
      frontWall,
    );
    for (const k of [0, 0.5, 1]) s += L([x + w * k, f, 0], [x + w * k, f, h]);
    s +=
      L([x, f, h * 0.55], [e, f, h * 0.55], "#5a3f2b", 1.6) +
      L([e, y, h * 0.55], [e, f, h * 0.55], "#5a3f2b", 1.6) +
      L([e, y + d * 0.5, h], [e, y + d * 0.5, h + r], "#5a3f2b", 1.6);
    s +=
      Wn(x + w * 0.07, x + w * 0.3, h * 0.58, h * 0.9, 1) +
      Wn(x + w * 0.6, x + w * 0.83, h * 0.58, h * 0.9, 1) +
      Wn(y + d * 0.18, y + d * 0.42, h * 0.5, h * 0.85, 0) +
      Wn(y + d * 0.58, y + d * 0.82, h * 0.5, h * 0.85, 0);
    s += P(
      [
        [x + w * 0.33, f, 0],
        [x + w * 0.5, f, 0],
        [x + w * 0.5, f, h * 0.52],
        [x + w * 0.33, f, h * 0.52],
      ],
      "#6b4a31",
      "#3a2616",
      1.2,
    );
    s += P(
      [
        [x, f, h],
        [e, f, h],
        [e, m, h + r],
        [x, m, h + r],
      ],
      rf,
    );
    for (const t of [0.35, 0.7])
      s += L(
        [x, f - (d / 2) * t, h + r * t],
        [e, f - (d / 2) * t, h + r * t],
        "rgba(30,15,8,.4)",
        1.2,
      );
    s +=
      L([x, f, h * 0.08], [e, f, h * 0.08], "#5a3f2b", 1.5) +
      L([e, y, h * 0.08], [e, f, h * 0.08], "#5a3f2b", 1.5);
    s +=
      L([x + w * 0.07, f, h * 0.74], [x + w * 0.3, f, h * 0.74], "#6b4a31", 0.8) +
      L([x + w * 0.185, f, h * 0.58], [x + w * 0.185, f, h * 0.9], "#6b4a31", 0.8);
    s +=
      L([x + w * 0.6, f, h * 0.74], [x + w * 0.83, f, h * 0.74], "#6b4a31", 0.8) +
      L([x + w * 0.715, f, h * 0.58], [x + w * 0.715, f, h * 0.9], "#6b4a31", 0.8);
    s +=
      L([e, y + d * 0.18, h * 0.68], [e, y + d * 0.42, h * 0.68], "#6b4a31", 0.8) +
      L([e, y + d * 0.3, h * 0.5], [e, y + d * 0.3, h * 0.85], "#6b4a31", 0.8);
    s += L([x, y, h], [e, y, h], "#d2a35d", 1.4) + L([x, m, h + r], [e, m, h + r], "#2a1d14", 2);
    const cx = x + w * 0.76,
      cy = y + d * 0.22;
    s += P(
      [
        [cx, cy, h + r * 0.35],
        [cx + 0.32, cy, h + r * 0.35],
        [cx + 0.32, cy, h + r * 0.35 + 0.9],
        [cx, cy, h + r * 0.35 + 0.9],
      ],
      "#8b7960",
      "#3a2616",
      0.8,
    );
    s += P(
      [
        [cx - 0.08, cy, h + r * 0.35 + 0.9],
        [cx + 0.4, cy, h + r * 0.35 + 0.9],
        [cx + 0.4, cy, h + r * 0.35 + 1.05],
        [cx - 0.08, cy, h + r * 0.35 + 1.05],
      ],
      "#5a4938",
      "#3a2616",
      0.7,
    );
    const knob = pt(x + w * 0.415, f, h * 0.25).map(Math.round);
    s += `<circle cx="${knob[0]}" cy="${knob[1]}" r="1.8" fill="#d6b66e"/>`;

    // A readable facade marker gives each department a distinct silhouette at village scale.
    const sx = x + w * 0.53, sz = h * 0.72;
    const sign = [
      [sx - w * 0.065, f, sz - 0.2],
      [sx + w * 0.065, f, sz - 0.2],
      [sx + w * 0.065, f, sz + 0.28],
      [sx - w * 0.065, f, sz + 0.28],
    ];
    const marker = pt(sx, f, sz + 0.04).map(Math.round);
    const marks = {
      dispatch: ["✉", "#d9c99c", "#40565a"],
      personnel: ["⌂", "#d4d8c8", "#43515a"],
      workshop: ["⚒", "#f0b46b", "#382c25"],
      guild: ["✦", "#f1d58c", "#51412e"],
      records: ["▤", "#d5d9b8", "#3d4938"],
      clinic: ["✚", "#fff0dc", "#a94338"],
    };
    const [glyph, ink, board] = marks[id];
    s += P(sign, board, "#30251b", 1.1);
    s += `<text x="${marker[0]}" y="${marker[1] + 4}" text-anchor="middle" font-family="Georgia,serif" font-size="${id === "workshop" ? 11 : 10}" font-weight="bold" fill="${ink}" stroke="#241d17" stroke-width=".35" paint-order="stroke">${glyph}</text>`;

    // Department-specific exterior details, kept inside the existing clickable building group.
    if (id === "dispatch") {
      s += L([x + w * .08, f, h * .48], [x + w * .08, f, h * .9], "#6e5031", 1.5);
      s += P([[x + w * .08, f, h * .52], [x + w * .27, f, h * .49], [x + w * .08, f, h * .35]], "#b64d3d", "#60382b", .8);
      s += L([x + w * .78, f, h * .12], [x + w * .94, f, h * .12], "#d3b77b", 2);
    } else if (id === "personnel") {
      s += L([x + w * .08, f, h * .42], [x + w * .29, f, h * .42], "#b9a887", 1.2);
      for (const t of [.12, .2, .28]) {
        s += L([x + w * t, f, h * .42], [x + w * t, f, h * .29], "#d0c4a4", 1.1);
      }
      s += `<circle cx="${pt(x + w * .19, f, h * .24)[0]}" cy="${pt(x + w * .19, f, h * .24)[1]}" r="2" fill="#b9c5c6"/>`;
    } else if (id === "workshop") {
      s += P([[x + w * .69, f, h * .12], [x + w * .9, f, h * .12], [x + w * .9, f, h * .48], [x + w * .69, f, h * .48]], "#272522", "#171714", 1);
      const glow = pt(x + w * .795, f, h * .3).map(Math.round);
      s += `<ellipse cx="${glow[0]}" cy="${glow[1]}" rx="5" ry="7" fill="#c66b3c" opacity=".8"/><ellipse cx="${glow[0]}" cy="${glow[1]}" rx="2.2" ry="3.5" fill="#f3c477"/>`;
    } else if (id === "guild") {
      s += P([[x + w * .08, f, h * .45], [x + w * .25, f, h * .45], [x + w * .25, f, h * .2], [x + w * .165, f, h * .13], [x + w * .08, f, h * .2]], "#9a7541", "#4a3523", 1);
      s += L([x + w * .165, f, h * .37], [x + w * .165, f, h * .22], "#f1d58c", 1.1);
      s += L([x + w * .11, f, h * .3], [x + w * .22, f, h * .3], "#f1d58c", 1.1);
    } else if (id === "records") {
      for (const t of [.12, .22, .32]) {
        s += L([x + w * t, f, h * .18], [x + w * t, f, h * .45], "#66745a", 1.2);
        s += L([x + w * .08, f, h * (.18 + (t - .12) * 1.4)], [x + w * .36, f, h * (.18 + (t - .12) * 1.4)], "#66745a", 1);
      }
    } else if (id === "clinic") {
      const cross = pt(x + w * .13, f, h * .35).map(Math.round);
      s += `<path d="M${cross[0] - 4} ${cross[1]} h8 M${cross[0]} ${cross[1] - 4} v8" stroke="#fff0dc" stroke-width="3.2" stroke-linecap="square"/>`;
      s += L([x + w * .77, f, h * .12], [x + w * .93, f, h * .12], "#d7c8a9", 1.5);
    }
    return s + "</g>";
  }
  const tree = (x, y) => {
    const [a, b] = pt(x, y, 0).map(Math.round),
      c = 'stroke="#2a331f" stroke-width="1.5"';
    return `<g><rect x="${a - 3}" y="${b - 34}" width="6" height="34" fill="#4a3524"/><circle cx="${a}" cy="${b - 48}" r="22" fill="#4A5A38" ${c}/><circle cx="${a - 12}" cy="${b - 38}" r="14" fill="#566944" ${c}/><circle cx="${a + 12}" cy="${b - 40}" r="13" fill="#566944" ${c}/></g>`;
  };
  const fg = (x, y, c) => {
    const [a, b] = pt(x, y, 0).map(Math.round);
    return `<g><ellipse cx="${a}" cy="${b - 9}" rx="5" ry="9" fill="${c}" stroke="#1a1d17"/><circle cx="${a}" cy="${b - 21}" r="4" fill="#d6b98f" stroke="#1a1d17"/></g>`;
  };
  const barrel = (x, y) => {
    const [a, b] = pt(x, y, 0).map(Math.round);
    return `<g><rect x="${a - 7}" y="${b - 16}" width="14" height="16" fill="#8a5a33" stroke="#2a1d14"/><ellipse cx="${a}" cy="${b - 16}" rx="7" ry="3" fill="#a87442" stroke="#2a1d14"/></g>`;
  };
  const bush = (x, y) => {
    const [a, b] = pt(x, y, 0).map(Math.round);
    return `<g><ellipse cx="${a}" cy="${b - 5}" rx="13" ry="7" fill="#34472d" stroke="#263421"/><circle cx="${a - 7}" cy="${b - 10}" r="6" fill="#526b3d"/><circle cx="${a + 1}" cy="${b - 13}" r="7" fill="#607847"/><circle cx="${a + 8}" cy="${b - 8}" r="6" fill="#435c35"/><circle cx="${a - 2}" cy="${b - 14}" r="1.7" fill="#d7b66b"/><circle cx="${a + 8}" cy="${b - 11}" r="1.5" fill="#a65d4b"/></g>`;
  };
  const lamp = (x, y) => {
    const [a, b] = pt(x, y, 0).map(Math.round);
    return `<g class="yard-lamp"><ellipse class="lamp-glow" cx="${a}" cy="${b - 30}" rx="14" ry="18" fill="#efb95e" opacity=".12"/><path d="M${a} ${b} V${b - 37}" stroke="#392b20" stroke-width="3"/><path d="M${a - 7} ${b - 37} h14 l-2 13 h-10z" fill="#4a3928" stroke="#211b15"/><path d="M${a - 4} ${b - 34} h8 l-1 7 h-6z" fill="#e9bd69" opacity=".9"/><path d="M${a - 10} ${b - 38} h20" stroke="#392b20" stroke-width="2"/><ellipse cx="${a}" cy="${b - 1}" rx="5" ry="2" fill="#263421" opacity=".45"/></g>`;
  };
  const HS = [
    ["guild", 3, 3.5, 4, 3, 2.4, 1.7, "#E2B83F"],
    ["personnel", 1, 8.5, 4, 3, 2.3, 1.6, "#5279A8"],
    ["workshop", 8, 2.5, 4, 3, 2.2, 1.6, "#96563D"],
    ["records", 4, 12, 4, 3, 2, 1.2, "#5E6E55"],
    ["dispatch", 10.5, 9.5, 4, 3, 2.2, 1.7, "#96563D"],
    ["clinic", 11.5, 4.7, 3, 2.5, 1.8, 1.3, "#A94338"],
  ];
  const ANCH = {};
  HS.forEach(h => {
    ANCH[h[0]] = pt(h[1] + h[3] / 2, h[2] + h[4] / 2, h[5] + h[6] * 0.6);
  });
  let SCENE = "";
  function scene() {
    if (SCENE) return SCENE;
    let s =
      '<svg viewBox="30 120 740 480" role="img" aria-label="Company village: six buildings around a yard">';
    s +=
      '<defs><linearGradient id="village-ground" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#718052"/><stop offset="1" stop-color="#465638"/></linearGradient></defs>';
    s +=
      P(
        [
          [0, 16, 0],
          [16, 16, 0],
          [16, 16, -0.5],
          [0, 16, -0.5],
        ],
        "#3d4630",
        "#1a1d17",
        1.5,
      ) +
      P(
        [
          [16, 0, 0],
          [16, 16, 0],
          [16, 16, -0.5],
          [16, 0, -0.5],
        ],
        "#323a27",
        "#1a1d17",
        1.5,
      ) +
      P(
        [
          [0, 0, 0],
          [16, 0, 0],
          [16, 16, 0],
          [0, 16, 0],
        ],
        "url(#village-ground)",
        "#1a1d17",
        2,
      ) +
      P(
        [
          [5.5, 6.8, 0],
          [10, 6.8, 0],
          [10, 11.5, 0],
          [5.5, 11.5, 0],
        ],
        "#8d8a72",
        "#5b5a48",
        1,
      );
    s += P(
      [
        [7.2, 16, 0.025],
        [8.8, 16, 0.025],
        [8.55, 12, 0.025],
        [8.25, 10, 0.025],
        [7.75, 10, 0.025],
        [7.45, 12, 0.025],
      ],
      "#a99570",
      "#76694e",
      0.7,
    );
    s += P(
      [
        [7.75, 10, 0.03],
        [8.25, 10, 0.03],
        [8.25, 4, 0.03],
        [7.75, 4, 0.03],
      ],
      "#a99570",
      "#76694e",
      0.7,
    );
    s += P(
      [
        [5.4, 8.8, 0.03],
        [7.9, 8.8, 0.03],
        [7.9, 9.3, 0.03],
        [5.4, 9.3, 0.03],
      ],
      "#a99570",
      "#76694e",
      0.7,
    );
    s += P(
      [
        [8.1, 9.1, 0.03],
        [10.8, 9.1, 0.03],
        [10.8, 9.6, 0.03],
        [8.1, 9.6, 0.03],
      ],
      "#a99570",
      "#76694e",
      0.7,
    );
    for (const v of [7.9, 9, 10.1]) s += L([5.5, v, 0.04], [10, v, 0.04], "rgba(60,58,44,.45)", 1);
    {
      const [a, b] = pt(8.9, 8.1, 0).map(Math.round);
      s += `<g><ellipse cx="${a}" cy="${b - 4}" rx="15" ry="7" fill="#6e7060" stroke="#34382d"/><ellipse cx="${a}" cy="${b - 7}" rx="11" ry="4.5" fill="#3e514d" stroke="#9b947b"/><path d="M${a - 14} ${b - 5} v8 q14 7 28 0 v-8" fill="#777766" stroke="#34382d"/><path d="M${a - 9} ${b - 15} v-15 M${a + 9} ${b - 15} v-15 M${a - 10} ${b - 30} h20" stroke="#493827" stroke-width="2"/></g>`;
    }
    for (const [x, y] of [
      [6.2, 10.8],
      [9.8, 7.2],
      [6.3, 5.8],
      [11, 12.2],
    ]) {
      const [a, b] = pt(x, y, 0.05).map(Math.round);
      s += `<ellipse cx="${a}" cy="${b}" rx="2.8" ry="1.5" fill="#c1b18a" opacity=".8"/>`;
    }
    const it = HS.map(h => [h[1] + h[3] / 2 + h[2] + h[4] / 2, house(...h)]);

    it.push(
      [4, tree(1.5, 2.5)],
      [20, tree(14.5, 6.5)],
      [27, tree(14.5, 15)],
      [16, bush(2.4, 6.2)],
      [22, bush(13.5, 10.5)],
      [18, bush(5.1, 14.4)],
      [16, lamp(5.4, 8.2)],
      [23, lamp(11.9, 12.8)],
      [16, barrel(9.4, 7.6)],
      [19, barrel(4.9, 11.3)],
      [16, fg(7, 8, "#3f5a7a")],
      [17, fg(8.8, 9.8, "#7a4a3a")],
    );
    const [wa, wb] = pt(7.6, 9, 0).map(Math.round);
    it.push([
      17.5,
      `<g><rect x="${wa - 16}" y="${wb - 14}" width="32" height="14" fill="#9a9684" stroke="#3a3a2c"/><ellipse cx="${wa}" cy="${wb - 14}" rx="16" ry="8" fill="#8b887a" stroke="#3a3a2c"/><ellipse cx="${wa}" cy="${wb - 14}" rx="10" ry="5" fill="#2f3a3a"/></g>`,
    ]);
    // Small signs of life make the yard feel occupied, not like a static board.
    {
      const [sx, sy] = pt(10.9, 2.9, 5.1).map(Math.round);
      it.push([14, `<g class="yard-smoke" aria-hidden="true">
        <path d="M${sx} ${sy} C${sx - 13} ${sy - 17} ${sx + 11} ${sy - 25} ${sx - 2} ${sy - 39}
          C${sx - 14} ${sy - 51} ${sx + 15} ${sy - 59} ${sx + 6} ${sy - 72}"
          fill="none" stroke="#c6c0a5" stroke-width="7" stroke-linecap="round" opacity=".22"/>
        <path d="M${sx + 4} ${sy - 5} C${sx - 5} ${sy - 19} ${sx + 20} ${sy - 28} ${sx + 10} ${sy - 43}"
          fill="none" stroke="#e0d8bd" stroke-width="3" stroke-linecap="round" opacity=".34"/>
      </g>`]);
    }
    {
      const [fx, fy] = pt(8.1, 8.6, 0).map(Math.round);
      it.push([17.2, `<g aria-hidden="true">
        <path d="M${fx} ${fy} v-43" stroke="#493827" stroke-width="2.5"/>
        <path d="M${fx + 1} ${fy - 42} l21 5 -19 10z" fill="#9c4938" stroke="#402a20" stroke-width="1"/>
        <path d="M${fx - 10} ${fy - 2} h23 l-3 10 h-17z" fill="#765238" stroke="#35281d" stroke-width="1.2"/>
        <path d="M${fx - 7} ${fy + 1} h17 M${fx - 4} ${fy + 5} h12" stroke="#c29a5e" stroke-width="1"/>
      </g>`]);
    }
    {
      const [cx, cy] = pt(5.1, 10.1, 0).map(Math.round);
      it.push([18.2, `<g aria-hidden="true" stroke="#382a20" stroke-width="1.2">
        <path d="M${cx - 15} ${cy} l13 -7 15 7 -14 8z" fill="#9b7147"/>
        <path d="M${cx - 15} ${cy} v12 l14 8 v-12z" fill="#765238"/>
        <path d="M${cx - 1} ${cy + 8} l14 -8 v12 l-14 8z" fill="#a17a4e"/>
        <path d="M${cx - 10} ${cy + 2} l14 8 M${cx - 8} ${cy - 2} l14 8" stroke="#d0aa70" opacity=".7"/>
      </g>`]);
    }
    // A rough timber fence marks the edge of the company grounds.
    for (const [x, y] of [[1, 1.2], [3, .7], [5, .5], [7, .5], [9, .5], [11, .7], [13, 1.1]]) {
      const [px, py] = pt(x, y, 0).map(Math.round);
      s += `<g aria-hidden="true"><path d="M${px} ${py} v-18 M${px - 3} ${py - 18} h6 M${px - 2} ${py - 10} h4" stroke="#493827" stroke-width="2.4" stroke-linecap="round"/></g>`;
    }
    it.sort((a, b) => a[0] - b[0]);
    return (SCENE = s + it.map(i => i[1]).join("") + "</svg>");
  }

  const avail = () => {
    ensureRep();
    const st = computeStanding();
    return EXP_CONTRACTS.filter(
      c =>
        (!c.charter || S.charter) &&
        st.rank >= c.minStanding &&
        (S.rep.guildStanding || 0) >= c.reqGuild &&
        !offLock(c),
    );
  };
  function info() {
    const n = avail().length,
      hot = S.crew.filter(w => w.st >= 7).length;
    const ap = S.activeProject && MAJOR_PROJECTS.find(x => x.id === S.activeProject.id);
    const built = MAJOR_PROJECTS.filter(p => S.projects && S.projects[p.id]).length;
    return {
      dispatch: `${n} contract${n == 1 ? "" : "s"} available`,
      personnel: hot ? `${hot} near breaking` : "All fit for duty",
      workshop: ap
        ? `${dayWord(S.activeProject.daysLeft)} left on a project`
        : `${built}/${MAJOR_PROJECTS.length} projects built`,
      guild: `Dues ${duesCost()}g`,
      records: `${(S.clues || []).length} records filed`,
      clinic: clinicInfo(),
    };
  }
  const flavour = () => {
    const l = S.due - S.day;
    return l <= 1
      ? "The Bank's clerks have been seen near the gate."
      : S.crew.some(w => w.st >= 7)
        ? "Someone is crying behind the workshop."
        : l <= 3
          ? "The ledger is open on the desk. It has been open a while."
          : "A fair morning. The roof still leaks.";
  };

  function yard() {
    const I = info();
    return `<div id="yard">${scene()}${B.map(b => {
      const a = ANCH[b[0]];
      return `<button class="lbl" data-b="${b[0]}" aria-label="${b[2]}: ${I[b[0]]}" style="left:${((a[0] - 30) / 7.4).toFixed(1)}%;top:${((a[1] - 120) / 4.8).toFixed(1)}%" data-action="hq-go" data-value="${b[0]}"><b>${b[2]}</b><small>${I[b[0]]}</small></button>`;
    }).join("")}</div>`;
  }
  function desk() {
    const l = S.due - S.day,
      need = Math.max(0, S.debt - S.gold);
    const hot = S.crew.filter(w => w.st >= 7 || w.inj || w.hp < w.max * 0.5).length;
    const hurt = S.crew.filter(w => w.inj || w.hp < w.max * 0.5).length;
    const strained = S.crew.filter(w => w.st >= 7).length;
    const heldFavour = (S.items || []).some(x => ITEMS.some(d => d.n === (itd(x.n) || {}).n));
    const favourAvailable = ITEMS.some(d => (S.pres || 0) >= d.rank);
    const tasks = [];
    if (l > 0 && l <= 3) tasks.push({
      level: "urgent", label: "BANK DEADLINE", title: `Payment due in ${l} day${l === 1 ? "" : "s"}`,
      detail: need ? `${need}g still needed to cover the ${S.debt}g account.` : `The ${S.debt}g account is covered. Payment is due on day ${S.due}.`
    });
    if (S.oil < 3) tasks.push({
      level: "urgent", label: "LANTERN OIL", title: "Oil reserve is running low",
      detail: `${oil1(S.oil)} oil remaining. Refill before sending the crew below.`, action: "desk-supplies"
    });
    if (hurt) tasks.push({
      level: "warning", label: "VILLAGE CLINIC", title: `${hurt} crew member${hurt === 1 ? "" : "s"} need treatment`,
      detail: "Check injuries and restore anyone who is badly hurt.", action: "desk-clinic"
    });
    if (strained) tasks.push({
      level: "warning", label: "PERSONNEL", title: `${strained} crew member${strained === 1 ? "" : "s"} under strain`,
      detail: "High stress can make the next expedition harder.", action: "desk-personnel"
    });
    if (favourAvailable && !heldFavour) tasks.push({
      level: "notice", label: "STAFF FAVOURS", title: "Departmental help is available",
      detail: "Choose one favour to accompany the next expedition.", action: "hq-open-favours"
    });
    const noReady = !readyCrew().length,
      room = S.crew.length < MAXC(),
      advance = noReady && S.gold < 35 && room && !S.advanceUsed && !S.trip;
    const warning =
      l === 2
        ? `<div class="note bank-warning"><b>NOTICE FROM THE BANK OF MILD THREATS</b><p>Two days remain before payment falls due. Our field agents have departed for your district. Please ensure the full balance is available. They have been instructed to avoid unnecessary conversation.</p><small>Collections Department · Personal attendance may be required.</small></div>`
        : "";
    const rescue = advance
      ? `<div class="note bank-advance"><b>Emergency personnel advance</b><p>No employee is currently fit for deployment, and the recruitment office has applicants from 35g. The Bank will release 50g now. The debt increases by 65g, and Bank standing falls by 1. Once per debt period.</p><button class="b" data-action="bank-advance">Request 50g advance · debt +65g</button></div>`
      : "";
    const ready = readyCrew().length;
    const project = S.activeProject && MAJOR_PROJECTS.find(p => p.id === S.activeProject.id);
    const built = MAJOR_PROJECTS.filter(p => S.projects && S.projects[p.id]).length;
    const overview = `<section class="desk-overview" aria-label="Company at a glance">
      <div class="desk-overview-head">Company at a glance</div>
      <div class="desk-overview-grid">
        <div class="desk-metric"><span>READY CREW</span><b>${ready}<i>/${S.crew.length}</i></b><small>Available for dispatch</small></div>
        <div class="desk-metric ${hurt ? "attention" : ""}"><span>NEEDS CARE</span><b>${hurt}</b><small>${hurt ? "Clinic attention" : "No urgent treatment"}</small></div>
        <div class="desk-metric ${project ? "working" : ""}"><span>PROJECTS</span><b>${project ? esc(project.name) : `${built}/${MAJOR_PROJECTS.length}`}</b><small>${project ? `${dayWord(S.activeProject.daysLeft)} remaining` : "Improvements completed"}</small></div>
      </div>
    </section>`;
    const todo = tasks.length
      ? `<section class="desk-todos"><div class="desk-todos-head"><b>Needs attention</b><span>${tasks.length} item${tasks.length === 1 ? "" : "s"}</span></div>${tasks.map(t => {
          const content = `<span class="desk-task-label">${t.label}</span><b>${t.title}</b><small>${t.detail}</small>${t.action ? '<em>Open ›</em>' : ""}`;
          return t.action
            ? `<button class="desk-task ${t.level}" data-action="${t.action}">${content}</button>`
            : `<div class="desk-task ${t.level}">${content}</div>`;
        }).join("")}</section>`
      : `<section class="desk-todos desk-clear"><div class="desk-todos-head"><b>Needs attention</b><span>Clear</span></div><p>Nothing urgent is demanding attention. The company is, for once, in tolerable order.</p></section>`;
    return `<div class="tag">The company ledger · Day ${S.day}</div><h3>On your desk</h3><p class="sub">A little work before the road.</p>${warning}${rescue}${overview}${todo}<div class="ledfoot"><span>${need ? "Debt outstanding" : "All accounts in order"}</span><em>${need ? need + "g short of the Bank." : "For the time being."}</em></div>`;
  }

  /* ---------- Top Ledger Strip ---------- */
  const stat = (l, v, s, c, sl, sv) =>
    `<div class="ts ${c || ""}"><label><span class="lf">${l}</span><span class="ls">${sl || l}</span></label><strong><span class="lf">${v}</span><span class="ls">${sv == null ? v : sv}</span></strong>${s ? `<em>${s}</em>` : ""}</div>`;
  function topHTML() {
    const T = S.trip,
      st = computeStanding(),
      l = S.due - S.day,
      g = gS();
    const gl =
      g <= -2
        ? "Struck off"
        : g < 0
          ? "In arrears"
          : g === 0
            ? "Unlisted"
            : g === 1
              ? "In good order"
              : g === 2
                ? "Respected"
                : "Honoured";
    let h =
      `<div class="mast">The Reliables<small>Chartered expedition company</small></div><div class="tstats">` +
      stat("Treasury", `${S.gold}g`) +
      stat(
        "Personnel",
        `${S.crew.length} / ${MAXC()} employed`,
        "",
        "",
        "Crew",
        `${S.crew.length}/${MAXC()}`,
      ) +
      stat(
        "Debt · due day " + S.due,
        `${S.debt}g`,
        `${l} days left`,
        l <= 1 ? "crit" : l <= 3 ? "warn" : "",
        "Debt · " + l + "d",
      );
    if (T)
      h +=
        stat("Crates", `${T.crates} / ${cap()}`, "", "", "Crates", `${T.crates}/${cap()}`) +
        stat(
          "Lamp oil",
          `${oil1(T.oil)} / ${8 + 2 * S.lamp}`,
          LN[light(T)],
          "",
          "Oil",
          `${oil1(T.oil)}/${8 + 2 * S.lamp}`,
        ) +
        stat("Depth", `${T.depth} / ${maxD()}`, "", "", "Depth", `${T.depth}/${maxD()}`);
    else
      h +=
        stat("Guild standing", gl, "", "nom") +
        stat(
          "Lamp oil",
          `${oil1(S.oil)} / ${8 + 2 * S.lamp}`,
          "",
          "",
          "Oil",
          `${oil1(S.oil)}/${8 + 2 * S.lamp}`,
        );
    return (
      h +
      stat(
        "Day " + S.day,
        esc(ZONES[S.round - 1]),
        "Rank " + st.rank + " · " + esc(st.title),
        "",
        "Day",
        S.day,
      ) +
      `</div>${!T ? `<button class="end-day" data-action="rest-day"><b>Day of leave</b><small>Advance day · recover · ${dailyMaintenanceCost()}g upkeep</small></button>` : ""}<button class="cog" aria-label="Settings" title="Company settings" data-action="settings-toggle"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g fill="currentColor"><rect x="10.2" y="1.5" width="3.6" height="5" transform="rotate(0 12 12)"/><rect x="10.2" y="1.5" width="3.6" height="5" transform="rotate(45 12 12)"/><rect x="10.2" y="1.5" width="3.6" height="5" transform="rotate(90 12 12)"/><rect x="10.2" y="1.5" width="3.6" height="5" transform="rotate(135 12 12)"/><rect x="10.2" y="1.5" width="3.6" height="5" transform="rotate(180 12 12)"/><rect x="10.2" y="1.5" width="3.6" height="5" transform="rotate(225 12 12)"/><rect x="10.2" y="1.5" width="3.6" height="5" transform="rotate(270 12 12)"/><rect x="10.2" y="1.5" width="3.6" height="5" transform="rotate(315 12 12)"/></g><circle cx="12" cy="12" r="6.2" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg></button>`
    );
  }

  /* ---------- Workspace Panels ---------- */
  const REPN = {
    bankStanding: "Bank",
    guildStanding: "Guild",
    rivalRel: "Rival",
    underRep: "Underworld",
    settlements: "Settlements",
  };
  function grp() {
    const o = q("#stash .ops"),
      g = {};
    if (!o) return g;
    let k = "_";
    [...o.children].forEach(n => {
      if (/^H[23]$/.test(n.tagName)) k = n.textContent.trim().toLowerCase();
      else if (n.classList.contains("dispatch-panel")) k = "dispatch";
      (g[k] = g[k] || []).push(n);
    });
    return g;
  }
  /* ---------- Dispatch: contract + party in one view ---------- */
  const HEALERS = ["medic", "physician", "alchemist"],
    FIGHTERS = ["brawler", "headsman", "huntsman", "occultist"],
    TALKERS = ["negotiator", "lawyer", "accountant", "bureaucrat", "auditor", "clerk", "union"];
  const FOCUS = {
    recovery: { heal: 1.3, cap: 1.2 },
    rival_comm: { talk: 1.6 },
    high_stakes: { heal: 1.5, cap: 1.2, scout: 1.3 },
    property: { talk: 1.2, cap: 1.2 },
    investigation: { talk: 1.2, sneak: 1.4 },
    creature_debt: { fight: 1.6, heal: 1.3 },
    gov_sponsored: { cap: 1.2, heal: 1.3, scout: 1.3 },
    salvage: { cap: 1.3 },
  };
  const pc = x => {
    const n = Math.round(x * 100);
    return (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n) + "%";
  };
  const crewOf = () => S.sel.map(id => S.crew.find(w => w.id == id)).filter(Boolean);
  const readyCrew = () => S.crew.filter(w => w.st < 10 && !w.assignment && !clinicHas(w.id));
  const carry = w => (ROLES[w.role].cap || 0) + (S.sacks || 0) + (hasSpec(w, "pack_mule") ? 2 : 0);
  const capOf = ws =>
    ws.reduce((a, w) => a + carry(w), 0) +
    (S.retired || []).filter(r => r.role === "hauler").length * 2 +
    (S.projects && S.projects.depot ? 1 : 0) +
    (S.charter ? charterPerk("chief_of_section") + (prestigeHas("p_rail") ? 1 : 0) : 0);
  /* the contract exactly as go() will build it, so the preview matches the trip */
  const ctFor = c => {
    if (!S.charter) return c;
    ensureCharter();
    const m = ensureCharterMod(),
      tr = S.charterTier || 0;
    return Object.assign({}, c, {
      rewardMult: (c.rewardMult || 1) * m.rewardMult * (1 + 0.2 * tr),
      riskMod: (c.riskMod || 0) + m.riskMod + 0.03 * tr + (prestigeHas("p_rail") ? -0.03 : 0),
      bonusGold: (c.bonusGold || 0) + m.bonusGold + 8 * tr,
      oilMod:
        (c.oilMod || 0) +
        m.oilMod +
        (tr >= 2 ? -0.5 : 0) +
        (tr >= 3 ? -0.5 : 0) +
        (prestigeHas("p_bureau") ? 1 : 0),
    });
  };
  const startOilOf = c =>
    oil1(
      Math.max(
        2,
        S.oil -
          (S.contract === "Fuel Rationing" ? 1 : 0) +
          (c.oilMod || 0) +
          (S.projects && S.projects.depot ? 1 : 0),
      ),
    );
  const burnOf = ws =>
    Math.max(
      0.25,
      1 -
        (ws.some(w => w.role === "lamplighter") ? 0.5 : 0) -
        Math.min(0.5, ws.filter(w => w.k === "frugal").length * 0.25),
    );
  const partyDanger = ws =>
    -0.05 * ws.filter(w => w.k === "lucky").length -
    (ws.some(w => w.role === "scout") ? 0.08 : 0) -
    (ws.some(w => hasSpec(w, "keen_eye") || hasSpec(w, "deep_acumen")) ? 0.06 : 0);
  const coverage = ws => {
    const by = f => ws.filter(f).map(w => w.name);
    const broom = S.items.some(x => x.n === "Janitor's good broom");
    return {
      talk: by(w => TALKERS.includes(w.role) || w.k === "silver"),
      fight: by(w => FIGHTERS.includes(w.role)),
      sneak:
        broom && !ws.some(w => w.k === "nimble")
          ? ["Janitor\u2019s good broom"]
          : by(w => w.k === "nimble"),
      heal: by(w => HEALERS.includes(w.role)),
    };
  };
  const specLabels = w =>
    (w.specs || []).map(id => {
      const all = (ROLE_SPECIALITIES[w.role] || []).concat(DEFAULT_SPECS, ADV_SPECS),
        f = all.find(x => x.id === id);
      return f ? f.name : id;
    });
  function pickCard(w) {
    const on = S.sel.includes(w.id),
      off = w.st >= 10 || clinicHas(w.id),
      lvl = w.level || levelFromXp(w.xp || 0),
      tr = TRAITS[w.k],
      sp = specLabels(w),
      r = ROLES[w.role];
    const flags = [];
    if (clinicHas(w.id)) flags.push(["warn", "Recovering at clinic"]);
    else if (off) flags.push(["bad", "Refuses to deploy (stress 10)"]);
    else if (w.st >= 7) flags.push(["bad", "Strained · stress " + w.st]);
    if (w.hp < w.max * 0.5) flags.push(["bad", "Hurt"]);
    if (w.inj) flags.push(["warn", "Injured"]);
    const chips = [
      `<span class="chip cap" title="Crates this person adds to the party's carrying capacity">Carries ${carry(w)}</span>`,
    ];
    if (tr) chips.push(`<span class="chip" title="${esc(tr.d)}">${esc(tr.n)}</span>`);
    sp.forEach(n => chips.push(`<span class="chip spec">${esc(n)}</span>`));
    if (w.trips)
      chips.push(`<span class="chip dim">${w.trips} trip${w.trips === 1 ? "" : "s"}</span>`);
    return `<button class="dpk${on ? " on" : ""}${off ? " off" : ""}" data-action="crew-toggle" data-id="${w.id}" aria-pressed="${on}"><span class="ck">${on ? "✓" : ""}</span><span class="pf">${fig(w)}</span><span class="dnm"><b>${esc(w.name)}</b><em>${esc(w.role)} · Lv ${lvl}</em></span><span class="dds" title="${esc(r.d)}">${esc(r.d)}</span><span class="dst">HP ${Math.max(0, w.hp)}/${w.max} · stress ${w.st}/10</span>${flags.length ? `<span class="flags">${flags.map(f => `<span class="flag ${f[0]}">${esc(f[1])}</span>`).join("")}</span>` : ""}<span class="chips">${chips.join("")}</span></button>`;
  }
  function partySummary(c) {
    const ws = crewOf(),
      cap = capOf(ws),
      q = c.quota || 1,
      cov = coverage(ws);
    const oil = startOilOf(c),
      burn = burnOf(ws),
      pd = partyDanger(ws),
      cd = c.riskMod || 0,
      net = cd + pd;
    const capCls = !ws.length ? "" : cap < q ? "bad" : "good";
    const tag = (label, names, tip) =>
      `<span class="tg${names.length ? " on" : ""}" title="${esc(names.length ? tip + ": " + names.join(", ") : "Nobody assigned covers " + tip.toLowerCase())}">${label}${names.length ? " ✓" : ""}</span>`;
    const warn = [];
    if (ws.length) {
      if (cap < q) warn.push(`Carrying capacity (${cap}) is below the ${q}-crate quota.`);
      const st = ws.filter(w => w.st >= 7);
      if (st.length)
        warn.push(
          `${st.map(w => esc(w.name)).join(", ")} ${st.length > 1 ? "are" : "is"} strained. Stress 7+ makes talks nervier and can spread panic.`,
        );
      const hu = ws.filter(w => w.hp < w.max * 0.5);
      if (hu.length)
        warn.push(
          `${hu.map(w => esc(w.name)).join(", ")} ${hu.length > 1 ? "are" : "is"} under half health.`,
        );
      if (!cov.heal.length) warn.push("No healer in the party.");
      if (!cov.sneak.length)
        warn.push(
          "Nobody can sneak. Sneak options will be locked (needs a Light-footed crew member or the Janitor\u2019s good broom).",
        );
    }
    return `<div class="psum"><div class="psg">
    <div class="ps"><label>Crew</label><strong>${ws.length} / 3</strong><em>${ws.length ? ws.map(w => esc(w.name)).join(", ") : "nobody assigned"}</em></div>
    <div class="ps"><label>Carrying capacity</label><strong class="${capCls}">${ws.length ? cap : "–"} crates</strong><em>quota ${q} · valued ${c.rewardMult > 1 ? "+" + Math.round((c.rewardMult - 1) * 100) + "%" : "at par"}${c.bonusGold ? " · +" + c.bonusGold + "g fee" : ""}</em></div>
    <div class="ps"><label>Starting oil</label><strong>${oil1(oil)}</strong><em>${ws.length ? "burns " + +burn.toFixed(2) + " per level" : "burns 1 per level"}</em></div>
    <div class="ps"><label>Danger vs. standard</label><strong class="${net > 0 ? "bad" : net < 0 ? "good" : ""}">${pc(net)}</strong><em>contract ${pc(cd)} · party ${pc(pd)}</em></div>
  </div>
  <div class="tgs">${tag("Talk", cov.talk, "Talk")}${tag("Fight", cov.fight, "Fight")}${tag("Sneak", cov.sneak, "Sneak")}${tag("Heal", cov.heal, "Heal")}<span class="tgn">Role and trait coverage. Hover a tag to see who provides it.</span></div>
  ${warn.length ? `<ul class="warns">${warn.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}</div>`;
  }
  function contracts() {
    const av = avail(),
      base = av.find(x => x.id === S.selectedContract) || av[0];
    if (!base) return '<p class="tag">No contracts are on the board.</p>';
    const c = ctFor(base),
      rp = Object.entries(base.reputation || {})
        .map(([k, v]) => `${REPN[k] || k} ${v > 0 ? "+" : ""}${v}`)
        .join(" · ");
    return `<div class="dsp"><div class="cll"><div class="tag">Available contracts</div>${av.map(x => `<button class="cl${x.id === base.id ? " on" : ""}" data-action="select-contract" data-value="${x.id}"><b>${esc(x.name)}</b><small>${x.quota} crate${x.quota > 1 ? "s" : ""} · ${x.rewardMult > 1 ? "+" + Math.round((x.rewardMult - 1) * 100) + "% valuation" : "standard terms"}</small></button>`).join("")}</div>
  <div class="dsr"><div class="tag">Selected contract</div><h3>${esc(c.name || base.name)}</h3><p class="lead">${esc(base.desc)}</p>
  <div class="kv"><div><label>Quota</label><strong>${c.quota} crate${c.quota > 1 ? "s" : ""}</strong></div><div><label>Valuation</label><strong>${c.rewardMult > 1 ? "+" + Math.round((c.rewardMult - 1) * 100) + "%" : "—"}</strong></div><div><label>Admin. fee</label><strong>${c.bonusGold ? "+" + c.bonusGold + "g" : "—"}</strong></div><div><label>Added risk</label><strong>${c.riskMod ? pc(c.riskMod) : "—"}</strong></div></div>
  ${rp ? `<p class="mono" style="margin:6px 0 0">On completion: ${rp}</p>` : ""}
  <h4 class="dh">Assign crew <span class="mono">pick up to 3 · ${S.sel.length}/3</span></h4>
  ${partySummary(c)}
  <div class="dpicks">${S.crew.map(pickCard).join("")}</div></div></div>`;
  }
  const dispatchFoot = () => {
    const av = avail(),
      b = av.find(x => x.id === S.selectedContract) || av[0];
    if (!b) return "Assign 1–3 crew to depart";
    const ws = crewOf(),
      cap = capOf(ws);
    return ws.length
      ? `${ws.length}/3 assigned · carries ${cap} · quota ${b.quota}${cap < b.quota ? " · below quota" : ""}`
      : "Assign 1–3 crew to depart";
  };
  function staffQuarterCard(w) {
    const lvl = w.level || levelFromXp(w.xp || 0),
      av = isAvail(w),
      post =
        w.assignment && PD_DUTIES[w.assignment] ? PD_DUTIES[w.assignment][0] : "Available for duty";
    const hp = Math.max(0, Math.min(100, (w.hp / w.max) * 100)),
      stress = Math.max(0, Math.min(100, w.st * 10));
    const marks = `${w.inj ? '<i class="staff-mark injury">INJURY</i>' : ""}${w.pendingSpecs && w.pendingSpecs.length ? '<i class="staff-mark spec">PROMOTION</i>' : ""}${w.st >= 7 ? '<i class="staff-mark strain">STRAINED</i>' : ""}`;
    return `<article class="staff-file ${av ? "ready" : "assigned"}" data-action="inspect-crew" data-id="${w.id}" role="button" tabindex="0" aria-label="Open personnel file for ${esc(w.name)}">
  <div class="staff-file-main"><div class="staff-file-face">${fig(w)}</div><div class="staff-file-identity"><b>${esc(w.name)}</b><span>${esc(w.role)} · Level ${lvl}</span><small>${esc(post)}</small></div><span class="staff-file-arrow">↗</span></div>
  <div class="staff-file-status">${marks}<span class="staff-state">${esc(statusTag(w, false))}</span></div>
  <div class="staff-file-vitals"><div><label>Condition <b>${w.hp}/${w.max}</b></label><i><em style="width:${hp}%"></em></i></div><div><label>Stress <b>${w.st}/10</b></label><i><em style="width:${stress}%"></em></i></div></div>
 </article>`;
  }
  function wsBody(b, t) {
    const g = grp(),
      N = [],
      take = k => (g[k] || []).forEach(n => N.push(n));
    let h = "";
    if (b === "dispatch") {
      if (t === "contracts" || t === "crew") {
        h = contracts();
        (g["spend wisely"] || []).filter(n => n.tagName !== "H2").forEach(n => N.push(n));
        (g["the business"] || []).slice(2).forEach(n => N.push(n));
      } else {
        take("dispatch");
        if (!N.length) h = '<p class="tag">No dispatches have been filed.</p>';
        h +=
          '<div class="ctr"><button class="b" data-action="hq-go" data-value="records">Open the records archive</button></div>';
      }
    } else if (b === "personnel") {
      if (t === "staff") {
        h = `<div class="staff-roster-head"><div><b>Employees · ${S.crew.length}/${MAXC()}</b><small>Select a file to inspect skills, condition and history.</small></div><button class="b staff-hire" data-action="hq-tab" data-value="recruit" ${S.crew.length >= MAXC() ? "disabled" : ""}>Hire staff <span>＋</span></button></div><div class="roster staff-roster">${S.crew.map(staffQuarterCard).join("")}</div>${personnelDepartmentPanel("relationships")}`;
        take("staff-issued equipment");
      } else if (t === "recruit") {
        h = recruitmentShop();
      } else {
        h = personnelDepartmentPanel(t);
      }
    } else if (b === "workshop") {
      if (t === "upgrades") {
        h =
          '<p class="sub">Practical improvements for the company and its crew. Buy equipment and services here to make daily operations safer, smoother, and more efficient.</p>';
        take("equipment");
        take("supply station");
        take("the business");
        take("field support");
      } else if (t === "projects") h = projectsPanel();
      else h = favourShop();
    } else if (b === "clinic") {
      h = clinicPanel();
    } else if (b === "guild") {
      h = guildPanel();
    } else {
      h = t === "charter" ? charterPanel() : t === "memorial" ? grave() : journal();
    }
    return { h, N };
  }
  function departmentInterior(b) {
    const data = {
      dispatch: {
        kicker: "EXPEDITION DISPATCH · FIELD OFFICE",
        title: "The Dispatch Office",
        note: "Contracts in. Crews out. Receipts expected.",
        stat: avail().length + " CONTRACTS ON FILE",
        props: '<div class="house-prop dispatch-map"><span>FIELD ROUTES</span><i></i><b></b><em></em><small>LOWER DISTRICT</small></div><div class="house-prop dispatch-board"><span>CONTRACT BOARD</span><i></i><i></i><i></i><small>ORDERS · QUOTAS · SEALS</small></div><div class="house-prop dispatch-desk"><b>✉</b><i></i><i></i><small>INCOMING POST</small></div>'
      },
      personnel: {
        kicker: "COMPANY QUARTERS · PERSONNEL",
        title: "The Personnel House",
        note: "Beds are narrow. The employment terms are narrower.",
        stat: "DORMITORY TIER " + (S.dorm || 0) + " · " + S.crew.length + " EMPLOYEES",
        props: '<div class="house-prop personnel-bunks"><span>REST QUARTERS</span><div class="personnel-bunk"><i></i><b></b></div><div class="personnel-bunk"><i></i><b></b></div><small>' + (S.dorm >= 4 ? 'COMMON ROOM FITTED' : 'COMPANY BUNKS') + '</small></div><div class="house-prop personnel-lockers"><span>LOCKERS</span><b>01</b><b>02</b><b>03</b><small>PERSONAL EFFECTS</small></div><div class="house-prop personnel-notice"><span>STAFF NOTICE</span><i></i><i></i><small>ROTA · DUTIES · NOTICES</small></div>'
      },
      workshop: {
        kicker: "MAINTENANCE & CONSTRUCTION",
        title: "The Workshop",
        note: "Everything can be repaired. Eventually. At a cost.",
        stat: Object.values(S.projects || {}).filter(Boolean).length + " PROJECTS COMPLETED",
        props: '<div class="house-prop workshop-forge"><span>THE FORGE</span><i></i><b></b><small>COAL &amp; IRON</small></div><div class="house-prop workshop-bench"><span>WORKBENCH</span><b>⚒</b><i></i><small>TOOLS &amp; PARTS</small></div><div class="house-prop workshop-rack"><b>╱</b><b>╲</b><b>╱</b><small>TOOL RACK</small></div>'
      },
      guild: {
        kicker: "CHARTERED GUILD · MEMBER SERVICES",
        title: "The Guild Hall",
        note: "Certification, protection and professionally witnessed paperwork.",
        stat: "STANDING " + (gS() > 0 ? "+" : "") + gS() + " · " + (S.r19Forms || 0) + " FORMS HELD",
        props: '<div class="house-prop guild-window"><span>GUILD CREST</span><b>✦</b><i></i><small>CHARTERED AUTHORITY</small></div><div class="house-prop guild-counter"><span>MEMBERS’ COUNTER</span><b>✚</b><i></i><small>DUES &amp; INSURANCE</small></div><div class="house-prop guild-seals"><b>✥</b><b>✥</b><small>OFFICIAL SEALS</small></div>'
      },
      records: {
        kicker: "DEPARTMENT OF RECORDS & CORRESPONDENCE",
        title: "The Records Archive",
        note: "Nothing is lost. Some things are merely misfiled.",
        stat: (S.clues || []).length + " STORY RECORDS FILED",
        props: '<div class="house-prop records-shelves"><span>ARCHIVE STACKS</span><i></i><i></i><i></i><small>CASE FILES &amp; LEDGERS</small></div><div class="house-prop records-ladder"><b></b><i></i><i></i><small>ROLLING LADDER</small></div><div class="house-prop records-desk"><span>REGISTER DESK</span><b>▤</b><i></i><small>INCOMING DOCUMENTS</small></div>'
      }
    };
    const d = data[b];
    if (!d) return "";
    return '<section class="house-interior-scene house-scene-' + b + '" aria-label="' + d.title + ' interior"><div class="house-scene-copy"><span>' + d.kicker + '</span><h3>' + d.title + '</h3><p>' + d.note + '</p><b>' + d.stat + '</b></div><div class="house-scene-props" aria-hidden="true">' + d.props + '</div><div class="house-scene-floor"></div></section>';
  }

  function wsMount() {
    const el = q("#ws");
    if (!W.b) {
      el.className = "";
      el.replaceChildren();
      return;
    }
    const b = W.b,
      m = B.find(x => x[0] === b),
      t = W.t[b] || DEF[b],
      body = wsBody(b, t);
    const foot =
      b === "dispatch"
        ? `<span>${dispatchFoot()}</span><button class="go" data-action="deploy" ${S.sel.length ? "" : "disabled"}>Deploy crew →</button>`
        : "";
    if (b === "personnel") {
      const aliases = {
        crew: "staff",
        recovery: "welfare",
        relations: "staff",
        training: "work",
        assign: "work",
        events: "records",
        history: "records",
      };
      if (aliases[t]) W.t.personnel = t = aliases[t];
    }
    const key = b + ":" + t,
      prev = el.querySelector(".wsb"),
      keep = prev && W.key === key ? prev.scrollTop : 0;
    W.key = key;
    el.className = "on";
    el.dataset.department = b;
    el.dataset.section = t;
    el.innerHTML = `<div class="wsh"><div><h2>${m[2]}</h2><small>${esc(m[3])}</small></div><button class="wsx" aria-label="Close" data-action="hq-close">×</button></div>${MENU[b].length > 1 ? `<div class="wst">${MENU[b].map(x => `<button class="${x[0] === t ? "on" : ""}" data-action="hq-tab" data-value="${x[0]}" >${x[1]}${x[0] === "events" && S.pdEvents?.pending?.length ? " · " + S.pdEvents.pending.length : ""}</button>`).join("")}</div>` : ""}<div class="wsb">${departmentInterior(b)}<div class="house-department-content">${body.h}</div></div>${foot ? `<div class="wsf">${foot}</div>` : ""}`;
    const wb = el.querySelector(".wsb");
    if (keep) wb.scrollTop = keep;
    body.N.forEach(n => wb.appendChild(n));
    // Strip redundant Back button inside journal/records view
    wb.querySelectorAll("button").forEach(btn => {
      if (/Back to company/i.test(btn.textContent)) btn.remove();
    });
  }

  const EMO = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu;
  function clean(r) {
    const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT),
      ns = [];
    while (w.nextNode()) ns.push(w.currentNode);
    ns.forEach(n => {
      const v = n.nodeValue.replace(/\u{1FA99}/gu, "g").replace(EMO, "");
      if (v !== n.nodeValue) n.nodeValue = v;
    });
  }

  function skin() {
    const Bd = document.body;
    Bd.classList.add("hq");
    let top = q("#hqtop"),
      hq = q("#hq"),
      st = q("#stash");
    if (!hq) {
      hq = document.createElement("div");
      hq.id = "hq";
      hq.innerHTML =
        '<div id="stage"><div id="scene"></div><aside id="ledger" class="paper"></aside><section id="ws"></section></div><nav id="hqnav"></nav>';
      Bd.prepend(hq);
      const sc0 = hq.querySelector("#scene");
      sc0.addEventListener("pointerover", e => {
        if (e.pointerType !== "mouse") return;
        const g = e.target.closest && e.target.closest(".bd");
        setHov(g ? g.dataset.b : null);
      });
      sc0.addEventListener("pointerleave", () => setHov(null));
      swipeClose(hq.querySelector("#hqnav"), "navopen", -1);
      top = document.createElement("header");
      top.id = "hqtop";
      Bd.prepend(top);
      if (window.ResizeObserver) new ResizeObserver(measureTop).observe(top);
      if (document.fonts && document.fonts.ready)
        document.fonts.ready.then(() => {
          measureTop();
          syncDockH();
        });
      new MutationObserver(syncDrawers).observe(document.body, {
        attributes: true,
        attributeFilter: ["class"],
      });
      st = document.createElement("div");
      st.id = "stash";
      Bd.appendChild(st);
    }
    const live = !!S && S.screen !== "intro" && !S.over;
    const mode = !live ? "sheet" : S.trip ? "field" : S.screen === "bank" ? "sheet" : "yard";
    Bd.dataset.mode = mode;
    top.style.display = live ? "" : "none";
    st.replaceChildren();
    if (mode !== "yard") W.b = null;
    else {
      if (S.recruitShop) {
        W.b = "personnel";
        W.t.personnel = "recruit";
      } else if (S.favourShop) {
        W.b = "workshop";
        W.t.workshop = "favours";
      }
      if (S.screen === "journal" || S.screen === "rec") W.b = "records";
      else if (W.b === "records") W.b = null;
    }
    if (live) top.innerHTML = topHTML();
    measureTop();
    syncDockH();

    if (mode === "yard") {
      const app = q("#app");
      [...app.children].forEach(n => {
        if (getComputedStyle(n).position !== "fixed") st.appendChild(n);
      });
      app.querySelectorAll(".department-overlay").forEach(n => {
        if (/^(Recruitment office|Staff favours)/.test(n.getAttribute("aria-label") || ""))
          n.remove();
      });
      q("#scene").innerHTML =
        `<div class="eyebrow">Company grounds</div><h2>Headquarters</h2><p>${flavour()}</p>${yard()}<div class="yhint"><span class="hh">Hover a building to see its name. Click to enter.</span><span class="ht">Tap a building to enter, or open Offices on the left edge.</span></div>`;
      applyYard();
      q("#ledger").innerHTML = desk();
      const NI = info(),
        hotN = S.crew.filter(w => w.st >= 7 || w.inj || w.hp < w.max * 0.5).length;
      q("#hqnav").innerHTML =
        '<div class="navhead">Departments</div>' +
        B.map(b =>
          `<button class="${W.b === b[0] ? "on" : ""}" data-action="nav-go" data-value="${b[0]}"><b>${b[2]}${b[0] === "personnel" && hotN ? `<em class="nbadge">${hotN}</em>` : ""}</b><small>${NI[b[0]]}</small></button>`
        ).join("");
      let nt = q("#navtab");
      if (!nt) {
        nt = document.createElement("button");
        nt.id = "navtab";
        nt.type = "button";
        nt.setAttribute("aria-label", "Departments");
        nt.addEventListener("click", () => {
          document.body.classList.remove("sideopen");
          document.body.classList.toggle("navopen");
          sfx("paperClick");
        });
        Bd.appendChild(nt);
        const sc = document.createElement("div");
        sc.id = "navscrim";
        sc.addEventListener("click", () => document.body.classList.remove("navopen", "sideopen"));
        Bd.appendChild(sc);
      }
      nt.innerHTML = "<span>Offices</span>";
      Bd.classList.toggle("dept-open", !!W.b);
      if (W.b) Bd.classList.remove("navopen");
      let st2 = q("#sidetab"),
        sd = q("#sidedrawer");
      if (!st2) {
        st2 = document.createElement("button");
        st2.id = "sidetab";
        st2.type = "button";
        st2.setAttribute("aria-label", "Crew and relations");
        st2.addEventListener("click", () => {
          document.body.classList.remove("navopen");
          document.body.classList.toggle("sideopen");
          sfx("paperClick");
        });
        Bd.appendChild(st2);
        sd = document.createElement("aside");
        sd.id = "sidedrawer";
        Bd.appendChild(sd);
        swipeClose(sd, "sideopen", 1);
      }
      st2.innerHTML =
        "<span>Crew &amp; Relations</span>" + (hotN ? `<em class="nbadge">${hotN}</em>` : "");
      const crewH =
        `<div class="opsgrid expedition-opsgrid sdcrew">${S.crew.map(opsCard).join("")}</div>` +
        (hotN
          ? `<p class="note">${hotN} of ${S.crew.length} need attention. See Personnel quarters, Recovery.</p>`
          : '<p class="note">Everyone is fit for duty.</p>');
      ensureRep();
      const relH =
        `<p class="note">Where the company stands with the people who matter. Tap one to open its ledger.</p>` +
        REP_META.map(m => {
          const v = S.rep[m.k] || 0,
            cls = v > 0 ? "pos" : v < 0 ? "neg" : "neu",
            sgn = v > 0 ? "+" + v : String(v);
          return `<button class="sdrep ${cls}" data-action="open-rep" data-value="${m.k}" aria-label="Open ${esc(m.n)} ledger"><span class="rt"><b>${esc(m.n)}</b><span class="rv">${sgn} · ${esc(repLabel(v))}</span></span><small>${esc(m.d)}</small></button>`;
        }).join("") +
        ((S.docs || []).length
          ? `<p class="note">Papers held: ${S.docs.map(d => esc(d)).join(", ")}.</p>`
          : "");
      const sdScroll = (sd.querySelector(".sdbody") || {}).scrollTop || 0;
      sd.innerHTML = `<div class="sdhead"><div class="sdtitle">Crew &amp; Relations</div><button class="sdx" aria-label="Close" data-action="close-side">×</button></div><div class="sdbody"><h4 class="sdsec">Crew</h4>${crewH}<h4 class="sdsec">Relations</h4>${relH}</div>`;
      {
        const nb = sd.querySelector(".sdbody");
        if (nb) nb.scrollTop = sdScroll;
      }
      wsMount();
    }
    document.querySelectorAll("#ws,#app,.department-overlay").forEach(clean);
    document.querySelectorAll("#settings-panel .settings-row").forEach(r => {
      if (/Display/.test(r.textContent)) r.remove();
    });
    const v = q(".settings-version");
    if (v) v.textContent = "The Reliables · v8.0";
    syncDrawers();
  }

  addEventListener("keydown", e => {
    if (
      !S ||
      S.screen === "intro" ||
      S.over ||
      S.trip ||
      e.target.closest("input,textarea") ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return;
    const i = "12345".indexOf(e.key);
    if (i >= 0) {
      hqGo(B[i][0]);
      return;
    }
    if (e.key === "Escape") {
      if (
        document.body.classList.contains("navopen") ||
        document.body.classList.contains("sideopen")
      ) {
        document.body.classList.remove("navopen", "sideopen");
      } else if (S.inspect != null) {
        S.inspect = null;
        render();
      } else if (W.b) hqClose();
    }
  });
  const R = render;
  render = function () {
    R();
    try {
      skin();
    } catch (e) {
      console.error("hq skin", e);
    }
  };
  addEventListener("resize", () => {
    measureTop();
    syncDockH();
  });
  setTimeout(() => {
    try {
      render();
    } catch (e) {
      console.error(e);
    }
  }, 0);
})();
