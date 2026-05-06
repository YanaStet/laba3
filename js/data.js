// ============================================================
// data.js — Дані ігрового інвентаря RE Requiem
// Усі предмети, рецепти крафтингу та апгрейди
// ============================================================

const ALL_ITEMS = {
  // ========== ЗБРОЯ ==========
  hatchet: new Weapon({ id:"hatchet", name:"Hatchet", description:"Надійна сокира ближнього бою.", icon:"🪓", gridW:1, gridH:2, damage:35, weaponType:"melee", durability:100, character:"leon", maxLevel:3 }),
  hunting_knife: new Weapon({ id:"hunting_knife", name:"Hunting Knife", description:"Мисливський ніж. Швидкий.", icon:"🔪", gridW:1, gridH:2, damage:20, weaponType:"melee", durability:60, character:"grace", maxLevel:2 }),
  alligator_snapper: new Weapon({ id:"alligator_snapper", name:"Alligator Snapper", description:"Стартовий пістолет Леона.", icon:"🔫", gridW:3, gridH:2, damage:30, fireRate:3, ammoCapacity:12, ammoType:"handgun_ammo", weaponType:"handgun", character:"leon", maxLevel:3 }),
  b934_handgun: new Weapon({ id:"b934_handgun", name:"B934 Handgun", description:"Пістолет з їдальні Care Center.", icon:"🔫", gridW:3, gridH:2, damage:28, fireRate:3, ammoCapacity:15, ammoType:"handgun_ammo", weaponType:"handgun", character:"grace", maxLevel:3 }),
  ss_m232: new Weapon({ id:"ss_m232", name:"S&S M232", description:"Потужний напівавтоматичний пістолет.", icon:"🔫", gridW:3, gridH:2, damage:35, fireRate:2.5, ammoCapacity:10, ammoType:"handgun_ammo", weaponType:"handgun", character:"grace", maxLevel:3 }),
  requiem_revolver: new Weapon({ id:"requiem_revolver", name:"Requiem Revolver", description:"Штурмовий револьвер. Висока потужність.", icon:"💥", gridW:2, gridH:2, damage:55, fireRate:1.5, ammoCapacity:6, ammoType:"handgun_ammo", weaponType:"revolver", character:"both", maxLevel:3 }),
  msbg_500: new Weapon({ id:"msbg_500", name:"MSBG 500 Shotgun", description:"Потужна помпова рушниця.", icon:"💥", gridW:2, gridH:4, damage:80, fireRate:1, ammoCapacity:6, ammoType:"shotgun_shells", weaponType:"shotgun", character:"leon", maxLevel:3 }),
  w870_shotgun: new Weapon({ id:"w870_shotgun", name:"W870 Police Shotgun", description:"Поліцейська рушниця з Gun Shop Kendo.", icon:"💥", gridW:2, gridH:4, damage:70, fireRate:1.2, ammoCapacity:8, ammoType:"shotgun_shells", weaponType:"shotgun", character:"leon", maxLevel:3 }),
  classic_70: new Weapon({ id:"classic_70", name:"Classic 70 Rifle", description:"Снайперська гвинтівка для дальніх цілей.", icon:"🎯", gridW:2, gridH:5, damage:90, fireRate:0.8, ammoCapacity:5, ammoType:"rifle_ammo", weaponType:"rifle", character:"leon", maxLevel:3 }),
  marksman_1a: new Weapon({ id:"marksman_1a", name:"Marksman 1A Rifle", description:"Тактична гвинтівка BSAA.", icon:"🎯", gridW:2, gridH:5, damage:75, fireRate:1.2, ammoCapacity:8, ammoType:"rifle_ammo", weaponType:"rifle", character:"leon", maxLevel:3 }),
  gal_smg: new Weapon({ id:"gal_smg", name:"Gal Submachine Gun", description:"Скорострільний пістолет-кулемет.", icon:"⚔️", gridW:2, gridH:3, damage:18, fireRate:8, ammoCapacity:40, ammoType:"mg_ammo", weaponType:"smg", character:"leon", maxLevel:3 }),
  silencer_9: new Weapon({ id:"silencer_9", name:"Silencer 9", description:"Безшумний пістолет для стелсу.", icon:"🔫", gridW:3, gridH:2, damage:25, fireRate:3.5, ammoCapacity:18, ammoType:"handgun_ammo", weaponType:"handgun", character:"leon", maxLevel:3 }),
  mortal_edge: new Weapon({ id:"mortal_edge", name:"Mortal Edge", description:"Бойова сокира від боса.", icon:"⚔️", gridW:1, gridH:3, damage:65, weaponType:"melee", character:"leon", maxLevel:2 }),

  // ========== НАБОЇ ==========
  handgun_ammo: new Ammo({ id:"handgun_ammo", name:"Handgun Ammo", description:"Стандартні набої 9мм.", icon:"🔹", gridW:1, gridH:1, caliber:"9mm", maxStack:60, character:"both" }),
  shotgun_shells: new Ammo({ id:"shotgun_shells", name:"Shotgun Shells", description:"Патрони 12-го калібру.", icon:"🔸", gridW:1, gridH:1, caliber:"12ga", maxStack:24, character:"leon" }),
  rifle_ammo: new Ammo({ id:"rifle_ammo", name:"Rifle Ammo", description:"Патрони для гвинтівок.", icon:"🔷", gridW:1, gridH:1, caliber:"7.62mm", maxStack:30, character:"leon" }),
  mg_ammo: new Ammo({ id:"mg_ammo", name:"MG Ammo", description:"Набої для кулеметів.", icon:"🔶", gridW:1, gridH:1, caliber:"5.7mm", maxStack:120, character:"leon" }),
  heavy_ammo: new Ammo({ id:"heavy_ammo", name:"12.7x55mm Ammo", description:"Важкі набої.", icon:"💠", gridW:1, gridH:1, caliber:"12.7x55mm", maxStack:12, character:"grace" }),

  // ========== ВИТРАТНІ ==========
  green_herb: new Consumable({ id:"green_herb", name:"Green Herb", description:"Лікувальна рослина.", icon:"🌿", gridW:1, gridH:1, effect:"heal", effectValue:30, subType:"healing", character:"both" }),
  mixed_herb_gg: new Consumable({ id:"mixed_herb_gg", name:"Mixed Herb (G+G)", description:"Комбінація двох трав.", icon:"💚", gridW:1, gridH:1, effect:"heal", effectValue:60, subType:"healing", character:"both" }),
  mixed_herb_ggg: new Consumable({ id:"mixed_herb_ggg", name:"Mixed Herb (G+G+G)", description:"Максимальна комбінація трав.", icon:"💊", gridW:1, gridH:1, effect:"heal", effectValue:100, subType:"healing", character:"both" }),
  molotov: new Consumable({ id:"molotov", name:"Molotov Cocktail", description:"Запальна пляшка.", icon:"🔥", gridW:1, gridH:1, effect:"damage", effectValue:50, subType:"throwable", character:"grace" }),
  acid_bottle: new Consumable({ id:"acid_bottle", name:"Bottle of Acid", description:"Кислота проти мутантів.", icon:"⚗️", gridW:1, gridH:1, effect:"damage", effectValue:70, subType:"throwable", character:"grace" }),
  hand_grenade: new Consumable({ id:"hand_grenade", name:"Hand Grenade", description:"Осколкова граната.", icon:"💣", gridW:1, gridH:1, effect:"damage", effectValue:120, subType:"throwable", character:"leon" }),

  // ========== РЕСУРСИ ==========
  scrap: new Resource({ id:"scrap", name:"Scrap", description:"Металевий лом для крафту.", icon:"🔩", gridW:1, gridH:1, maxStack:30, character:"both" }),
  small_gunpowder: new Resource({ id:"small_gunpowder", name:"Small Gunpowder", description:"Малий порох.", icon:"💨", gridW:1, gridH:1, maxStack:20, character:"leon" }),
  large_gunpowder: new Resource({ id:"large_gunpowder", name:"Large Gunpowder", description:"Великий порох.", icon:"🧨", gridW:1, gridH:1, maxStack:15, character:"leon" }),
  infected_blood: new Resource({ id:"infected_blood", name:"Infected Blood", description:"Заражена кров.", icon:"🩸", gridW:1, gridH:1, maxStack:200, character:"grace" }),
  empty_bottle: new Resource({ id:"empty_bottle", name:"Empty Bottle", description:"Порожня пляшка.", icon:"🍾", gridW:1, gridH:1, maxStack:10, character:"grace" }),
  rare_metal: new Resource({ id:"rare_metal", name:"Rare Metal", description:"Рідкісний метал.", icon:"💎", gridW:1, gridH:1, maxStack:10, character:"grace" }),
  empty_injector: new Resource({ id:"empty_injector", name:"Empty Injector", description:"Порожній інжектор.", icon:"💉", gridW:1, gridH:1, maxStack:10, character:"grace" }),

  // ========== КЛЮЧОВІ ==========
  lockpick: new KeyItem({ id:"lockpick", name:"Lockpick", description:"Відмичка для шухляд.", icon:"🔑", character:"both" }),
  blood_collector: new KeyItem({ id:"blood_collector", name:"Blood Collector", description:"Збирач зараженої крові.", icon:"🧰", character:"grace" }),
  blood_specimen: new KeyItem({ id:"blood_specimen", name:"Blood Specimen", description:"Зразок крові для аналізу.", icon:"🧬", character:"grace" }),
  laser_microscope_key: new KeyItem({ id:"laser_microscope_key", name:"Lab Access Card", description:"Картка доступу до лабораторії.", icon:"🪪", character:"grace" }),

  // ========== ОБЛАДНАННЯ ==========
  body_armor: new Equipment({ id:"body_armor", name:"Body Armor", description:"Бронежилет. Зменшує урон.", icon:"🛡️", gridW:2, gridH:2, statBonus:{defense:30}, character:"leon" }),
  steroid: new Equipment({ id:"steroid", name:"Steroid", description:"Збільшує макс. здоров'я.", icon:"💪", gridW:1, gridH:1, statBonus:{maxHealth:20}, permanent:true, character:"both" }),
  stabilizer: new Equipment({ id:"stabilizer", name:"Stabilizer", description:"Покращує точність.", icon:"⚡", gridW:1, gridH:1, statBonus:{accuracy:15}, permanent:true, character:"both" }),
};

// ---- Рецепти крафтингу ----
const ALL_RECIPES = [
  new Recipe({ id:"mixed_herb_gg", name:"Mixed Herb (G+G)", description:"2× Green Herb", ingredients:[{itemId:"green_herb",quantity:2}], result:{itemId:"mixed_herb_gg",quantity:1}, character:"both" }),
  new Recipe({ id:"mixed_herb_ggg", name:"Mixed Herb (G+G+G)", description:"3× Green Herb", ingredients:[{itemId:"green_herb",quantity:3}], result:{itemId:"mixed_herb_ggg",quantity:1}, character:"both" }),
  new Recipe({ id:"leon_handgun_ammo", name:"Handgun Ammo (×10)", description:"Scrap + Small Gunpowder", ingredients:[{itemId:"scrap",quantity:1},{itemId:"small_gunpowder",quantity:1}], result:{itemId:"handgun_ammo",quantity:10}, character:"leon" }),
  new Recipe({ id:"leon_shotgun_shells", name:"Shotgun Shells (×3)", description:"Scrap + Large Gunpowder", ingredients:[{itemId:"scrap",quantity:1},{itemId:"large_gunpowder",quantity:1}], result:{itemId:"shotgun_shells",quantity:3}, character:"leon" }),
  new Recipe({ id:"leon_rifle_ammo", name:"Rifle Ammo (×5)", description:"2× Scrap + Large Gunpowder", ingredients:[{itemId:"scrap",quantity:2},{itemId:"large_gunpowder",quantity:1}], result:{itemId:"rifle_ammo",quantity:5}, character:"leon" }),
  new Recipe({ id:"leon_mg_ammo", name:"MG Ammo (×40)", description:"2× Scrap + Small Gunpowder", ingredients:[{itemId:"scrap",quantity:2},{itemId:"small_gunpowder",quantity:1}], result:{itemId:"mg_ammo",quantity:40}, character:"leon" }),
  new Recipe({ id:"leon_hand_grenade", name:"Hand Grenade", description:"Scrap + 2× Large Gunpowder", ingredients:[{itemId:"scrap",quantity:1},{itemId:"large_gunpowder",quantity:2}], result:{itemId:"hand_grenade",quantity:1}, character:"leon" }),
  new Recipe({ id:"grace_handgun_ammo", name:"Handgun Ammo (×8)", description:"Scrap + 40 Infected Blood", ingredients:[{itemId:"scrap",quantity:1},{itemId:"infected_blood",quantity:40}], result:{itemId:"handgun_ammo",quantity:8}, character:"grace" }),
  new Recipe({ id:"grace_heavy_ammo", name:"12.7x55mm Ammo (×2)", description:"Rare Metal + 80 Infected Blood", ingredients:[{itemId:"rare_metal",quantity:1},{itemId:"infected_blood",quantity:80}], result:{itemId:"heavy_ammo",quantity:2}, character:"grace" }),
  new Recipe({ id:"grace_molotov", name:"Molotov Cocktail", description:"Empty Bottle + 60 Infected Blood", ingredients:[{itemId:"empty_bottle",quantity:1},{itemId:"infected_blood",quantity:60}], result:{itemId:"molotov",quantity:1}, character:"grace" }),
  new Recipe({ id:"grace_acid", name:"Bottle of Acid", description:"Empty Bottle + 80 Infected Blood", ingredients:[{itemId:"empty_bottle",quantity:1},{itemId:"infected_blood",quantity:80}], result:{itemId:"acid_bottle",quantity:1}, character:"grace" }),
];

// ---- Апгрейди зброї ----
const ALL_UPGRADES = [
  new UpgradeOption({ id:"hatchet_lv2", weaponId:"hatchet", targetLevel:2, cost:100, costType:"credits", statChanges:{damage:10}, description:"+10 Damage" }),
  new UpgradeOption({ id:"hatchet_lv3", weaponId:"hatchet", targetLevel:3, cost:200, costType:"credits", statChanges:{damage:15}, description:"+15 Damage" }),
  new UpgradeOption({ id:"alligator_lv2", weaponId:"alligator_snapper", targetLevel:2, cost:120, costType:"credits", statChanges:{damage:8,ammoCapacity:3}, description:"+8 Dmg, +3 Ammo" }),
  new UpgradeOption({ id:"alligator_lv3", weaponId:"alligator_snapper", targetLevel:3, cost:250, costType:"credits", statChanges:{damage:12,ammoCapacity:5}, description:"+12 Dmg, +5 Ammo" }),
  new UpgradeOption({ id:"b934_lv2", weaponId:"b934_handgun", targetLevel:2, cost:3, costType:"coins", statChanges:{damage:7,ammoCapacity:3}, description:"+7 Dmg, +3 Ammo" }),
  new UpgradeOption({ id:"b934_lv3", weaponId:"b934_handgun", targetLevel:3, cost:5, costType:"coins", statChanges:{damage:10,ammoCapacity:5}, description:"+10 Dmg, +5 Ammo" }),
  new UpgradeOption({ id:"revolver_lv2", weaponId:"requiem_revolver", targetLevel:2, cost:150, costType:"credits", statChanges:{damage:15,fireRate:0.3}, description:"+15 Dmg, +0.3 FR" }),
  new UpgradeOption({ id:"revolver_lv3", weaponId:"requiem_revolver", targetLevel:3, cost:300, costType:"credits", statChanges:{damage:20,ammoCapacity:2}, description:"+20 Dmg, +2 Ammo" }),
  new UpgradeOption({ id:"msbg_lv2", weaponId:"msbg_500", targetLevel:2, cost:180, costType:"credits", statChanges:{damage:15,ammoCapacity:2}, description:"+15 Dmg, +2 Ammo" }),
  new UpgradeOption({ id:"msbg_lv3", weaponId:"msbg_500", targetLevel:3, cost:350, costType:"credits", statChanges:{damage:25,fireRate:0.2}, description:"+25 Dmg, +0.2 FR" }),
  new UpgradeOption({ id:"w870_lv2", weaponId:"w870_shotgun", targetLevel:2, cost:160, costType:"credits", statChanges:{damage:12,ammoCapacity:2}, description:"+12 Dmg, +2 Ammo" }),
  new UpgradeOption({ id:"w870_lv3", weaponId:"w870_shotgun", targetLevel:3, cost:320, costType:"credits", statChanges:{damage:18,ammoCapacity:4}, description:"+18 Dmg, +4 Ammo" }),
  new UpgradeOption({ id:"classic70_lv2", weaponId:"classic_70", targetLevel:2, cost:200, costType:"credits", statChanges:{damage:20,ammoCapacity:3}, description:"+20 Dmg, +3 Ammo" }),
  new UpgradeOption({ id:"classic70_lv3", weaponId:"classic_70", targetLevel:3, cost:400, costType:"credits", statChanges:{damage:30,fireRate:0.2}, description:"+30 Dmg, +0.2 FR" }),
  new UpgradeOption({ id:"gal_lv2", weaponId:"gal_smg", targetLevel:2, cost:150, costType:"credits", statChanges:{damage:5,ammoCapacity:10}, description:"+5 Dmg, +10 Ammo" }),
  new UpgradeOption({ id:"gal_lv3", weaponId:"gal_smg", targetLevel:3, cost:300, costType:"credits", statChanges:{damage:8,ammoCapacity:15}, description:"+8 Dmg, +15 Ammo" }),
];

// ---- Конфігурація персонажів ----
const CHARACTERS = {
  leon: { id:"leon", name:"Leon S. Kennedy", description:"Екшн-орієнтований персонаж з кейсом-аташе.", cols:8, rows:10, currencyType:"credits", currencyName:"Credits", currencyIcon:"💰", startCredits:500 },
  grace: { id:"grace", name:"Grace Ashcroft", description:"Survival-horror персонаж з системою Item Box.", cols:8, rows:6, currencyType:"coins", currencyName:"Antique Coins", currencyIcon:"🪙", startCredits:10 },
};

const CATEGORIES = [
  { id:"all", name:"Усі категорії", icon:"📋" },
  { id:"weapon", name:"Зброя", icon:"⚔️" },
  { id:"ammo", name:"Набої", icon:"🔹" },
  { id:"consumable", name:"Витратні", icon:"💊" },
  { id:"resource", name:"Ресурси", icon:"🔩" },
  { id:"keyItem", name:"Ключові", icon:"🔑" },
  { id:"equipment", name:"Обладнання", icon:"🛡️" },
];
