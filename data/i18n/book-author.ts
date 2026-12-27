import type { Locale } from "@/lib/i18n/config";

type AuthorCopy = {
  eyebrow: string; paragraphs: readonly string[]; about: string; writing: string; project: string;
  amazonBuy: string; amazonFallback: string; amazonFallbackNote: string; bodBuy: string;
  inside: string; themes: string; questions: string; questionNote: string; expectations: string;
  readership: string; motivation: string; editorialSource: string; confirmed: string; plannedConcept: string;
  missingConcept: string; missingEditorial: string; relatedWriting: string; writingUnavailable: string;
  sourceLanguage: string; authorDescription: string;
};

export const bookAuthorCopy: Record<Locale, AuthorCopy> = {
  de: {
    eyebrow: "Der Autor / GOATRECRUTAINER",
    paragraphs: [
      "Benjamin Trinidad Segura schreibt als GOATRECRUTAINER über Menschen und die Systeme, in denen sie sich bewegen. Seine Erfahrungen aus dem Recruiting verbindet er mit persönlichen Beobachtungen zu Entwicklung, Verantwortung und menschlichen Möglichkeiten. In seinen Büchern treffen gesellschaftliche und technologische Fragen auf die Geschichten hinter einem Lebenslauf oder einem ersten Eindruck.",
      "HUMAN CONTEXT richtet den Blick auf Wahrnehmung und Urteile. HUMAN ENTER BUTTON fragt nach Selbstbestimmung im Umgang mit Systemen und Technologie. Die Punkte dazwischen nähert sich Lebenswegen und Begegnungen als philosophischer Roman. Auf btshq.online stehen diese Bücher neben Writing, Gesprächen und seinen Projekten – unterschiedliche Zugänge zu menschlichem Kontext.",
    ],
    about: "Benjamin kennenlernen", writing: "Essays und Notizen lesen", project: "GOATRECRUTAINER entdecken",
    amazonBuy: "Bei Amazon kaufen", amazonFallback: "Auf Amazon ansehen", amazonFallbackNote: "Amazon-Autorenseite: Wähle dort den gewünschten Titel. Dieser Link führt nicht direkt zu einem einzelnen Buch.", bodBuy: "Bei BoD kaufen",
    inside: "Ein genauerer Blick ins Buch", themes: "Themen", questions: "Fragen für deine Lektüre", questionNote: "Redaktionelle Leseimpulse von BTSHQ, keine Zitate oder Kapitelüberschriften aus dem Buch.", expectations: "Was dich erwartet", readership: "Für wen es interessant sein kann", motivation: "Der Hintergrund des Autors", editorialSource: "Grundlage: öffentliche Buchbeschreibung und Autorenangaben bei BoD",
    confirmed: "Was bereits feststeht", plannedConcept: "ist als weiterer Titel der HUMAN-Reihe von Benjamin Trinidad Segura geplant.", missingConcept: "Eine inhaltliche Konzeptbeschreibung ist noch nicht freigegeben. Über Schwerpunkt, Aufbau und Leserschaft lässt sich deshalb noch nichts Verlässliches sagen.", missingEditorial: "Freigegebene Beschreibung, Cover und Leseprobe folgen erst, wenn sie vorliegen. Bis dahin bieten die veröffentlichten Bücher und Writing einen Einblick in die Arbeit des Autors.",
    relatedWriting: "Thematisch weiter in Writing", writingUnavailable: "Die passenden veröffentlichten Essays können gerade nicht geladen werden. Das Writing-Archiv bleibt dein Einstieg.", sourceLanguage: "Deutsch", authorDescription: "Benjamin Trinidad Segura, bekannt als GOATRECRUTAINER, verbindet Recruiting-Erfahrung mit Büchern über Menschen, Technologie und Lebenswege.",
  },
  en: {
    eyebrow: "The author / GOATRECRUTAINER",
    paragraphs: [
      "Benjamin Trinidad Segura writes as GOATRECRUTAINER about people and the systems they navigate. He connects his recruiting experience with personal observations about development, responsibility and human possibilities. His books bring social and technological questions into conversation with the stories behind a résumé or a first impression.",
      "HUMAN CONTEXT explores perception and judgment. HUMAN ENTER BUTTON considers autonomy in our relationship with systems and technology. Die Punkte dazwischen approaches life paths and encounters through a philosophical novel. On btshq.online, these books sit alongside Writing, conversations and his projects: different ways of approaching human context.",
    ],
    about: "Meet Benjamin", writing: "Read essays and notes", project: "Explore GOATRECRUTAINER",
    amazonBuy: "Buy on Amazon", amazonFallback: "View on Amazon", amazonFallbackNote: "Amazon author storefront: choose the book there. This link does not lead directly to an individual product.", bodBuy: "Buy at BoD",
    inside: "A closer look at the book", themes: "Themes", questions: "Questions for your reading", questionNote: "Editorial reading prompts from BTSHQ, not quotations or chapter headings from the book.", expectations: "What to expect", readership: "Who may find it interesting", motivation: "The author’s background", editorialSource: "Based on the public book description and author information at BoD",
    confirmed: "What is confirmed", plannedConcept: "is planned as another title in Benjamin Trinidad Segura’s HUMAN series.", missingConcept: "A description of its concept has not been released. Its focus, structure and intended readership therefore remain unconfirmed.", missingEditorial: "An approved description, cover and sample will be added when available. Meanwhile, the published books and Writing offer an introduction to the author’s work.",
    relatedWriting: "Continue the theme in Writing", writingUnavailable: "The related published essays cannot be loaded right now. The Writing archive remains a place to start.", sourceLanguage: "German", authorDescription: "Benjamin Trinidad Segura, known as GOATRECRUTAINER, connects recruiting experience with books about people, technology and life paths.",
  },
  es: {
    eyebrow: "El autor / GOATRECRUTAINER",
    paragraphs: [
      "Benjamin Trinidad Segura escribe como GOATRECRUTAINER sobre las personas y los sistemas en los que se desenvuelven. Vincula su experiencia en selección de personal con observaciones sobre desarrollo, responsabilidad y posibilidades humanas. Sus libros acercan las preguntas sociales y tecnológicas a las historias detrás de un currículo o una primera impresión.",
      "HUMAN CONTEXT explora la percepción y los juicios. HUMAN ENTER BUTTON aborda la autonomía ante los sistemas y la tecnología. Die Punkte dazwischen se acerca a los caminos vitales y los encuentros mediante una novela filosófica. En btshq.online, estos libros conviven con Writing, conversaciones y sus proyectos: distintas formas de acercarse al contexto humano.",
    ],
    about: "Conocer a Benjamin", writing: "Leer ensayos y notas", project: "Descubrir GOATRECRUTAINER",
    amazonBuy: "Comprar en Amazon", amazonFallback: "Ver en Amazon", amazonFallbackNote: "Página del autor en Amazon: elige allí el libro. Este enlace no lleva directamente a un producto individual.", bodBuy: "Comprar en BoD",
    inside: "Una mirada más cercana al libro", themes: "Temas", questions: "Preguntas para tu lectura", questionNote: "Propuestas editoriales de BTSHQ para la lectura, no citas ni títulos de capítulos del libro.", expectations: "Qué puedes esperar", readership: "A quién puede interesarle", motivation: "El trasfondo del autor", editorialSource: "Basado en la descripción pública del libro y los datos del autor en BoD",
    confirmed: "Lo que está confirmado", plannedConcept: "está previsto como otro título de la serie HUMAN de Benjamin Trinidad Segura.", missingConcept: "Todavía no se ha publicado una descripción del concepto. Su enfoque, estructura y público siguen sin confirmarse.", missingEditorial: "La descripción aprobada, la portada y la muestra se añadirán cuando estén disponibles. Mientras tanto, los libros publicados y Writing permiten conocer su trabajo.",
    relatedWriting: "Seguir el tema en Writing", writingUnavailable: "Los ensayos publicados relacionados no se pueden cargar ahora. Puedes empezar por el archivo de Writing.", sourceLanguage: "Alemán", authorDescription: "Benjamin Trinidad Segura, conocido como GOATRECRUTAINER, conecta su experiencia en selección de personal con libros sobre personas, tecnología y caminos vitales.",
  },
  tr: {
    eyebrow: "Yazar / GOATRECRUTAINER",
    paragraphs: [
      "Benjamin Trinidad Segura, GOATRECRUTAINER adıyla insanlar ve içinde yaşadıkları sistemler üzerine yazıyor. İşe alım deneyimini gelişim, sorumluluk ve insanın olanakları üzerine kişisel gözlemleriyle birleştiriyor. Kitaplarında toplumsal ve teknolojik sorular, bir özgeçmişin veya ilk izlenimin ardındaki hikâyelerle buluşuyor.",
      "HUMAN CONTEXT algı ve yargıları ele alıyor. HUMAN ENTER BUTTON sistemler ve teknoloji karşısında kendi kararını verebilmeyi sorguluyor. Die Punkte dazwischen ise yaşam yollarına ve karşılaşmalara felsefi bir romanla yaklaşıyor. btshq.online’da bu kitaplar Writing, sohbetler ve projelerle yan yana duruyor: insan bağlamına farklı yaklaşımlar.",
    ],
    about: "Benjamin’i tanı", writing: "Denemeleri ve notları oku", project: "GOATRECRUTAINER’ı keşfet",
    amazonBuy: "Amazon’dan satın al", amazonFallback: "Amazon’da görüntüle", amazonFallbackNote: "Amazon yazar sayfası: kitabı oradan seç. Bu bağlantı doğrudan tek bir ürün sayfasına götürmez.", bodBuy: "BoD’den satın al",
    inside: "Kitaba daha yakından bakış", themes: "Temalar", questions: "Okuma soruları", questionNote: "BTSHQ’nun hazırladığı okuma önerileridir; kitaptan alıntı veya bölüm başlıkları değildir.", expectations: "Seni neler bekliyor", readership: "Kimlerin ilgisini çekebilir", motivation: "Yazarın arka planı", editorialSource: "BoD’deki kamuya açık kitap tanıtımı ve yazar bilgilerine dayanır",
    confirmed: "Doğrulanan bilgiler", plannedConcept: "Benjamin Trinidad Segura’nın HUMAN serisinde yeni bir kitap olarak planlanıyor.", missingConcept: "İçerik fikrinin açıklaması henüz yayımlanmadı. Odak noktası, yapısı ve hedef okur kitlesi bu nedenle henüz doğrulanmış değil.", missingEditorial: "Onaylı açıklama, kapak ve okuma örneği hazır olduğunda eklenecek. Bu arada yayımlanmış kitaplar ve Writing, yazarın çalışmalarını tanımana yardımcı olabilir.",
    relatedWriting: "Temaya Writing’de devam et", writingUnavailable: "İlgili yayımlanmış denemeler şu anda yüklenemiyor. Writing arşivinden başlayabilirsin.", sourceLanguage: "Almanca", authorDescription: "GOATRECRUTAINER adıyla bilinen Benjamin Trinidad Segura, işe alım deneyimini insanlar, teknoloji ve yaşam yolları üzerine kitaplarla birleştiriyor.",
  },
  pl: {
    eyebrow: "Autor / GOATRECRUTAINER",
    paragraphs: [
      "Benjamin Trinidad Segura pisze jako GOATRECRUTAINER o ludziach i systemach, w których funkcjonują. Łączy doświadczenie w rekrutacji z osobistymi obserwacjami o rozwoju, odpowiedzialności i ludzkich możliwościach. Jego książki zestawiają pytania społeczne i technologiczne z historiami ukrytymi za CV lub pierwszym wrażeniem.",
      "HUMAN CONTEXT przygląda się postrzeganiu i osądom. HUMAN ENTER BUTTON pyta o samodzielność wobec systemów i technologii. Die Punkte dazwischen opowiada o życiowych drogach i spotkaniach w formie powieści filozoficznej. Na btshq.online książki sąsiadują z Writing, rozmowami i projektami autora — różnymi spojrzeniami na ludzki kontekst.",
    ],
    about: "Poznaj Benjamina", writing: "Czytaj eseje i notatki", project: "Poznaj GOATRECRUTAINER",
    amazonBuy: "Kup w Amazon", amazonFallback: "Zobacz w Amazon", amazonFallbackNote: "Strona autora w Amazon: wybierz tam książkę. Ten link nie prowadzi bezpośrednio do konkretnego produktu.", bodBuy: "Kup w BoD",
    inside: "Bliższe spojrzenie na książkę", themes: "Tematy", questions: "Pytania do lektury", questionNote: "Redakcyjne pytania BTSHQ do lektury, a nie cytaty ani tytuły rozdziałów z książki.", expectations: "Czego się spodziewać", readership: "Kogo może zainteresować", motivation: "Kontekst pracy autora", editorialSource: "Na podstawie publicznego opisu książki i informacji o autorze w BoD",
    confirmed: "Co zostało potwierdzone", plannedConcept: "jest planowana jako kolejny tytuł serii HUMAN Benjamina Trinidad Segura.", missingConcept: "Opis koncepcji nie został jeszcze udostępniony. Tematyka, struktura i docelowa grupa czytelników pozostają niepotwierdzone.", missingEditorial: "Zatwierdzony opis, okładka i fragment zostaną dodane, gdy będą dostępne. W międzyczasie opublikowane książki i Writing pozwalają poznać twórczość autora.",
    relatedWriting: "Kontynuuj temat w Writing", writingUnavailable: "Powiązane opublikowane eseje nie mogą się teraz wczytać. Możesz zacząć od archiwum Writing.", sourceLanguage: "Niemiecki", authorDescription: "Benjamin Trinidad Segura, znany jako GOATRECRUTAINER, łączy doświadczenie rekrutacyjne z książkami o ludziach, technologii i życiowych drogach.",
  },
  el: {
    eyebrow: "Ο συγγραφέας / GOATRECRUTAINER",
    paragraphs: [
      "Ο Benjamin Trinidad Segura γράφει ως GOATRECRUTAINER για τους ανθρώπους και τα συστήματα μέσα στα οποία κινούνται. Συνδέει την εμπειρία του στις προσλήψεις με προσωπικές παρατηρήσεις για την εξέλιξη, την ευθύνη και τις ανθρώπινες δυνατότητες. Στα βιβλία του, κοινωνικά και τεχνολογικά ερωτήματα συναντούν τις ιστορίες πίσω από ένα βιογραφικό ή μια πρώτη εντύπωση.",
      "Το HUMAN CONTEXT εξετάζει την αντίληψη και την κρίση. Το HUMAN ENTER BUTTON θέτει το ζήτημα της αυτονομίας απέναντι σε συστήματα και τεχνολογία. Το Die Punkte dazwischen προσεγγίζει διαδρομές ζωής και συναντήσεις μέσα από ένα φιλοσοφικό μυθιστόρημα. Στο btshq.online τα βιβλία συνυπάρχουν με το Writing, συζητήσεις και έργα του συγγραφέα: διαφορετικές προσεγγίσεις του ανθρώπινου πλαισίου.",
    ],
    about: "Γνώρισε τον Benjamin", writing: "Διάβασε δοκίμια και σημειώσεις", project: "Ανακάλυψε το GOATRECRUTAINER",
    amazonBuy: "Αγορά στο Amazon", amazonFallback: "Προβολή στο Amazon", amazonFallbackNote: "Σελίδα συγγραφέα στο Amazon: επίλεξε εκεί το βιβλίο. Ο σύνδεσμος δεν οδηγεί απευθείας σε συγκεκριμένο προϊόν.", bodBuy: "Αγορά στο BoD",
    inside: "Μια πιο προσεκτική ματιά στο βιβλίο", themes: "Θέματα", questions: "Ερωτήσεις για την ανάγνωση", questionNote: "Εκδοτικά ερωτήματα ανάγνωσης του BTSHQ, όχι αποσπάσματα ή τίτλοι κεφαλαίων του βιβλίου.", expectations: "Τι να περιμένεις", readership: "Ποιους μπορεί να ενδιαφέρει", motivation: "Το υπόβαθρο του συγγραφέα", editorialSource: "Βάσει της δημόσιας περιγραφής του βιβλίου και των στοιχείων του συγγραφέα στο BoD",
    confirmed: "Τι έχει επιβεβαιωθεί", plannedConcept: "σχεδιάζεται ως ένας ακόμη τίτλος της σειράς HUMAN του Benjamin Trinidad Segura.", missingConcept: "Δεν έχει δημοσιευτεί περιγραφή της κεντρικής ιδέας. Η εστίαση, η δομή και το αναγνωστικό κοινό παραμένουν επομένως ανεπιβεβαίωτα.", missingEditorial: "Εγκεκριμένη περιγραφή, εξώφυλλο και δείγμα θα προστεθούν όταν είναι διαθέσιμα. Στο μεταξύ, τα δημοσιευμένα βιβλία και το Writing παρουσιάζουν τη δουλειά του συγγραφέα.",
    relatedWriting: "Συνέχισε το θέμα στο Writing", writingUnavailable: "Τα σχετικά δημοσιευμένα δοκίμια δεν μπορούν να φορτωθούν τώρα. Μπορείς να ξεκινήσεις από το αρχείο Writing.", sourceLanguage: "Γερμανικά", authorDescription: "Ο Benjamin Trinidad Segura, γνωστός ως GOATRECRUTAINER, συνδέει την εμπειρία στις προσλήψεις με βιβλία για ανθρώπους, τεχνολογία και διαδρομές ζωής.",
  },
  ru: {
    eyebrow: "Автор / GOATRECRUTAINER",
    paragraphs: [
      "Benjamin Trinidad Segura пишет под именем GOATRECRUTAINER о людях и системах, в которых они живут. Он соединяет опыт рекрутинга с личными наблюдениями о развитии, ответственности и человеческих возможностях. В его книгах социальные и технологические вопросы встречаются с историями за резюме или первым впечатлением.",
      "HUMAN CONTEXT рассматривает восприятие и суждения. HUMAN ENTER BUTTON задаёт вопрос о самостоятельности в отношениях с системами и технологиями. Die Punkte dazwischen обращается к жизненным путям и встречам через философский роман. На btshq.online книги соседствуют с Writing, беседами и проектами автора — разными подходами к человеческому контексту.",
    ],
    about: "Познакомиться с Benjamin", writing: "Читать эссе и заметки", project: "Открыть GOATRECRUTAINER",
    amazonBuy: "Купить на Amazon", amazonFallback: "Посмотреть на Amazon", amazonFallbackNote: "Страница автора на Amazon: выбери книгу там. Эта ссылка не ведёт непосредственно на страницу отдельного товара.", bodBuy: "Купить в BoD",
    inside: "Более близкий взгляд на книгу", themes: "Темы", questions: "Вопросы для чтения", questionNote: "Редакционные вопросы BTSHQ для чтения, а не цитаты или названия глав из книги.", expectations: "Чего ожидать", readership: "Кому может быть интересно", motivation: "Контекст работы автора", editorialSource: "На основе публичного описания книги и сведений об авторе в BoD",
    confirmed: "Что подтверждено", plannedConcept: "планируется как ещё одна книга серии HUMAN Benjamin Trinidad Segura.", missingConcept: "Описание замысла ещё не опубликовано. Тематика, структура и предполагаемая аудитория пока не подтверждены.", missingEditorial: "Утверждённое описание, обложка и отрывок появятся, когда будут доступны. Пока с работой автора можно познакомиться по опубликованным книгам и Writing.",
    relatedWriting: "Продолжить тему в Writing", writingUnavailable: "Связанные опубликованные эссе сейчас не загружаются. Можно начать с архива Writing.", sourceLanguage: "Немецкий", authorDescription: "Benjamin Trinidad Segura, известный как GOATRECRUTAINER, соединяет опыт рекрутинга с книгами о людях, технологиях и жизненных путях.",
  },
};
