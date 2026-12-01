"""Otomatik alıştırma üreticileri. Her üretici (talimat, [(soru, cevap), ...]) döndürür."""
import hashlib
import random

PLURALS = [("bus", "buses"), ("box", "boxes"), ("watch", "watches"), ("dish", "dishes"), ("city", "cities"),
    ("baby", "babies"), ("day", "days"), ("boy", "boys"), ("key", "keys"), ("knife", "knives"), ("wife", "wives"),
    ("leaf", "leaves"), ("life", "lives"), ("potato", "potatoes"), ("tomato", "tomatoes"), ("man", "men"),
    ("woman", "women"), ("child", "children"), ("person", "people"), ("foot", "feet"), ("tooth", "teeth"),
    ("mouse", "mice"), ("sheep", "sheep"), ("fish", "fish"), ("photo", "photos"), ("piano", "pianos"),
    ("country", "countries"), ("party", "parties"), ("toy", "toys"), ("glass", "glasses"), ("class", "classes"),
    ("dress", "dresses"), ("church", "churches"), ("story", "stories"), ("shelf", "shelves"), ("wolf", "wolves"),
    ("roof", "roofs"), ("family", "families"), ("holiday", "holidays"), ("house", "houses"), ("phone", "phones"),
    ("address", "addresses"), ("fox", "foxes"), ("half", "halves"), ("lady", "ladies"), ("brush", "brushes")]

THIRD = [("work", "works"), ("play", "plays"), ("go", "goes"), ("do", "does"), ("watch", "watches"), ("wash", "washes"),
    ("fix", "fixes"), ("study", "studies"), ("try", "tries"), ("fly", "flies"), ("cry", "cries"), ("carry", "carries"),
    ("have", "has"), ("kiss", "kisses"), ("miss", "misses"), ("teach", "teaches"), ("catch", "catches"),
    ("finish", "finishes"), ("push", "pushes"), ("say", "says"), ("buy", "buys"), ("enjoy", "enjoys"), ("pay", "pays"),
    ("worry", "worries"), ("live", "lives"), ("make", "makes"), ("read", "reads"), ("write", "writes"),
    ("drink", "drinks"), ("eat", "eats"), ("sleep", "sleeps"), ("relax", "relaxes"), ("pass", "passes"),
    ("brush", "brushes"), ("marry", "marries"), ("stay", "stays"), ("mix", "mixes"), ("cook", "cooks"), ("get", "gets")]

ING = [("make", "making"), ("write", "writing"), ("come", "coming"), ("take", "taking"), ("dance", "dancing"),
    ("drive", "driving"), ("sit", "sitting"), ("run", "running"), ("swim", "swimming"), ("stop", "stopping"),
    ("get", "getting"), ("put", "putting"), ("shop", "shopping"), ("plan", "planning"), ("begin", "beginning"),
    ("lie", "lying"), ("die", "dying"), ("tie", "tying"), ("play", "playing"), ("read", "reading"),
    ("study", "studying"), ("cook", "cooking"), ("see", "seeing"), ("agree", "agreeing"), ("listen", "listening"),
    ("open", "opening"), ("visit", "visiting"), ("travel", "travelling (Amer. traveling)"), ("forget", "forgetting"),
    ("prefer", "preferring"), ("have", "having"), ("use", "using"), ("smile", "smiling"), ("hit", "hitting"),
    ("cut", "cutting"), ("win", "winning"), ("chat", "chatting"), ("fix", "fixing"), ("snow", "snowing")]

PAST_REG = [("work", "worked"), ("play", "played"), ("live", "lived"), ("study", "studied"), ("stop", "stopped"),
    ("plan", "planned"), ("try", "tried"), ("cry", "cried"), ("want", "wanted"), ("need", "needed"),
    ("visit", "visited"), ("travel", "travelled (Amer. traveled)"), ("open", "opened"), ("prefer", "preferred"),
    ("carry", "carried"), ("stay", "stayed"), ("enjoy", "enjoyed"), ("dance", "danced"), ("hope", "hoped"),
    ("decide", "decided"), ("watch", "watched"), ("cook", "cooked"), ("listen", "listened"), ("start", "started"),
    ("finish", "finished"), ("ask", "asked"), ("answer", "answered"), ("wait", "waited"), ("clean", "cleaned"),
    ("move", "moved"), ("arrive", "arrived"), ("rob", "robbed"), ("drop", "dropped"), ("admit", "admitted"),
    ("worry", "worried"), ("call", "called"), ("help", "helped"), ("walk", "walked"), ("like", "liked"), ("use", "used")]

# yalın, geçmiş, V3, Türkçe
IRREG = [("be", "was/were", "been", "olmak"), ("become", "became", "become", "-e dönüşmek"),
    ("begin", "began", "begun", "başlamak"), ("bite", "bit", "bitten", "ısırmak"), ("blow", "blew", "blown", "üflemek, esmek"),
    ("break", "broke", "broken", "kırmak"), ("bring", "brought", "brought", "getirmek"), ("build", "built", "built", "inşa etmek"),
    ("buy", "bought", "bought", "satın almak"), ("catch", "caught", "caught", "yakalamak"), ("choose", "chose", "chosen", "seçmek"),
    ("come", "came", "come", "gelmek"), ("cost", "cost", "cost", "mal olmak"), ("cut", "cut", "cut", "kesmek"),
    ("do", "did", "done", "yapmak"), ("draw", "drew", "drawn", "çizmek"), ("drink", "drank", "drunk", "içmek"),
    ("drive", "drove", "driven", "araba sürmek"), ("eat", "ate", "eaten", "yemek"), ("fall", "fell", "fallen", "düşmek"),
    ("feed", "fed", "fed", "beslemek"), ("feel", "felt", "felt", "hissetmek"), ("fight", "fought", "fought", "kavga etmek"),
    ("find", "found", "found", "bulmak"), ("fly", "flew", "flown", "uçmak"), ("forget", "forgot", "forgotten", "unutmak"),
    ("forgive", "forgave", "forgiven", "affetmek"), ("freeze", "froze", "frozen", "donmak"), ("get", "got", "got (Amer. gotten)", "almak, olmak"),
    ("give", "gave", "given", "vermek"), ("go", "went", "gone", "gitmek"), ("grow", "grew", "grown", "büyümek"),
    ("hang", "hung", "hung", "asmak"), ("have", "had", "had", "sahip olmak"), ("hear", "heard", "heard", "duymak"),
    ("hide", "hid", "hidden", "saklamak"), ("hit", "hit", "hit", "vurmak"), ("hold", "held", "held", "tutmak"),
    ("hurt", "hurt", "hurt", "incitmek"), ("keep", "kept", "kept", "tutmak, saklamak"), ("know", "knew", "known", "bilmek"),
    ("lead", "led", "led", "yönetmek"), ("leave", "left", "left", "ayrılmak, bırakmak"), ("lend", "lent", "lent", "ödünç vermek"),
    ("let", "let", "let", "izin vermek"), ("lose", "lost", "lost", "kaybetmek"), ("make", "made", "made", "yapmak"),
    ("mean", "meant", "meant", "anlamına gelmek"), ("meet", "met", "met", "tanışmak, buluşmak"), ("pay", "paid", "paid", "ödemek"),
    ("put", "put", "put", "koymak"), ("read", "read", "read", "okumak"), ("ride", "rode", "ridden", "binmek (bisiklet, at)"),
    ("ring", "rang", "rung", "çalmak (zil)"), ("rise", "rose", "risen", "yükselmek"), ("run", "ran", "run", "koşmak"),
    ("say", "said", "said", "söylemek"), ("see", "saw", "seen", "görmek"), ("sell", "sold", "sold", "satmak"),
    ("send", "sent", "sent", "göndermek"), ("shake", "shook", "shaken", "sallamak"), ("shoot", "shot", "shot", "ateş etmek"),
    ("show", "showed", "shown", "göstermek"), ("shut", "shut", "shut", "kapatmak"), ("sing", "sang", "sung", "şarkı söylemek"),
    ("sink", "sank", "sunk", "batmak"), ("sit", "sat", "sat", "oturmak"), ("sleep", "slept", "slept", "uyumak"),
    ("speak", "spoke", "spoken", "konuşmak"), ("spend", "spent", "spent", "harcamak, geçirmek"), ("stand", "stood", "stood", "ayakta durmak"),
    ("steal", "stole", "stolen", "çalmak (hırsızlık)"), ("swim", "swam", "swum", "yüzmek"), ("take", "took", "taken", "almak, götürmek"),
    ("teach", "taught", "taught", "öğretmek"), ("tear", "tore", "torn", "yırtmak"), ("tell", "told", "told", "anlatmak"),
    ("think", "thought", "thought", "düşünmek"), ("throw", "threw", "thrown", "atmak"), ("understand", "understood", "understood", "anlamak"),
    ("wake", "woke", "woken", "uyanmak"), ("wear", "wore", "worn", "giymek"), ("win", "won", "won", "kazanmak"),
    ("write", "wrote", "written", "yazmak"), ("seek", "sought", "sought", "aramak (resmî)"), ("bend", "bent", "bent", "bükmek"),
    ("deal", "dealt", "dealt", "ilgilenmek"), ("dig", "dug", "dug", "kazmak"), ("forbid", "forbade", "forbidden", "yasaklamak"),
    ("spread", "spread", "spread", "yaymak"), ("strike", "struck", "struck", "vurmak, grev yapmak"), ("swear", "swore", "sworn", "yemin etmek"),
    ("arise", "arose", "arisen", "ortaya çıkmak"), ("bear", "bore", "borne", "katlanmak"), ("flee", "fled", "fled", "kaçmak"),
    ("overcome", "overcame", "overcome", "üstesinden gelmek"), ("undertake", "undertook", "undertaken", "üstlenmek"),
    ("withdraw", "withdrew", "withdrawn", "geri çekmek")]

COMPAR = [("cheap", "cheaper", "the cheapest"), ("big", "bigger", "the biggest"), ("small", "smaller", "the smallest"),
    ("tall", "taller", "the tallest"), ("young", "younger", "the youngest"), ("fast", "faster", "the fastest"),
    ("hot", "hotter", "the hottest"), ("thin", "thinner", "the thinnest"), ("wet", "wetter", "the wettest"),
    ("nice", "nicer", "the nicest"), ("large", "larger", "the largest"), ("safe", "safer", "the safest"),
    ("happy", "happier", "the happiest"), ("easy", "easier", "the easiest"), ("busy", "busier", "the busiest"),
    ("funny", "funnier", "the funniest"), ("heavy", "heavier", "the heaviest"), ("early", "earlier", "the earliest"),
    ("good", "better", "the best"), ("bad", "worse", "the worst"), ("far", "further/farther", "the furthest/farthest"),
    ("expensive", "more expensive", "the most expensive"), ("beautiful", "more beautiful", "the most beautiful"),
    ("interesting", "more interesting", "the most interesting"), ("comfortable", "more comfortable", "the most comfortable"),
    ("dangerous", "more dangerous", "the most dangerous"), ("important", "more important", "the most important"),
    ("famous", "more famous", "the most famous"), ("careful", "more careful", "the most careful"),
    ("boring", "more boring", "the most boring"), ("crowded", "more crowded", "the most crowded"),
    ("strong", "stronger", "the strongest"), ("cold", "colder", "the coldest"), ("long", "longer", "the longest"),
    ("rich", "richer", "the richest"), ("dry", "drier", "the driest"), ("sad", "sadder", "the saddest"),
    ("healthy", "healthier", "the healthiest"), ("lazy", "lazier", "the laziest"), ("difficult", "more difficult", "the most difficult"),
    ("useful", "more useful", "the most useful"), ("popular", "more popular", "the most popular"), ("short", "shorter", "the shortest")]

ADVERB = [("quick", "quickly"), ("slow", "slowly"), ("careful", "carefully"), ("easy", "easily"), ("happy", "happily"),
    ("good", "well"), ("fast", "fast"), ("hard", "hard"), ("late", "late"), ("loud", "loudly"), ("quiet", "quietly"),
    ("bad", "badly"), ("angry", "angrily"), ("beautiful", "beautifully"), ("polite", "politely"), ("terrible", "terribly"),
    ("gentle", "gently"), ("comfortable", "comfortably"), ("simple", "simply"), ("safe", "safely"), ("nervous", "nervously"),
    ("perfect", "perfectly"), ("honest", "honestly"), ("lucky", "luckily"), ("automatic", "automatically"),
    ("full", "fully"), ("true", "truly"), ("sudden", "suddenly"), ("serious", "seriously"), ("clear", "clearly")]

WORDFORM = [("achieve (isim)", "achievement"), ("agree (isim)", "agreement"), ("govern (isim)", "government"),
    ("improve (isim)", "improvement"), ("announce (isim)", "announcement"), ("happy (isim)", "happiness"),
    ("weak (isim)", "weakness"), ("able (isim)", "ability"), ("possible (isim)", "possibility"), ("popular (isim)", "popularity"),
    ("equal (isim)", "equality"), ("secure (isim)", "security"), ("explain (isim)", "explanation"), ("educate (isim)", "education"),
    ("invite (isim)", "invitation"), ("describe (isim)", "description"), ("decide (isim)", "decision"), ("permit (isim)", "permission"),
    ("expand (isim)", "expansion"), ("succeed (isim)", "success"), ("succeed (sıfat)", "successful"), ("free (isim)", "freedom"),
    ("child (isim: dönem)", "childhood"), ("friend (isim: ilişki)", "friendship"), ("arrive (isim)", "arrival"),
    ("refuse (isim)", "refusal"), ("fail (isim)", "failure"), ("please (isim)", "pleasure"), ("grow (isim)", "growth"),
    ("long (isim)", "length"), ("strong (isim)", "strength"), ("high (isim)", "height"), ("deep (isim)", "depth"),
    ("wide (isim)", "width"), ("true (isim)", "truth"), ("use (sıfat, olumlu)", "useful"), ("use (sıfat, olumsuz)", "useless"),
    ("danger (sıfat)", "dangerous"), ("fame (sıfat)", "famous"), ("mystery (sıfat)", "mysterious"), ("ambition (sıfat)", "ambitious"),
    ("create (sıfat)", "creative"), ("attract (sıfat)", "attractive"), ("effect (sıfat)", "effective"),
    ("comfort (sıfat)", "comfortable"), ("rely (sıfat)", "reliable"), ("afford (sıfat)", "affordable"),
    ("tradition (sıfat)", "traditional"), ("profession (sıfat)", "professional"), ("environment (sıfat)", "environmental"),
    ("emotion (sıfat)", "emotional"), ("power (sıfat)", "powerful"), ("care (sıfat, olumsuz)", "careless"),
    ("health (sıfat)", "healthy"), ("wealth (sıfat)", "wealthy"), ("short (fiil)", "shorten"), ("wide (fiil)", "widen"),
    ("strength (fiil)", "strengthen"), ("modern (fiil)", "modernise (Amer. modernize)"), ("summary (fiil)", "summarise (Amer. summarize)"),
    ("critic (fiil)", "criticise (Amer. criticize)"), ("simple (fiil)", "simplify"), ("just (fiil)", "justify"),
    ("able (fiil)", "enable"), ("courage (fiil)", "encourage"), ("danger (fiil)", "endanger"), ("sure (fiil)", "ensure"),
    ("large (fiil)", "enlarge")]

NEGPREFIX = [("possible", "impossible"), ("legal", "illegal"), ("regular", "irregular"), ("responsible", "irresponsible"),
    ("patient", "impatient"), ("polite", "impolite"), ("mature", "immature"), ("logical", "illogical"),
    ("relevant", "irrelevant"), ("efficient", "inefficient"), ("accurate", "inaccurate"), ("formal", "informal"),
    ("visible", "invisible"), ("likely", "unlikely"), ("comfortable", "uncomfortable"), ("employed", "unemployed"),
    ("honest", "dishonest"), ("agree", "disagree"), ("appear", "disappear"), ("understand", "misunderstand"),
    ("lead", "mislead"), ("like", "dislike"), ("able", "unable"), ("necessary", "unnecessary"), ("aware", "unaware"),
    ("capable", "incapable"), ("competent", "incompetent"), ("literate", "illiterate"), ("rational", "irrational"),
    ("moral", "immoral"), ("satisfied", "dissatisfied"), ("spell", "misspell")]

AAN = [("apple", "an"), ("egg", "an"), ("umbrella", "an"), ("hour", "an"), ("honest man", "an"), ("university", "a"),
    ("European city", "a"), ("one-way ticket", "a"), ("book", "a"), ("car", "a"), ("orange", "an"), ("uncle", "an"),
    ("idea", "an"), ("island", "an"), ("horse", "a"), ("house", "a"), ("useful tool", "a"), ("elephant", "an"),
    ("ice cream", "an"), ("eye", "an"), ("year", "a"), ("airport", "an"), ("artist", "an"), ("engineer", "an"),
    ("interesting film", "an"), ("old man", "an"), ("unusual day", "an"), ("uniform", "a"), ("teacher", "a"),
    ("big apple", "a"), ("email", "an"), ("hotel", "a"), ("onion", "an"), ("unit", "a")]

PREPTIME = [("Monday", "on"), ("7 o'clock", "at"), ("June", "in"), ("2020", "in"), ("the morning", "in"), ("night", "at"),
    ("my birthday", "on"), ("the weekend", "at (Amer. on)"), ("summer", "in"), ("Christmas Day", "on"), ("noon", "at"),
    ("5 May", "on"), ("the evening", "in"), ("the 1990s", "in"), ("Friday evening", "on"), ("midnight", "at"),
    ("winter", "in"), ("New Year's Eve", "on"), ("half past six", "at"), ("the afternoon", "in"), ("Sunday morning", "on"),
    ("lunchtime", "at"), ("the 21st century", "in"), ("April", "in"), ("the moment", "at"), ("Tuesday", "on")]

MAKEDO = [("___ a decision", "make"), ("___ a mistake", "make"), ("___ money", "make"), ("___ progress", "make"),
    ("___ an effort", "make"), ("___ a phone call", "make"), ("___ friends", "make"), ("___ a noise", "make"),
    ("___ a plan", "make"), ("___ an excuse", "make"), ("___ the bed", "make"), ("___ a complaint", "make"),
    ("___ an appointment", "make"), ("___ a suggestion", "make"), ("___ dinner", "make"), ("___ your homework", "do"),
    ("___ business", "do"), ("___ your best", "do"), ("___ research", "do"), ("___ someone a favour", "do"),
    ("___ the housework", "do"), ("___ the dishes", "do"), ("___ exercise", "do"), ("___ the shopping", "do"),
    ("___ damage", "do"), ("___ harm", "do"), ("___ a course", "do"), ("___ the washing", "do"),
    ("___ well (başarılı olmak)", "do"), ("___ overtime", "do")]

ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
        "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"]
TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]


def num_words(n):
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("" if n % 10 == 0 else "-" + ONES[n % 10])
    if n < 1000:
        rest = n % 100
        return ONES[n // 100] + " hundred" + ("" if rest == 0 else " and " + num_words(rest))
    th, rest = divmod(n, 1000)
    s = num_words(th) + " thousand"
    if rest == 0:
        return s
    if rest < 100:
        return s + " and " + num_words(rest)
    return s + " " + num_words(rest)


ORD_SPECIAL = {1: "first", 2: "second", 3: "third", 5: "fifth", 8: "eighth", 9: "ninth", 12: "twelfth"}


def ordinal_words(n):
    if n in ORD_SPECIAL:
        return ORD_SPECIAL[n]
    if n < 20:
        return ONES[n] + "th"
    if n % 10 == 0:
        return TENS[n // 10][:-1] + "ieth"
    return TENS[n // 10] + "-" + ordinal_words(n % 10)


def ordinal_suffix(n):
    if 10 <= n % 100 <= 20:
        return f"{n}th"
    return f"{n}" + {1: "st", 2: "nd", 3: "rd"}.get(n % 10, "th")


def time_words(h, m):
    nh = h % 12 + 1
    hw, nw = num_words(h), num_words(nh)
    digital = f"{hw} " + ("o'clock" if m == 0 else ("oh " + num_words(m) if m < 10 else num_words(m)))
    if m == 0:
        return f"{hw} o'clock"
    if m == 15:
        trad = f"quarter past {hw}"
    elif m == 30:
        trad = f"half past {hw}"
    elif m == 45:
        trad = f"quarter to {nw}"
    elif m < 30:
        trad = f"{num_words(m)} past {hw}"
    else:
        trad = f"{num_words(60 - m)} to {nw}"
    return f"{trad} / {digital}"


def _rng(key):
    return random.Random(int(hashlib.md5(key.encode()).hexdigest(), 16))


def _pick(lst, n, key):
    r = _rng(key)
    items = list(lst)
    r.shuffle(items)
    return items[:min(n, len(items))]


def build(name, n, key):
    if name == "plural":
        return ("Çoğul hâlini yaz.", [(s, p) for s, p in _pick(PLURALS, n, key)])
    if name == "third":
        return ("Fiilin he/she/it hâlini yaz (geniş zaman).", [(f"he / she / it + {v}", t) for v, t in _pick(THIRD, n, key)])
    if name == "ing":
        return ("Fiilin -ing hâlini yaz.", [(v, i) for v, i in _pick(ING, n, key)])
    if name == "pastreg":
        return ("Düzenli fiilin geçmiş (-ed) hâlini yaz.", [(v, p) for v, p in _pick(PAST_REG, n, key)])
    if name == "irregpast":
        return ("Düzensiz fiilin geçmiş (V2) hâlini yaz.", [(f"{b} ({tr})", p) for b, p, _, tr in _pick(IRREG[:75], n, key)])
    if name == "irreg3":
        return ("Düzensiz fiilin V2 ve V3 hâllerini yaz.", [(f"{b} ({tr})", f"{p} – {pp}") for b, p, pp, tr in _pick(IRREG, n, key)])
    if name == "compar":
        return ("Sıfatın 'daha' (comparative) ve 'en' (superlative) hâllerini yaz.", [(a, f"{c} – {s}") for a, c, s in _pick(COMPAR, n, key)])
    if name == "adverb":
        return ("Sıfattan zarf (adverb) yap.", [(a, b) for a, b in _pick(ADVERB, n, key)])
    if name == "wordform":
        return ("İstenen kelime türünü yaz (word formation).", [(a, b) for a, b in _pick(WORDFORM, n, key)])
    if name == "negprefix":
        return ("Doğru olumsuz ön eki (un-, in-, im-, il-, ir-, dis-, mis-) ekle.", [(a, b) for a, b in _pick(NEGPREFIX, n, key)])
    if name == "aan":
        return ("a mı an mı?", [(f"___ {w}", a) for w, a in _pick(AAN, n, key)])
    if name == "preptime":
        return ("in / on / at?", [(f"___ {w}", p) for w, p in _pick(PREPTIME, n, key)])
    if name == "makedo":
        return ("make mi do mu?", [(q, a) for q, a in _pick(MAKEDO, n, key)])
    if name == "numbers":
        r = _rng(key)
        pool = [r.randint(11, 99) for _ in range(n // 2)] + [r.randint(100, 9999) for _ in range(n - n // 2)]
        return ("Sayıyı İngilizce yazıyla yaz.", [(str(x), num_words(x)) for x in pool])
    if name == "ordinals":
        r = _rng(key)
        pool = r.sample(range(1, 32), min(n, 31))
        return ("Sıra sayısını hem kısa hem uzun yaz (örn. 4 → 4th, fourth).", [(str(x), f"{ordinal_suffix(x)}, {ordinal_words(x)}") for x in pool])
    if name == "time":
        r = _rng(key)
        pool = [(r.randint(1, 12), r.choice([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55])) for _ in range(n)]
        return ("Saati İngilizce yaz (geleneksel / dijital).", [(f"{h}:{m:02d}", time_words(h, m)) for h, m in pool])
    raise ValueError("bilinmeyen drill: " + name)
