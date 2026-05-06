# Практична робота 03 — Частина 1
# Моделювання предметної області ігрового інвентаря
## На прикладі Resident Evil Requiem (2026)

---

## 1. Аналіз основних сутностей

На основі аналізу механік гри Resident Evil Requiem виділено **6 категорій предметів** та **4 допоміжні сутності**:

### 1.1. Категорії предметів

| № | Сутність | Опис | Приклади |
|:--|:---------|:-----|:---------|
| 1 | **Weapon** (Зброя) | Предмети для бою. Мають характеристики damage, fireRate, ammoCapacity. Можуть бути покращені (upgradeable). | Hatchet, Alligator Snapper, MSBG 500 Shotgun, Classic 70 Rifle |
| 2 | **Ammo** (Набої) | Боєприпаси для зброї. Стакуються (stackable). Не використовуються напряму — споживаються зброєю. | Handgun Ammo, Shotgun Shells, Rifle Ammo, MG Ammo |
| 3 | **Consumable** (Витратні) | Одноразові предмети з прямим ефектом. Поділяються на healing (лікування) та throwable (метальні). | Green Herb, Mixed Herb (G+G), Molotov Cocktail, Hand Grenade |
| 4 | **Resource** (Ресурси) | Компоненти для крафтингу. Стакуються. Не мають прямого ефекту. | Scrap, Gunpowder, Infected Blood, Rare Metal, Empty Bottle |
| 5 | **Key Item** (Ключові) | Сюжетні/квестові предмети. Зберігаються окремо від основного інвентаря. Не використовуються напряму, не комбінуються. | Lockpick, Blood Collector, Blood Specimen, Lab Access Card |
| 6 | **Equipment** (Обладнання) | Предмети з постійним ефектом на характеристики персонажа. Деякі зникають після застосування (permanent). | Body Armor (+defense), Steroid (+maxHealth), Stabilizer (+accuracy) |

### 1.2. Допоміжні сутності

| Сутність | Опис |
|:---------|:-----|
| **Recipe** (Рецепт) | Описує правила крафтингу: список інгредієнтів → результат. Прив'язаний до персонажа. |
| **UpgradeOption** (Апгрейд) | Описує покращення зброї: цільова зброя, рівень, вартість, зміни характеристик. |
| **Inventory** (Інвентар) | 2D-сітка фіксованого розміру для зберігання предметів. Має методи додавання, видалення, пошуку позиції. |
| **Character** (Персонаж) | Конфігурація персонажа: розмір інвентаря, тип валюти, доступні рецепти. |

---

## 2. Аналіз поведінки предметів

### 2.1. Класифікація за способом використання

```
┌─────────────────────┬────────────────┬──────────────┬──────────────────┬──────────────────┐
│     Категорія       │ Пряме          │ Комбінування │ Вплив на         │ Займає місце     │
│                     │ використання   │ (крафт)      │ персонажа        │ в інвентарі      │
├─────────────────────┼────────────────┼──────────────┼──────────────────┼──────────────────┤
│ Weapon              │ ❌ (бій)        │ ❌            │ Бойові стати     │ ✅ (2–10 клітин) │
│ Ammo                │ ❌ (зброєю)     │ ✅ (крафт)    │ —                │ ✅ (1 клітинка)  │
│ Consumable/healing  │ ✅ відновлення  │ ✅ (трави)    │ HP               │ ✅ (1 клітинка)  │
│ Consumable/throwable│ ✅ кидається    │ ✅ (крафт)    │ Шкода ворогам    │ ✅ (1 клітинка)  │
│ Resource            │ ❌              │ ✅ інгредієнт │ —                │ ✅ (1 клітинка)  │
│ Key Item            │ ❌ (сюжетні)    │ ❌            │ —                │ ❌ (окремо)      │
│ Equipment           │ ✅ застосування │ ❌            │ Постійний бонус  │ ✅ (1–4 клітини) │
└─────────────────────┴────────────────┴──────────────┴──────────────────┴──────────────────┘
```

### 2.2. Поведінкові інтерфейси (Mixins)

Для забезпечення принципу Interface Segregation (ISP) поведінка предметів розподілена на три незалежні міксіни:

- **Usable** — предмети, які можна використати напряму (`use()`, `getEffect()`). Застосовується до: Consumable.
- **Stackable** — предмети, які стакуються в одному слоті (`addToStack()`, `removeFromStack()`). Застосовується до: Ammo, Resource.
- **Upgradeable** — предмети, які можна покращити (`upgrade()`, `canUpgrade()`). Застосовується до: Weapon.

Це дозволяє кожному класу мати лише ту поведінку, яка йому потрібна, без зайвих методів.

---

## 3. Аналіз системи крафту

### 3.1. Що таке рецепт?

**Recipe (Рецепт)** — це об'єкт, що описує правило перетворення ресурсів у нові предмети:

```
Recipe {
    id: string              — унікальний ідентифікатор
    name: string            — назва рецепту
    ingredients: [{         — масив інгредієнтів:
        itemId: string,        - ID предмету
        quantity: number       - необхідна кількість
    }]
    result: {               — результат крафту:
        itemId: string,        - ID створюваного предмету
        quantity: number       - кількість
    }
    character: string       — доступність: 'leon', 'grace', 'both'
    canCraft(inventory)     — перевірка наявності ресурсів
}
```

### 3.2. Рецепти крафту в грі

#### Загальні рецепти (обидва персонажі):
| Рецепт | Інгредієнти | Результат |
|:-------|:------------|:----------|
| Mixed Herb (G+G) | 2× Green Herb | 1× Mixed Herb (G+G) |
| Mixed Herb (G+G+G) | 3× Green Herb | 1× Mixed Herb (G+G+G) |

#### Рецепти Leon S. Kennedy (Gunpowder-based):
| Рецепт | Інгредієнти | Результат |
|:-------|:------------|:----------|
| Handgun Ammo | 1× Scrap + 1× Small Gunpowder | 10× Handgun Ammo |
| Shotgun Shells | 1× Scrap + 1× Large Gunpowder | 3× Shotgun Shells |
| Rifle Ammo | 2× Scrap + 1× Large Gunpowder | 5× Rifle Ammo |
| MG Ammo | 2× Scrap + 1× Small Gunpowder | 40× MG Ammo |
| Hand Grenade | 1× Scrap + 2× Large Gunpowder | 1× Hand Grenade |

#### Рецепти Grace Ashcroft (Infected Blood-based):
| Рецепт | Інгредієнти | Результат |
|:-------|:------------|:----------|
| Handgun Ammo | 1× Scrap + 40× Infected Blood | 8× Handgun Ammo |
| 12.7x55mm Ammo | 1× Rare Metal + 80× Infected Blood | 2× Heavy Ammo |
| Molotov Cocktail | 1× Empty Bottle + 60× Infected Blood | 1× Molotov |
| Bottle of Acid | 1× Empty Bottle + 80× Infected Blood | 1× Acid Bottle |

### 3.3. Процес крафтингу

```
1. Гравець обирає рецепт
2. Система перевіряє наявність усіх інгредієнтів (canCraft)
3. Інгредієнти вилучаються з інвентаря
4. Перевіряється наявність місця для результату
5. Якщо місця вистачає → створюється новий предмет
6. Якщо місця не вистачає → інгредієнти повертаються назад
```

---

## 4. Обмеження інвентаря

### 4.1. Порівняння інвентарів персонажів

| Аспект | Leon S. Kennedy | Grace Ashcroft |
|:-------|:----------------|:---------------|
| **Тип інвентаря** | Attaché Case (кейс-аташе) | Grid + Item Box |
| **Розмір сітки** | 8 × 10 = 80 клітинок | 8 × 6 = 48 клітинок |
| **Item Box** | ❌ Немає | ✅ Є (у safe rooms) |
| **Валюта** | Credits (від ворогів) | Antique Coins (знахідки) |
| **Апгрейди** | Supply Box (магазин) | Crafting + Coins |

### 4.2. Розміри предметів на сітці (gridW × gridH)

Предмети займають різну кількість клітинок у 2D-сітці, утворюючи прямокутники:

| Тип | Розмір | Клітинок | Приклади |
|:----|:-------|:---------|:---------|
| Handgun | 3×2 | 6 | Alligator Snapper, B934, Silencer 9 |
| Revolver | 2×2 | 4 | Requiem Revolver |
| Shotgun | 2×4 | 8 | MSBG 500, W870 |
| Rifle | 2×5 | 10 | Classic 70, Marksman 1A |
| SMG | 2×3 | 6 | Gal SMG |
| Melee (ніж) | 1×2 | 2 | Hunting Knife, Hatchet |
| Melee (сокира) | 1×3 | 3 | Mortal Edge |
| Ammo/Herb/Resource | 1×1 | 1 | Всі набої, трави, ресурси |
| Body Armor | 2×2 | 4 | Body Armor |
| Steroid/Stabilizer | 1×1 | 1 | Steroid, Stabilizer |

### 4.3. Стакування

- **Стакуються**: Ammo (макс. 12–120), Resource (макс. 10–200)
- **Не стакуються**: Weapon, Consumable, Equipment, Key Item
- Стакуємі предмети в одній клітинці зберігають кілька одиниць (наприклад, 60 Handgun Ammo в 1 слоті)

### 4.4. Алгоритм розміщення на сітці

При додаванні предмета система шукає першу доступну позицію зліва направо, зверху вниз, де прямокутник предмета (gridW × gridH) повністю вміщується у вільні клітинки.

---

## 5. Наративна модель (UML-діаграма класів)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          <<abstract>> Item                              │
├─────────────────────────────────────────────────────────────────────────┤
│ - id: string                                                            │
│ - name: string                                                          │
│ - description: string                                                   │
│ - category: string                                                      │
│ - icon: string                                                          │
│ - image: string                                                         │
│ - gridW: number                                                         │
│ - gridH: number                                                         │
│ - size: number  (= gridW × gridH)                                      │
│ - stackable: boolean                                                    │
│ - maxStack: number                                                      │
│ - quantity: number                                                      │
│ - character: string  ('leon' | 'grace' | 'both')                       │
├─────────────────────────────────────────────────────────────────────────┤
│ + clone(): Item                                                         │
│ + getDisplayName(): string                                              │
│ + getCategoryLabel(): string                                            │
│ + getIconHtml(): string                                                 │
└──────────────┬──────────────────────────────────────────────────────────┘
               │ extends
    ┌──────────┼──────────┬──────────┬──────────┬──────────┐
    ▼          ▼          ▼          ▼          ▼          ▼
┌────────┐┌────────┐┌────────┐┌────────┐┌────────┐┌──────────┐
│ Weapon ││Consumab││  Ammo  ││Resource││KeyItem ││Equipment │
│        ││  le    ││        ││        ││        ││          │
│«Upgrad»││«Usable»││«Stack» ││«Stack» ││        ││          │
├────────┤├────────┤├────────┤├────────┤├────────┤├──────────┤
│-damage ││-effect ││-caliber││        ││-isKey  ││-statBonus│
│-fireRat││-effect ││-maxStk ││-maxStk ││Item    ││-permanent│
│-ammoCap││ Value  ││        ││        ││        ││          │
│-ammoTyp││-subType││        ││        ││        ││          │
│-weapon ││        ││        ││        ││        ││          │
│ Type   ││        ││        ││        ││        ││          │
│-current││        ││        ││        ││        ││          │
│ Level  ││        ││        ││        ││        ││          │
│-maxLvl ││        ││        ││        ││        ││          │
├────────┤├────────┤├────────┤├────────┤├────────┤├──────────┤
│+getStat││+use() ││+addTo  ││+addTo  ││        ││+apply()  │
│+upgrade││+getEff││ Stack()││ Stack()││        ││          │
│+canUpgr││       ││+remove ││+remove ││        ││          │
│        ││       ││ Stack()││ Stack()││        ││          │
└────────┘└────────┘└────────┘└────────┘└────────┘└──────────┘

 <<mixin>>     <<mixin>>      <<mixin>>
┌──────────┐ ┌──────────┐  ┌────────────┐
│ Usable   │ │Stackable │  │Upgradeable │
├──────────┤ ├──────────┤  ├────────────┤
│+use()    │ │+addTo    │  │+upgrade()  │
│+getEff() │ │ Stack()  │  │+canUpgrade│
│          │ │+removeFr │  │            │
│          │ │ Stack()  │  │            │
└──────────┘ └──────────┘  └────────────┘
     ↓             ↓              ↓
 Consumable   Ammo,Resource    Weapon

┌─────────────────────────────┐    ┌──────────────────────────────┐
│          Recipe             │    │       UpgradeOption          │
├─────────────────────────────┤    ├──────────────────────────────┤
│ - id: string                │    │ - id: string                 │
│ - name: string              │    │ - weaponId: string           │
│ - ingredients: [{itemId,    │    │ - targetLevel: number        │
│     quantity}]              │    │ - cost: number               │
│ - result: {itemId, quantity}│    │ - costType: string           │
│ - character: string         │    │ - statChanges: object        │
├─────────────────────────────┤    ├──────────────────────────────┤
│ + canCraft(inventory): bool │    │                              │
└──────────┬──────────────────┘    └──────────────┬───────────────┘
           │ uses/produces                        │ targets
           ▼                                      ▼
       ┌──Item──┐                            ┌──Weapon──┐

┌─────────────────────────────────────────────┐
│             Inventory (2D Grid)             │
├─────────────────────────────────────────────┤
│ - cols: number                              │
│ - rows: number                              │
│ - grid: number[][] (2D масив _uid або null) │
│ - items: Item[]                             │
│ - credits: number                           │
│ - coins: number                             │
├─────────────────────────────────────────────┤
│ + canPlaceAt(item, col, row): boolean       │
│ + findPosition(item): {col, row} | null     │
│ + canAdd(item): boolean                     │
│ + add(item): boolean                        │
│ + remove(uid): boolean                      │
│ + removeById(id, qty): boolean              │
│ + has(id, qty): boolean                     │
│ + sortBySize(): void                        │
│ + clear(): void                             │
└─────────────────────────────────────────────┘
              ◇ contains
              │
              ▼
          ┌──Item──┐
```

---

## 6. Аналіз SOLID-принципів

### S — Single Responsibility Principle (Принцип єдиної відповідальності)

**✅ Дотримано.**

Кожен клас має одну чітку відповідальність:

| Клас | Відповідальність |
|:-----|:-----------------|
| `Item` | Базові властивості предмету (id, name, розмір, іконка) |
| `Weapon` | Бойові характеристики зброї (damage, fireRate, level) |
| `Consumable` | Ефект використання (heal/damage) |
| `Inventory` | Зберігання та управління колекцією предметів на 2D-сітці |
| `Recipe` | Правила та логіка крафтингу |
| `UpgradeOption` | Опис апгрейду зброї |

Якби `Weapon` також відповідав за крафт — це порушило б SRP. Замість цього крафт винесений в окремий клас `Recipe`.

### O — Open/Closed Principle (Принцип відкритості/закритості)

**✅ Дотримано.**

Система відкрита для розширення:
- Новий тип предмету додається через **наслідування** від `Item` (наприклад, `class Trap extends Item {}`)
- Нова поведінка додається через **mixin** (наприклад, `const Throwable = (Base) => class extends Base {}`)
- Існуючі класи (`Item`, `Inventory`, `Recipe`) **не змінюються** при додаванні нових типів

### L — Liskov Substitution Principle (Принцип підстановки Лісков)

**✅ Дотримано.**

Будь-який підклас `Item` коректно працює скрізь, де очікується `Item`:
- `Inventory.add(item)` — приймає будь-який підклас Item
- `Inventory.remove(uid)` — видаляє будь-який предмет
- `Recipe.canCraft()` — перевіряє наявність будь-яких предметів

Жоден підклас не порушує контракт базового класу `Item`.

### I — Interface Segregation Principle (Принцип розділення інтерфейсів)

**✅ Дотримано.**

Замість одного великого інтерфейсу з методами `use()`, `stack()`, `upgrade()` для всіх предметів, поведінка розділена на **три незалежні міксіни**:

- `Usable` → тільки для `Consumable` (метод `use()`)
- `Stackable` → тільки для `Ammo`, `Resource` (методи `addToStack()`, `removeFromStack()`)
- `Upgradeable` → тільки для `Weapon` (методи `upgrade()`, `canUpgrade()`)

`KeyItem` та `Equipment` не мають непотрібних методів стакування чи апгрейду.

### D — Dependency Inversion Principle (Принцип інверсії залежностей)

**✅ Дотримано.**

Модулі високого рівня залежать від абстракцій, а не від конкретних реалізацій:

- `Inventory` залежить від абстрактного `Item`, а не від конкретних `Weapon` чи `Consumable`
- `Recipe` працює з `itemId` (ідентифікатором), а не з конкретним екземпляром класу
- `GameApp` (UI-контролер) взаємодіє з `Inventory` через його публічний інтерфейс, не знаючи деталей реалізації 2D-сітки

---

## Висновок

Побудована доменна модель ігрового інвентаря RE Requiem містить 6 основних сутностей (Weapon, Consumable, Ammo, Resource, KeyItem, Equipment), об'єднаних спільним абстрактним класом Item, та 4 допоміжні сутності (Recipe, UpgradeOption, Inventory, Character). Система використовує 2D-сітку інвентаря з різними розмірами предметів та підтримує крафтинг, стакування та апгрейди. Усі 5 принципів SOLID дотримані завдяки використанню наслідування, міксінів та абстракцій.
