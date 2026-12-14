// Local glosses for the training corpus. Group inflections under the same short definition.
(() => {
  const entries = new Map();
  // Curated for intermediate learners. Only add an entry if a gloss helps with the exercise.
  for (const row of `
ache=болеть, боль
achieve achieved=достигать
adopt adopted=усыновить, взять к себе
advance=продвижение, аванс
anniversary=годовщина
announce announced=объявлять
application=заявка, приложение
appointment=назначенная встреча, запись на приём
arrangement=договорённость
athlete athletes=спортсмен
attract attracted=привлекать
audience=зрители, публика
award awards=награда, награждать
backup=резервная копия, запасной
barely=едва
batch=партия, порция
blackberries=ежевика
blackout=отключение электричества
brakes=тормоза
budget=бюджет
cartridge=картридж
ceremony=церемония
certificate=сертификат, свидетельство
charity=благотворительность
chlorine=хлор
choir=хор
clay=глина
clerk=служащий
commute=ездить на работу и обратно
compass=компас
counter=стойка, прилавок, счётчик
crew crews=экипаж, бригада
dawn=рассвет
deadline=крайний срок
departure=отправление, отъезд
deposit=залог, вклад
dozens=десятки
draft=черновик
drip dripping=капать
drummer=барабанщик
due=ожидаемый к сроку, подлежащий оплате
duty=обязанность, дежурство
dye=красить, краситель
eclipse=затмение
engagement=помолвка, обязательство
entire=весь, целый
explicitly=прямо, явно
fabric=ткань
feathers=перья
fence=забор
ferry ferries=паром
fetch=сходить за чем-либо, принести
figs=инжир
figures=цифры, показатели
fitting=установка, примерка
flour=мука
foam=пена
forecast=прогноз
generator=генератор
goalkeeper goalkeepers=вратарь
gust=порыв ветра
hail=град
halfway=на полпути
hike hiking=пеший поход
hikers=туристы в походе
houseboat=плавучий дом
identify=определять
landlord=арендодатель
lawn=газон
lenses=линзы, объективы
lentil=чечевичный
lid=крышка
loaf=буханка
loose=незакреплённый, свободный
magnetic=магнитный
manuscript=рукопись
measure=измерять
muddy=грязный, покрытый грязью
needle=игла, стрелка прибора
newborn=новорождённый
niece=племянница
nonstop=без остановки
orchestra=оркестр
overnight=за ночь, на ночь
parcel=посылка
participle=причастие
payday=день зарплаты
peaks=вершины
peel peeling=чистить, снимать кожуру
penalty penalties=пенальти, штраф
permanent=постоянный
permits=разрешения, разрешает
pond=пруд
portions=порции
prediction=предсказание
pressure=давление
publisher=издатель
puddles=лужи
qualified qualify=получить квалификацию, пройти отбор
queue queuing=очередь, стоять в очереди
reckon=полагать, считать
referee=спортивный судья
rehearse rehearsing=репетировать
relieved=испытывающий облегчение
rescue=спасать, спасение
retirement=выход на пенсию
roadworks=дорожные работы
rooftop=поверхность крыши
sanding=шлифовка
sawdust=опилки
scraps=обрезки, остатки
settled=устроился, уладил
shed=сарай
shelter=укрытие, приют
shift=смена, сдвиг
simmer=вариться на медленном огне
sleeves=рукава
snapshot=снимок
soil=почва
spare=запасной, свободный
species=биологический вид
splash splashing=плескаться, брызги
spontaneous=спонтанный
stained=испачканный, окрашенный
steadily=неуклонно, равномерно
steam=пар
stir stirred=помешивать
stretch stretched=растягивать
stroke=удар, гребок
summit=вершина
swap=менять местами
swear=клясться, ругаться
throughout=на протяжении всего периода
tide=прилив, отлив
tile=плитка, черепица
timetable=расписание
torch=фонарик, факел
trail=тропа, след
unbaked=невыпеченный
unplug unplugged=вынимать из розетки, отключать
uphill=в гору
verse=куплет, стих
volunteer=доброволец, вызваться
weeds=сорняки
whisper whispering=шептать
whistle=свисток, свистеть
wrap wrapping=заворачивать, упаковывать
wrist=запястье
temporary=временный
harvest=урожай, собирать урожай
`.trim().split("\n")) {
    const [forms, meaning] = row.split("=");
    for (const form of forms.split(" ")) entries.set(form, meaning);
  }

  function lookup(word) {
    const key = word.toLowerCase().replace(/’/g, "'");
    return entries.get(key) || entries.get(key.replace(/'s$/, ""));
  }
  if (typeof document === "undefined") {
    module.exports = lookup;
    return;
  }

  // Read the original text at the pointer without splitting the sentence into
  // separate elements. This keeps selection, gaps and highlighted cues intact.
  const scope = ".practice-prompt, .extra-context, .mix-prompt, .ln-example, .ln-line strong, .practice-note em";
  const tip = document.createElement("div");
  tip.className = "word-gloss";
  tip.hidden = true;
  tip.setAttribute("role", "tooltip");
  const title = document.createElement("strong");
  const definition = document.createElement("span");
  definition.lang = "ru";
  tip.append(title, definition);
  document.body.append(tip);
  let current;
  function hide() {
    current = null;
    tip.hidden = true;
  }
  function locate(x, y, sentence) {
    const caret = document.caretPositionFromPoint?.(x, y) || document.caretRangeFromPoint?.(x, y);
    const node = caret?.offsetNode ?? caret?.startContainer;
    const offset = caret?.offset ?? caret?.startOffset;
    if (node?.nodeType !== Node.TEXT_NODE || !sentence.contains(node)) return;
    for (const match of node.data.matchAll(/[a-zé]+(?:['’][a-z]+)*/gi)) {
      const start = match.index, word = match[0], end = start + word.length;
      if (offset < start || offset > end) continue;
      const meaning = lookup(word);
      if (!meaning) return;
      const range = document.createRange();
      range.setStart(node, start);
      range.setEnd(node, end);
      for (const rect of range.getClientRects()) {
        if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom)
          return { node, start, word, meaning, rect };
      }
    }
  }
  function show(event, tap) {
    const sentence = event.target.closest(scope);
    const hit = sentence && locate(event.clientX, event.clientY, sentence);
    if (!hit) return hide();
    if (current?.node === hit.node && current.start === hit.start) {
      if (tap) hide();
      return;
    }
    current = hit;
    title.textContent = hit.word;
    definition.textContent = hit.meaning;
    tip.hidden = false;
    const { left, width, top, bottom } = hit.rect;
    const x = Math.min(document.documentElement.clientWidth - tip.offsetWidth - 8,
      left + (width - tip.offsetWidth) / 2);
    tip.style.left = Math.max(8, x) + "px";
    tip.style.top = (top > tip.offsetHeight + 16 ? top - tip.offsetHeight - 8 : bottom + 8) + "px";
  }
  document.addEventListener("pointermove", e => {
    if (e.pointerType === "mouse" && !e.buttons) show(e, false);
  });
  document.addEventListener("click", e => {
    if (e.pointerType !== "mouse") show(e, true);
    else if (!e.target.closest(scope)) hide();
  });
  document.addEventListener("keydown", hide);
  document.addEventListener("scroll", hide, true);
  document.documentElement.addEventListener("pointerleave", e => {
    if (e.pointerType === "mouse") hide();
  });
  window.addEventListener("resize", hide);
  window.addEventListener("blur", hide);
  new MutationObserver(() => {
    if (current && !current.node.isConnected) hide();
  }).observe(document.getElementById("app"), { childList: true, subtree: true });
})();
