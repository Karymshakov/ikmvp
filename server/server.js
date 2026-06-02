/**
 * server.js — Express backend для сайта Nomad Camp
 * Обработка форм: бронирование, контакты, конструктор тура
 * Хранение: leads.json
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 4000;

// ─── Paths ────────────────────────────────────────────────
const ROOT_DIR = path.join(__dirname, '..');
const LEADS_FILE = path.join(__dirname, 'leads.json');
const EVENTS_FILE = path.join(__dirname, 'events.json');
const CONTENT_FILE = path.join(__dirname, 'content.json');
const ADMIN_PASSWORD = 'nomad2026';

// ─── Init leads.json ──────────────────────────────────────
if (!fs.existsSync(LEADS_FILE)) {
  fs.writeFileSync(LEADS_FILE, JSON.stringify([], null, 2), 'utf8');
}

// ─── Default Content Data ─────────────────────────────────
const defaultContent = {
  home: {
    heroLabel: "Южный берег Иссык-Куля",
    heroTitle: "Nomad Camp —\nотдых на высоте\n1600 метров",
    heroDesc: "Круглогодичный отель у подножия гор. Бассейн, спорт, приключения и абсолютная тишина вдали от городского шума.",
    heroBg: "css/media/main.jpg",
    aboutTag: "Об отеле",
    aboutTitle: "Круглогодичный\nотель на Иссык-Куле",
    aboutDesc1: "Nomad Camp — это отель нового формата на южном берегу Иссык-Куля, где горы встречаются с водой. Мы работаем круглый год и принимаем гостей, которые ищут активный отдых, уединение с природой или незабываемые командные выезды.",
    aboutDesc2: "Южный берег — это особый мир. Здесь нет толпы туристов, зато есть потрясающие виды на Терскей Алатоо, термальные источники в 300 метрах, каньон Сказка и бесконечная степь. Мы находимся вдали от суеты, но достаточно близко, чтобы добраться без труда.",
    aboutImg: "css/media/hotelMain.png",
    aboutBadgeNum: "365",
    aboutBadgeText: "дней в году",
    aboutFeatures: [
      { title: "3 категории номеров", text: "Twin, Queen, Комфорт" },
      { title: "Высота 1600 м", text: "Чистый горный воздух" },
      { title: "До 200 гостей", text: "Группы и корпоративы" },
      { title: "Активный отдых", text: "Спорт, треккинг, экскурсии" }
    ],
    advantagesTitle: "Здесь особенная атмосфера",
    advantagesDesc: "Южный берег Иссык-Куля — это природа без компромиссов, без толп туристов и городского шума.",
    advantages: [
      { icon: "🏔", title: "Горные вершины", desc: "Терскей Алатоо прямо за окном. Панорамные виды из каждого номера." },
      { icon: "🌊", title: "Чистый Иссык-Куль", desc: "Пляж в шаговой доступности. Вода прозрачная и слегка солоноватая." },
      { icon: "♨️", title: "Горячие источники", desc: "Термальные источники в 300 метрах — идеально после тренировки или похода." },
      { icon: "🌿", title: "Тишина и экология", desc: "Никаких промышленных зон. Только чистый воздух, звёздное небо и природа." },
      { icon: "🚫🧳", title: "Без толпы туристов", desc: "Юг гораздо менее туристический, чем север — ваше уединение гарантировано." },
      { icon: "🌅", title: "Золотые закаты", desc: "На южном берегу закаты над горами — это отдельный вид искусства." },
      { icon: "🏄", title: "Активный сезон", desc: "Треккинг, сапбординг, велотуры и конные прогулки — круглый год." },
      { icon: "🏕", title: "Кочевая атмосфера", desc: "Дух номадов, джайлоо и настоящий Кыргызстан — всё это рядом с нами." }
    ],
    howtoTitle: "Как добраться",
    howtoDesc: "Мы удобно расположены для гостей из Бишкека, Алматы и России. Летом — дополнительный аэропорт в Каракол.",
    routes: [
      {
        flag: "css/media/kg.png",
        from: "Из города",
        city: "Бишкек",
        time: "~5–6 часов",
        points: [
          "На машине по трассе Бишкек — Балыкчы — южный берег. Дорога живописная.",
          "Мы организуем трансфер из Бишкека по запросу.",
          "Маршрутка или автобус до Каракола, далее такси."
        ]
      },
      {
        flag: "css/media/kz.svg",
        from: "Из города",
        city: "Алматы",
        time: "~6–7 часов",
        points: [
          "Через пограничный переход Кордай или Чалдовар на машине.",
          "По прямой трассе через Бишкек на Иссык-Куль.",
          "Трансфер по запросу из Алматы. Уточняйте у менеджера."
        ]
      },
      {
        flag: "css/media/rus.webp",
        from: "Из России",
        city: "Прямой рейс",
        time: "4–5 ч (перелёт) + ~30 мин",
        points: [
          "В сезон (июнь–сентябрь): прямые рейсы в аэропорт Каракол. До нас ~30 минут.",
          "Вне сезона: перелёт до Бишкека, далее трансфер. Организуем встречу.",
          "Рейсы из Москвы, Новосибирска, Екатеринбурга, Санкт-Петербурга."
        ]
      }
    ],
    aroundTitle: "Что вокруг нас",
    aroundDesc: "Пять причин, почему южный берег — это особое место",
    aroundItems: [
      { image: "css/media/soutLake.jpg", distance: "5 мин пешком", title: "Пляжная зона", desc: "Муниципальный пляж с чистой водой Иссык-Куля. Пляжный волейбол, сапбординг и закаты над горами." },
      { image: "css/media/hotelMain.png", distance: "300 метров", title: "Горячие источники", desc: "Термальные виды с минеральным составом — идеально для восстановления после активного дня." },
      { image: "css/media/main.jpg", distance: "40 км", title: "Каньон Сказка", desc: "Красные скалы фантастических форм, марсианский пейзаж. Один из самых фотографируемых объектов Иссык-Куля." },
      { image: "css/media/nomadsPic/DSC06489.jpg", distance: "60 км", title: "Геопарк Тескей", desc: "Джайлоо Кара-Арчалы (Боз-Салкын) — альпийские луга, кочевые юрты и нетронутая природа." },
      { image: "css/media/nomadsPic/DSC06424.jpg", distance: "В Каракол", title: "Музей Шыгаева", desc: "Музей современного искусства в Каракол — неожиданно глубокое культурное погружение в регион." }
    ],
    infraTitle: "Всё для идеального отдыха",
    infraDesc: "Наши возможности превосходят большинство отелей на северном берегу",
    infraSlides: [
      { icon: "🏊", title: "Бассейн 25 м", desc: "Профессиональный бассейн с 4 дорожками и детской зоной. Подогрев воды в межсезонье." },
      { icon: "🏋", title: "Фитнес и спортзал", desc: "Современные тренажёры, зал для групповых тренировок, борцовский ковёр." },
      { icon: "⚽", title: "Мини-футбол", desc: "Поле с искусственным покрытием, ночное освещение, трибуны для болельщиков." },
      { icon: "🎮", title: "Game Zone / PS Room", desc: "PlayStation 5, настольный теннис, бильярд, аэрохоккей. Для гостей любого возраста." },
      { icon: "🧒", title: "Детская комната", desc: "Игровая комната с аниматорами, безопасные игрушки, мини-кухня. Дети под присмотром." },
      { icon: "🍽", title: "Кафе и бар", desc: "Завтраки, обеды, ужины из местных продуктов. Авторские коктейли и чайная карта." },
      { icon: "🔥", title: "Костровая зона", desc: "Уличная зона с кострищем, мангалом и деревянными павильонами. Вечера у огня." },
      { icon: "🎾", title: "Падел-корты", desc: "2 профессиональных падел-корта. Аренда ракеток и мячей. Тренер по запросу." },
      { icon: "🌿", title: "Relax-зоны", desc: "Лаунж-террасы с видом на горы, гамаки в саду, беседки у воды." },
      { icon: "🚗", title: "Бесплатная парковка", desc: "Охраняемая парковка на 50+ мест. Для гостей отеля — всегда бесплатно." }
    ],
    offersTitle: "Спецпредложения",
    offersDesc: "Акции и скидки для наших гостей",
    offers: [
      { badge: "-15%", icon: "📅", title: "Раннее бронирование", desc: "Забронируйте тур за 30 дней и получите скидку 15% на проживание. Идеально для планирования сезонного отдыха с семьёй.", validity: "До 31 августа 2026 г." },
      { badge: "3+1", icon: "🌙", title: "3 ночи + 1 в подарок", desc: "При бронировании от 3 ночей — 4-я ночь в подарок. Успейте забрать предложение для летнего сезона.", validity: "Июнь — сентябрь 2026 г." },
      { badge: "-10%", icon: "🤝", title: "Групповой заезд", desc: "Компания от 10 человек — скидка 10%. От 20 человек — скидка 15% + персональный менеджер и приветственный ужин.", validity: "Действует круглогодично" }
    ],
    reviewsTitle: "Говорят наши гости",
    reviewsDesc: "Что говорят те, кто уже побывал в Nomad Camp",
    reviews: [
      { name: "Асель Маматова", role: "Тренер по плаванию · Бишкек", text: "Приезжали командой 25 человек на спортивные сборы. Бассейн, зал, поле — всё было в нашем распоряжении. Организация питания на высоте. Уже планируем следующий выезд!", avatar: "А", rating: 5 },
      { name: "Михаил Петров", role: "Алматы, Казахстан", text: "Отмечали день рождения на 30 человек. Костровая зона, мангал, наш DJ — получилась незабываемая вечеринка с видом на горы. Персонал был очень отзывчивым и гибким.", avatar: "М", rating: 5 },
      { name: "Эльвира Садырова", role: "Семейный отдых · Бишкек", text: "Семейный отдых с детьми 4 и 7 лет. Дети были в восторге от детской комнаты и Game Zone. Нам с мужем удалось по-настоящему отдохнуть. Горячие источники рядом — бонус!", avatar: "Э", rating: 5 },
      { name: "Дмитрий Колесников", role: "HR-директор · Москва", text: "Выезжали как корпоратив — 45 человек. Конференц-зал, тимбилдинг на поле, вечер у костра. Команда сплотилась за 3 дня больше, чем за год в офисе. Рекомендуем всем!", avatar: "Д", rating: 5 },
      { name: "Наталья и Артём", role: "Пара · Новосибирск", text: "Приехали вдвоём. Тишина, горы, закаты над Иссык-Кулем — это то, что нужно после полугода в мегаполисе. Номер Комфорт — наш выбор навсегда.", avatar: "Н", rating: 5 }
    ]
  },
  rooms: [
    {
      id: "twin",
      category: "Лидер продаж",
      title: "Стандарт Twin",
      area: "15 м²",
      rooms: "1 комн.",
      guests: "до 2 мест",
      beds: "две отдельно стоящие кровати",
      description: "Добро пожаловать в наш уютный номер Twin, где стиль встречается с комфортом. Этот светлый и просторный номер создан для того, чтобы обеспечить вам максимальное удовольствие во время отдыха. Две отдельно стоящие кровати, оформленные в расслабляющих пастельных тонах, подарят вам сладкий сон и приятные утренние часы пробуждения.\n\nПроведите вечер, наслаждаясь чашечкой ароматного чая на уютном балконе или расслабляйтесь, просматривая любимые фильмы на большом экране. Номер Twin станет вашим личным уголком уюта и спокойствия, где каждая деталь продумана для вашего комфорта.",
      price: 4500,
      images: [
        "css/media/nomadsPic/twin1.jpg",
        "css/media/nomadsPic/twin2.jpg",
        "css/media/nomadsPic/twin3.jpg"
      ],
      amenities: [
        "Wi-Fi / ТВ со Smart TV",
        "Фен / Электронные замки",
        "Душ / Ванные полотенца",
        "Система безопасности",
        "Тапочки / Принадлежности",
        "Балкон с красивым видом",
        "Вид на озеро и горы",
        "Шкаф для одежды",
        "Чайник и чайный набор",
        "Бутилированная вода / Стаканы",
        "Уборка номера",
        "Прачечная (платно)"
      ]
    },
    {
      id: "queen",
      category: "Вместимость до 2 мест",
      title: "Стандарт Queen",
      area: "15 м²",
      rooms: "1 комн.",
      guests: "до 2 мест",
      beds: "две кровати «King size»",
      description: "Просторный номер с двумя кроватями, предназначенный для комфортного размещения до двух гостей. В номере: две кровати с ортопедическими матрасами, бесплатный Wi-Fi, телевизор с плоским экраном и кабельным телевидением, рабочий стол, кондиционер, ванная комната с ванной/душем и феном, бесплатные туалетные принадлежности.\n\nПроведите вечер, наслаждаясь чашечкой ароматного чая на уютном балконе или расслабляйтесь, просматривая любимые фильмы на большом экране. Номер Queen станет вашим личным уголком уюта и спокойствия, где каждая деталь продумана для вашего комфорта.",
      price: 6800,
      images: [
        "css/media/nomadsPic/twin3.jpg",
        "css/media/nomadsPic/twin2.jpg",
        "css/media/nomadsPic/twin1.jpg"
      ],
      amenities: [
        "Wi-Fi / Smart TV",
        "Фен / Электронные замки",
        "Душ / Ванные полотенца",
        "Система безопасности",
        "Тапочки / Принадлежности",
        "Балкон с красивым видом",
        "Вид на озеро и горы",
        "Шкаф для одежды",
        "Чайник и чайный набор",
        "Бутилированная вода / Стаканы",
        "Уборка номера",
        "Прачечная (платно)"
      ]
    },
    {
      id: "comfort",
      category: "Вместимость до 3 мест",
      title: "Комфорт",
      area: "35 м²",
      rooms: "2 комн.",
      guests: "до 3 мест",
      beds: "двуспальная кровать",
      description: "Добро пожаловать в мир непревзойденного комфорта! Наша категория \"Комфорт\" предлагает вам идеальные условия для отдыха и восстановления сил. В каждом номере мы создали уютную атмосферу, где каждая деталь продумана для вашего удобства. Удобные кровати с качественным постельным бельем обеспечат вам крепкий сон, а современное оборудование поможет вам расслабиться и насладиться спокойствием.\n\nНаш внимательный персонал всегда готов предложить услуги на высшем уровне и сделать ваше пребывание незабываемым. Мы заботимся о каждом госте и создаем атмосферу домашнего уюта, чтобы вы могли наслаждаться каждым мгновением своего отдыха.",
      price: 9200,
      images: [
        "css/media/nomadsPic/room-photo.jpg",
        "css/media/nomadsPic/DSC06462.jpg",
        "css/media/nomadsPic/DSC06424.jpg"
      ],
      amenities: [
        "Wi-Fi / Smart TV",
        "Кондиционер / Mini-холодильник",
        "Фен / Душевая кабина",
        "Халаты / Тапочки",
        "Банные полотенца",
        "Средства гигиены и туалета",
        "Вид на озеро",
        "Двуспальная кровать",
        "Вешалки / Шкаф для одежды",
        "Диван / Стол / Стулья",
        "Зеркало в полный рост",
        "Чайник и чайный набор",
        "Бутилированная вода / Стаканы",
        "Ежедневная уборка номера",
        "Прачечная (платно)",
        "Две комнаты"
      ]
    }
  ],
  sport: {
    heroTitle: "Спортивный комплекс",
    heroDesc: "Профессиональная инфраструктура для тренировок и спортивных сборов на высоте 1600 м.",
    venues: [
      {
        title: "Бассейн 25 метров",
        desc: "4 профессиональные дорожки, тумбочки для старта, хронометраж. Детская зона с мелким дном. Подогрев воды в межсезонье до +28°С.",
        specs: "25×12 м · 4 дорожки · Подогрев · Раздевалки",
        image: "css/media/hotelMain.png"
      },
      {
        title: "Фитнес и спортивный зал",
        desc: "Кардио-тренажёры, свободные веса, борцовский ковёр, турники. Зал для групповых тренировок на 20 человек.",
        specs: "250 м² · Тренажёры · Групповые залы · Ковёр",
        image: "css/media/main.jpg"
      },
      {
        title: "Мини-футбольное поле",
        desc: "Искусственный газон стандарта FIFA. Ночное освещение. Возможность проведения мини-турниров. Трибуны для 50 болельщиков.",
        specs: "40×20 м · FIFA-газон · Освещение · Трибуны",
        image: "css/media/hotelMain.png"
      },
      {
        title: "Падел-корты",
        desc: "2 профессиональных корта для падел-тенниса. Аренда ракеток, мячей. Тренер по запросу. Идеально для корпоративных мероприятий.",
        specs: "2 корта · Прокат · Тренер",
        image: "css/media/soutLake.jpg"
      },
      {
        title: "Волейбол и баскетбол",
        desc: "Открытые площадки для пляжного волейбола и баскетбола. Мячи в наличии. Вечернее освещение.",
        specs: "Пляжный волейбол · 3x3 баскетбол · Открытые",
        image: "css/media/main.jpg"
      },
      {
        title: "Зона восстановления",
        desc: "Массажные кресла, сауна сухого пара, зона растяжки. Идеально для восстановления после интенсивных тренировок на высоте.",
        specs: "Сауна · Массаж · Растяжка",
        image: "css/media/soutLake.jpg"
      }
    ],
    sports: [
      "Плавание",
      "Мини-футбол",
      "Волейбол",
      "Баскетбол",
      "Падел",
      "Фитнес",
      "Единоборства",
      "Йога",
      "Горный байк",
      "Конные прогулки",
      "Сапбординг",
      "Треккинг"
    ],
    teamFeatures: [
      {
        title: "Размещение команды",
        text: "Стандартные номера для спортсменов, отдельные для тренерского штаба. Трансфер из аэропорта."
      },
      {
        title: "Спортивное питание",
        text: "Трёхразовое меню, составленное с учётом спортивных нагрузок. Протеиновые завтраки, углеводные ужины."
      },
      {
        title: "Расписание тренировок",
        text: "Бронирование всех объектов под нужды команды. Координатор сборов включён в пакет."
      },
      {
        title: "Медицинское сопровождение",
        text: "Медпункт на территории. Скорая помощь — 15 минут. Аптечки в каждом зале."
      }
    ],
    manager: {
      name: "Спортивный менеджер",
      role: "Ответит на все вопросы по организации выезда, ценам и расписанию",
      phone: "+996 700 000 000",
      whatsapp: "https://wa.me/996700000000",
      telegram: "https://t.me/nomadcamp"
    }
  },
  kids: {
    heroTitle: "Отдых с детьми",
    heroDesc: "Детская комната, Game Zone, аниматоры, мастер-классы. Приключения для детей и свобода для родителей.",
    introTitle: "Счастливые дети — отдохнувшие родители",
    introText: "В Nomad Camp мы создали безопасную и увлекательную среду для детей любого возраста. Пока юные исследователи заняты творчеством или играми под присмотром опытных аниматоров, родители могут насладиться тишиной, спа-процедурами или тренировками.",
    masterclasses: [
      { time: "10:30", title: "Рисование горными красками", age: "5-12 лет" },
      { time: "12:00", title: "Мастер-класс по лепке юрт", age: "6-14 лет" },
      { time: "15:00", title: "Турнир по FIFA на PS5", age: "8+ лет" },
      { time: "17:00", title: "Школа юного следопыта (ориентирование)", age: "7-12 лет" },
      { time: "19:30", title: "Просмотр мультфильмов у костра", age: "Все возраста" }
    ],
    zones: [
      {
        title: "Детская игровая комната",
        desc: "Развивающие игры, конструкторы, лабиринты и сухой бассейн. Открыта ежедневно для детей от 3 лет.",
        image: "css/media/hotelMain.png"
      },
      {
        title: "Game Zone & PS5",
        desc: "Пространство для подростков с консолями последнего поколения, настольными играми, футболом и бильярдом.",
        image: "css/media/main.jpg"
      }
    ]
  },
  corporate: {
    heroTitle: "Корпоративным клиентам",
    heroDesc: "Тимбилдинги, стратегические сессии и ретриты на берегу Иссык-Куля. Полное обеспечение события под ключ.",
    introTitle: "Перезагрузка вашей команды",
    introText: "Nomad Camp — идеальное место для сплочения коллектива, проведения выездных сессий и мотивационных туров. Горный воздух, спортивные активности и уединенная атмосфера помогут отвлечься от рутины и найти новые идеи.",
    venues: [
      {
        title: "Малый конференц-зал",
        desc: "Оборудованный зал для презентаций и сессий до 50 участников. Проектор, экран, флипчарты, аудиосистема."
      },
      {
        title: "Костровая relax-зона",
        desc: "Атмосферное место для вечерних итогов, неформального общения и песен под гитару у костра."
      },
      {
        title: "Спортивное поле",
        desc: "Открытые площадки для командных соревнований, эстафет и активного тимбилдинга."
      }
    ],
    packages: [
      {
        title: "Пакет «Ретрит»",
        price: "3 800 сом / чел",
        features: [
          "Размещение в комфортабельных номерах",
          "Трехразовое эко-питание",
          "Аренда малого конференц-зала (4 часа)",
          "Кофе-брейк с выпечкой",
          "Вечерняя костровая зона"
        ]
      },
      {
        title: "Пакет «Тимбилдинг»",
        price: "5 200 сом / чел",
        features: [
          "Размещение в номерах Twin/Queen",
          "Трехразовое питание (включая барбекю-ужин)",
          "Аренда спортплощадок (бассейн, футбольное поле)",
          "Организация квеста / спортивного турнира",
          "Трансфер из Бишкека и обратно"
        ]
      }
    ]
  },
  programs: {
    heroTitle: "Программы отдыха",
    heroDesc: "Готовые тематические туры и программы отдыха для тех, кто хочет взять от поездки максимум.",
    items: [
      {
        title: "Спортивный лагерь (7 дней)",
        desc: "Интенсивная программа тренировок, плавания и ОФП под руководством тренера. Специальное питание и банный relax.",
        price: "28 500 сом",
        duration: "7 дней / 6 ночей",
        image: "css/media/hotelMain.png"
      },
      {
        title: "Семейное приключение (5 дней)",
        desc: "Экскурсии в каньон Сказка, конные прогулки, мастер-классы по лепке для детей, вечерний кинотеатр и костры.",
        price: "22 000 сом",
        duration: "5 дней / 4 ночи",
        image: "css/media/main.jpg"
      },
      {
        title: "Ретрит «Тишина гор» (3 дня)",
        desc: "Йога на рассвете, медитации у озера, детокс-меню, посещение горячих термальных источников и полное расслабление.",
        price: "14 800 сом",
        duration: "3 дня / 2 ночи",
        image: "css/media/soutLake.jpg"
      }
    ]
  },
  about: {
    heroTitle: "Об отеле",
    heroDesc: "История, философия и уникальное расположение Nomad Camp на южном берегу Иссык-Куля.",
    conceptTitle: "Наша философия — гармония спорта и природы",
    conceptText: "Nomad Camp был основан как круглогодичное убежище для спортсменов, семей и путешественников, ищущих подлинного единения с природой Киргизии. Мы сочетаем первоклассные спортивные объекты (бассейн, залы, корты) с теплом традиционного киргизского гостеприимства.",
    stats: [
      { value: "1600 м", label: "высота над уровнем моря" },
      { value: "25 метров", label: "открытый подогреваемый бассейн" },
      { value: "3 категории", label: "комфортабельных номеров" },
      { value: "365 дней", label: "в году рады гостям" }
    ]
  },
  contacts: {
    phone: "+996 700 000 000",
    email: "info@nomadcamp.kg",
    whatsapp: "https://wa.me/996700000000",
    telegram: "https://t.me/nomadcamp",
    instagram: "https://instagram.com/nomadcamp",
    address: "Кыргызстан, Иссык-Кульская область, южный берег озера Иссык-Куль",
    mapCoords: "42.15,77.58"
  }
};

// ─── Init content.json ────────────────────────────────────
if (!fs.existsSync(CONTENT_FILE)) {
  fs.writeFileSync(CONTENT_FILE, JSON.stringify(defaultContent, null, 2), 'utf8');
}

// ─── Init events.json ─────────────────────────────────────
if (!fs.existsSync(EVENTS_FILE)) {
  const defaultEvents = [
    {
      id: 1,
      tag: "Свадьбы",
      title: "Свадьба на Иссык-Куле",
      description: "Представьте: горы Терскей Алатоо как фон, Иссык-Куль вдали и ваши близкие рядом. Nomad Camp — готовая площадка для свадьбы до 100 гостей с ночёвкой.",
      image: "css/media/hotelMain.png",
      features: [
        "Открытая площадка с видом на горы и озеро",
        "Банкетный зал до 100 человек",
        "Размещение гостей в номерах отеля",
        "Кейтеринг любого формата",
        "Ивент-менеджер включён",
        "Фото-зоны с потрясающим природным фоном"
      ]
    },
    {
      id: 2,
      tag: "Дни рождения",
      title: "День рождения, который запомнят",
      description: "От камерного ужина для 10 человек до вечеринки на 80 гостей. Костровая зона, DJ, декор, меню — мы берём на себя всё, что нужно для праздника.",
      image: "css/media/soutLake.jpg",
      features: [
        "Открытые и закрытые площадки",
        "Организация программы и DJ",
        "Барбекю, банкет или фуршет",
        "Тематический декор под запрос",
        "Праздничный торт от нашей кондитерской"
      ]
    },
    {
      id: 3,
      tag: "Девичники и мальчишники",
      title: "Незабываемые предсвадебные туры",
      description: "Девичник у горного озера или мальчишник с активностями — Nomad Camp создаёт идеальный формат для обеих сторон. Атмосфера, активности, вечер у костра.",
      image: "css/media/main.jpg",
      features: [
        "Спа-программа и источники",
        "Активности: SUP, треккинг, рафтинг",
        "Вечер у костра с DJ или живой музыкой",
        "Закрытая территория для группы"
      ]
    }
  ];
  fs.writeFileSync(EVENTS_FILE, JSON.stringify(defaultEvents, null, 2), 'utf8');
}

// ─── Multer Storage Config ────────────────────────────────
const mediaDir = path.join(ROOT_DIR, 'css', 'media');
if (!fs.existsSync(mediaDir)) {
  fs.mkdirSync(mediaDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let targetDir = mediaDir;
    // Extract subfolder from headers or query parameters
    const subfolder = req.headers['x-upload-folder'] || req.query.folder;
    if (subfolder) {
      const safeSubfolder = subfolder.replace(/[^a-zA-Z0-9_\-\/]/g, '').replace(/\.\./g, '');
      const resolved = path.join(mediaDir, safeSubfolder);
      if (resolved.startsWith(mediaDir)) {
        if (!fs.existsSync(resolved)) {
          fs.mkdirSync(resolved, { recursive: true });
        }
        targetDir = resolved;
      }
    }
    cb(null, targetDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '');
    const finalName = `${base}-${Date.now()}${ext}`;
    cb(null, finalName);
  }
});
const upload = multer({ storage: storage });

// ─── Admin Check Middleware ────────────────────────────────
function checkAdmin(req, res, next) {
  const token = req.headers['x-admin-password'] || req.headers['authorization'];
  if (token === ADMIN_PASSWORD) {
    next();
  } else {
    res.status(401).json({ ok: false, error: 'Unauthorized: Invalid password' });
  }
}

// ─── Middleware ───────────────────────────────────────────
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files (the whole site)
app.use(express.static(ROOT_DIR));

// ─── Helper: Save lead ────────────────────────────────────
function saveLead(data) {
  try {
    const leads = JSON.parse(fs.readFileSync(LEADS_FILE, 'utf8'));
    leads.push({
      id: leads.length + 1,
      timestamp: new Date().toISOString(),
      ...data
    });
    fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), 'utf8');
    console.log(`[LEAD] ${data.type} from ${data.name || 'Unknown'}`);
    return true;
  } catch (err) {
    console.error('[LEAD ERROR]', err.message);
    return false;
  }
}

// ─── Validate ─────────────────────────────────────────────
function validateRequired(body, fields) {
  const missing = fields.filter(f => !body[f] || String(body[f]).trim() === '');
  return missing;
}

// ─── Routes ───────────────────────────────────────────────

/**
 * POST /api/booking
 * Форма бронирования номера
 */
app.post('/api/booking', (req, res) => {
  const { name, phone, checkin, checkout, guests, room_type, comment } = req.body;

  const missing = validateRequired(req.body, ['name', 'phone']);
  if (missing.length) {
    return res.status(400).json({ ok: false, error: `Missing: ${missing.join(', ')}` });
  }

  const ok = saveLead({
    type: 'booking',
    name: String(name).trim(),
    phone: String(phone).trim(),
    checkin: checkin || '',
    checkout: checkout || '',
    guests: guests || 1,
    room_type: room_type || '',
    comment: comment || ''
  });

  if (ok) {
    res.json({ ok: true, message: 'Заявка принята! Мы свяжемся с вами.' });
  } else {
    res.status(500).json({ ok: false, error: 'Ошибка сохранения' });
  }
});

/**
 * POST /api/contact
 * Форма обратной связи / контактная форма
 */
app.post('/api/contact', (req, res) => {
  const { name, phone, email, subject, message } = req.body;

  const missing = validateRequired(req.body, ['name', 'phone']);
  if (missing.length) {
    return res.status(400).json({ ok: false, error: `Missing: ${missing.join(', ')}` });
  }

  const ok = saveLead({
    type: 'contact',
    name: String(name).trim(),
    phone: String(phone).trim(),
    email: email || '',
    subject: subject || '',
    message: message || ''
  });

  if (ok) {
    res.json({ ok: true, message: 'Сообщение отправлено!' });
  } else {
    res.status(500).json({ ok: false, error: 'Ошибка сохранения' });
  }
});

/**
 * POST /api/tour
 * Заявка из конструктора тура
 */
app.post('/api/tour', (req, res) => {
  const { name, phone, room, meal, nights, guests, extras, total } = req.body;

  const ok = saveLead({
    type: 'tour_constructor',
    name: name || 'Не указано',
    phone: phone || 'Не указано',
    room: room || '',
    meal: meal || '',
    nights: nights || 1,
    guests: guests || 1,
    extras: extras || [],
    total: total || 0
  });

  if (ok) {
    res.json({ ok: true, message: 'Тур-заявка принята!' });
  } else {
    res.status(500).json({ ok: false, error: 'Ошибка сохранения' });
  }
});

/**
 * POST /api/corporate
 * Запрос корпоративного предложения
 */
app.post('/api/corporate', (req, res) => {
  const { company, name, phone, email, guests, dates, comment } = req.body;

  const missing = validateRequired(req.body, ['name', 'phone']);
  if (missing.length) {
    return res.status(400).json({ ok: false, error: `Missing: ${missing.join(', ')}` });
  }

  const ok = saveLead({
    type: 'corporate',
    company: company || '',
    name: String(name).trim(),
    phone: String(phone).trim(),
    email: email || '',
    guests: guests || '',
    dates: dates || '',
    comment: comment || ''
  });

  if (ok) {
    res.json({ ok: true, message: 'Запрос отправлен!' });
  } else {
    res.status(500).json({ ok: false, error: 'Ошибка сохранения' });
  }
});

/**
 * GET /api/leads — Просмотр всех заявок (только для разработки)
 */
app.get('/api/leads', (req, res) => {
  // В продакшн — уберите или защитите паролем
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  try {
    const leads = JSON.parse(fs.readFileSync(LEADS_FILE, 'utf8'));
    res.json({ count: leads.length, leads });
  } catch {
    res.status(500).json({ error: 'Cannot read leads' });
  }
});

/**
 * GET /api/content
 * Публичный список текстов и параметров сайта
 */
app.get('/api/content', (req, res) => {
  try {
    if (!fs.existsSync(CONTENT_FILE)) {
      return res.status(404).json({ error: 'Файл контента не найден' });
    }
    const content = JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'));
    res.json(content);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось загрузить контент' });
  }
});

/**
 * POST /api/admin/content
 * Сохранение обновленного контента
 */
app.post('/api/admin/content', checkAdmin, (req, res) => {
  try {
    const newContent = req.body;
    if (!newContent || typeof newContent !== 'object') {
      return res.status(400).json({ ok: false, error: 'Неверный формат данных' });
    }
    fs.writeFileSync(CONTENT_FILE, JSON.stringify(newContent, null, 2), 'utf8');
    res.json({ ok: true, message: 'Контент сайта успешно обновлен!' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ─── Admin API Endpoints ───────────────────────────────────

/**
 * POST /api/admin/login
 * Вход администратора
 */
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    res.json({ ok: true, token: ADMIN_PASSWORD });
  } else {
    res.status(401).json({ ok: false, error: 'Неверный пароль' });
  }
});

/**
 * GET /api/admin/leads
 * Получение всех заявок
 */
app.get('/api/admin/leads', checkAdmin, (req, res) => {
  try {
    const leads = JSON.parse(fs.readFileSync(LEADS_FILE, 'utf8'));
    res.json(leads);
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Не удалось прочитать файл заявок' });
  }
});

/**
 * DELETE /api/admin/leads/:id
 * Удаление заявки
 */
app.delete('/api/admin/leads/:id', checkAdmin, (req, res) => {
  const { id } = req.params;
  try {
    let leads = JSON.parse(fs.readFileSync(LEADS_FILE, 'utf8'));
    const lengthBefore = leads.length;
    leads = leads.filter(l => l.id !== Number(id));
    if (leads.length === lengthBefore) {
      return res.status(404).json({ ok: false, error: 'Заявка не найдена' });
    }
    fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), 'utf8');
    res.json({ ok: true, message: 'Заявка успешно удалена!' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/**
 * GET /api/events
 * Публичный список мероприятий (динамический)
 */
app.get('/api/events', (req, res) => {
  try {
    const events = JSON.parse(fs.readFileSync(EVENTS_FILE, 'utf8'));
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось прочитать список мероприятий' });
  }
});

/**
 * POST /api/admin/events
 * Создание или обновление мероприятия
 */
app.post('/api/admin/events', checkAdmin, (req, res) => {
  const { id, tag, title, description, image, features } = req.body;
  if (!tag || !title || !description) {
    return res.status(400).json({ ok: false, error: 'Не все обязательные поля заполнены (Тег, Название, Описание)' });
  }

  try {
    const events = JSON.parse(fs.readFileSync(EVENTS_FILE, 'utf8'));
    const parsedFeatures = Array.isArray(features) 
      ? features 
      : (features ? String(features).split('\n').map(f => f.trim()).filter(Boolean) : []);

    if (id) {
      // Редактирование существующего
      const idx = events.findIndex(e => e.id === Number(id));
      if (idx === -1) {
        return res.status(404).json({ ok: false, error: 'Мероприятие не найдено' });
      }
      events[idx] = {
        ...events[idx],
        tag: String(tag).trim(),
        title: String(title).trim(),
        description: String(description).trim(),
        image: image ? String(image).trim() : events[idx].image,
        features: parsedFeatures
      };
    } else {
      // Создание нового
      const newId = events.length > 0 ? Math.max(...events.map(e => e.id)) + 1 : 1;
      events.push({
        id: newId,
        tag: String(tag).trim(),
        title: String(title).trim(),
        description: String(description).trim(),
        image: image ? String(image).trim() : 'css/media/hotelMain.png',
        features: parsedFeatures
      });
    }

    fs.writeFileSync(EVENTS_FILE, JSON.stringify(events, null, 2), 'utf8');
    res.json({ ok: true, message: id ? 'Мероприятие обновлено!' : 'Мероприятие добавлено!' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/**
 * DELETE /api/admin/events/:id
 * Удаление мероприятия
 */
app.delete('/api/admin/events/:id', checkAdmin, (req, res) => {
  const { id } = req.params;
  try {
    let events = JSON.parse(fs.readFileSync(EVENTS_FILE, 'utf8'));
    const lengthBefore = events.length;
    events = events.filter(e => e.id !== Number(id));
    if (events.length === lengthBefore) {
      return res.status(404).json({ ok: false, error: 'Мероприятие не найдено' });
    }
    fs.writeFileSync(EVENTS_FILE, JSON.stringify(events, null, 2), 'utf8');
    res.json({ ok: true, message: 'Мероприятие успешно удалено!' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Helper: Get files recursively
function getFilesRecursively(dir, relativeTo) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  const allowedExts = ['.png', '.jpg', '.jpeg', '.svg', '.gif', '.webp'];

  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFilesRecursively(fullPath, relativeTo));
    } else {
      const ext = path.extname(file).toLowerCase();
      if (allowedExts.includes(ext) || file === 'logo') {
        const relUrl = path.relative(relativeTo, fullPath).replace(/\\/g, '/');
        const sizeKb = Math.round(stat.size / 102.4) / 10;
        results.push({
          name: file,
          url: relUrl,
          size: sizeKb > 1000 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`
        });
      }
    }
  });
  return results;
}

/**
 * GET /api/admin/images
 * Получение списка файлов изображений (рекурсивно)
 */
app.get('/api/admin/images', checkAdmin, (req, res) => {
  try {
    const images = getFilesRecursively(mediaDir, ROOT_DIR);
    res.json(images);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/**
 * POST /api/admin/create-folder
 * Создание новой подпапки
 */
app.post('/api/admin/create-folder', checkAdmin, (req, res) => {
  const { folderName } = req.body;
  if (!folderName) {
    return res.status(400).json({ ok: false, error: 'Имя папки не указано' });
  }
  const safeFolder = folderName.replace(/[^a-zA-Z0-9_\-\/]/g, '').replace(/\.\./g, '');
  if (!safeFolder) {
    return res.status(400).json({ ok: false, error: 'Недопустимое имя папки' });
  }
  const folderPath = path.join(mediaDir, safeFolder);
  if (!folderPath.startsWith(mediaDir)) {
    return res.status(403).json({ ok: false, error: 'Доступ запрещен' });
  }
  try {
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
      res.json({ ok: true, message: `Папка ${safeFolder} успешно создана!` });
    } else {
      res.status(400).json({ ok: false, error: 'Папка уже существует' });
    }
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/**
 * DELETE /api/admin/images
 * Удаление файла изображения
 */
app.delete('/api/admin/images', checkAdmin, (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ ok: false, error: 'Путь к файлу не указан' });
  }

  const resolvedPath = path.resolve(ROOT_DIR, url);

  // Security check: ensure file is inside mediaDir
  if (!resolvedPath.startsWith(mediaDir)) {
    return res.status(403).json({ ok: false, error: 'Доступ запрещен: выход за пределы папки media' });
  }

  try {
    if (fs.existsSync(resolvedPath)) {
      fs.unlinkSync(resolvedPath);
      res.json({ ok: true, message: 'Файл успешно удален!' });
    } else {
      res.status(404).json({ ok: false, error: 'Файл не найден' });
    }
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/**
 * POST /api/admin/upload
 * Загрузка нового файла изображения
 */
app.post('/api/admin/upload', checkAdmin, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ ok: false, error: 'Файл не загружен' });
  }
  const relPath = path.relative(ROOT_DIR, req.file.path).replace(/\\/g, '/');
  res.json({
    ok: true,
    message: 'Изображение загружено!',
    url: relPath
  });
});

/**
 * POST /api/admin/replace-image
 * Быстрая замена существующего файла картинки
 */
app.post('/api/admin/replace-image', checkAdmin, upload.single('image'), (req, res) => {
  const { target } = req.body;
  if (!req.file) {
    return res.status(400).json({ ok: false, error: 'Файл не загружен' });
  }
  if (!target) {
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(400).json({ ok: false, error: 'Не указано имя файла для замены' });
  }

  const resolvedTarget = path.resolve(ROOT_DIR, target);
  if (!resolvedTarget.startsWith(mediaDir)) {
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(403).json({ ok: false, error: 'Доступ запрещен' });
  }

  try {
    if (fs.existsSync(resolvedTarget)) {
      fs.unlinkSync(resolvedTarget);
    }
    fs.renameSync(req.file.path, resolvedTarget);
    res.json({ ok: true, message: `Изображение ${path.basename(target)} успешно заменено!` });
  } catch (err) {
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ─── Fallback SPA / 404 ───────────────────────────────────
app.get('*', (req, res) => {
  const file = path.join(ROOT_DIR, req.path === '/' ? 'index.html' : req.path);
  if (fs.existsSync(file)) {
    res.sendFile(file);
  } else {
    res.status(404).sendFile(path.join(ROOT_DIR, 'index.html'));
  }
});

// ─── Start ────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🏕  Nomad Camp server running at http://localhost:${PORT}`);
  console.log(`📋  Leads stored in: ${LEADS_FILE}`);
  console.log(`🌐  Static files from: ${ROOT_DIR}\n`);
});
