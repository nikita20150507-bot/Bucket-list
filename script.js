// IIFE, чтобы не конфликтовать с другими приложениями на странице
(()=>{
document.addEventListener("DOMContentLoaded", () => {
/* ===================== CONFIG ===================== */
const LEVELS = {
  elementary: { label:"Elementary", cols:4, rows:4, picks:4 },
  intermediate:{ label:"Intermediate", cols:4, rows:5, picks:4 }
};

/* Portable-only emoji pools (короче в коде; при желании можно расширить) */
const ITEMS_KIDS = [
  "📚","📖","📝","✏️","🖍️","🧮","📐","📏","🎒","✂️","🖊️","📎",
  "⌚","📱","🎧","🎤","📷","🎥",
  "🧰","🪛","🔧","🔨","⚙️","🔑","🧲","🪜","🔩","🧯","🧴","🧼","🧹","🧽","🪣","🩹",
  "🧸","🪁","🪀","🪄","🧩","🎲","🎯","🎮",
  "🏓","🎾","⚽","🏀","🏈","🏆",
  "🍎","🍊","🍌","🍇","🍑","🥝","🍔","🍟","🍕","🌭","🥪",
  "🍩","🍪","🍰","🧁","🍫","🍿","🥞","🧇",
  "🥤","🧃","🥛","🧋","🍵","☕",
  "🗺️","🧭","🔦","🔋","🔌","📦","📮","📜","📒","📓","🗒️","📔",
  "🐶","🐱","🐭","🐹","🐰","🐥"
];

const CATS_TEENS = {
  Study:["📚","📖","📝","✏️","🧮","📐","📏","🎒","✂️","🖊️","📎","📒","📓","🗒️","📔"],
  Tech:["⌚","📱","💻","⌨️","🖱️","💿","🎧","🎤","📷","🎥","🔭","🔬","🧪","🔌","🔋","🛰️"],
  Tools:["🧰","🛠️","🪛","🔧","🔨","⚙️","🔑","⛏️","🧲","🪜","🔩","🪚","🪓"],
  Safety:["🧯","🧴","🧼","🧻","🧹","🧽","🪣","🩹","🧷","🧤","🛡️"],
  Nav:["🧭","🔦","🗺️","📦","🪪"],
  Games:["🎮","🕹️","🎲","♟️","🧩","🎯"],
  Sports:["🏓","🏸","🥊","🥋","🥏","🏒","⛳️","🎣"],
  Party:["🎈","🎁","🎉","🔒","🔓"],
  Fruit:["🍎","🍊","🍌","🍇","🍒","🍑","🥭","🥝","🥥"],
  Meals:["🍔","🍟","🌮","🌯","🥙","🍝","🍜","🍣","🍕","🍲","🥘","🥟"],
  Sweets:["🍩","🍪","🍰","🧁","🍦","🍫","🍿","🍭","🍬","🍮","🥧","🥞","🧇"],
  Drinks:["🥤","🧃","☕","🍵","🥛","🧋"],
  Pets:["🐶","🐱","🐭","🐰","🐤"]
};

/* ===================== DOM ===================== */
const menuView   = document.getElementById("menuView");
const gameView   = document.getElementById("gameView");
const backBtn    = document.getElementById("backBtn");
const levelBadge = document.getElementById("levelBadge");
const genBtn     = document.getElementById("genBtn");
const goBtn      = document.getElementById("goBtn");
const topicText  = document.getElementById("topicText");
const boardEl    = document.getElementById("board");
const picksEl    = document.getElementById("picks");
const guideBtn   = document.getElementById("guideBtn");
const guideModal = document.getElementById("guideModal");
const guideClose = document.getElementById("guideClose");
const bwBtn      = document.getElementById("bwBtn");

/* ===================== STATE ===================== */
let level = "elementary";
let cols = LEVELS[level].cols;
let rows = LEVELS[level].rows;
const PICK_LIMIT = 4;

/* ===================== TOPIC POOLS (60/60) ===================== */
/* Стратегия: для каждого типа даём 10 «зёрен» и расширяем функцией expandTo20()
   трёмя вариантами формулировки → получается ровно 20 на тип. Всегда заканчиваем “… What will you take, and why?” */
const Q_END = " What will you take, and why?";

/* Elementary seeds */
const E_SURV_SEEDS = [
  "You are locked in the school for one night. No food and no lights.",
  "You are stuck in the zoo all night. Cages are open.",
  "You are lost in a forest after dark. No phone and no adults.",
  "A bus breaks in the rain far from home. No jacket and no snacks.",
  "Blackout at the mall at night. No light and no food.",
  "You must sleep in the gym for one night. No bed and no blanket.",
  "Your tent breaks during camping. Wind and rain.",
  "A small boat stops in the middle of a lake. You cannot leave.",
  "You wait 5 hours at a bus stop in cold wind.",
  "Snowstorm starts on your way home. No coat and no gloves."
];
const E_CRE_SEEDS = [
  "You must cook dinner for your family. The fridge is empty.",
  "You must decorate a birthday party. No shop and no things at home.",
  "You must prepare a school play. No costumes and no props.",
  "You must organize a sports game. No ball and no equipment.",
  "You must make a science project. No tools.",
  "You must draw a big poster. No markers and no colors.",
  "You must build a fort at home. No blocks and no blankets.",
  "You must make snacks for friends. No food at home.",
  "You must clean the classroom. No cleaning tools.",
  "You must play music for class. No instruments."
];
const E_FUN_SEEDS = [
  "Zombie apocalypse starts tonight.",
  "Aliens invite you to their spaceship.",
  "You wake up in a haunted house.",
  "You become a pirate on an island.",
  "Dinosaurs return to your city.",
  "You must live underwater for a day.",
  "You shrink to toy size in your room.",
  "You are locked in a candy shop all night.",
  "You travel to the moon with friends.",
  "You are stuck in a magic castle with ghosts."
];

/* Intermediate seeds */
const I_SURV_SEEDS = [
  "You are trapped in a forest for 3 days. No food, no fire, wild animals.",
  "You are locked in an abandoned zoo for one night. Cages are open.",
  "You are lost in the desert for 2 days. No water, strong sun.",
  "Snowstorm hits in the mountains. No shelter, no fire, no signal.",
  "You must stay in a school gym for the weekend. No beds, no lights, no food.",
  "You are stuck on a small boat for 2 days. No clean water, no food.",
  "Blackout for 24 hours in winter. No heating, no water.",
  "You are trapped in the subway overnight. No food, no light.",
  "You must live in a tent for 5 days. Nights are very cold.",
  "You are lost in a jungle. No map, no food, wild animals."
];
const I_CRE_SEEDS = [
  "You must cook dinner for guests. No food in the house, no oven.",
  "You must decorate a wedding hall. No flowers, no money, no lights.",
  "You must record a short film. No camera, no lights, no mic.",
  "You must run a lemonade stand. No lemons, no sugar, no cups.",
  "You must prepare a science show. No materials, no tools.",
  "You must teach a class. No board, no books, no markers.",
  "You must set a table for 6. No dishes, no table, no napkins.",
  "You must organize a football match. No ball, no field.",
  "You must paint a mural. No paints, no brushes.",
  "You must open a pop-up café. No products, no budget."
];
const I_FUN_SEEDS = [
  "Zombie apocalypse starts tomorrow. Only 4 items allowed.",
  "Aliens take you to space. Only 4 objects allowed.",
  "You wake up in a haunted castle. Ghosts everywhere.",
  "You must survive in Minecraft for a week.",
  "A dragon flies over your town at night.",
  "Robots control your school. You must escape.",
  "You shrink to toy size and the cat hunts you.",
  "You live in a flying castle in the sky.",
  "You travel back to dinosaur times.",
  "You are stuck in a magic maze with moving walls."
];

/* Вспомогательная: расширяем 10 зёрен → 20 финальных формулировок */
function expandTo20(seeds){
  // 3 варианта формулировки для каждого seed; затем обрезаем до 20
  const variants = seeds.flatMap(t=>[
    t + Q_END,
    t.replace("You ", "You suddenly ").replace(" must "," need to ").replace(" are "," are suddenly ") + Q_END,
    t + " You only have a small backpack." + Q_END
  ]);
  // На случай дубликатов/слияний
  const uniq = Array.from(new Set(variants));
  // Перемешаем и возьмём первые 20
  return shuffle(uniq).slice(0,20);
}

const TOPICS = {
  elementary: [
    ...expandTo20(E_SURV_SEEDS),
    ...expandTo20(E_CRE_SEEDS),
    ...expandTo20(E_FUN_SEEDS)
  ], // 60
  intermediate: [
    ...expandTo20(I_SURV_SEEDS),
    ...expandTo20(I_CRE_SEEDS),
    ...expandTo20(I_FUN_SEEDS)
  ]  // 60
};

/* ===================== NAV ===================== */
document.querySelectorAll(".menu-card[data-level]").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    level = btn.dataset.level;
    const L = LEVELS[level];
    cols = L.cols; rows = L.rows;
    levelBadge.textContent = "Level: " + L.label;
    menuView.classList.remove("active");
    gameView.classList.add("active");
    setupEmpty();
  });
});

backBtn.addEventListener("click", ()=>{
  gameView.classList.remove("active");
  menuView.classList.add("active");
  document.body.classList.remove("bw");
  bwBtn.setAttribute("aria-pressed","false");
});

/* ===================== B&W ===================== */
bwBtn.addEventListener("click", ()=>{
  const on = document.body.classList.toggle("bw");
  bwBtn.setAttribute("aria-pressed", on ? "true" : "false");
});

/* ===================== GUIDE ===================== */
guideBtn.addEventListener("click", ()=>{ guideModal.classList.add("show"); guideModal.setAttribute("aria-hidden","false"); });
guideClose.addEventListener("click", ()=>{ guideModal.classList.remove("show"); guideModal.setAttribute("aria-hidden","true"); });
guideModal.addEventListener("click", e=>{ if(e.target===guideModal) guideClose.click(); });

/* ===================== TOPIC GENERATOR ===================== */
genBtn.addEventListener("click", ()=>{
  const list = TOPICS[level];
  topicText.textContent = list[Math.floor(Math.random()*list.length)];
});

/* ===================== GRID BUILD ===================== */
goBtn.addEventListener("click", ()=>populateGrid());

function setupEmpty(){
  topicText.textContent = "Press “Generate” to get a scenario.";
  boardEl.className = "board " + (level==="elementary"?"elementary":"intermediate");
  boardEl.style.gridTemplateColumns = `repeat(${cols},1fr)`;
  boardEl.innerHTML = "";
  const total = cols*rows;
  for(let i=0;i<total;i++){
    const c = document.createElement("button");
    c.className = "cell empty";
    c.type="button";
    c.textContent = "";
    boardEl.appendChild(c);
  }
  // picks (всегда 4)
  picksEl.innerHTML = "";
  for(let i=0;i<4;i++){
    const s = document.createElement("button");
    s.className = "pick-slot";
    s.type="button";
    s.dataset.idx = i;
    s.addEventListener("click", ()=>removeFromPick(i));
    picksEl.appendChild(s);
  }
}

function populateGrid(){
  const total = cols*rows;
  boardEl.innerHTML = "";

  if(level==="elementary"){
    const pool = [...ITEMS_KIDS];
    shuffle(pool);
    const items = fillTo(pool,total);
    items.forEach((emoji,idx)=>boardEl.appendChild(makeCell(emoji, idx)));
  } else {
    // Intermediate: цикличная «перемешка по категориям»
    const catNames = Object.keys(CATS_TEENS);
    let idxCat = Math.floor(Math.random()*catNames.length);
    for(let i=0;i<total;i++){
      const cat = catNames[idxCat % catNames.length];
      const arr = CATS_TEENS[cat];
      const emoji = arr[Math.floor(Math.random()*arr.length)];
      boardEl.appendChild(makeCell(emoji, i));
      idxCat++;
    }
  }
}

function makeCell(emoji, index){
  const cell = document.createElement("button");
  cell.className = "cell";
  cell.type="button";
  cell.textContent = emoji;
  cell.dataset.index = index;
  cell.addEventListener("click", ()=>moveToPicks(cell, emoji));
  return cell;
}

/* ===================== PICKS (return-to-cell logic) ===================== */
function moveToPicks(cell, emoji){
  const slots = [...picksEl.querySelectorAll(".pick-slot")];
  const empty = slots.find(s=>!s.classList.contains("filled"));
  if(!empty){
    picksEl.classList.add("shake");
    setTimeout(()=>picksEl.classList.remove("shake"), 400);
    return;
  }
  empty.classList.add("filled");
  empty.textContent = emoji;
  empty.dataset.emoji = emoji;
  empty.dataset.origin = cell.dataset.index; // сохранить индекс исходной клетки

  // очистить клетку и снять слушатели
  cell.classList.add("empty");
  cell.textContent = "";
  cell.replaceWith(cell.cloneNode(true));
}

function removeFromPick(index){
  const slot = picksEl.querySelectorAll(".pick-slot")[index];
  if(!slot || !slot.classList.contains("filled")) return;

  const emoji = slot.dataset.emoji;
  const originIndex = slot.dataset.origin;
  if(emoji && originIndex !== undefined){
    const targetCell = boardEl.children[originIndex];
    if(targetCell && targetCell.classList.contains("empty")){
      targetCell.textContent = emoji;
      targetCell.classList.remove("empty");
      targetCell.addEventListener("click", ()=>moveToPicks(targetCell, emoji));
    }
  }
  slot.classList.remove("filled");
  slot.textContent = "";
  slot.dataset.emoji = "";
  slot.dataset.origin = "";
}

/* ===================== UTILS ===================== */
function shuffle(arr){ return arr.sort(()=>Math.random()-0.5); }
function fillTo(pool, n){
  const out = [];
  let i=0;
  while(out.length<n){ out.push(pool[i % pool.length]); i++; }
  return out.slice(0,n);
}

}); // DOMContentLoaded
})(); // IIFE