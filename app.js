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
    hubBack: document.querySelector(".hub-back"),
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
      state.postId = null;
      history.replaceState(null, "", "#home");
      render();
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

  function syncFromHash() {
    const hash = location.hash.replace(/^#/, "");
    if (hash.startsWith("post/")) {
      state.postId = hash.slice(5);
    } else if (hash === "room") {
      state.postId = null;
      state.shelf = "room";
    } else {
      state.postId = null;
    }
  }

  els.tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.shelf = btn.dataset.shelf;
      state.tag = "";
      state.postId = null;
      history.replaceState(null, "", state.shelf === "room" ? "#room" : "#home");
      render();
    });
  });

  els.tagBar.addEventListener("click", (e) => {
    const btn = e.target.closest(".tag-chip");
    if (!btn) return;
    state.tag = btn.dataset.tag || "";
    render();
  });

  els.postGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".post-card");
    if (!card) return;
    state.postId = card.dataset.id;
    history.replaceState(null, "", `#post/${state.postId}`);
    render();
  });

  els.searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    if (state.shelf === "room") state.shelf = "all";
    state.postId = null;
    render();
  });

  els.brandLink.addEventListener("click", (e) => {
    e.preventDefault();
    state.shelf = "all";
    state.tag = "";
    state.query = "";
    state.postId = null;
    els.searchInput.value = "";
    history.replaceState(null, "", "#home");
    render();
  });

  els.themeToggle.addEventListener("click", toggleTheme);

  // '허브로 돌아가기'는 항상 최신 허브를 불러오도록 캐시 우회 쿼리를 붙여 이동한다.
  // href 속성은 깨끗한 원본 URL로 두어 우클릭/길게 눌러 복사할 수 있게 한다.
  if (els.hubBack) {
    els.hubBack.addEventListener("click", (e) => {
      // 새 탭/새 창으로 열기(Ctrl·Cmd·Shift·Alt 클릭, 휠 클릭)는 브라우저 기본 동작에 맡긴다.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const baseUrl = els.hubBack.href.split("?")[0].split("#")[0];
      e.preventDefault();
      window.location.href = baseUrl + "?t=" + Date.now();
    });
  }
  window.addEventListener("hashchange", () => {
    syncFromHash();
    render();
  });

  initTheme();
  syncFromHash();
  render();
})();
