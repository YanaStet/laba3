// ============================================================
// models.js — Доменна модель ігрового інвентаря RE Requiem
// Ієрархія класів з дотриманням SOLID-принципів
// ============================================================

// ---- Інтерфейси-міксіни (Interface Segregation Principle) ----

/**
 * Mixin: Usable — предмети, які можна використовувати
 */
const Usable = (Base) =>
  class extends Base {
    use() {
      if (this.quantity <= 0) return null;
      this.quantity--;
      return this.getEffect();
    }
    getEffect() {
      return { type: "none" };
    }
  };

/**
 * Mixin: Stackable — предмети, які можна стакати
 */
const Stackable = (Base) =>
  class extends Base {
    addToStack(amount = 1) {
      const canAdd = Math.min(amount, this.maxStack - this.quantity);
      this.quantity += canAdd;
      return amount - canAdd; // повертає залишок
    }
    removeFromStack(amount = 1) {
      const canRemove = Math.min(amount, this.quantity);
      this.quantity -= canRemove;
      return canRemove;
    }
  };

/**
 * Mixin: Upgradeable — предмети, які можна покращити
 */
const Upgradeable = (Base) =>
  class extends Base {
    upgrade(statChanges) {
      if (this.currentLevel >= this.maxLevel) return false;
      this.currentLevel++;
      for (const [stat, value] of Object.entries(statChanges)) {
        if (this[stat] !== undefined) {
          this[stat] += value;
        }
      }
      return true;
    }
    canUpgrade() {
      return this.currentLevel < this.maxLevel;
    }
  };

// ---- Базовий клас Item (абстрактний) ----

class Item {
  constructor({
    id,
    name,
    description,
    category,
    icon,
    image,
    gridW = 1,
    gridH = 1,
    stackable = false,
    maxStack = 1,
    character = "both",
  }) {
    if (new.target === Item) {
      throw new Error("Item is abstract and cannot be instantiated directly");
    }
    this.id = id;
    this.name = name;
    this.description = description || "";
    this.category = category;
    this.icon = icon || "📦";
    this.image = image || `assets/items/${id}.png`;
    this.gridW = gridW;
    this.gridH = gridH;
    this.size = gridW * gridH;
    this.stackable = stackable;
    this.maxStack = maxStack;
    this.quantity = 1;
    this.character = character;
    this._uid = Item._nextUid++;
    this._gridCol = -1;
    this._gridRow = -1;
  }

  /**
   * Повертає HTML іконки: <img> з fallback на емодзі при помилці завантаження
   */
  getIconHtml(cssClass = "item-img") {
    return `<img src="${this.image}" alt="${this.name}" class="${cssClass}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><span class="item-emoji-fallback" style="display:none">${this.icon}</span>`;
  }

  clone() {
    const copy = Object.create(Object.getPrototypeOf(this));
    Object.assign(copy, JSON.parse(JSON.stringify(this)));
    copy._uid = Item._nextUid++;
    return copy;
  }

  getDisplayName() {
    return this.stackable && this.quantity > 1
      ? `${this.name} (×${this.quantity})`
      : this.name;
  }

  getCategoryLabel() {
    const labels = {
      weapon: "Зброя",
      ammo: "Набої",
      consumable: "Витратні",
      resource: "Ресурси",
      keyItem: "Ключові",
      equipment: "Обладнання",
    };
    return labels[this.category] || this.category;
  }
}
Item._nextUid = 1;

// ---- Weapon ----

class Weapon extends Upgradeable(Item) {
  constructor(props) {
    super({ ...props, category: "weapon" });
    this.damage = props.damage || 0;
    this.fireRate = props.fireRate || 0;
    this.ammoCapacity = props.ammoCapacity || 0;
    this.ammoType = props.ammoType || null;
    this.weaponType = props.weaponType || "melee"; // 'melee','handgun','shotgun','rifle','smg','revolver'
    this.currentLevel = 1;
    this.maxLevel = props.maxLevel || 3;
    this.durability = props.durability ?? null; // null = не зношується
  }

  getStats() {
    return {
      damage: this.damage,
      fireRate: this.fireRate,
      ammoCapacity: this.ammoCapacity,
      level: this.currentLevel,
    };
  }
}

// ---- Consumable ----

class Consumable extends Usable(Item) {
  constructor(props) {
    super({ ...props, category: "consumable" });
    this.effect = props.effect || "heal"; // 'heal', 'damage', 'buff'
    this.effectValue = props.effectValue || 0;
    this.subType = props.subType || "healing"; // 'healing', 'throwable'
  }

  getEffect() {
    return { type: this.effect, value: this.effectValue, subType: this.subType };
  }
}

// ---- Ammo ----

class Ammo extends Stackable(Item) {
  constructor(props) {
    super({ ...props, category: "ammo", stackable: true });
    this.caliber = props.caliber || "";
    this.maxStack = props.maxStack || 60;
  }
}

// ---- Resource ----

class Resource extends Stackable(Item) {
  constructor(props) {
    super({ ...props, category: "resource", stackable: true });
    this.maxStack = props.maxStack || 99;
  }
}

// ---- KeyItem ----

class KeyItem extends Item {
  constructor(props) {
    super({ ...props, category: "keyItem", gridW: 1, gridH: 1 });
    // Ключові предмети зберігаються окремо
    this.isKeyItem = true;
  }
}

// ---- Equipment ----

class Equipment extends Item {
  constructor(props) {
    super({ ...props, category: "equipment" });
    this.statBonus = props.statBonus || {}; // { health: 10, defense: 5 }
    this.permanent = props.permanent || false; // чи зникає після використання
  }

  apply() {
    return { ...this.statBonus };
  }
}

// ---- Recipe (Рецепт крафтингу) ----

class Recipe {
  constructor({ id, name, ingredients, result, character = "both", description = "" }) {
    this.id = id;
    this.name = name;
    this.ingredients = ingredients; // [{ itemId: 'scrap', quantity: 1 }, ...]
    this.result = result; // { itemId: 'handgun_ammo', quantity: 10 }
    this.character = character; // 'leon', 'grace', 'both'
    this.description = description;
  }

  /**
   * Перевіряє, чи можна скрафтити рецепт з наявних ресурсів інвентаря
   */
  canCraft(inventory) {
    return this.ingredients.every((ing) => inventory.has(ing.itemId, ing.quantity));
  }
}

// ---- Upgrade (Апгрейд зброї) ----

class UpgradeOption {
  constructor({ id, weaponId, targetLevel, cost, costType = "credits", statChanges, description = "" }) {
    this.id = id;
    this.weaponId = weaponId;
    this.targetLevel = targetLevel; // 2 або 3
    this.cost = cost;
    this.costType = costType; // 'credits', 'coins'
    this.statChanges = statChanges; // { damage: 5, ammoCapacity: 2 }
    this.description = description;
  }
}

// ---- Inventory (Інвентар персонажа з 2D-сіткою) ----

class Inventory {
  constructor(cols = 8, rows = 10) {
    this.cols = cols;
    this.rows = rows;
    this.grid = [];
    this.items = [];
    this.credits = 500;
    this.coins = 10;
    this._initGrid();
  }

  _initGrid() {
    this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
  }

  getTotalCells() { return this.cols * this.rows; }

  getUsedCells() {
    let c = 0;
    for (let r = 0; r < this.rows; r++)
      for (let col = 0; col < this.cols; col++)
        if (this.grid[r][col] !== null) c++;
    return c;
  }

  getFreeCells() { return this.getTotalCells() - this.getUsedCells(); }

  canPlaceAt(item, col, row) {
    if (col + item.gridW > this.cols || row + item.gridH > this.rows) return false;
    for (let r = row; r < row + item.gridH; r++)
      for (let c = col; c < col + item.gridW; c++)
        if (this.grid[r][c] !== null) return false;
    return true;
  }

  findPosition(item) {
    for (let r = 0; r <= this.rows - item.gridH; r++)
      for (let c = 0; c <= this.cols - item.gridW; c++)
        if (this.canPlaceAt(item, c, r)) return { col: c, row: r };
    return null;
  }

  canAdd(item) {
    if (item.stackable) {
      const existing = this.items.find(i => i.id === item.id);
      if (existing && existing.quantity + (item.quantity || 1) <= existing.maxStack) return true;
    }
    if (item.category === 'keyItem') return true;
    return this.findPosition(item) !== null;
  }

  add(item) {
    if (item.stackable) {
      const existing = this.items.find(i => i.id === item.id);
      if (existing && existing.quantity + (item.quantity || 1) <= existing.maxStack) {
        existing.quantity += item.quantity || 1;
        return true;
      }
    }
    if (item.category === 'keyItem') {
      const n = item.clone ? item.clone() : Object.assign({}, item);
      n._gridCol = -1; n._gridRow = -1;
      this.items.push(n);
      return true;
    }
    const pos = this.findPosition(item);
    if (!pos) return false;
    const n = item.clone ? item.clone() : Object.assign({}, item);
    n._gridCol = pos.col; n._gridRow = pos.row;
    for (let r = pos.row; r < pos.row + n.gridH; r++)
      for (let c = pos.col; c < pos.col + n.gridW; c++)
        this.grid[r][c] = n._uid;
    this.items.push(n);
    return true;
  }

  remove(uid) {
    const item = this.items.find(i => i._uid === uid);
    if (!item) return false;
    if (item._gridCol >= 0 && item._gridRow >= 0) {
      for (let r = item._gridRow; r < item._gridRow + item.gridH; r++)
        for (let c = item._gridCol; c < item._gridCol + item.gridW; c++)
          if (this.grid[r] && this.grid[r][c] === uid) this.grid[r][c] = null;
    }
    this.items = this.items.filter(i => i._uid !== uid);
    return true;
  }

  removeById(itemId, quantity = 1) {
    const item = this.items.find(i => i.id === itemId);
    if (!item) return false;
    if (item.stackable && item.quantity > quantity) {
      item.quantity -= quantity;
    } else {
      this.remove(item._uid);
    }
    return true;
  }

  has(itemId, quantity = 1) {
    const item = this.items.find(i => i.id === itemId);
    if (!item) return false;
    return item.stackable ? item.quantity >= quantity : quantity <= 1;
  }

  getItem(itemId) {
    return this.items.find(i => i.id === itemId) || null;
  }

  getStackCount() {
    return this.items.filter(i => i.category !== 'keyItem').length;
  }

  sortBySize() {
    const gridItems = this.items.filter(i => i.category !== 'keyItem');
    const keyItems = this.items.filter(i => i.category === 'keyItem');
    gridItems.sort((a, b) => (b.gridW * b.gridH) - (a.gridW * a.gridH));
    this._initGrid();
    this.items = [];
    for (const item of gridItems) {
      const pos = this.findPosition(item);
      if (pos) {
        item._gridCol = pos.col; item._gridRow = pos.row;
        for (let r = pos.row; r < pos.row + item.gridH; r++)
          for (let c = pos.col; c < pos.col + item.gridW; c++)
            this.grid[r][c] = item._uid;
        this.items.push(item);
      }
    }
    this.items.push(...keyItems);
  }

  clear() {
    this._initGrid();
    this.items = [];
  }
}
