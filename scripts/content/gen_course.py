"""
Boshlang'ich kurs (A0–A1): 10 ta dars, har biriga grammatika qoidasi va istisnolar.
Ishga tushirish: python3 scripts/content/gen_course.py  ->  content/course/*.json
Admin panel → Import sahifasida tartib bilan yuklanadi: 1-grammar → 2-exceptions → 3-lessons.
"""
import json
import os

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
OUT = os.path.join(ROOT, "content", "course")


def ex(ru, uz):
    return {"ru": ru, "uz": uz}


# --------------------------------------------------------------------------------------
# GRAMMATIKA (har bir darsga bittadan, to'liq)
# --------------------------------------------------------------------------------------
GRAMMAR = [
    {
        "titleUz": "Kishilik olmoshlari",
        "titleRu": "Личные местоимения",
        "slug": "kishilik-olmoshlari",
        "category": "Olmoshlar",
        "shortExplanation": "я, ты, он, она, оно, мы, вы, они — gapning egasi bo'ladigan olmoshlar.",
        "explanation": (
            "Kishilik olmoshlari kim haqida gap ketayotganini bildiradi va gapda ega bo'lib keladi.\n\n"
            "Rus tilida hozirgi zamonda «bo'lmoq» fe'li (быть) aytilmaydi. Shuning uchun «Men talabaman» "
            "rus tilida shunchaki «Я студент» bo'ladi — o'rtada hech qanday qo'shimcha yo'q.\n\n"
            "ты — yaqin odamga, do'stga, bolaga murojaat. вы — kattalarga, notanish odamga, o'qituvchiga "
            "hurmat bilan yoki bir nechta kishiga murojaat. Bilmasangiz, вы deng — bu doim xushmuomala.\n\n"
            "он / она / оно nafaqat odamga, balki narsaga ham ishlatiladi: so'zning rodiga qarab tanlanadi "
            "(стол — он, книга — она, окно — оно). Bu haqda 2-darsda batafsil."
        ),
        "rules": [
            "я — men, ты — sen, он — u (erkak), она — u (ayol), оно — u (o'rta rod)",
            "мы — biz, вы — siz / sizlar, они — ular",
            "Hozirgi zamonda «bo'lmoq» fe'li tushib qoladi: Я студент. — Men talabaman.",
            "Notanish va katta odamga вы bilan murojaat qilinadi",
            "Narsalar uchun ham он / она / оно ishlatiladi",
            "Tanishuv: Меня зовут Ali. — Mening ismim Ali (so'zma-so'z: meni Ali deb chaqirishadi).",
        ],
        "examples": [
            ex("Я студент.", "Men talabaman."),
            ex("Ты мой друг.", "Sen mening do'stimsan."),
            ex("Вы учитель?", "Siz o'qituvchimisiz?"),
            ex("Меня зовут Али. А как вас зовут?", "Mening ismim Ali. Sizning ismingiz nima?"),
            ex("Мы дома, а они на работе.", "Biz uydamiz, ular esa ishda."),
            ex("Очень приятно!", "Tanishganimdan xursandman!"),
        ],
        "tables": [
            {
                "title": "Kishilik olmoshlari",
                "headers": ["Shaxs", "Birlik", "Ko'plik"],
                "rows": [
                    ["1-shaxs", "я — men", "мы — biz"],
                    ["2-shaxs", "ты — sen", "вы — siz, sizlar"],
                    ["3-shaxs", "он / она / оно — u", "они — ular"],
                ],
            },
            {
                "title": "Salomlashish va xayrlashish",
                "headers": ["Ruscha", "O'zbekcha", "Kimga"],
                "rows": [
                    ["Здравствуйте!", "Assalomu alaykum!", "Hammaga (hurmat bilan)"],
                    ["Привет!", "Salom!", "Do'stga"],
                    ["Доброе утро! / Добрый день! / Добрый вечер!", "Xayrli tong / kun / kech!", "Hammaga"],
                    ["До свидания!", "Xayr!", "Hammaga"],
                    ["Пока!", "Hayr! (norasmiy)", "Do'stga"],
                ],
            },
        ],
        "relatedWords": ["друг", "учитель", "студент", "человек", "имя"],
        "difficulty": "easy",
        "order": 1,
    },
    {
        "titleUz": "Otlarning rodi",
        "titleRu": "Род существительных",
        "slug": "otlarning-rodi",
        "category": "Otlar",
        "shortExplanation": "Rus tilida har bir ot uch roddan biriga tegishli: он (erkak), она (ayol), оно (o'rta).",
        "explanation": (
            "O'zbek tilida rod yo'q, rus tilida esa har bir otning rodi bor — hatto narsalarning ham. "
            "Rod sifat, olmosh va o'tgan zamon fe'lining shaklini belgilaydi, shuning uchun uni so'z bilan "
            "birga yodlash kerak.\n\n"
            "Rodni ko'pincha so'zning oxiriga qarab aniqlash mumkin. Faqat -ь (yumshatish belgisi) bilan "
            "tugagan so'zlar он ham, она ham bo'lishi mumkin — ularni lug'atdan tekshiring.\n\n"
            "Savol berish: narsa uchun — Что это? (Bu nima?), odam va hayvon uchun — Кто это? (Bu kim?). "
            "Javob: Это стол. Это мама. (Это — «bu», o'zgarmaydi)."
        ),
        "rules": [
            "Undosh yoki -й bilan tugasa — он: дом, стол, чай, музей",
            "-а yoki -я bilan tugasa — она: книга, мама, семья",
            "-о yoki -е bilan tugasa — оно: окно, яблоко, море",
            "-ь bilan tugasa — он yoki она, yodlash kerak: день (он), ночь (она), дверь (она)",
            "-мя bilan tugagan so'zlar — оно: имя, время",
            "Erkak kishini bildirsa, -а bilan tugasa ham он: папа, дедушка",
            "Что это? — narsa uchun, Кто это? — odam va hayvon uchun",
        ],
        "examples": [
            ex("Что это? — Это дом. Он большой.", "Bu nima? — Bu uy. U katta."),
            ex("Это книга. Она интересная.", "Bu kitob. U qiziqarli."),
            ex("Это окно. Оно открытое.", "Bu deraza. U ochiq."),
            ex("Кто это? — Это кошка.", "Bu kim? — Bu mushuk."),
            ex("Где телефон? — Вот он.", "Telefon qayerda? — Mana u."),
        ],
        "tables": [
            {
                "title": "Rod va so'z oxiri",
                "headers": ["Rod", "So'z oxiri", "Misollar"],
                "rows": [
                    ["он (erkak)", "undosh, -й, -ь", "дом, чай, день"],
                    ["она (ayol)", "-а, -я, -ь", "книга, семья, ночь"],
                    ["оно (o'rta)", "-о, -е, -мя", "окно, море, имя"],
                ],
            }
        ],
        "relatedWords": ["дом", "стол", "книга", "окно", "море", "день", "ночь", "дверь"],
        "difficulty": "easy",
        "order": 2,
    },
    {
        "titleUz": "Egalik olmoshlari",
        "titleRu": "Притяжательные местоимения",
        "slug": "egalik-olmoshlari",
        "category": "Olmoshlar",
        "shortExplanation": "мой, твой, наш, ваш — «mening, sening...» Ular otning rodiga moslashadi.",
        "explanation": (
            "Egalik olmoshlari narsa kimga tegishli ekanini bildiradi: мой дом — mening uyim.\n\n"
            "O'zbek tilida egalik qo'shimchasi otga qo'shiladi (uy-im), rus tilida esa otdan oldin alohida "
            "so'z keladi va u otning rodiga va soniga moslashadi: мой брат, моя сестра, моё окно, мои друзья.\n\n"
            "Savol: Чей? Чья? Чьё? Чьи? — Kimning? Savol ham rodga qarab o'zgaradi.\n\n"
            "3-shaxs olmoshlari (его — uning (erkak), её — uning (ayol), их — ularning) hech qachon "
            "o'zgarmaydi: его брат, его сестра, его друзья."
        ),
        "rules": [
            "он so'zlari bilan: мой, твой, наш, ваш — мой дом",
            "она so'zlari bilan: моя, твоя, наша, ваша — моя мама",
            "оно so'zlari bilan: моё, твоё, наше, ваше — моё окно",
            "Ko'plikda: мои, твои, наши, ваши — мои книги",
            "его, её, их o'zgarmaydi: его машина, его телефон",
            "Savol: Чей дом? Чья книга? Чьё окно? Чьи книги?",
        ],
        "examples": [
            ex("Это моя семья.", "Bu mening oilam."),
            ex("Это мой папа, а это моя мама.", "Bu mening dadam, bu esa onam."),
            ex("Чья это сумка? — Это её сумка.", "Bu kimning sumkasi? — Bu uning sumkasi."),
            ex("Наш дом большой.", "Bizning uyimiz katta."),
            ex("Его брат — врач.", "Uning akasi shifokor."),
            ex("Это ваш компьютер?", "Bu sizning kompyuteringizmi?"),
        ],
        "tables": [
            {
                "title": "Egalik olmoshlari",
                "headers": ["Kimning", "он", "она", "оно", "Ko'plik"],
                "rows": [
                    ["mening", "мой", "моя", "моё", "мои"],
                    ["sening", "твой", "твоя", "твоё", "твои"],
                    ["bizning", "наш", "наша", "наше", "наши"],
                    ["sizning", "ваш", "ваша", "ваше", "ваши"],
                    ["uning (erkak)", "его", "его", "его", "его"],
                    ["uning (ayol)", "её", "её", "её", "её"],
                    ["ularning", "их", "их", "их", "их"],
                ],
            }
        ],
        "relatedWords": ["мама", "папа", "брат", "сестра", "семья", "ребёнок"],
        "difficulty": "easy",
        "order": 3,
    },
    {
        "titleUz": "Otlarning ko'plik shakli",
        "titleRu": "Множественное число существительных",
        "slug": "otlarning-koplik-shakli",
        "category": "Otlar",
        "shortExplanation": "Ko'plik -ы / -и (он va она) yoki -а / -я (оно) bilan yasaladi.",
        "explanation": (
            "O'zbek tilida ko'plik doim -lar bilan yasaladi. Rus tilida esa qo'shimcha otning rodiga va oxirgi "
            "harfiga bog'liq.\n\n"
            "Muhim imlo qoidasi («7 harf qoidasi»): г, к, х, ж, ш, щ, ч harflaridan keyin hech qachon -ы "
            "yozilmaydi, o'rniga -и yoziladi: книга → книги, ручка → ручки, врач → врачи.\n\n"
            "Ba'zi so'zlarning ko'pligi butunlay boshqa so'z bo'ladi (человек → люди) — ularni Istisnolar "
            "bo'limida alohida yodlang."
        ),
        "rules": [
            "он (undosh bilan tugagan): + ы — стол → столы, магазин → магазины",
            "она (-а): а → ы — мама → мамы, неделя (-я) → недели",
            "-й, -ь bilan tugasa: → и — музей → музеи, день → дни, дверь → двери",
            "оно: о → а, е → я — окно → окна, море → моря",
            "г, к, х, ж, ш, щ, ч dan keyin doim -и: книга → книги, врач → врачи",
            "Ko'plikdagi olmosh — они: Это столы. Они новые.",
        ],
        "examples": [
            ex("Это магазины.", "Bular do'konlar."),
            ex("Книги на столе.", "Kitoblar stol ustida."),
            ex("Окна большие.", "Derazalar katta."),
            ex("Мои сёстры — студентки.", "Opa-singillarim — talabalar."),
            ex("В городе много улиц и автобусов.", "Shaharda ko'cha va avtobuslar ko'p."),
        ],
        "tables": [
            {
                "title": "Ko'plik qo'shimchalari",
                "headers": ["Birlik", "Qo'shimcha", "Ko'plik"],
                "rows": [
                    ["стол (он)", "+ ы", "столы"],
                    ["книга (она)", "а → и (к dan keyin)", "книги"],
                    ["неделя (она)", "я → и", "недели"],
                    ["окно (оно)", "о → а", "окна"],
                    ["море (оно)", "е → я", "моря"],
                    ["день (он)", "ь → и", "дни"],
                ],
            }
        ],
        "relatedWords": ["магазин", "автобус", "улица", "город", "неделя", "фрукт", "овощ", "слово"],
        "difficulty": "easy",
        "order": 4,
    },
    {
        "titleUz": "Sifatlarning otga moslashuvi",
        "titleRu": "Согласование прилагательных",
        "slug": "sifatlarning-moslashuvi",
        "category": "Sifatlar",
        "shortExplanation": "Sifat oti bilan bir xil rod va sonda bo'ladi: новый дом, новая книга, новое окно, новые книги.",
        "explanation": (
            "O'zbek tilida sifat o'zgarmaydi: yangi uy, yangi kitob. Rus tilida esa sifat otning rodi va soniga "
            "qarab qo'shimchasini o'zgartiradi.\n\n"
            "Savollar ham rodga qarab o'zgaradi: Какой? (он), Какая? (она), Какое? (оно), Какие? (ko'plik) — "
            "«Qanday?».\n\n"
            "Lug'atda sifat doim он shaklida beriladi (новый, хороший). Qolgan shakllarni qoidaga qarab o'zingiz "
            "yasaysiz."
        ),
        "rules": [
            "он: -ый / -ий / -ой — новый, хороший, большой",
            "она: -ая / -яя — новая, синяя",
            "оно: -ое / -ее — новое, синее",
            "Ko'plik: -ые / -ие — новые, хорошие",
            "г, к, х, ж, ш, щ, ч dan keyin -ы o'rniga -и: хороший → хорошие, русский → русские",
            "Savol: Какой? Какая? Какое? Какие?",
        ],
        "examples": [
            ex("Какой это дом? — Это новый дом.", "Bu qanday uy? — Bu yangi uy."),
            ex("У меня новая машина.", "Mening yangi mashinam bor."),
            ex("Это большое окно.", "Bu katta deraza."),
            ex("Это интересные книги.", "Bular qiziqarli kitoblar."),
            ex("Сегодня хорошая погода.", "Bugun ob-havo yaxshi."),
            ex("Мой брат высокий, а сестра маленькая.", "Akam baland bo'yli, singlim esa kichkina."),
        ],
        "tables": [
            {
                "title": "Sifat qo'shimchalari",
                "headers": ["Rod / son", "Qattiq", "-ой (urg'uli)", "Yumshoq", "г, к, х, ж, ш"],
                "rows": [
                    ["он", "новый", "большой", "синий", "хороший"],
                    ["она", "новая", "большая", "синяя", "хорошая"],
                    ["оно", "новое", "большое", "синее", "хорошее"],
                    ["ko'plik", "новые", "большие", "синие", "хорошие"],
                ],
            }
        ],
        "relatedWords": ["новый", "старый", "большой", "маленький", "хороший", "красивый", "синий", "интересный"],
        "difficulty": "easy",
        "order": 5,
    },
    {
        "titleUz": "Fe'llar: hozirgi zamon (I tuslanish)",
        "titleRu": "Настоящее время: I спряжение",
        "slug": "fellarning-hozirgi-zamoni",
        "category": "Fe'llar",
        "shortExplanation": "-ать / -ять bilan tugagan ko'p fe'llar: я читаю, ты читаешь, он читает...",
        "explanation": (
            "Rus tilida fe'l shaxsga qarab o'zgaradi — xuddi o'zbek tilidagi o'qiyman, o'qiysan, o'qiydi kabi.\n\n"
            "Rus tilida hozirgi zamon bitta: «Я читаю» ham «men o'qiyapman», ham «men o'qiyman» degani.\n\n"
            "I tuslanish fe'llari (asosan -ать, -ять bilan tugaydi): infinitivdan -ть ni olib tashlang va "
            "shaxs qo'shimchasini qo'shing. Qo'shimchalarda «е» (yoki urg'u tushsa «ё») harfi bor: -ешь, -ет, -ем, -ете.\n\n"
            "Inkor uchun fe'ldan oldin не qo'yiladi: Я не знаю. — Men bilmayman."
        ),
        "rules": [
            "читать → чита- + qo'shimcha",
            "я -ю, ты -ешь, он/она -ет",
            "мы -ем, вы -ете, они -ют",
            "Inkor: не + fe'l — Я не понимаю.",
            "Savol ohang bilan beriladi: Ты работаешь? — Ishlaysanmi?",
            "Rus tilida hozirgi zamon bitta: читаю = o'qiyman / o'qiyapman",
        ],
        "examples": [
            ex("Я читаю книгу.", "Men kitob o'qiyapman."),
            ex("Ты работаешь сегодня?", "Bugun ishlaysanmi?"),
            ex("Он слушает музыку.", "U musiqa tinglayapti."),
            ex("Мы понимаем.", "Biz tushunamiz."),
            ex("Вы знаете, где аптека?", "Dorixona qayerdaligini bilasizmi?"),
            ex("Они не играют, они отдыхают.", "Ular o'ynamayapti, ular dam olyapti."),
        ],
        "tables": [
            {
                "title": "читать — o'qimoq",
                "headers": ["Shaxs", "Birlik", "Ko'plik"],
                "rows": [
                    ["1", "я читаю", "мы читаем"],
                    ["2", "ты читаешь", "вы читаете"],
                    ["3", "он / она читает", "они читают"],
                ],
            },
            {
                "title": "Shu qolipdagi fe'llar",
                "headers": ["Fe'l", "я", "ты", "они"],
                "rows": [
                    ["работать", "работаю", "работаешь", "работают"],
                    ["знать", "знаю", "знаешь", "знают"],
                    ["понимать", "понимаю", "понимаешь", "понимают"],
                    ["делать", "делаю", "делаешь", "делают"],
                    ["гулять", "гуляю", "гуляешь", "гуляют"],
                ],
            },
        ],
        "relatedWords": ["читать", "работать", "знать", "понимать", "делать", "слушать", "играть"],
        "difficulty": "medium",
        "order": 6,
    },
    {
        "titleUz": "Fe'llar: hozirgi zamon (II tuslanish)",
        "titleRu": "Настоящее время: II спряжение",
        "slug": "ikkinchi-tuslanish",
        "category": "Fe'llar",
        "shortExplanation": "-ить bilan tugagan fe'llar: я говорю, ты говоришь, они говорят.",
        "explanation": (
            "II tuslanish fe'llari asosan -ить bilan tugaydi (говорить, звонить, любить), shuningdek bir nechta "
            "-еть va -ать fe'llari (смотреть, видеть, слышать, спать).\n\n"
            "Farqi: qo'shimchalarda «е» o'rniga «и» bor: -ишь, -ит, -им, -ите, ko'plikda esa -ят / -ат.\n\n"
            "Diqqat: ko'p fe'llarda faqat «я» shaklida o'zakdagi undosh o'zgaradi (видеть → вижу, "
            "любить → люблю). Qolgan shakllar odatdagidek: видишь, видит. Bularni Istisnolar bo'limida ko'ring."
        ),
        "rules": [
            "говорить → говор- + qo'shimcha",
            "я -ю / -у, ты -ишь, он/она -ит",
            "мы -им, вы -ите, они -ят / -ат",
            "ж, ш, ч, щ dan keyin -у / -ат yoziladi: слышать → слышу, слышат",
            "Ko'p fe'llarda «я» shaklida undosh almashadi: видеть → вижу",
            "I va II tuslanishni ajratish: ты читаешь (е) — ты говоришь (и)",
        ],
        "examples": [
            ex("Я говорю по-русски.", "Men ruscha gapiraman."),
            ex("Ты смотришь фильм?", "Film ko'ryapsanmi?"),
            ex("Она звонит маме.", "U onasiga qo'ng'iroq qilyapti."),
            ex("Мы учим русский язык.", "Biz rus tilini o'rganyapmiz."),
            ex("Вы меня слышите?", "Meni eshityapsizmi?"),
            ex("Они любят чай.", "Ular choyni yaxshi ko'radi."),
        ],
        "tables": [
            {
                "title": "говорить — gapirmoq",
                "headers": ["Shaxs", "Birlik", "Ko'plik"],
                "rows": [
                    ["1", "я говорю", "мы говорим"],
                    ["2", "ты говоришь", "вы говорите"],
                    ["3", "он / она говорит", "они говорят"],
                ],
            },
            {
                "title": "I va II tuslanish qo'shimchalari",
                "headers": ["Shaxs", "I (читать)", "II (говорить)"],
                "rows": [
                    ["я", "-ю", "-ю / -у"],
                    ["ты", "-ешь", "-ишь"],
                    ["он / она", "-ет", "-ит"],
                    ["мы", "-ем", "-им"],
                    ["вы", "-ете", "-ите"],
                    ["они", "-ют", "-ят / -ат"],
                ],
            },
        ],
        "relatedWords": ["говорить", "смотреть", "учить", "любить", "видеть", "слышать", "звонить", "спать"],
        "difficulty": "medium",
        "order": 7,
    },
    {
        "titleUz": "Qayerda? Predlojniy kelishik (в / на)",
        "titleRu": "Предложный падеж: где?",
        "slug": "predlojniy-kelishik",
        "category": "Kelishiklar",
        "shortExplanation": "Где? — в / на + otga -е qo'shiladi: в магазине, на работе.",
        "explanation": (
            "«Qayerda?» degan savolga javob berganda rus tilida predlog (в yoki на) va ot oxirining o'zgarishi "
            "kerak. Bu o'zbek tilidagi -da qo'shimchasiga o'xshaydi: uy-da → в доме.\n\n"
            "в — «ichida» (bino, xona, shahar, mamlakat): в доме, в комнате, в Ташкенте.\n"
            "на — «ustida» va ochiq joylar, tadbirlar, ish: на столе, на улице, на работе, на рынке.\n\n"
            "Ko'p so'zlarda shunchaki -е qo'shiladi yoki oxirgi unli -е ga almashadi. -ия bilan tugagan "
            "so'zlarda esa -ии bo'ladi: Россия → в России."
        ),
        "rules": [
            "Savol: Где? — Qayerda?",
            "он (undosh): + е — магазин → в магазине",
            "она (-а / -я): → е — работа → на работе, кухня → на кухне",
            "оно (-о): → е — окно → на окне",
            "-ия, -ие, -ь (она) → -и: Россия → в России, тетрадь → в тетради",
            "в — ichida (bino, xona, shahar); на — ustida, ochiq joy, ish, tadbir",
        ],
        "examples": [
            ex("Где мама? — Мама на кухне.", "Onam qayerda? — Onam oshxonada."),
            ex("Я работаю в офисе.", "Men ofisda ishlayman."),
            ex("Папа сейчас на работе.", "Dadam hozir ishda."),
            ex("Аптека на улице Навои.", "Dorixona Navoiy ko'chasida."),
            ex("Мы живём в Ташкенте.", "Biz Toshkentda yashaymiz."),
            ex("Книга на столе, а телефон в сумке.", "Kitob stol ustida, telefon esa sumkada."),
        ],
        "tables": [
            {
                "title": "Где? — o'zgarishlar",
                "headers": ["So'z", "Qoida", "Где?"],
                "rows": [
                    ["офис", "+ е", "в офисе"],
                    ["работа", "а → е", "на работе"],
                    ["кухня", "я → е", "на кухне"],
                    ["окно", "о → е", "на окне"],
                    ["больница", "а → е", "в больнице"],
                    ["Россия", "ия → ии", "в России"],
                ],
            },
            {
                "title": "в yoki на?",
                "headers": ["в (ichida)", "на (ustida / ochiq joy)"],
                "rows": [
                    ["в доме, в комнате", "на столе, на полу"],
                    ["в магазине, в больнице", "на рынке, на улице"],
                    ["в школе, в офисе", "на работе, на уроке"],
                    ["в городе, в Ташкенте", "на море"],
                ],
            },
        ],
        "relatedWords": ["работа", "офис", "больница", "аптека", "рынок", "кухня", "комната", "магазин"],
        "difficulty": "medium",
        "order": 8,
    },
    {
        "titleUz": "Menda bor: у меня есть",
        "titleRu": "Конструкция «у меня есть»",
        "slug": "u-menya-est",
        "category": "Konstruksiyalar",
        "shortExplanation": "«Mening ... bor» — У меня есть ... ; «yo'q» — У меня нет ...",
        "explanation": (
            "Rus tilida «menda bor» uchun «ega bo'lmoq» fe'li deyarli ishlatilmaydi. O'rniga maxsus konstruksiya "
            "bor: у + kim + есть + nima. So'zma-so'z: «menda bor narsa».\n\n"
            "Olmoshlar bu konstruksiyada boshqa shaklda keladi: у меня, у тебя, у него, у неё, у нас, у вас, у них.\n\n"
            "«Yo'q» deyish uchun есть o'rniga нет ishlatiladi va narsa boshqa kelishikda (qaratqich) keladi: "
            "У меня нет времени. Bu shakllarni hozircha tayyor ibora sifatida yodlang."
        ),
        "rules": [
            "у меня есть — menda bor, у тебя есть — senda bor",
            "у него / у неё есть — unda bor, у нас / у вас / у них есть",
            "Savol: У вас есть ...? — Sizda ... bormi?",
            "Javob: Да, есть. / Нет, нет.",
            "Inkor: у меня нет + qaratqich kelishik — У меня нет машины.",
            "Narsaning sifati haqida gapirganda есть tushib qoladi: У меня новый телефон.",
        ],
        "examples": [
            ex("У меня есть брат и сестра.", "Mening akam va singlim bor."),
            ex("У вас есть вопрос?", "Savolingiz bormi?"),
            ex("У него есть машина.", "Uning mashinasi bor."),
            ex("У нас интересный проект.", "Bizda qiziqarli loyiha bor."),
            ex("У меня нет времени.", "Mening vaqtim yo'q."),
            ex("У тебя есть пароль? — Да, есть.", "Senda parol bormi? — Ha, bor."),
        ],
        "tables": [
            {
                "title": "у + olmosh",
                "headers": ["Olmosh", "Bor", "O'zbekcha"],
                "rows": [
                    ["я", "у меня есть", "menda bor"],
                    ["ты", "у тебя есть", "senda bor"],
                    ["он / она", "у него / у неё есть", "unda bor"],
                    ["мы", "у нас есть", "bizda bor"],
                    ["вы", "у вас есть", "sizda bor"],
                    ["они", "у них есть", "ularda bor"],
                ],
            }
        ],
        "relatedWords": ["время", "вопрос", "задача", "проект", "команда", "ноутбук", "пароль", "машина"],
        "difficulty": "medium",
        "order": 9,
    },
    {
        "titleUz": "Harakat fe'llari: идти va ехать",
        "titleRu": "Глаголы движения: идти и ехать",
        "slug": "harakat-fellari",
        "category": "Fe'llar",
        "shortExplanation": "идти — piyoda borish, ехать — transportda borish. Куда? — в / на + tushum kelishigi.",
        "explanation": (
            "O'zbek tilida «bormoq» bitta fe'l. Rus tilida esa qanday borayotganingizga qarab boshqa fe'l "
            "tanlanadi: piyoda — идти, transportda (avtobus, mashina, metro) — ехать.\n\n"
            "Bu fe'llar hozir, ayni paytda bir tomonga ketayotganni bildiradi: Я иду домой — Men uyga "
            "ketyapman. Muntazam borishni bildirish uchun ходить / ездить ishlatiladi: Я хожу в школу — "
            "Men maktabga qatnayman.\n\n"
            "«Qayerga?» (Куда?) savoliga javobda в / на predlogi bilan ot -у / -ю ga o'zgaradi (agar -а / -я "
            "bilan tugasa): в школу, на работу. Undosh bilan tugagan он so'zlari o'zgarmaydi: в магазин, в офис. "
            "Uyga — домой (alohida so'z)."
        ),
        "rules": [
            "идти — piyoda, ayni paytda: я иду, ты идёшь, они идут",
            "ехать — transportda, ayni paytda: я еду, ты едешь, они едут",
            "Muntazam: ходить (я хожу), ездить (я езжу)",
            "Куда? — в / на: школа → в школу, работа → на работу",
            "он so'zlari o'zgarmaydi: в магазин, в офис, на рынок",
            "Uyga — домой, uyda — дома",
        ],
        "examples": [
            ex("Куда ты идёшь? — Я иду в магазин.", "Qayerga ketyapsan? — Do'konga ketyapman."),
            ex("Я еду на работу на автобусе.", "Men ishga avtobusda ketyapman."),
            ex("Мы идём домой.", "Biz uyga ketyapmiz."),
            ex("Они едут в Самарканд.", "Ular Samarqandga ketyapti."),
            ex("Каждый день я хожу в офис.", "Har kuni men ofisga qatnayman."),
            ex("Папа приходит домой в семь.", "Dadam uyga yettida keladi."),
        ],
        "tables": [
            {
                "title": "идти va ехать",
                "headers": ["Shaxs", "идти (piyoda)", "ехать (transportda)"],
                "rows": [
                    ["я", "иду", "еду"],
                    ["ты", "идёшь", "едешь"],
                    ["он / она", "идёт", "едет"],
                    ["мы", "идём", "едем"],
                    ["вы", "идёте", "едете"],
                    ["они", "идут", "едут"],
                ],
            },
            {
                "title": "Где? va Куда?",
                "headers": ["Где? (qayerda)", "Куда? (qayerga)"],
                "rows": [
                    ["в школе", "в школу"],
                    ["на работе", "на работу"],
                    ["в магазине", "в магазин"],
                    ["дома", "домой"],
                ],
            },
        ],
        "relatedWords": ["идти", "ехать", "приходить", "уходить", "возвращаться", "автобус", "дорога"],
        "difficulty": "medium",
        "order": 10,
    },
]

# --------------------------------------------------------------------------------------
# ISTISNOLAR (darslarga bo'lingan)
# --------------------------------------------------------------------------------------
EXC = []


def exc(title, grammar, examples, explanation, tip, difficulty="medium", category="Istisnolar"):
    EXC.append(
        {
            "title": title,
            "grammar": grammar,
            "category": category,
            "examples": examples,
            "explanation": explanation,
            "memoryTip": tip,
            "difficulty": difficulty,
        }
    )
    return title


L = {}  # dars raqami -> istisno sarlavhalari

L[1] = [
    exc(
        "Здравствуйте — birinchi «в» o'qilmaydi",
        "kishilik-olmoshlari",
        [ex("Здравствуйте!", "Assalomu alaykum!"), ex("Здравствуй, друг!", "Salom, do'stim!")],
        "Yozilishi: здравствуйте, o'qilishi: [здра́ствуйте]. Birinchi «в» talaffuz qilinmaydi. Bu rus tilida "
        "o'qilmaydigan undoshlarning eng ko'p uchraydigan misoli.",
        "«Zdra-stvuyte» — uch bo'g'in, o'rtadagi «v» uxlab yotibdi.",
        "easy",
        "Talaffuz",
    ),
    exc(
        "Что — [што] deb o'qiladi",
        "kishilik-olmoshlari",
        [ex("Что это?", "Bu nima?"), ex("Что ты делаешь?", "Nima qilyapsan?")],
        "что so'zida «ч» harfi [ш] deb o'qiladi: [што]. Xuddi shunday: чтобы [штобы]. Boshqa so'zlarda ч "
        "odatdagidek o'qiladi: чай, читать.",
        "Faqat что va чтобы — «shto».",
        "easy",
        "Talaffuz",
    ),
    exc(
        "Его — [ево] deb o'qiladi",
        "kishilik-olmoshlari",
        [ex("Как его зовут?", "Uning ismi nima?"), ex("Я его знаю.", "Men uni taniyman.")],
        "-ого / -его bilan tugagan so'zlarda «г» [в] deb o'qiladi: его [ево], сегодня [севодня], "
        "ничего [ничево].",
        "Oxiridagi -его / -ого da «g» doim «v» bo'ladi: segodnya → «sevodnya».",
        "easy",
        "Talaffuz",
    ),
]
L[2] = [
    exc(
        "папа, дедушка, мужчина — erkak rodi",
        "otlarning-rodi",
        [ex("Мой папа дома.", "Mening dadam uyda."), ex("Мой дедушка старый.", "Mening bobom keksa.")],
        "Bu so'zlar -а bilan tugaydi, lekin erkak kishini bildirgani uchun он rodida. Sifat va olmosh ham "
        "erkak rodida bo'ladi: мой папа, добрый дедушка.",
        "Erkak kishi doim он: папа, дедушка, дядя, мужчина.",
    ),
    exc(
        "день — он, ночь — она",
        "otlarning-rodi",
        [ex("Хороший день!", "Xayrli kun!"), ex("Спокойной ночи!", "Xayrli tun!")],
        "-ь bilan tugagan so'zlar ikki xil rodda bo'lishi mumkin. Qoida yo'q — rodni so'z bilan birga yodlash "
        "kerak. он: день, словарь, учитель. она: ночь, дверь, тетрадь.",
        "Yumshoq belgi (ь) ko'rsangiz — lug'atdan rodini tekshiring.",
    ),
    exc(
        "кофе — он rodida",
        "otlarning-rodi",
        [ex("Чёрный кофе горячий.", "Qora qahva issiq."), ex("Мой кофе холодный.", "Mening qahvam sovuq.")],
        "кофе -е bilan tugasa ham оно emas, он rodida: чёрный кофе. Bu so'z o'zgarmaydi (kelishiklarda ham, "
        "ko'plikda ham).",
        "Qahva — kuchli ichimlik, shuning uchun он.",
    ),
    exc(
        "имя, время — оно rodida",
        "otlarning-rodi",
        [ex("Красивое имя!", "Chiroyli ism!"), ex("Сейчас хорошее время.", "Hozir yaxshi vaqt.")],
        "-мя bilan tugagan so'zlar -я bilan tugasa ham она emas, оно rodida. Bunday so'zlar kam: имя, время, "
        "племя.",
        "-МЯ = оно. «Ism» va «vaqt» — o'rta rod.",
    ),
]
L[3] = [
    exc(
        "его, её, их — o'zgarmaydi",
        "egalik-olmoshlari",
        [ex("Это его машина.", "Bu uning mashinasi."), ex("Это их дети.", "Bular ularning bolalari.")],
        "мой, твой, наш, ваш otning rodiga moslashadi (мой брат — моя сестра). Lekin 3-shaxs egalik "
        "olmoshlari его, её, их hech qachon o'zgarmaydi: его брат, его сестра, его книги.",
        "Uchinchi shaxs — «tosh»: его, её, их qotib qolgan.",
    ),
    exc(
        "брат → братья, сестра → сёстры",
        "egalik-olmoshlari",
        [ex("У меня два брата.", "Mening ikkita akam bor."), ex("Мои братья и сёстры дома.", "Aka-ukalarim va opa-singillarim uyda.")],
        "Oila so'zlarining ko'pligi odatdagi qoidaga bo'ysunmaydi: брат → братья, сестра → сёстры (urg'u "
        "ko'chadi va е → ё), друг → друзья.",
        "Yaqin odamlar «-ья» bilan: братья, друзья.",
    ),
]
L[4] = [
    exc(
        "человек → люди, ребёнок → дети",
        "otlarning-koplik-shakli",
        [ex("Это хорошие люди.", "Bular yaxshi odamlar."), ex("Дети играют.", "Bolalar o'ynayapti.")],
        "Bu so'zlarning ko'plik shakli butunlay boshqa so'z. человеки yoki ребёнки deyilmaydi.",
        "Bitta odam — человек, ko'p odam — люди. Bitta bola — ребёнок, ko'p bola — дети.",
    ),
    exc(
        "дом → дома, город → города",
        "otlarning-koplik-shakli",
        [ex("Здесь новые дома.", "Bu yerda yangi uylar."), ex("Это большие города.", "Bular katta shaharlar.")],
        "Ba'zi он so'zlarining ko'pligi -ы emas, urg'uli -а bilan yasaladi: дом → дома́, город → города́, "
        "поезд → поезда́, учитель → учителя́.",
        "Urg'u oxiriga ko'chsa — «-а́»: дома́, города́.",
    ),
    exc(
        "деньги — faqat ko'plikda",
        "otlarning-koplik-shakli",
        [ex("Деньги в сумке.", "Pul sumkada."), ex("У меня нет денег.", "Mening pulim yo'q.")],
        "деньги (pul) faqat ko'plik shaklida ishlatiladi. Shuning uchun sifat va fe'l ham ko'plikda: "
        "Деньги лежат на столе. Xuddi shunday: часы (soat), очки (ko'zoynak).",
        "Pul doim «ko'p» — деньги.",
    ),
    exc(
        "метро, такси, кафе, кино — o'zgarmaydi",
        "otlarning-koplik-shakli",
        [ex("В городе много кафе.", "Shaharda kafelar ko'p."), ex("Я еду на такси.", "Men taksida ketyapman.")],
        "Chet tilidan kirgan, -о, -е, -и bilan tugagan so'zlar o'zgarmaydi: ko'plik ham, kelishiklar ham bir "
        "xil. Ularning rodi оно (кофе bundan mustasno).",
        "Chet so'zlar rus qo'shimchasini qabul qilmaydi.",
    ),
]
L[5] = [
    exc(
        "хороший, русский — -ы emas, -и",
        "sifatlarning-moslashuvi",
        [ex("Хорошие новости!", "Yaxshi yangiliklar!"), ex("Русские слова трудные?", "Ruscha so'zlar qiyinmi?")],
        "г, к, х, ж, ш, щ, ч harflaridan keyin -ы yozilmaydi. Shuning uchun хороший → хорошие, "
        "русский → русские, маленький → маленькие.",
        "«7 harf qoidasi»: г к х ж ш щ ч + и.",
    ),
    exc(
        "большой, молодой — urg'uli -ой",
        "sifatlarning-moslashuvi",
        [ex("Это большой дом.", "Bu katta uy."), ex("Он молодой врач.", "U yosh shifokor.")],
        "Urg'u oxirgi bo'g'inga tushsa, он shakli -ый emas, -ой bilan tugaydi: большой, молодой, простой, "
        "больной. Qolgan shakllar odatdagidek: большая, большое, большие.",
        "Urg'u oxirida — «-ой»: большо́й.",
    ),
    exc(
        "синий, последний — yumshoq sifatlar",
        "sifatlarning-moslashuvi",
        [ex("У меня синяя сумка.", "Mening sumkam ko'k."), ex("Это последний урок.", "Bu oxirgi dars.")],
        "Ba'zi sifatlar -ний bilan tugaydi va barcha shakllarda yumshoq qoladi: синий → синяя, синее, синие "
        "(синая emas).",
        "-ний ko'rsangiz: -яя, -ее, -ие.",
    ),
]
L[6] = [
    exc(
        "жить → живу",
        "fellarning-hozirgi-zamoni",
        [ex("Я живу в Ташкенте.", "Men Toshkentda yashayman."), ex("Где вы живёте?", "Qayerda yashaysiz?")],
        "жить fe'lida o'zakka «в» qo'shiladi: я живу, ты живёшь, он живёт, мы живём, вы живёте, они живут.",
        "«Jiv-» — tirik: живу, живёшь.",
    ),
    exc(
        "хотеть — aralash tuslanish",
        "fellarning-hozirgi-zamoni",
        [ex("Я хочу чай.", "Men choy xohlayman."), ex("Мы хотим отдыхать.", "Biz dam olishni xohlaymiz.")],
        "хотеть birlikda I tuslanish kabi (хочу, хочешь, хочет), ko'plikda esa II tuslanish kabi (хотим, "
        "хотите, хотят) tuslanadi. Birlikda т → ч almashadi.",
        "Birlikda «хоч-», ko'plikda «хот-».",
    ),
    exc(
        "давать, вставать — я даю, я встаю",
        "fellarning-hozirgi-zamoni",
        [ex("Я даю тебе книгу.", "Men senga kitob beryapman."), ex("Я встаю в семь.", "Men yettida turaman.")],
        "-авать bilan tugagan fe'llarda hozirgi zamonda «ва» tushib qoladi: давать → даю, даёшь; "
        "вставать → встаю, встаёшь; продавать → продаю.",
        "-ВА- hozirgi zamonda yo'qoladi.",
    ),
]
L[7] = [
    exc(
        "видеть → вижу, сидеть → сижу",
        "ikkinchi-tuslanish",
        [ex("Я вижу машину.", "Men mashinani ko'ryapman."), ex("Я сижу дома.", "Men uyda o'tiribman.")],
        "II tuslanishda faqat «я» shaklida д → ж almashadi: видеть → вижу (lekin видишь, видит), "
        "сидеть → сижу. Xuddi shunday т → ч: платить → плачу.",
        "Faqat «я» o'zgaradi: д→ж, т→ч.",
    ),
    exc(
        "любить → люблю, спать → сплю",
        "ikkinchi-tuslanish",
        [ex("Я люблю чай.", "Men choyni yaxshi ko'raman."), ex("Ребёнок спит, я тоже сплю.", "Bola uxlayapti, men ham uxlayapman.")],
        "б, п, в, м, ф dan keyin «я» shaklida «л» qo'shiladi: любить → люблю, спать → сплю, "
        "готовить → готовлю. Qolgan shakllarda л yo'q: любишь, спит.",
        "Lablar (б, п, в, м) + «л»: люблю, сплю.",
    ),
    exc(
        "смотреть, видеть, слышать — II tuslanish",
        "ikkinchi-tuslanish",
        [ex("Ты смотришь фильм?", "Film ko'ryapsanmi?"), ex("Я тебя слышу.", "Men seni eshityapman.")],
        "Bu fe'llar -еть / -ать bilan tugasa ham II tuslanishga kiradi: смотришь, видишь, слышишь "
        "(-ешь emas).",
        "Ko'rish va eshitish fe'llari — II guruh.",
    ),
]
L[8] = [
    exc(
        "на работе, на улице — «в» emas",
        "predlojniy-kelishik",
        [ex("Папа на работе.", "Dadam ishda."), ex("Дети на улице.", "Bolalar ko'chada.")],
        "Ba'zi joylar bilan doim на ishlatiladi, garchi mantiqan «ichida» bo'lsa ham: на работе, на рынке, "
        "на кухне, на почте, на уроке. Bularni ibora sifatida yodlang.",
        "Ish, ko'cha, bozor, oshxona, pochta — на.",
    ),
    exc(
        "в саду, в лесу, на мосту — -у bilan",
        "predlojniy-kelishik",
        [ex("Дети гуляют в саду.", "Bolalar bog'da sayr qilyapti."), ex("Мы в лесу.", "Biz o'rmondamiz.")],
        "Ba'zi qisqa он so'zlari «qayerda?» savolida -е emas, urg'uli -у oladi: сад → в саду, лес → в лесу, "
        "мост → на мосту, пол → на полу.",
        "Bog', o'rmon, ko'prik, pol — «-у́».",
    ),
    exc(
        "дома — uyda (в доме emas)",
        "predlojniy-kelishik",
        [ex("Я сейчас дома.", "Men hozir uydaman."), ex("Мама дома?", "Onang uydami?")],
        "«Uyda» degani ko'pincha дома (alohida so'z) bilan aytiladi. в доме — «bino ichida» ma'nosida: "
        "В доме пять этажей.",
        "O'z uyingiz — дома.",
    ),
]
L[9] = [
    exc(
        "у него, у неё, у них — «н» qo'shiladi",
        "u-menya-est",
        [ex("У него есть машина.", "Uning mashinasi bor."), ex("У них большой дом.", "Ularning uyi katta.")],
        "Predlogdan keyin он, она, они olmoshlariga «н» qo'shiladi: у него (у его emas), у неё, у них.",
        "Predlog + он/она/они = «н» ulanadi.",
    ),
    exc(
        "нет + qaratqich kelishik",
        "u-menya-est",
        [ex("У меня нет времени.", "Mening vaqtim yo'q."), ex("У нас нет машины.", "Bizning mashinamiz yo'q.")],
        "«Yo'q» deganda narsa shakli o'zgaradi: время → нет времени, машина → нет машины, "
        "брат → нет брата. Hozircha eng kerakli iboralarni tayyor holda yodlang.",
        "нет — so'z oxiri o'zgaradi: -а / -ы / -и.",
    ),
]
L[10] = [
    exc(
        "идти → иду, ехать → еду",
        "harakat-fellari",
        [ex("Я иду домой.", "Men uyga ketyapman."), ex("Мы едем на работу.", "Biz ishga ketyapmiz.")],
        "Bu fe'llarning hozirgi zamon o'zagi infinitivdan farq qiladi: идти → ид- (иду, идёшь), "
        "ехать → ед- (еду, едешь).",
        "ИДти — ИДу, ЕХать — ЕДу.",
    ),
    exc(
        "ходить → хожу, ездить → езжу",
        "harakat-fellari",
        [ex("Я хожу в школу.", "Men maktabga qatnayman."), ex("Я езжу на работу на метро.", "Men ishga metroda qatnayman.")],
        "«я» shaklida undosh almashadi: д → ж (ходить → хожу), зд → зж (ездить → езжу). Qolgan shakllar "
        "odatdagidek: ходишь, ездишь.",
        "Muntazam borish fe'llarida «я» — ж bilan.",
    ),
    exc(
        "домой — uyga (в дом emas)",
        "harakat-fellari",
        [ex("Я иду домой.", "Men uyga ketyapman."), ex("Когда ты едешь домой?", "Qachon uyga ketasan?")],
        "«Uyga» degani alohida so'z — домой. «Uyda» — дома. в дом faqat «binoning ichiga» ma'nosida.",
        "Где? — дома. Куда? — домой.",
    ),
]

# --------------------------------------------------------------------------------------
# DARSLAR
# --------------------------------------------------------------------------------------
LESSONS = [
    {
        "title": "Salomlashish va tanishuv",
        "slug": "salomlashish-va-tanishuv",
        "level": "A0",
        "order": 1,
        "description": "Salom berish, o'zini tanishtirish va kishilik olmoshlari (я, ты, вы...).",
        "objectives": ["Salomlashish va xayrlashish", "O'zini tanishtirish: Меня зовут...", "я, ты, он, она, мы, вы, они", "ты va вы farqi"],
        "content": (
            "— Здравствуйте! Меня зовут Али. А как вас зовут?\n"
            "— Здравствуйте! Меня зовут Анна.\n"
            "— Очень приятно!\n"
            "— Мне тоже. Вы студент?\n"
            "— Нет, я учитель. А вы?\n"
            "— Я студент.\n\n"
            "Esda tuting: rus tilida hozirgi zamonda «bo'lmoq» fe'li aytilmaydi. «Men talabaman» — «Я студент».\n"
            "Notanish odamga вы deb murojaat qiling. Do'stga — ты."
        ),
        "grammar": ["kishilik-olmoshlari"],
        "words": ["друг", "учитель", "студент", "человек", "имя", "вопрос", "ответ", "говорить", "знать", "понимать"],
        "examples": [
            ex("Привет! Как дела?", "Salom! Ishlar qalay?"),
            ex("Спасибо, хорошо. А у тебя?", "Rahmat, yaxshi. O'zingdachi?"),
            ex("Как тебя зовут? — Меня зовут Мадина.", "Isming nima? — Ismim Madina."),
            ex("До свидания!", "Xayr!"),
        ],
    },
    {
        "title": "Bu nima? Otlar va rod",
        "slug": "bu-nima-otlar-va-rod",
        "level": "A0",
        "order": 2,
        "description": "Что это? / Кто это? savollari, narsalarni nomlash va otning rodini aniqlash.",
        "objectives": ["Что это? — Это ... javobini tuzish", "Otning rodini oxiriga qarab aniqlash", "он / она / оно bilan narsaga ishora qilish"],
        "content": (
            "Что это? — Bu nima? (narsa)\nКто это? — Bu kim? (odam, hayvon)\n\n"
            "Это стол. Это книга. Это окно.\nЭто мама. Это кошка.\n\n"
            "Rus tilida har bir otning rodi bor:\n"
            "• undosh bilan tugasa — он: дом, стол, телефон\n"
            "• -а / -я bilan tugasa — она: книга, ручка, кошка\n"
            "• -о / -е bilan tugasa — оно: окно, яблоко, море\n\n"
            "Ikkinchi gapda otni olmosh bilan almashtiramiz: Это книга. Она новая."
        ),
        "grammar": ["otlarning-rodi"],
        "words": ["дом", "стол", "стул", "окно", "дверь", "книга", "ручка", "телефон", "яблоко", "кошка", "собака", "море", "день", "ночь"],
        "examples": [
            ex("Что это? — Это окно.", "Bu nima? — Bu deraza."),
            ex("Кто это? — Это собака.", "Bu kim? — Bu it."),
            ex("Где телефон? — Вот он.", "Telefon qayerda? — Mana u."),
        ],
    },
    {
        "title": "Mening oilam",
        "slug": "mening-oilam",
        "level": "A0",
        "order": 3,
        "description": "Oila a'zolari va egalik olmoshlari: мой, моя, моё, мои.",
        "objectives": ["Oila a'zolarini aytish", "мой / моя / моё / мои — rodga qarab", "Чей? Чья? savollari", "его, её, их"],
        "content": (
            "Это моя семья. Это мой папа. Его зовут Анвар. Он врач.\n"
            "Это моя мама. Её зовут Нигора. Она учитель.\n"
            "Это мой брат и моя сестра. Мы живём в Ташкенте.\n\n"
            "Egalik olmoshi otning rodiga moslashadi: мой брат (он), моя сестра (она), моё окно (оно), мои друзья (ko'plik)."
        ),
        "grammar": ["egalik-olmoshlari"],
        "words": ["мама", "папа", "брат", "сестра", "семья", "ребёнок", "машина", "сумка", "компьютер"],
        "examples": [
            ex("Это ваша семья? — Да, это моя семья.", "Bu sizning oilangizmi? — Ha, bu mening oilam."),
            ex("Чья это машина? — Это его машина.", "Bu kimning mashinasi? — Bu uning mashinasi."),
            ex("Наш ребёнок спит.", "Bizning bolamiz uxlayapti."),
        ],
    },
    {
        "title": "Ko'plik: shahar va do'kon",
        "slug": "koplik-shahar-va-dokon",
        "level": "A0",
        "order": 4,
        "description": "Otlarning ko'plik shakli: -ы, -и, -а, -я va «7 harf qoidasi».",
        "objectives": ["Ko'plik qo'shimchalarini qo'llash", "г, к, х, ж, ш, щ, ч dan keyin -и", "Ko'pligi boshqacha so'zlar: люди, дети"],
        "content": (
            "Это мой город. Здесь большие улицы, новые дома и магазины.\n"
            "В магазине фрукты и овощи. Автобусы идут в центр.\n\n"
            "Ko'plik:\n• стол → столы\n• книга → книги (к dan keyin -и)\n• окно → окна\n• море → моря\n\n"
            "Ko'plikdagi olmosh — они: Это магазины. Они большие."
        ),
        "grammar": ["otlarning-koplik-shakli"],
        "words": ["магазин", "автобус", "улица", "город", "школа", "слово", "деньги", "фрукт", "овощ", "сок", "неделя", "месяц"],
        "examples": [
            ex("Здесь новые магазины.", "Bu yerda yangi do'konlar."),
            ex("Фрукты и овощи свежие.", "Meva va sabzavotlar yangi."),
            ex("В неделе семь дней.", "Haftada yetti kun bor."),
        ],
    },
    {
        "title": "Qanday? Sifatlar",
        "slug": "qanday-sifatlar",
        "level": "A0",
        "order": 5,
        "description": "Narsalarni tasvirlash: sifat otning rodi va soniga moslashadi.",
        "objectives": ["Какой? Какая? Какое? Какие? savollari", "Sifat qo'shimchalari: -ый, -ая, -ое, -ые", "Qarama-qarshi sifatlar: новый — старый"],
        "content": (
            "Какой это дом? — Это большой новый дом.\nКакая это машина? — Это красивая синяя машина.\n"
            "Какое это окно? — Это маленькое окно.\nКакие это книги? — Это интересные книги.\n\n"
            "Sifat otga moslashadi:\nновый дом — новая книга — новое окно — новые книги"
        ),
        "grammar": ["sifatlarning-moslashuvi"],
        "words": ["новый", "старый", "большой", "маленький", "хороший", "плохой", "красивый", "молодой", "синий", "интересный", "высокий", "дорогой", "дешёвый", "последний"],
        "examples": [
            ex("Мой телефон новый, а компьютер старый.", "Telefonim yangi, kompyuterim esa eski."),
            ex("Это дорогая сумка?", "Bu qimmat sumkami?"),
            ex("Сегодня хороший день.", "Bugun yaxshi kun."),
        ],
    },
    {
        "title": "Nima qilyapsan? Fe'llar (I tuslanish)",
        "slug": "hozirgi-zamon-fellari",
        "level": "A1",
        "order": 1,
        "description": "Kundalik ishlar: -ать fe'llari hozirgi zamonda (читаю, читаешь...).",
        "objectives": ["I tuslanish qo'shimchalari", "Inkor: не + fe'l", "Kundalik ishlar haqida gapirish"],
        "content": (
            "— Что ты делаешь?\n— Я читаю книгу. А ты?\n— Я слушаю музыку.\n\n"
            "Утром я работаю. Вечером я отдыхаю и гуляю.\nМы понимаем по-русски, но не всё.\n\n"
            "читать: я читаю, ты читаешь, он читает, мы читаем, вы читаете, они читают"
        ),
        "grammar": ["fellarning-hozirgi-zamoni"],
        "words": ["читать", "работать", "делать", "слушать", "играть", "жить", "хотеть", "отвечать", "спрашивать", "помогать", "отдыхать", "гулять"],
        "examples": [
            ex("Что вы делаете?", "Nima qilyapsiz?"),
            ex("Я не знаю ответ.", "Men javobni bilmayman."),
            ex("Где ты живёшь?", "Qayerda yashaysan?"),
        ],
    },
    {
        "title": "Men gapiraman: II tuslanish",
        "slug": "ikkinchi-tuslanish-fellari",
        "level": "A1",
        "order": 2,
        "description": "-ить fe'llari: говорю, говоришь; «я» shaklidagi o'zgarishlar.",
        "objectives": ["II tuslanish qo'shimchalari (-ишь, -ит)", "I va II tuslanishni ajratish", "вижу, люблю kabi shakllar"],
        "content": (
            "Я говорю по-русски немного. Ты говоришь хорошо!\n"
            "Вечером мы смотрим фильм. Мама готовит ужин.\n"
            "Я люблю чай, а брат любит кофе.\n\n"
            "говорить: я говорю, ты говоришь, он говорит, мы говорим, вы говорите, они говорят"
        ),
        "grammar": ["ikkinchi-tuslanish"],
        "words": ["говорить", "смотреть", "учить", "любить", "видеть", "слышать", "сидеть", "стоять", "звонить", "платить", "готовить", "спать"],
        "examples": [
            ex("Ты меня видишь?", "Meni ko'ryapsanmi?"),
            ex("Я звоню другу.", "Men do'stimga qo'ng'iroq qilyapman."),
            ex("Они учат русский язык.", "Ular rus tilini o'rganyapti."),
        ],
    },
    {
        "title": "Qayerda? Shahar va ish joyi",
        "slug": "qayerda-shahar-va-ish",
        "level": "A1",
        "order": 3,
        "description": "Где? savoli, в / на predloglari va -е qo'shimchasi.",
        "objectives": ["Где? savoliga javob berish", "в va на farqi", "Joy nomlarini -е bilan o'zgartirish"],
        "content": (
            "— Где ты работаешь?\n— Я работаю в офисе. А ты?\n— Я работаю в больнице. Я врач.\n\n"
            "Мама на кухне. Папа на работе. Дети в комнате.\nАптека на улице Навои, а рынок в центре."
        ),
        "grammar": ["predlojniy-kelishik"],
        "words": ["работа", "офис", "больница", "аптека", "рынок", "кухня", "комната", "интернет", "сайт", "почта"],
        "examples": [
            ex("Где аптека? — Аптека в центре.", "Dorixona qayerda? — Dorixona markazda."),
            ex("Информация на сайте.", "Ma'lumot saytda."),
            ex("Мы сейчас на рынке.", "Biz hozir bozordamiz."),
        ],
    },
    {
        "title": "Menda bor: ish va IT",
        "slug": "menda-bor-ish-va-it",
        "level": "A1",
        "order": 4,
        "description": "У меня есть / у меня нет — ishxonada va kundalik hayotda.",
        "objectives": ["у меня есть konstruksiyasi", "у тебя, у него, у нас... shakllari", "нет bilan inkor"],
        "content": (
            "— У тебя есть время?\n— Да, есть. А что?\n— У нас новый проект. У меня есть вопрос.\n\n"
            "У меня есть ноутбук и телефон. У нашей команды интересная задача.\n"
            "У меня нет пароля — помогите, пожалуйста!"
        ),
        "grammar": ["u-menya-est"],
        "words": ["время", "задача", "проект", "команда", "клиент", "ноутбук", "пароль", "файл", "приложение", "программа", "зарплата", "встреча"],
        "examples": [
            ex("У вас есть вопросы?", "Savollaringiz bormi?"),
            ex("У клиента новая задача.", "Mijozning yangi vazifasi bor."),
            ex("Сегодня у нас встреча.", "Bugun bizda uchrashuv bor."),
        ],
    },
    {
        "title": "Qayerga? Harakat fe'llari",
        "slug": "qayerga-harakat-fellari",
        "level": "A1",
        "order": 5,
        "description": "идти va ехать, Куда? savoli va kundalik yo'l.",
        "objectives": ["идти va ехать farqi", "Куда? — в школу, на работу", "Kundalik tartibni aytib berish"],
        "content": (
            "Утром я встаю в семь. Я еду на работу на автобусе.\n"
            "Вечером я иду домой. Дорога недлинная.\n\n"
            "— Куда ты идёшь?\n— Я иду в магазин. А ты?\n— А я еду домой.\n\n"
            "Где? — на работе, в магазине, дома\nКуда? — на работу, в магазин, домой"
        ),
        "grammar": ["harakat-fellari"],
        "words": ["идти", "ехать", "приходить", "уходить", "возвращаться", "ждать", "дорога", "вставать", "встречать", "автобус"],
        "examples": [
            ex("Куда вы едете? — Мы едем в Самарканд.", "Qayerga ketyapsiz? — Samarqandga ketyapmiz."),
            ex("Я жду автобус.", "Men avtobus kutyapman."),
            ex("Папа возвращается домой вечером.", "Dadam uyga kechqurun qaytadi."),
        ],
    },
]

# Darslarga istisnolarni biriktirish
for i, lesson in enumerate(LESSONS, start=1):
    lesson["exceptions"] = L.get(i, [])

# Grammatikaga ham o'z istisnolarini qo'shamiz (grammatika sahifasida ko'rinadi)
by_slug = {g["slug"]: g for g in GRAMMAR}
for e in EXC:
    by_slug[e["grammar"]].setdefault("relatedExceptions", []).append(e["title"])


def dump(name, type_, items):
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        json.dump({"type": type_, "version": 1, "items": items}, f, ensure_ascii=False, indent=2)
        f.write("\n")


if __name__ == "__main__":
    # Tekshiruv: darsdagi so'zlar lug'atda bormi
    vocab = set()
    for path in ["src/content/starter/3-vocabulary.json", "content/kundalik-sozlar-150.json"]:
        vocab |= {i["word"] for i in json.load(open(os.path.join(ROOT, path)))["items"]}
    missing = sorted({w for l in LESSONS for w in l["words"]} - vocab) + sorted({w for g in GRAMMAR for w in g["relatedWords"]} - vocab)
    assert not missing, f"Lug'atda yo'q: {missing}"
    assert len(LESSONS) == 10 and len(GRAMMAR) == 10

    # Grammatika fayli istisnolardan oldin yuklanadi, shuning uchun relatedExceptions'ni
    # alohida (darslardan keyin) yangilash shart emas: istisno o'zi grammar orqali bog'lanadi.
    grammar_items = [{k: v for k, v in g.items() if k != "relatedExceptions"} for g in GRAMMAR]
    dump("1-grammar.json", "grammar", grammar_items)
    dump("2-exceptions.json", "exceptions", EXC)
    dump("3-lessons.json", "lessons", LESSONS)
    print(f"ok: {len(GRAMMAR)} grammar, {len(EXC)} exceptions, {len(LESSONS)} lessons")
