(function () {
  const data = window.KNOWLEDGE_HUB;
  const state = {
    shelf: "all",
    tag: "",
    query: "",
    postId: null
  };

  const els = {
    listView: document.getElementById("listView"),
    detailView: document.getElementById("detailView"),
    roomView: document.getElementById("roomView"),
    shelfTitle: document.getElementById("shelfTitle"),
    shelfDesc: document.getElementById("shelfDesc"),
    shelfStats: document.getElementById("shelfStats"),
    tagBar: document.getElementById("tagBar"),
    postGrid: document.getElementById("postGrid"),
    searchInput: document.getElementById("searchInput"),
    themeToggle: document.getElementById("themeToggle"),
    themeIcon: document.getElementById("themeIcon"),
    brandLink: document.getElementById("brandLink"),
    tabs: Array.from(document.querySelectorAll(".shelf-tab"))
  };

  function initTheme() {
    const saved = localStorage.getItem("pnova_theme") || "dark";
    document.documentElement.setAttribute("data-theme", saved);
    els.themeIcon.textContent = saved === "dark" ? "☀️" : "🌙";
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("pnova_theme", next);
    els.themeIcon.textContent = next === "dark" ? "☀️" : "🌙";
  }

  function filteredPosts() {
    const q = state.query.trim().toLowerCase();
    return data.posts.filter((p) => {
      if (state.shelf !== "all" && p.shelf !== state.shelf) return false;
      if (state.tag && !p.tags.includes(state.tag)) return false;
      if (!q) return true;
      const hay = [p.title, p.summary, p.tags.join(" "), p.bodyHtml].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }

  function renderTags(postsInShelf) {
    const tagSet = new Set();
    postsInShelf.forEach((p) => p.tags.forEach((t) => tagSet.add(t)));
    if (tagSet.size === 0) {
      els.tagBar.innerHTML = "";
      return;
    }
    const tags = Array.from(tagSet);
    els.tagBar.innerHTML = [
      `<button class="tag-chip ${state.tag === "" ? "active" : ""}" data-tag="" type="button">전체 태그</button>`,
      ...tags.map(
        (t) =>
          `<button class="tag-chip ${state.tag === t ? "active" : ""}" data-tag="${escapeHtml(t)}" type="button">#${escapeHtml(t)}</button>`
      )
    ].join("");
  }

  function renderRoom() {
    const r = data.room;
    els.listView.classList.add("hidden");
    els.detailView.classList.add("hidden");
    els.roomView.classList.remove("hidden");
    els.roomView.innerHTML = `
      <div class="detail-header">
        <span class="shelf-pill">🤖 P.Nova 방 · 업데이트 ${escapeHtml(r.updatedAt)}</span>
        <h1>P.Nova (피클) 방 안내</h1>
        <p class="detail-sub">${escapeHtml(r.role)}</p>
      </div>
      <div class="room-grid">
        <div class="room-box">
          <h3>💪 잘하는 것 (강점)</h3>
          <ul>${r.strengths.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
        </div>
        <div class="room-box">
          <h3>⚠️ 한계·주의점 (약점)</h3>
          <ul>${r.weaknesses.map((w) => `<li>${escapeHtml(w)}</li>`).join("")}</ul>
        </div>
        <div class="room-box">
          <h3>🗣️ 주인님이 시키는 법</h3>
          <ul>${r.howToOrder.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ul>
        </div>
        <div class="room-box">
          <h3>📌 현재 상태</h3>
          <ul>${r.status.map((st) => `<li>${escapeHtml(st)}</li>`).join("")}</ul>
        </div>
      </div>
    `;
  }

  function renderDetail(post) {
    els.listView.classList.add("hidden");
    els.roomView.classList.add("hidden");
    els.detailView.classList.remove("hidden");
    els.detailView.innerHTML = `
      <button class="back-btn" id="backToList" type="button">← 서가로 돌아가기</button>
      <div class="detail-header">
        <div class="card-meta">
          <span class="shelf-pill">${escapeHtml(post.shelfLabel)}</span>
          <span>${escapeHtml(post.date)}</span>
        </div>
        <h1>${escapeHtml(post.title)}</h1>
        <p class="detail-sub">${escapeHtml(post.summary)}</p>
        <div class="card-tags">
          ${post.tags.map((t) => `<span>#${escapeHtml(t)}</span>`).join("")}
        </div>
      </div>
      <div class="detail-body">${post.bodyHtml}</div>
    `;
    document.getElementById("backToList").addEventListener("click", () => {
      // 앱 안에서 쌓인 히스토리가 있으면 그대로 한 단계 뒤로 (직전에 보던 서가/탭 복귀)
      if (depthNow() > 0) {
        history.back();
        return;
      }
      // 딥링크로 글에 바로 들어온 경우: 글 항목을 서가 항목으로 바꿔 히스토리를 부풀리지 않는다.
      navigate({ postId: null, shelf: post.shelf }, true);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderList() {
    els.detailView.classList.add("hidden");
    els.roomView.classList.add("hidden");
    els.listView.classList.remove("hidden");

    const info = data.shelves[state.shelf] || data.shelves.all;
    els.shelfTitle.textContent = info.title;
    els.shelfDesc.textContent = info.desc;

    const shelfBase = data.posts.filter((p) => state.shelf === "all" || p.shelf === state.shelf);
    renderTags(shelfBase);

    const posts = filteredPosts();
    els.shelfStats.textContent = `수록 글 ${posts.length}건`;

    if (posts.length === 0) {
      els.postGrid.innerHTML = `
        <div class="empty-state">
          <strong>아직 이 서가에는 글이 없어요</strong>
          <span>채팅에서 주제를 던져주시면 조사해서 바로 채워 넣을게요!</span>
        </div>
      `;
      return;
    }

    els.postGrid.innerHTML = posts
      .map(
        (p) => `
        <article class="post-card" data-id="${escapeHtml(p.id)}">
          <div class="card-meta">
            <span class="shelf-pill">${escapeHtml(p.shelfLabel)}</span>
            <span>${escapeHtml(p.date)}</span>
          </div>
          <h2>${escapeHtml(p.title)}</h2>
          <p>${escapeHtml(p.summary)}</p>
          <div class="card-tags">
            ${p.tags.map((t) => `<span>#${escapeHtml(t)}</span>`).join("")}
          </div>
        </article>
      `
      )
      .join("");
  }

  function render() {
    els.tabs.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.shelf === state.shelf);
    });

    if (state.postId) {
      const target = data.posts.find((p) => p.id === state.postId);
      if (target) {
        renderDetail(target);
        return;
      }
      state.postId = null;
    }

    if (state.shelf === "room") {
      renderRoom();
      return;
    }

    renderList();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ───────── 히스토리 라우팅 ─────────
     모든 화면 이동을 실제 히스토리 항목으로 쌓아, 브라우저/안드로이드 뒤로가기가
     글 → 서가 탭 → 메인 순서로 한 단계씩 물러나게 한다.
     각 항목의 state 에 서가·태그·검색어를 함께 저장해 뒤로 왔을 때 필터도 복원한다. */

  function depthNow() {
    return history.state && history.state.pnova ? history.state.depth : 0;
  }

  function hashFor(s) {
    if (s.postId) return "#post/" + encodeURIComponent(s.postId);
    if (s.shelf === "room") return "#room";
    if (s.shelf && s.shelf !== "all") return "#shelf/" + encodeURIComponent(s.shelf);
    return "#home";
  }

  function toEntry(s, depth) {
    return {
      pnova: true,
      depth: depth,
      shelf: s.shelf || "all",
      tag: s.tag || "",
      query: s.query || "",
      postId: s.postId || null
    };
  }

  function applyEntry(e) {
    state.shelf = e.shelf === "room" ? "room" : e.shelf || "all";
    state.tag = e.tag || "";
    state.query = e.query || "";
    state.postId = e.postId || null;
    if (els.searchInput.value !== state.query) els.searchInput.value = state.query;
  }

  function navigate(patch, replace) {
    const base = Object.assign({}, state, patch);
    const depth = replace ? depthNow() : depthNow() + 1;
    const entry = toEntry(base, depth);
    if (replace) {
      history.replaceState(entry, "", hashFor(entry));
    } else {
      history.pushState(entry, "", hashFor(entry));
    }
    applyEntry(entry);
    render();
  }

  // 현재 히스토리 항목만 갱신 (검색어·태그처럼 히스토리를 늘리지 않는 변화)
  function updateCurrent() {
    history.replaceState(toEntry(state, depthNow()), "", hashFor(state));
  }

  function stateFromHash() {
    const raw = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (raw.indexOf("post/") === 0) {
      const id = raw.slice(5);
      const post = data.posts.find((p) => p.id === id);
      return { shelf: post ? post.shelf : "all", tag: "", query: "", postId: id };
    }
    if (raw === "room" || raw === "shelf/room") {
      return { shelf: "room", tag: "", query: "", postId: null };
    }
    if (raw.indexOf("shelf/") === 0) {
      return { shelf: raw.slice(6) || "all", tag: "", query: "", postId: null };
    }
    return { shelf: "all", tag: "", query: "", postId: null };
  }

  function onHistoryChange() {
    let entry = history.state && history.state.pnova ? history.state : null;
    if (!entry) entry = toEntry(stateFromHash(), 0);
    applyEntry(entry);
    render();
  }

  els.tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const shelf = btn.dataset.shelf;
      const clean = { shelf: shelf, tag: "", query: "", postId: null };
      // 같은 탭을 다시 누른 경우(필터만 초기화)에는 히스토리를 늘리지 않는다.
      if (shelf === state.shelf && !state.postId) {
        if (!state.tag && !state.query) return;
        navigate(clean, true);
        return;
      }
      navigate(clean);
    });
  });

  els.tagBar.addEventListener("click", (e) => {
    const btn = e.target.closest(".tag-chip");
    if (!btn) return;
    state.tag = btn.dataset.tag || "";
    updateCurrent();
    render();
  });

  els.postGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".post-card");
    if (!card) return;
    const id = card.dataset.id;
    const post = data.posts.find((p) => p.id === id);
    navigate({ postId: id, shelf: post ? post.shelf : state.shelf });
  });

  els.searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    if (state.shelf === "room") state.shelf = "all";
    state.postId = null;
    updateCurrent();
    render();
  });

  els.brandLink.addEventListener("click", (e) => {
    e.preventDefault();
    if (state.shelf === "all" && !state.tag && !state.query && !state.postId) return;
    navigate({ shelf: "all", tag: "", query: "", postId: null });
  });

  els.themeToggle.addEventListener("click", toggleTheme);

  window.addEventListener("popstate", onHistoryChange);
  window.addEventListener("hashchange", onHistoryChange);

  initTheme();
  // 최초 진입 항목은 스택을 늘리지 않고 state 만 심는다 (히스토리 0번은 그대로 유지).
  if (history.state && history.state.pnova) {
    applyEntry(history.state);
  } else {
    const initial = toEntry(stateFromHash(), 0);
    history.replaceState(initial, "", hashFor(initial));
    applyEntry(initial);
  }
  render();
})();
