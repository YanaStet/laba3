// ============================================================
// app.js — UI-контролер з 2D-сіткою інвентаря
// ============================================================

const CELL = 52; // px per grid cell

class GameApp {
  constructor() {
    this.currentCharacter = "leon";
    this.currentCategory = "all";
    this.inventory = null;
    this.selectedItem = null;
    this.notificationTimer = null;
    this.searchQuery = "";
    this.initCharacter("leon");
    this.init();
  }

  initCharacter(charId) {
    const cfg = CHARACTERS[charId];
    this.inventory = new Inventory(cfg.cols, cfg.rows);
    this.inventory.credits = charId === "leon" ? cfg.startCredits : 0;
    this.inventory.coins = charId === "grace" ? cfg.startCredits : 0;
    this.selectedItem = null;
  }

  init() {
    this.cacheDOM();
    this.bindEvents();
    this.render();
  }

  cacheDOM() {
    this.catalogGrid = document.getElementById("catalog-grid");
    this.invGridWrap = document.getElementById("inv-grid-wrap");
    this.recipesGrid = document.getElementById("recipes-grid");
    this.upgradesGrid = document.getElementById("upgrades-grid");
    this.characterBtns = document.querySelectorAll(".char-btn");
    this.categorySelect = document.getElementById("category-select");
    this.searchInput = document.getElementById("search-input");
    this.sortBtn = document.getElementById("sort-btn");
    this.clearBtn = document.getElementById("clear-btn");
    this.slotsLabel = document.getElementById("slots-label");
    this.usedLabel = document.getElementById("used-label");
    this.stacksLabel = document.getElementById("stacks-label");
    this.upgradesLabel = document.getElementById("upgrades-label");
    this.detailPanel = document.getElementById("detail-panel");
    this.notificationEl = document.getElementById("notification");
    this.modal = document.getElementById("upgrade-modal");
    this.modalContent = document.getElementById("modal-body");
    this.modalClose = document.getElementById("modal-close");
    this.tabBtns = document.querySelectorAll(".tab-btn");
    this.tabContents = document.querySelectorAll(".tab-content");
    this.currencyDisplay = document.getElementById("currency-display");
  }

  bindEvents() {
    this.characterBtns.forEach(b => b.addEventListener("click", () => this.switchCharacter(b.dataset.char)));
    this.categorySelect.addEventListener("change", () => { this.currentCategory = this.categorySelect.value; this.renderCatalog(); });
    this.searchInput.addEventListener("input", () => { this.searchQuery = this.searchInput.value.toLowerCase(); this.renderCatalog(); });
    this.sortBtn.addEventListener("click", () => { this.inventory.sortBySize(); this.selectedItem = null; this.renderInventory(); this.showNotification("Відсортовано за розміром","info"); });
    this.clearBtn.addEventListener("click", () => { this.inventory.clear(); this.selectedItem = null; this.renderInventory(); this.renderRecipes(); this.renderUpgrades(); this.showNotification("Інвентар очищено","info"); });
    this.modalClose.addEventListener("click", () => this.closeModal());
    this.modal.addEventListener("click", e => { if (e.target === this.modal) this.closeModal(); });
    this.tabBtns.forEach(b => b.addEventListener("click", () => this.switchTab(b.dataset.tab)));
    document.addEventListener("keydown", e => { if (e.key === "Escape") this.closeModal(); });
  }

  switchCharacter(charId) {
    this.currentCharacter = charId;
    this.characterBtns.forEach(b => b.classList.toggle("active", b.dataset.char === charId));
    this.initCharacter(charId);
    this.showNotification(`Обрано: ${CHARACTERS[charId].name}`, "info");
    this.render();
  }

  switchTab(tabId) {
    this.tabBtns.forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
    this.tabContents.forEach(t => t.classList.toggle("active", t.id === `tab-${tabId}`));
  }

  // ---- Add / Remove / Use ----
  addToInventory(itemId, qty = 1) {
    const tmpl = ALL_ITEMS[itemId];
    if (!tmpl) return;
    if (tmpl.character !== "both" && tmpl.character !== this.currentCharacter) {
      this.showNotification(`${tmpl.name} недоступний для ${CHARACTERS[this.currentCharacter].name}`,"error"); return;
    }
    const item = tmpl.clone();
    item.quantity = qty;
    if (this.inventory.canAdd(item)) {
      this.inventory.add(item);
      this.showNotification(`Додано: ${tmpl.name}`, "success");
      this.renderAll();
    } else {
      this.showNotification("Немає місця в інвентарі!", "error");
      this.invGridWrap.classList.add("shake");
      setTimeout(() => this.invGridWrap.classList.remove("shake"), 500);
    }
  }

  removeFromInventory(uid) {
    const item = this.inventory.items.find(i => i._uid === uid);
    if (!item) return;
    if (this.selectedItem && this.selectedItem._uid === uid) this.selectedItem = null;
    this.inventory.remove(uid);
    this.showNotification(`Видалено: ${item.name}`, "info");
    this.renderAll();
  }

  removeStack(uid) {
    const item = this.inventory.items.find(i => i._uid === uid);
    if (!item) return;
    if (item.stackable && item.quantity > 1) {
      item.quantity--;
      this.showNotification(`-1 ${item.name}`, "info");
    } else {
      this.removeFromInventory(uid);
      return;
    }
    this.renderAll();
  }

  selectItem(uid) {
    const item = this.inventory.items.find(i => i._uid === uid);
    this.selectedItem = item || null;
    this.renderInventory();
    this.renderDetailPanel();
  }

  useItem(uid) {
    const item = this.inventory.items.find(i => i._uid === uid);
    if (!item) return;
    if (item.category === "consumable" && item.use) {
      const fx = item.use();
      if (fx) {
        this.showNotification(`Використано ${item.name}: ${fx.type==="heal"?"❤️ +":"💥 "}${fx.value}`, "success");
        if (item.quantity <= 0) { this.inventory.remove(uid); this.selectedItem = null; }
        this.renderAll();
      }
    } else if (item.category === "equipment") {
      const b = item.apply ? item.apply() : item.statBonus;
      this.showNotification(`Застосовано ${item.name}: ${Object.entries(b).map(([k,v])=>`${k}:+${v}`).join(", ")}`, "success");
      if (item.permanent) { this.inventory.remove(uid); this.selectedItem = null; }
      this.renderAll();
    }
  }

  // ---- Crafting ----
  craft(recipeId) {
    const recipe = ALL_RECIPES.find(r => r.id === recipeId);
    if (!recipe || !recipe.canCraft(this.inventory)) { this.showNotification("Недостатньо ресурсів!","error"); return; }
    const resultTmpl = ALL_ITEMS[recipe.result.itemId];
    if (!resultTmpl) return;
    recipe.ingredients.forEach(ing => this.inventory.removeById(ing.itemId, ing.quantity));
    const res = resultTmpl.clone();
    res.quantity = recipe.result.quantity;
    if (this.inventory.canAdd(res)) {
      this.inventory.add(res);
      this.showNotification(`Скрафтено: ${resultTmpl.name} ×${recipe.result.quantity}`, "success");
    } else {
      recipe.ingredients.forEach(ing => { const t = ALL_ITEMS[ing.itemId].clone(); t.quantity = ing.quantity; this.inventory.add(t); });
      this.showNotification("Не вистачає місця!", "error");
    }
    this.renderAll();
  }

  // ---- Upgrades ----
  openUpgradeModal(uid) {
    const w = this.inventory.items.find(i => i._uid === uid);
    if (!w || w.category !== "weapon") return;
    const upgs = ALL_UPGRADES.filter(u => u.weaponId === w.id && u.targetLevel === w.currentLevel + 1);
    if (!upgs.length) { this.showNotification(`${w.name} вже на макс. рівні!`,"info"); return; }
    const cfg = CHARACTERS[this.currentCharacter];
    const cur = this.currentCharacter === "leon" ? this.inventory.credits : this.inventory.coins;
    let h = `<div class="upgrade-header"><div class="upgrade-weapon-icon">${w.getIconHtml('modal-weapon-img')}</div><div><h3>${w.name}</h3><p class="upgrade-level">Lv.${w.currentLevel} → ${w.currentLevel+1}</p></div></div>
      <div class="stats-grid"><div class="stat-item"><span class="stat-label">Damage</span><span class="stat-value">${w.damage}</span></div><div class="stat-item"><span class="stat-label">Fire Rate</span><span class="stat-value">${w.fireRate}</span></div><div class="stat-item"><span class="stat-label">Ammo</span><span class="stat-value">${w.ammoCapacity}</span></div></div>`;
    upgs.forEach(u => {
      const ok = cur >= u.cost;
      h += `<div class="upgrade-option ${ok?"":"disabled"}"><p>${u.description}</p><div class="upgrade-cost">${cfg.currencyIcon} ${u.cost} (маєте: ${cur})</div><button class="btn-upgrade ${ok?"":"disabled"}" onclick="app.performUpgrade(${uid},'${u.id}')" ${ok?"":"disabled"}>${ok?"⬆️ Покращити":"💸 Не вистачає"}</button></div>`;
    });
    this.modalContent.innerHTML = h;
    this.modal.classList.add("active");
  }

  performUpgrade(uid, upgId) {
    const w = this.inventory.items.find(i => i._uid === uid);
    const u = ALL_UPGRADES.find(x => x.id === upgId);
    if (!w || !u) return;
    const prop = this.currentCharacter === "leon" ? "credits" : "coins";
    if (this.inventory[prop] < u.cost) { this.showNotification("Не вистачає!","error"); return; }
    this.inventory[prop] -= u.cost;
    w.upgrade(u.statChanges);
    this.showNotification(`${w.name} → Lv.${w.currentLevel}!`, "success");
    this.closeModal();
    this.renderAll();
  }

  closeModal() { this.modal.classList.remove("active"); }

  showNotification(msg, type = "info") {
    if (this.notificationTimer) clearTimeout(this.notificationTimer);
    const icons = {success:"✅",error:"❌",info:"ℹ️"};
    this.notificationEl.innerHTML = `<span>${icons[type]||""} ${msg}</span>`;
    this.notificationEl.className = `notification ${type} show`;
    this.notificationTimer = setTimeout(() => this.notificationEl.classList.remove("show"), 3000);
  }

  // ---- Rendering ----
  renderAll() { this.renderInventory(); this.renderCatalog(); this.renderRecipes(); this.renderUpgrades(); this.renderDetailPanel(); }
  render() { this.renderAll(); }

  renderCatalog() {
    const items = Object.values(ALL_ITEMS).filter(it => {
      if (this.currentCategory !== "all" && it.category !== this.currentCategory) return false;
      if (it.character !== "both" && it.character !== this.currentCharacter) return false;
      if (this.searchQuery && !it.name.toLowerCase().includes(this.searchQuery) && !it.description.toLowerCase().includes(this.searchQuery)) return false;
      return true;
    });
    if (!items.length) { this.catalogGrid.innerHTML = `<div class="empty-state"><span class="empty-icon">🔍</span><p>Немає предметів</p></div>`; return; }

    // Group by category
    const grouped = {};
    items.forEach(it => { (grouped[it.category] = grouped[it.category] || []).push(it); });

    let html = "";
    for (const [cat, list] of Object.entries(grouped)) {
      const label = list[0].getCategoryLabel();
      const count = list.length;
      html += `<div class="cat-group"><div class="cat-group-header"><span>${label}</span><span class="cat-count">${count}</span></div><div class="cat-group-items">`;
      list.forEach(it => {
        const invCount = this.inventory.items.filter(i => i.id === it.id).reduce((s, i) => s + (i.stackable ? i.quantity : 1), 0);
        html += `<div class="catalog-card" data-category="${it.category}">
          <div class="cc-top"><div class="cc-icon-wrap">${it.getIconHtml('cc-img')}</div><span class="cc-name">${it.name}</span><span class="badge badge-${it.category}">${it.getCategoryLabel()}</span></div>
          <div class="cc-meta"><span>${it.gridW}×${it.gridH}</span><span>стек: ${it.stackable ? it.maxStack : 1}</span><span>в інв.: ${invCount}</span></div>
          <div class="cc-bottom">
            <label class="cc-qty-label">К-сть <input type="number" min="1" max="${it.stackable ? it.maxStack : 1}" value="1" class="cc-qty" id="qty-${it.id}" ${it.stackable ? "" : "disabled"}></label>
            <button class="btn-add" onclick="app.addToInventory('${it.id}', parseInt(document.getElementById('qty-${it.id}').value)||1)">Додати</button>
          </div>
        </div>`;
      });
      html += `</div></div>`;
    }
    this.catalogGrid.innerHTML = html;
  }

  renderInventory() {
    const inv = this.inventory;
    const cfg = CHARACTERS[this.currentCharacter];
    const total = inv.getTotalCells();
    const used = inv.getUsedCells();

    this.slotsLabel.textContent = `${inv.cols} × ${inv.rows}`;
    this.usedLabel.textContent = `${used} / ${total}`;
    this.stacksLabel.textContent = inv.getStackCount();
    const upCount = inv.items.filter(i => i.category === "weapon" && i.canUpgrade && i.canUpgrade()).length;
    this.upgradesLabel.textContent = upCount;

    const cur = this.currentCharacter === "leon" ? inv.credits : inv.coins;
    this.currencyDisplay.textContent = `${cfg.currencyIcon} ${cur} ${cfg.currencyName}`;

    // Build grid
    const w = inv.cols * CELL;
    const h = inv.rows * CELL;
    let html = `<div class="inv-grid" style="width:${w}px;height:${h}px;grid-template-columns:repeat(${inv.cols},${CELL}px);grid-template-rows:repeat(${inv.rows},${CELL}px)">`;

    // Background cells
    for (let r = 0; r < inv.rows; r++)
      for (let c = 0; c < inv.cols; c++)
        html += `<div class="grid-cell ${inv.grid[r][c] !== null ? "occupied" : ""}"></div>`;

    // Item overlays
    const rendered = new Set();
    inv.items.forEach(item => {
      if (item.category === "keyItem" || rendered.has(item._uid)) return;
      rendered.add(item._uid);
      const sel = this.selectedItem && this.selectedItem._uid === item._uid;
      const left = item._gridCol * CELL;
      const top = item._gridRow * CELL;
      const iw = item.gridW * CELL;
      const ih = item.gridH * CELL;
      const colorClass = `item-${item.category}`;
      html += `<div class="grid-item ${colorClass} ${sel ? "selected" : ""}" style="left:${left}px;top:${top}px;width:${iw}px;height:${ih}px" onclick="app.selectItem(${item._uid})" title="${item.getDisplayName()}">
        <div class="gi-icon">${item.getIconHtml('gi-img')}</div>
        ${item.gridW * item.gridH >= 4 ? `<span class="gi-name">${item.name}</span>` : ""}
        ${item.stackable && item.quantity > 1 ? `<span class="gi-qty">×${item.quantity}</span>` : ""}
        ${item.currentLevel ? `<span class="gi-lvl">Lv${item.currentLevel}</span>` : ""}
      </div>`;
    });

    html += `</div>`;
    this.invGridWrap.innerHTML = html;
    this.renderDetailPanel();
  }

  renderDetailPanel() {
    if (!this.selectedItem) {
      this.detailPanel.innerHTML = `<div class="dp-empty"><strong>Нічого не вибрано</strong><p>Клікніть по предмету в інвентарі щоб побачити деталі або вилучити його.</p></div>`;
      return;
    }
    const it = this.selectedItem;
    let h = `<div class="dp-info"><div class="dp-icon">${it.getIconHtml('dp-img')}</div><div><strong>${it.getDisplayName()}</strong><p>${it.description}</p></div></div><div class="dp-actions">`;
    if (it.category === "consumable" || it.category === "equipment")
      h += `<button class="btn-use-dp" onclick="app.useItem(${it._uid})">✋ Використати</button>`;
    if (it.category === "weapon" && it.canUpgrade && it.canUpgrade())
      h += `<button class="btn-upg-dp" onclick="app.openUpgradeModal(${it._uid})">⬆️ Покращити</button>`;
    if (it.stackable && it.quantity > 1)
      h += `<button class="btn-minus-dp" onclick="app.removeStack(${it._uid})">-1 одиниця</button>`;
    h += `<button class="btn-rm-dp" onclick="app.removeFromInventory(${it._uid})">Видалити стек</button></div>`;
    this.detailPanel.innerHTML = h;
  }

  renderRecipes() {
    const recipes = ALL_RECIPES.filter(r => r.character === "both" || r.character === this.currentCharacter);
    this.recipesGrid.innerHTML = recipes.map(recipe => {
      const can = recipe.canCraft(this.inventory);
      const ings = recipe.ingredients.map(ing => {
        const it = ALL_ITEMS[ing.itemId]; const has = this.inventory.has(ing.itemId, ing.quantity);
        return `<span class="ingredient ${has?"has":"missing"}">${it?it.icon:"?"} ${it?it.name:ing.itemId} ×${ing.quantity}</span>`;
      }).join(" + ");
      const res = ALL_ITEMS[recipe.result.itemId];
      return `<div class="recipe-card ${can?"craftable":""}"><div class="recipe-header"><span class="recipe-result-icon">${res?res.icon:"?"}</span><h4>${recipe.name}</h4></div><div class="recipe-ingredients">${ings}</div><div class="recipe-arrow">→</div><div class="recipe-result">${res?res.icon:""} ${res?res.name:""} ×${recipe.result.quantity}</div><button class="btn-craft ${can?"":"disabled"}" onclick="app.craft('${recipe.id}')" ${can?"":"disabled"}>${can?"⚒️ Скрафтити":"🔒 Потрібні ресурси"}</button></div>`;
    }).join("");
  }

  renderUpgrades() {
    const weapons = this.inventory.items.filter(i => i.category === "weapon" && i.canUpgrade && i.canUpgrade());
    if (!weapons.length) { this.upgradesGrid.innerHTML = `<div class="empty-state"><span class="empty-icon">⬆️</span><p>Немає зброї для покращення</p></div>`; return; }
    const cfg = CHARACTERS[this.currentCharacter];
    const cur = this.currentCharacter === "leon" ? this.inventory.credits : this.inventory.coins;
    this.upgradesGrid.innerHTML = weapons.map(w => {
      const u = ALL_UPGRADES.find(x => x.weaponId === w.id && x.targetLevel === w.currentLevel + 1);
      if (!u) return "";
      const ok = cur >= u.cost;
      return `<div class="upgrade-card ${ok?"affordable":""}"><div class="upgrade-card-header"><span>${w.icon}</span><div><h4>${w.name}</h4><span class="upgrade-lvl">Lv.${w.currentLevel}→${u.targetLevel}</span></div></div><p class="upgrade-desc">${u.description}</p><div class="upgrade-card-footer"><span class="upgrade-price">${cfg.currencyIcon} ${u.cost}</span><button class="btn-upgrade-sm ${ok?"":"disabled"}" onclick="app.openUpgradeModal(${w._uid})" ${ok?"":"disabled"}>${ok?"⬆️":"💸"}</button></div></div>`;
    }).join("");
  }
}

let app;
document.addEventListener("DOMContentLoaded", () => { app = new GameApp(); });
