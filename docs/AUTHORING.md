# Как создавать задания по грамматике и лексике

Язык интерфейса, заданий и объяснений — английский. Храни материал в JSON, в кодировке UTF-8. Инструкция по временам находится в [TENSES.md](TENSES.md).

## Обязательные поля каждого грамматического задания

Для времён, артиклей, условных предложений и всех конструкций заполняй два поля во всех форматах, включая выбор, ввод, сортировку, диалог и сборку предложения. Смешанная практика использует те же данные.

- `rule` — индекс с нуля в `rules` родительского урока или конструкции. Правило объясняет, при каком условии нужна конкретная форма. Для времён см. [TENSES.md](TENSES.md). В остальных разделах `rules` — массив английских строк. Поле `rule` самого урока остаётся кратким обзором. Одинаковые условия в пределах урока получают один индекс. Если в задании несколько явлений, выбери одно основное, от которого зависит ответ.
- `clue` — короткая дословная цитата из `sentence`, `prompt` или `context` конкретного задания. Сохрани регистр и пунктуацию. Выбирай значимую фразу, реплику или управляющий глагол. Не включай пропуск и готовый ответ. Подсказка может повториться в другом предложении, если там действительно та же фраза.
- В `why` объясни, как подсказка связана с правилом в этом контексте.

## Разборы Why not?

Общее правило хранится в уроке. В разборе каждого варианта покажи, что услышит собеседник, какая деталь задания меняет выбор и что выражает ожидаемый ответ. Для артиклей и условных предложений заполняй `errors` в порядке `options`, оставляя пустую строку для ответа. Для времён см. [форматы банков](TENSES.md).

В массив `incorrect` включай точный текст только тех вариантов, которые нарушают грамматику в данном предложении. Для них выводится **Grammatically incorrect here**. Объясни нарушение и способ исправления. Например, в *a umbrella* нужно заменить *a* на *an* перед гласным звуком. Вариант *the umbrella* допустим для конкретного зонта, но говорящему подходит любой. Такие варианты оставляй вне массива. Они получают пометку **Different meaning or emphasis**. При отсутствии массива эта пометка применяется ко всем вариантам.

Все разборы закрыты при показе результата. Ошибочный выбор идёт первым. Проверяй содержимое после раскрытия и в смешанной практике. Оценивание и история по-прежнему используют ответ и индекс правила.

История хранит индекс правила вместе с идентификатором урока или конструкции. Добавляй правила и задания в конец, сохраняй порядок и смысл опубликованных записей. Каждая попытка относится к одному правилу, включая ошибку во введённой форме. Перед публикацией запусти `node tests/rules.cjs` и проверь смысл каждой пары вручную.

## Куда добавлять материал

[Манифест](../data/manifest.json) задаёт пути относительно `data/`. В существующем файле добавляй объект в соответствующий массив. Новый файл для конструкций подключай в список `patterns` манифеста. В каждом таком файле корневой элемент — массив, даже если в нём всего одна конструкция.

| Раздел | Путь относительно `data/` | Что хранится |
|---|---|---|
| Articles | `grammar/articles.json` | Уроки с массивами `questions` |
| Conditionals | `grammar/conditionals.json` | Уроки с массивами `questions` |
| Gerund & Infinitive | `patterns/gerund.json`, `patterns/object.json`, `patterns/prep.json` | Конструкции с массивами `tasks` |
| Modals & Verb Constructions | `patterns/modal.json`, `patterns/habits.json`, `patterns/adapt.json`, `patterns/future.json`, `patterns/advice.json`, `patterns/cause.json` | Модальные формы, привычки, адаптация, планы, предпочтения и каузативные конструкции |
| Vocabulary | `vocabulary/chunks.json` | Устойчивые выражения и фразовые глаголы |

Названия тем и типов заданий лежат в `patterns/topics.json` и `patterns/kinds.json`. Для новой темы добавь ключ в справочник тем и в список тем нужного раздела каталога. Для новой карточки внутри известной темы никаких изменений каталога не требуется.

## Как подготовить набор

1. Выбери один навык и конкретную трудность. Например, ученик должен отличать уверенный вывод о прошлом от слабого предположения по силе доказательства.
2. Напиши короткое правило, затем естественный пример. В разборе укажи, какие слова помогают сделать выбор и как они связаны с ответом. Подсказка должна подсказывать ход мысли. Не повторяй одно объяснение в трёх полях.
3. Придумай несколько независимых ситуаций. Меняй цель говорящего, место, лицо, действие и форму предложения. Проверь, что ответ не раскрывается соседним заданием.
4. Для каждой ошибки сформулируй, чем она привлекательна и почему не подходит именно здесь. Если второй вариант можно защитить обычным прочтением предложения, уточни контекст. Для свободного ввода разреши равнозначные варианты там, где формат это поддерживает.
5. Проверь все предложения с подставленным ответом вслух. Посмотри, остаются ли они естественными вне карточки правила.

## Articles и Conditionals

Урок содержит уникальный `id`, заголовок `title`, краткое описание `summary`, правило `rule`, пример `example`, разбор примера `why`, подсказку `tip` и массив `questions`. В каждом банке шесть уроков. На каждое правило подготовь не менее десяти разных вопросов для полной тренировки. Для добавления вопроса в существующий урок достаточно объекта следующего вида.

### Артикли

```json
{
  "rule": 0,
  "clue": "electrician",
  "sentence": "We need ___ electrician. Any qualified person will do.",
  "options": ["a", "an", "the", "Ø"],
  "answer": 1,
  "why": "We need one person with this job. Electrician begins with a vowel sound.",
  "errors": [
    "Say electrician aloud. The first sound is a vowel.",
    "",
    "Any qualified person will do, so the listener has no particular electrician to identify.",
    "Electrician is a singular countable noun and needs a determiner here."
  ]
}
```

Для артиклей сохраняй все четыре варианта в этом порядке. Нулевой артикль обозначай символом `Ø`. При выборе между `a` и `an` проверяй первый звук следующего слова, включая прилагательные и сокращения. Для `the` дай слушателю способ определить конкретный предмет.

### Условные предложения

```json
{
  "rule": 0,
  "clue": "I would tell you",
  "sentence": "If I ___ the answer right now, I would tell you. I have no idea.",
  "verb": "know",
  "options": ["know", "knew", "had known", "would know", "will know"],
  "answer": 1,
  "why": "I have no idea describes the real situation now. Knew imagines the opposite.",
  "errors": [
    "Know suggests an open possibility, but the speaker says the answer is unknown.",
    "",
    "Had known imagines a different past. The speaker is thinking about right now.",
    "Would belongs in the imagined result here.",
    "Will know points to a future time, but the speaker says right now."
  ]
}
```

У каждого урока Conditionals есть поле `timeline` для диаграммы. В `mood` укажи тип ситуации, в `when` и `then` время условия и результата, в `note` объясни их связь.

Используй пять различных вариантов. В `verb` укажи исходный глагол для подсказки при вводе, с `not` для отрицания. Для смешанных условий укажи время события в обеих частях. Проверь, что из контекста понятна разница между привычкой, прогнозом и воображаемой ситуацией.

В обоих банках нужен ровно один пропуск `___` в `sentence`. Поле `answer` — **индекс с нуля** в `options`. У `errors` та же длина и порядок. В ячейке правильного ответа ставь пустую строку. У вопроса есть собственное `why`, которое объясняет решение в его контексте.

## Глагольные конструкции

Пример полной карточки для `patterns/modal.json`. Поле `wrong` сохраняет типичную ошибку для проверки материала. В `guide` покажи, как выбрать форму в правильном примере.

```json
{
  "id": "modal-cant-have-done",
  "topic": "modal",
  "title": "Can't have done",
  "level": "B1",
  "rule": "Use can't have + past participle when evidence rules out a past event.",
  "example": "Leo can't have signed the form in person. He was abroad.",
  "wrong": "Leo can't have sign the form in person.",
  "guide": "Leo was out of the country. That makes a visit to the office impossible.",
  "tip": "Check whether the evidence rules out the event or just makes it unlikely.",
  "rules": ["Use can't have + past participle when evidence rules out a past event."],
  "tasks": [
    {"rule":0,"clue":"demolished last year","kind":"choose","prompt":"This photo ___ taken yesterday. The tower in it was demolished last year.","answer":"can't have been","choices":["can't have been","can't have be","can't has been"],"why":"The tower was already gone. Use the past participle been in the passive."},
    {"rule":0,"clue":"broken all day","kind":"build","prompt":"The lift was broken all day. Nina ___ it this morning. (can't / use)","answer":"can't have used","why":"The broken lift rules out that trip. Put used after have."},
    {"rule":0,"clue":"can't have read","kind":"meaning","prompt":"Max can't have read my letter. What is the speaker saying?","answer":"The speaker is sure Max did not read it.","choices":["The speaker is sure Max did not read it.","Max is not allowed to read it."],"why":"Have read points back to an event. The speaker draws a conclusion about it."},
    {"rule":0,"clue":"closed in May","kind":"situation","prompt":"A shop closed in May. Someone claims to have bought a coat there in July. Complete your reply with can't and buy. You ___ it there in July.","answer":"can't have bought","why":"The shop had already closed. Bought is the past participle of buy."},
    {"rule":0,"clue":"It is impossible","kind":"transform","prompt":"Rewrite with can't. It is impossible that Eva saw the eclipse. → Eva ___ the eclipse.","answer":"can't have seen","why":"Seen is the past participle. The sentence rules out a past sighting."},
    {"rule":0,"clue":"negative deduction about yesterday","kind":"builder","prompt":"Build a negative deduction about yesterday. Start with Tom and use can't, leave and early.","answer":"Tom can't have left early.","why":"Have comes after the modal and left follows have."},
    {"rule":0,"clue":"still on a flight","kind":"dialogue","prompt":"A: Was that Mia at the door?\nB: It ___ Mia. She's still on a flight to Tokyo.","answer":"can't have been","choices":["can't have been","must have been"],"why":"Mia was on a plane when someone came to the door."}
  ]
}
```

В `tasks` обязательны семь типов из примера. Для `habits`, `adapt` и `gerund` добавь `same` с выбором между вариантами в новом контексте. В `gerund` также укажи `verb`, `category` и задание `sort` с глаголом в `prompt`.

| `category` | Точный ответ `sort` |
|---|---|
| `doing` | `+ doing` |
| `to do` | `+ to do` |
| `both` | `Both · similar meaning` |
| `meaning` | `Both · different meanings` |

Возьми все четыре подписи для `choices` в `sort`. Если у глагола две карточки с разными смыслами, общий вопрос сортировки должен иметь одинаковый ответ. Остальные `prompt` должны быть уникальны во всём банке, даже после приведения регистра и удаления конечной пунктуации.

- У каждого задания обязательны `kind`, `prompt`, **текстовый** `answer` и `why`. У `choose`, `meaning`, `same` и `sort` нужны варианты `choices`. Ровно один вариант совпадает с верным ответом.
- У `builder` задай полное предложение и не добавляй `choices`. Тренажёр разобьёт ответ на слова. Проверь, что подсказка задаёт однозначный порядок.
- У остальных типов наличие непустого массива `choices` включает выбор. Без него ученик вводит текст. Допустимые равнозначные ответы для ввода перечисляй строками в `accept`. Не добавляй туда ошибочные формы.
- `smart`, `new`, `errors`, `review`, `difficult`, `all` определяют подбор по истории. Не создавай под них отдельные задания.

## Vocabulary и фразовые глаголы

```json
{
  "id": "call-off",
  "topic": "Making plans",
  "phrase": "call off",
  "meaning": "Decide that a planned event will not happen.",
  "pattern": "call off + event",
  "note": "The event can go after off or between the two words. Put a pronoun in the middle, as in call it off.",
  "examples": [
    {"text":"The storm forced us to ___ the outdoor concert.","answer":"call off"},
    {"text":"The organisers ___ the race yesterday because of ice.","answer":"called off"}
  ],
  "variants": [{"phrase":"cancel","meaning":"Stop a scheduled event from going ahead."}]
}
```

Возьми два разных контекста с одним пропуском в каждом. В `examples[].answer` укажи форму, которая действительно нужна в предложении. Для воспроизведения по смыслу используются `phrase` и первый элемент `variants`. Напиши отдельную формулировку значения для альтернативы. Автоматический зачёт синонимов при вводе в пропуск не предусмотрен. Проверь порядок слов с местоимениями и различия в значении или регистре.

## Как сохранить историю

- Оставляй старые `id` неизменными. Для новых используй уникальные короткие идентификаторы из латинских букв, цифр и дефисов. Не передавай идентификатор удалённого материала новому упражнению.
- В Articles и Conditionals попытка связана с уроком по `id` и точной строке `sentence`. Даже исправление пунктуации может изменить привязку. Для переименования подготовь миграцию истории.
- В конструкциях сохраняется пара `id` и `taskIndex` с нуля. Добавляй задания в конец `tasks`. Вставка в середину и сортировка массива изменят смысл старых попыток. Для общей сортировки глагола также важен `prompt`.
- В Vocabulary прогресс привязан к `id`. Сохранённая сессия хранит индексы примеров и вариантов. Сохраняй порядок и значение этих элементов.

## Проверка перед публикацией

1. Проверь JSON и ограничения банков заданий из корня проекта командой `node --test tests/*.cjs`. При расширении числа карточек или уроков обнови соответствующие ожидаемые количества в тестах и каталоге. В частности, проверь `tests/pattern-coverage.cjs` и `tests/conditionals.cjs`. Сохрани проверки уникальности и качества ответов.
2. Запусти локальный сервер из корня проекта командой `python -m http.server 8000 --bind 127.0.0.1` и открой [приложение](http://127.0.0.1:8000/). Для загрузки JSON нужен HTTP.
3. Проверь в Learn правило, пример и подсказку. В Practice пройди верный и неверный варианты, проверь объяснение каждой ошибки и доступные форматы. Для Vocabulary проверь соответствие значению, пропуск и воспроизведение фразы.
4. В тестовом профиле проверь, что после ответа вопрос уходит из New и доступен в Review. После ошибки он должен появиться в Mistakes и Difficult. Убедись, что перезагрузка сохраняет результат.
