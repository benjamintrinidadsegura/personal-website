import type { Locale } from "@/lib/i18n/config";

export type PublishedBookSlug = "human-context" | "human-enter-button" | "die-punkte-dazwischen";
export type BookEditorial = {
  description: readonly string[];
  themes: readonly string[];
  questions: readonly string[];
  expectations: string;
  readership: string;
  motivation: string;
};

/** Original editorial summaries grounded in the public BoD descriptions/bios.
 * Reading questions are explicitly BTSHQ prompts, never purported book quotations.
 * Provenance and the six-page content audit: docs/books-author-editorial.md. */
export const bookEditorial: Record<Locale, Record<PublishedBookSlug, BookEditorial>> = {
  de: {
    "human-context": {
      description: [
        "HUMAN CONTEXT beschäftigt sich mit der Lücke zwischen dem, was wir über einen Menschen sehen, und dem, was wir daraus über ihn schließen. Lebensläufe, Bewertungen und erste Eindrücke liefern Informationen. Ob sie auch Möglichkeiten, Verletzlichkeit oder die Bedingungen eines Lebens erfassen, ist eine andere Frage. Das Buch betrachtet, wie solche Ausschnitte unser Bild von anderen prägen.",
        "Dabei bleibt die Perspektive nicht auf Arbeit und Recruiting beschränkt. Nähe, Selbstbild und Fremdbild, gesellschaftliche Einordnung und Verantwortung gehören ebenso dazu. Benjamin Trinidad Segura verbindet diese Themen mit der Bereitschaft, ein Urteil zu überprüfen. Der Ausgangspunkt ist keine vollständige Erklärung des Menschen, sondern ein genauerer Blick auf das, was in einer scheinbar eindeutigen Erklärung fehlen kann.",
      ],
      themes: ["Wahrnehmung, Vorurteile und erste Eindrücke", "Selbstbild, Fremdbild, Nähe und Verletzlichkeit", "Kategorien, Kennzahlen und Verantwortung"],
      questions: ["Was weiß ich über diesen Menschen – und was vermute ich nur?", "Welche Möglichkeiten bleiben in einem Lebenslauf oder einer Bewertung unsichtbar?", "Was würde mich dazu bringen, meinen ersten Eindruck zu ändern?"],
      expectations: "Ein reflektierendes Sachbuch über menschliche Wahrnehmung und die Grenzen vereinfachter Urteile. Die Verlagsbeschreibung stellt offene Fragen und einen Perspektivwechsel in den Mittelpunkt. Sie verspricht weder einen Persönlichkeitstest noch eine Methode, mit der sich Menschen abschließend erklären lassen.",
      readership: "Für Leserinnen und Leser, die sich mit Menschenbildern, sozialen Urteilen oder Recruiting beschäftigen und vertraute Einordnungen hinterfragen möchten.",
      motivation: "Die öffentlichen Autorenangaben verbinden Benjamins Recruiting-Erfahrung mit Beobachtungen zu Entwicklung und menschlichen Möglichkeiten. Für dieses Buch beschreibt der Verlag sein Anliegen, gewohnte Urteile zu hinterfragen und den Menschen hinter dem ersten Eindruck wahrzunehmen.",
    },
    "human-enter-button": {
      description: [
        "HUMAN ENTER BUTTON nimmt den Alltag zwischen Formularen, Prozessen und automatisierten Entscheidungen zum Ausgangspunkt. Systeme sollen Arbeit erleichtern. Trotzdem kann ihre Bedienung so viel Raum einnehmen, dass der eigentliche Zweck in den Hintergrund tritt. Das Buch untersucht dieses Spannungsverhältnis zwischen Mensch, Technologie und Gesellschaft, statt Effizienz einfach mit Fortschritt gleichzusetzen.",
        "Bürokratie, Digitalisierung, künstliche Intelligenz und Kennzahlen bilden den Rahmen. An alltäglichen Beobachtungen, humorvollen Szenarien und persönlichen Reflexionen fragt Benjamin Trinidad Segura nach dem Einfluss solcher Strukturen auf unser Denken und Zusammenleben. Entscheidend ist dabei auch, wer Verantwortung übernimmt, wenn Regeln oder technische Systeme Entscheidungen immer stärker vorprägen.",
      ],
      themes: ["Bürokratie und verselbstständigte Prozesse", "Digitalisierung, KI und menschliche Selbstbestimmung", "Effizienz, Kennzahlen und Verantwortung"],
      questions: ["Hilft dieser Prozess dem Menschen – oder erhält er vor allem sich selbst?", "Was geht verloren, wenn eine Kennzahl wichtiger wird als ihr menschlicher Zusammenhang?", "Wer bleibt verantwortlich, wenn eine Entscheidung automatisiert wird?"],
      expectations: "Laut Verlagsbeschreibung verbindet das Sachbuch 15 Kapitel und 17 Illustrationen mit Gesellschaftskritik, Humor und Zuversicht. Es lädt dazu ein, den Einsatz von Technologie und das eigene Denken zu prüfen. Der Schwerpunkt liegt auf Perspektiven und Verantwortung, nicht auf einer technischen Anleitung für ein bestimmtes KI-Werkzeug.",
      readership: "Für Menschen, die Arbeitswelt, Technologie und gesellschaftliche Regeln aus einer anderen Perspektive betrachten möchten – besonders dort, wo sie selbst mit Prozessen und Kennzahlen arbeiten.",
      motivation: "Die veröffentlichten Autorenangaben beschreiben Benjamins Anliegen, neue Perspektiven zu eröffnen und eigenständiges Denken anzuregen. Die Buchbeschreibung verknüpft dies mit der Frage, wie Technologie dem Menschen dienen kann, statt ihn an bestehende Systeme anzupassen.",
    },
    "die-punkte-dazwischen": {
      description: [
        "Nach dem Verlust seiner Arbeit reist ein Mann nach Spanien und sucht auf dem Jakobsweg Abstand und Orientierung. Die Reise führt ihn unerwartet nach Cañamero in der Extremadura, dem Ort seiner familiären Wurzeln. Eine Wanderung und eine geteilte Orange gehören zum Beginn einer Geschichte, in der Begegnungen und Gespräche seinen Blick auf das eigene Leben verändern.",
        "Der autobiografisch inspirierte philosophische Roman verbindet Erinnerungen und neue Freundschaften mit Fragen nach Erfolg, Glück, Verantwortung, Glauben und Sinn. Dabei geht es auch darum, dass Entscheidungen und scheinbar unabhängige Ereignisse erst rückblickend einen Zusammenhang bekommen können. Die Geschichte nähert sich diesen Fragen über einen Lebensweg, statt sie als abstrakte Thesen abzuhandeln.",
      ],
      themes: ["Lebenswege, Neuanfang und familiäre Wurzeln", "Begegnungen, Freundschaft und Zugehörigkeit", "Erfolg, Glück, Verantwortung, Glaube und Sinn"],
      questions: ["Welche Vorstellung von einem gelungenen Leben begleitet mich gerade?", "Welche Begegnungen haben meinem Weg eine andere Richtung gegeben?", "Was erkenne ich erst im Rückblick – und was darf vorerst offenbleiben?"],
      expectations: "Eine erzählte Reise mit philosophischen Fragen, humorvollen Gesprächen und persönlichen Bezügen. Die offizielle Beschreibung nennt sechs Illustrationen und 36 Reflexionsfragen, die zur Beschäftigung mit dem eigenen Leben einladen. Es handelt sich um einen Roman; autobiografische Inspiration macht daraus keinen vollständigen Tatsachenbericht über den Autor.",
      readership: "Für Leserinnen und Leser philosophischer, lebensnaher Geschichten, die sich mit Neuorientierung, menschlichen Begegnungen und Fragen nach Sinn beschäftigen möchten.",
      motivation: "Der Verlag nennt eigene Erlebnisse, Benjamins spanische Wurzeln, seinen Glauben und tatsächliche Begegnungen als Inspiration. Die Autorenbeschreibung verbindet das Buch mit dem Anliegen, neue Perspektiven und Zuversicht für den eigenen Lebensweg zu eröffnen.",
    },
  },
  en: {
    "human-context": {
      description: [
        "HUMAN CONTEXT explores the distance between what we can see of a person and what we conclude about them. Résumés, assessments and first impressions offer information. Whether they also capture possibilities, vulnerability or the conditions of someone’s life is a different question. The book considers how these fragments shape our view of others.",
        "Its perspective extends beyond work and recruiting. Closeness, self-perception, other people’s judgments, social categories and responsibility also matter. Benjamin Trinidad Segura connects these themes with a willingness to reconsider a judgment. Rather than offering a complete explanation of people, the book asks what an apparently clear explanation might leave out.",
      ],
      themes: ["Perception, prejudice and first impressions", "Self-perception, others’ views, closeness and vulnerability", "Categories, metrics and responsibility"],
      questions: ["What do I know about this person, and what am I assuming?", "Which possibilities remain invisible in a résumé or assessment?", "What would persuade me to revise my first impression?"],
      expectations: "Reflective nonfiction about human perception and the limits of simplified judgments. The publisher foregrounds open questions and a change of perspective. It does not promise a personality test or a method that can explain a person once and for all.",
      readership: "For readers interested in how we see people, make social judgments or recruit, and who want to question familiar categories.",
      motivation: "The public author biography connects Benjamin’s recruiting experience with observations about development and human possibilities. For this book, the publisher describes an invitation to reconsider familiar judgments and notice the person behind a first impression.",
    },
    "human-enter-button": {
      description: [
        "HUMAN ENTER BUTTON begins with everyday life among forms, processes and automated decisions. Systems are supposed to make work easier. Yet operating them can absorb so much attention that their purpose recedes. The book examines this tension between people, technology and society rather than simply equating efficiency with progress.",
        "Bureaucracy, digitisation, artificial intelligence and metrics provide the setting. Through everyday observations, humorous scenarios and personal reflections, Benjamin Trinidad Segura considers how such structures affect thought and social life. A central concern is who accepts responsibility when rules or technical systems increasingly shape decisions in advance.",
      ],
      themes: ["Bureaucracy and self-perpetuating processes", "Digitisation, AI and human autonomy", "Efficiency, metrics and responsibility"],
      questions: ["Does this process help people, or mostly sustain itself?", "What disappears when a metric becomes more important than its human context?", "Who remains responsible when a decision is automated?"],
      expectations: "The publisher describes 15 chapters and 17 illustrations combining social criticism, humour and optimism. The book invites reflection on technology and on our own thinking. Its emphasis is perspective and responsibility, rather than a technical guide to a particular AI tool.",
      readership: "For people who want a different perspective on work, technology and social rules, especially where their own work involves processes and metrics.",
      motivation: "The published biography describes Benjamin’s interest in opening perspectives and encouraging independent thought. The book description connects this with technology serving people, rather than people having to adapt to existing systems.",
    },
    "die-punkte-dazwischen": {
      description: [
        "After losing his job, a man travels to Spain and seeks distance and direction on the Camino de Santiago. An unexpected turn takes him to Cañamero in Extremadura, where his family roots lie. A walk and a shared orange belong to the beginning of a story in which encounters and conversations change his view of his own life.",
        "This autobiographically inspired philosophical novel brings memories and new friendships together with questions about success, happiness, responsibility, faith and meaning. It also considers how decisions and seemingly unrelated events can acquire connections only in retrospect. The story approaches these questions through a life journey rather than as abstract propositions.",
      ],
      themes: ["Life paths, new beginnings and family roots", "Encounters, friendship and belonging", "Success, happiness, responsibility, faith and meaning"],
      questions: ["Which idea of a fulfilling life is guiding me now?", "Which encounters have changed the direction of my path?", "What can I see only in retrospect, and what can remain unresolved for now?"],
      expectations: "A narrated journey with philosophical questions, humorous conversations and personal connections. The official description includes six illustrations and 36 reflection questions inviting readers to consider their own lives. It is a novel: autobiographical inspiration does not make it a complete factual account of the author’s life.",
      readership: "For readers of philosophical stories grounded in everyday life who are interested in finding direction, human encounters and questions of meaning.",
      motivation: "The publisher names personal experiences, Benjamin’s Spanish roots, his faith and real encounters as inspiration. The biography connects the book with an interest in offering new perspectives and encouragement for readers’ own paths.",
    },
  },
  es: {
    "human-context": {
      description: [
        "HUMAN CONTEXT explora la distancia entre lo que vemos de una persona y las conclusiones que sacamos sobre ella. Los currículos, las evaluaciones y las primeras impresiones aportan información. Otra cuestión es si también reflejan posibilidades, vulnerabilidad o condiciones de vida. El libro observa cómo esos fragmentos moldean nuestra mirada sobre los demás.",
        "Su perspectiva va más allá del trabajo y la selección de personal. También aborda la cercanía, la imagen propia y ajena, las categorías sociales y la responsabilidad. Benjamin Trinidad Segura relaciona estos temas con la disposición a revisar un juicio. En lugar de explicar por completo a las personas, pregunta qué puede faltar en una explicación aparentemente clara.",
      ],
      themes: ["Percepción, prejuicios y primeras impresiones", "Imagen propia y ajena, cercanía y vulnerabilidad", "Categorías, métricas y responsabilidad"],
      questions: ["¿Qué sé de esta persona y qué estoy suponiendo?", "¿Qué posibilidades quedan fuera de un currículo o una evaluación?", "¿Qué me haría revisar mi primera impresión?"],
      expectations: "Un ensayo reflexivo sobre la percepción humana y los límites de los juicios simplificados. La editorial destaca las preguntas abiertas y el cambio de perspectiva. No promete un test de personalidad ni un método para explicar definitivamente a una persona.",
      readership: "Para quienes se interesan por la percepción de las personas, los juicios sociales o la selección de personal y quieren cuestionar categorías conocidas.",
      motivation: "La biografía pública conecta la experiencia de Benjamin en selección de personal con observaciones sobre desarrollo y posibilidades humanas. La editorial presenta este libro como una invitación a revisar juicios habituales y descubrir a la persona detrás de una primera impresión.",
    },
    "human-enter-button": {
      description: [
        "HUMAN ENTER BUTTON parte de la vida cotidiana entre formularios, procesos y decisiones automatizadas. Los sistemas deberían facilitar el trabajo. Sin embargo, manejarlos puede ocupar tanto espacio que su propósito queda relegado. El libro examina esta tensión entre personas, tecnología y sociedad sin identificar automáticamente eficiencia y progreso.",
        "La burocracia, la digitalización, la inteligencia artificial y las métricas forman el contexto. Mediante observaciones cotidianas, situaciones humorísticas y reflexiones personales, Benjamin Trinidad Segura pregunta cómo estas estructuras influyen en nuestro pensamiento y convivencia. También importa quién asume la responsabilidad cuando las reglas o los sistemas técnicos condicionan cada vez más las decisiones.",
      ],
      themes: ["Burocracia y procesos que se perpetúan", "Digitalización, IA y autonomía humana", "Eficiencia, métricas y responsabilidad"],
      questions: ["¿Este proceso ayuda a las personas o se mantiene sobre todo a sí mismo?", "¿Qué se pierde cuando una métrica importa más que su contexto humano?", "¿Quién sigue siendo responsable cuando se automatiza una decisión?"],
      expectations: "La editorial describe 15 capítulos y 17 ilustraciones que combinan crítica social, humor y confianza en el futuro. Invita a reflexionar sobre la tecnología y el pensamiento propio. Su centro son la perspectiva y la responsabilidad, más que un manual técnico de una herramienta concreta de IA.",
      readership: "Para quienes quieren mirar de otra manera el trabajo, la tecnología y las reglas sociales, especialmente si trabajan con procesos y métricas.",
      motivation: "La biografía publicada describe el interés de Benjamin por abrir perspectivas y fomentar el pensamiento independiente. La descripción del libro lo vincula con poner la tecnología al servicio humano, en vez de adaptar las personas a los sistemas existentes.",
    },
    "die-punkte-dazwischen": {
      description: [
        "Tras perder su trabajo, un hombre viaja a España y busca distancia y orientación en el Camino de Santiago. Un giro inesperado lo lleva a Cañamero, en Extremadura, donde se encuentran sus raíces familiares. Una caminata y una naranja compartida forman parte del comienzo de una historia cuyos encuentros y conversaciones transforman su mirada sobre su vida.",
        "Esta novela filosófica de inspiración autobiográfica une recuerdos y nuevas amistades con preguntas sobre éxito, felicidad, responsabilidad, fe y sentido. También plantea cómo decisiones y sucesos aparentemente independientes pueden conectarse solo al mirar atrás. La historia aborda estas preguntas mediante un recorrido vital, en lugar de tratarlas como tesis abstractas.",
      ],
      themes: ["Caminos vitales, nuevos comienzos y raíces familiares", "Encuentros, amistad y pertenencia", "Éxito, felicidad, responsabilidad, fe y sentido"],
      questions: ["¿Qué idea de una vida plena me guía ahora?", "¿Qué encuentros cambiaron la dirección de mi camino?", "¿Qué reconozco solo al mirar atrás y qué puede seguir abierto?"],
      expectations: "Un viaje narrado con preguntas filosóficas, conversaciones humorísticas y conexiones personales. La descripción oficial incluye seis ilustraciones y 36 preguntas de reflexión sobre la propia vida. Es una novela: la inspiración autobiográfica no la convierte en un relato factual completo sobre el autor.",
      readership: "Para lectores de historias filosóficas cercanas a la vida cotidiana, interesados en la orientación vital, los encuentros y las preguntas sobre el sentido.",
      motivation: "La editorial menciona experiencias propias, las raíces españolas de Benjamin, su fe y encuentros reales como inspiración. La biografía vincula el libro con el deseo de abrir perspectivas y transmitir confianza para el propio camino.",
    },
  },
  tr: {
    "human-context": {
      description: [
        "HUMAN CONTEXT, bir insan hakkında gördüklerimiz ile onun hakkında vardığımız sonuçlar arasındaki mesafeyi ele alıyor. Özgeçmişler, değerlendirmeler ve ilk izlenimler bilgi verir. Ama olanakları, kırılganlığı veya bir yaşamın koşullarını da yansıtıp yansıtmadıkları ayrı bir sorudur. Kitap, bu parçaların başkalarına bakışımızı nasıl şekillendirdiğini inceliyor.",
        "Bakış açısı iş ve işe alımla sınırlı değil. Yakınlık, kişinin kendini algılayışı, başkalarının yargıları, toplumsal kategoriler ve sorumluluk da bu çerçevede yer alıyor. Benjamin Trinidad Segura bu temaları bir yargıyı yeniden değerlendirme isteğiyle birleştiriyor. İnsanları bütünüyle açıklamak yerine, kesin görünen bir açıklamanın neleri dışarıda bırakabileceğini soruyor.",
      ],
      themes: ["Algı, önyargı ve ilk izlenimler", "Kendilik algısı, başkalarının bakışı, yakınlık ve kırılganlık", "Kategoriler, ölçümler ve sorumluluk"],
      questions: ["Bu insan hakkında ne biliyorum, neyi yalnızca varsayıyorum?", "Bir özgeçmiş veya değerlendirmede hangi olanaklar görünmez kalıyor?", "İlk izlenimimi değiştirmeme ne yol açabilir?"],
      expectations: "İnsan algısı ve basitleştirilmiş yargıların sınırları üzerine düşünsel bir kurgu dışı kitap. Yayınevi açık soruları ve bakış açısı değişimini öne çıkarıyor. Bir kişilik testi veya insanı kesin olarak açıklayan bir yöntem vaat etmiyor.",
      readership: "İnsanları algılayışımız, toplumsal yargılar veya işe alımla ilgilenen ve alışılmış kategorileri sorgulamak isteyen okurlar için.",
      motivation: "Kamuya açık yazar biyografisi, Benjamin’in işe alım deneyimini gelişim ve insanın olanakları üzerine gözlemleriyle ilişkilendiriyor. Yayınevi bu kitabı alışılmış yargıları sorgulamaya ve ilk izlenimin ardındaki insanı görmeye davet olarak tanıtıyor.",
    },
    "human-enter-button": {
      description: [
        "HUMAN ENTER BUTTON, formlar, süreçler ve otomatik kararlarla geçen gündelik yaşamdan yola çıkıyor. Sistemlerin işi kolaylaştırması beklenir. Ancak onları kullanmak o kadar çok dikkat gerektirebilir ki asıl amaç geri planda kalır. Kitap, verimliliği doğrudan ilerlemeyle eşitlemeden insan, teknoloji ve toplum arasındaki gerilimi inceliyor.",
        "Bürokrasi, dijitalleşme, yapay zekâ ve ölçümler bu çerçevenin parçaları. Benjamin Trinidad Segura gündelik gözlemler, mizahi senaryolar ve kişisel düşüncelerle bu yapıların düşüncemize ve birlikte yaşamamıza etkisini sorguluyor. Kurallar veya teknik sistemler kararları giderek daha çok belirlerken sorumluluğu kimin üstlendiği de önem taşıyor.",
      ],
      themes: ["Bürokrasi ve kendi kendini sürdüren süreçler", "Dijitalleşme, yapay zekâ ve insanın özerkliği", "Verimlilik, ölçümler ve sorumluluk"],
      questions: ["Bu süreç insana mı yardımcı oluyor, yoksa daha çok kendisini mi sürdürüyor?", "Bir ölçüm insani bağlamından önemli hâle gelince ne kayboluyor?", "Bir karar otomatikleştirildiğinde kim sorumlu kalıyor?"],
      expectations: "Yayınevi, toplumsal eleştiri, mizah ve umudu birleştiren 15 bölüm ve 17 illüstrasyon tanımlıyor. Kitap teknolojiyi ve kendi düşüncemizi sorgulamaya davet ediyor. Belirli bir yapay zekâ aracının teknik kılavuzundan çok bakış açısına ve sorumluluğa odaklanıyor.",
      readership: "İşe, teknolojiye ve toplumsal kurallara başka bir açıdan bakmak isteyenler; özellikle kendi işinde süreçler ve ölçümlerle uğraşanlar için.",
      motivation: "Yayımlanmış biyografi, Benjamin’in yeni bakış açıları açma ve bağımsız düşünmeyi teşvik etme amacını anlatıyor. Kitap tanıtımı bunu, insanları mevcut sistemlere uydurmak yerine teknolojiyi insanın hizmetine sunma sorusuyla ilişkilendiriyor.",
    },
    "die-punkte-dazwischen": {
      description: [
        "İşini kaybeden bir adam İspanya’ya gider; Camino de Santiago’da uzaklaşmak ve yön bulmak ister. Beklenmedik bir dönüş onu ailesinin köklerinin bulunduğu Extremadura’daki Cañamero’ya götürür. Bir yürüyüş ve paylaşılan bir portakal, karşılaşmaların ve sohbetlerin kendi yaşamına bakışını değiştirdiği hikâyenin başlangıcında yer alır.",
        "Otobiyografiden esinlenen bu felsefi roman, anılar ve yeni dostlukları başarı, mutluluk, sorumluluk, inanç ve anlam sorularıyla birleştiriyor. Kararların ve bağımsız görünen olayların ancak geriye bakınca bağlantı kazanabileceğini de ele alıyor. Hikâye bu sorulara soyut tezlerle değil, bir yaşam yolculuğu aracılığıyla yaklaşıyor.",
      ],
      themes: ["Yaşam yolları, yeni başlangıçlar ve aile kökleri", "Karşılaşmalar, dostluk ve aidiyet", "Başarı, mutluluk, sorumluluk, inanç ve anlam"],
      questions: ["Şu anda bana nasıl bir iyi yaşam anlayışı yol gösteriyor?", "Hangi karşılaşmalar yolumun yönünü değiştirdi?", "Neyi ancak geriye bakınca görüyorum, ne şimdilik açık kalabilir?"],
      expectations: "Felsefi sorular, mizahi sohbetler ve kişisel bağlar içeren bir yolculuk anlatısı. Resmî tanıtım, okurun kendi yaşamı üzerine düşünmesine davet eden altı illüstrasyon ve 36 düşünme sorusu belirtiyor. Bu bir roman; otobiyografik esin, onu yazarın yaşamının eksiksiz gerçek anlatısı yapmıyor.",
      readership: "Yaşama yakın felsefi hikâyeleri seven; yön arayışı, insani karşılaşmalar ve anlam sorularıyla ilgilenen okurlar için.",
      motivation: "Yayınevi ilham kaynakları olarak kişisel deneyimleri, Benjamin’in İspanyol köklerini, inancını ve gerçek karşılaşmaları anıyor. Biyografi kitabı, yeni bakış açıları açmak ve okurun kendi yoluna dair umut vermek isteğiyle ilişkilendiriyor.",
    },
  },
  pl: {
    "human-context": {
      description: [
        "HUMAN CONTEXT bada różnicę między tym, co widzimy w człowieku, a tym, co na tej podstawie o nim wnioskujemy. CV, oceny i pierwsze wrażenia dostarczają informacji. Inną sprawą jest, czy pokazują również możliwości, wrażliwość i warunki życia. Książka przygląda się temu, jak takie fragmenty kształtują nasz obraz innych.",
        "Perspektywa wykracza poza pracę i rekrutację. Obejmuje także bliskość, postrzeganie siebie i innych, społeczne kategorie oraz odpowiedzialność. Benjamin Trinidad Segura łączy te tematy z gotowością do ponownego rozważenia własnego osądu. Zamiast pełnego wyjaśnienia człowieka pyta, czego może brakować w pozornie jednoznacznym opisie.",
      ],
      themes: ["Postrzeganie, uprzedzenia i pierwsze wrażenia", "Obraz siebie i innych, bliskość i wrażliwość", "Kategorie, wskaźniki i odpowiedzialność"],
      questions: ["Co wiem o tej osobie, a co tylko zakładam?", "Jakie możliwości pozostają niewidoczne w CV lub ocenie?", "Co mogłoby skłonić mnie do zmiany pierwszego wrażenia?"],
      expectations: "Refleksyjna literatura faktu o postrzeganiu ludzi i granicach uproszczonych osądów. Wydawca akcentuje otwarte pytania i zmianę perspektywy. Nie obiecuje testu osobowości ani metody, która ostatecznie wyjaśni człowieka.",
      readership: "Dla osób zainteresowanych obrazami człowieka, ocenami społecznymi lub rekrutacją, które chcą kwestionować utrwalone kategorie.",
      motivation: "Publiczna biografia łączy doświadczenie Benjamina w rekrutacji z obserwacjami o rozwoju i ludzkich możliwościach. Wydawca przedstawia tę książkę jako zaproszenie do podważania znanych osądów i dostrzegania człowieka za pierwszym wrażeniem.",
    },
    "human-enter-button": {
      description: [
        "HUMAN ENTER BUTTON wychodzi od codzienności pełnej formularzy, procesów i automatycznych decyzji. Systemy mają ułatwiać pracę. Ich obsługa potrafi jednak pochłonąć tyle uwagi, że właściwy cel schodzi na dalszy plan. Książka bada napięcie między człowiekiem, technologią i społeczeństwem, zamiast po prostu utożsamiać efektywność z postępem.",
        "Kontekst tworzą biurokracja, cyfryzacja, sztuczna inteligencja i wskaźniki. Korzystając z codziennych obserwacji, humorystycznych scenariuszy i osobistych refleksji, Benjamin Trinidad Segura pyta o wpływ tych struktur na myślenie i wspólne życie. Ważne jest również, kto bierze odpowiedzialność, gdy reguły lub systemy techniczne coraz mocniej kształtują decyzje.",
      ],
      themes: ["Biurokracja i samopodtrzymujące się procesy", "Cyfryzacja, AI i ludzka samodzielność", "Efektywność, wskaźniki i odpowiedzialność"],
      questions: ["Czy ten proces pomaga ludziom, czy głównie podtrzymuje sam siebie?", "Co znika, gdy wskaźnik staje się ważniejszy od ludzkiego kontekstu?", "Kto pozostaje odpowiedzialny, gdy decyzja jest automatyzowana?"],
      expectations: "Wydawca opisuje 15 rozdziałów i 17 ilustracji łączących krytykę społeczną, humor i nadzieję. Książka zachęca do refleksji nad technologią i własnym myśleniem. Jej sednem są perspektywa i odpowiedzialność, a nie techniczna instrukcja konkretnego narzędzia AI.",
      readership: "Dla osób szukających innego spojrzenia na pracę, technologię i społeczne reguły, szczególnie gdy same pracują z procesami i wskaźnikami.",
      motivation: "Opublikowana biografia mówi o otwieraniu perspektyw i zachęcaniu do samodzielnego myślenia. Opis książki wiąże to z technologią służącą ludziom, zamiast dopasowywania ludzi do istniejących systemów.",
    },
    "die-punkte-dazwischen": {
      description: [
        "Po utracie pracy mężczyzna wyjeżdża do Hiszpanii i na Camino de Santiago szuka dystansu oraz nowego kierunku. Nieoczekiwany zwrot prowadzi go do Cañamero w Estremadurze, gdzie znajdują się jego rodzinne korzenie. Wędrówka i wspólnie zjedzona pomarańcza należą do początku historii, w której spotkania i rozmowy zmieniają spojrzenie na własne życie.",
        "Ta inspirowana autobiograficznie powieść filozoficzna łączy wspomnienia i nowe przyjaźnie z pytaniami o sukces, szczęście, odpowiedzialność, wiarę i sens. Rozważa też, jak decyzje i pozornie niezależne wydarzenia mogą łączyć się dopiero z perspektywy czasu. Do tych pytań podchodzi poprzez życiową drogę, zamiast przedstawiać je jako abstrakcyjne tezy.",
      ],
      themes: ["Życiowe drogi, nowe początki i rodzinne korzenie", "Spotkania, przyjaźń i przynależność", "Sukces, szczęście, odpowiedzialność, wiara i sens"],
      questions: ["Jakie wyobrażenie spełnionego życia teraz mnie prowadzi?", "Które spotkania zmieniły kierunek mojej drogi?", "Co widzę dopiero z perspektywy czasu, a co może na razie pozostać otwarte?"],
      expectations: "Opowieść o podróży z filozoficznymi pytaniami, humorystycznymi rozmowami i osobistymi odniesieniami. Oficjalny opis wymienia sześć ilustracji i 36 pytań zachęcających do refleksji nad własnym życiem. To powieść: inspiracja autobiograficzna nie oznacza kompletnego, faktograficznego opisu życia autora.",
      readership: "Dla czytelników filozoficznych historii bliskich codzienności, zainteresowanych szukaniem kierunku, ludzkimi spotkaniami i pytaniami o sens.",
      motivation: "Wydawca wymienia własne doświadczenia, hiszpańskie korzenie Benjamina, jego wiarę i rzeczywiste spotkania jako inspirację. Biografia łączy książkę z chęcią otwierania perspektyw i dodawania otuchy na własnej drodze.",
    },
  },
  el: {
    "human-context": {
      description: [
        "Το HUMAN CONTEXT εξετάζει την απόσταση ανάμεσα σε όσα βλέπουμε από έναν άνθρωπο και στα συμπεράσματα που βγάζουμε γι’ αυτόν. Βιογραφικά, αξιολογήσεις και πρώτες εντυπώσεις δίνουν πληροφορίες. Άλλο ερώτημα είναι αν αποτυπώνουν δυνατότητες, ευαλωτότητα ή συνθήκες ζωής. Το βιβλίο διερευνά πώς αυτά τα αποσπάσματα διαμορφώνουν την εικόνα μας για τους άλλους.",
        "Η οπτική του ξεπερνά την εργασία και τις προσλήψεις. Περιλαμβάνει την εγγύτητα, την εικόνα του εαυτού και των άλλων, τις κοινωνικές κατηγορίες και την ευθύνη. Ο Benjamin Trinidad Segura συνδέει αυτά τα θέματα με την προθυμία να επανεξετάζουμε μια κρίση. Αντί για πλήρη εξήγηση του ανθρώπου, ρωτά τι μπορεί να λείπει από μια φαινομενικά σαφή εξήγηση.",
      ],
      themes: ["Αντίληψη, προκαταλήψεις και πρώτες εντυπώσεις", "Εικόνα εαυτού και άλλων, εγγύτητα και ευαλωτότητα", "Κατηγορίες, δείκτες και ευθύνη"],
      questions: ["Τι γνωρίζω γι’ αυτόν τον άνθρωπο και τι απλώς υποθέτω;", "Ποιες δυνατότητες μένουν αόρατες σε ένα βιογραφικό ή μια αξιολόγηση;", "Τι θα με έκανε να αναθεωρήσω την πρώτη μου εντύπωση;"],
      expectations: "Στοχαστικό μη λογοτεχνικό βιβλίο για την ανθρώπινη αντίληψη και τα όρια απλουστευμένων κρίσεων. Ο εκδότης δίνει έμφαση στα ανοιχτά ερωτήματα και στην αλλαγή οπτικής. Δεν υπόσχεται τεστ προσωπικότητας ή μέθοδο που εξηγεί οριστικά έναν άνθρωπο.",
      readership: "Για όσους ενδιαφέρονται για την εικόνα του ανθρώπου, τις κοινωνικές κρίσεις ή τις προσλήψεις και θέλουν να αμφισβητήσουν οικείες κατηγορίες.",
      motivation: "Η δημόσια βιογραφία συνδέει την εμπειρία του Benjamin στις προσλήψεις με παρατηρήσεις για την εξέλιξη και τις ανθρώπινες δυνατότητες. Ο εκδότης παρουσιάζει το βιβλίο ως πρόσκληση να επανεξετάσουμε συνήθεις κρίσεις και να δούμε τον άνθρωπο πίσω από την πρώτη εντύπωση.",
    },
    "human-enter-button": {
      description: [
        "Το HUMAN ENTER BUTTON ξεκινά από την καθημερινότητα ανάμεσα σε έντυπα, διαδικασίες και αυτοματοποιημένες αποφάσεις. Τα συστήματα υποτίθεται ότι διευκολύνουν την εργασία. Η διαχείρισή τους όμως μπορεί να απορροφήσει τόση προσοχή ώστε ο πραγματικός σκοπός να υποχωρεί. Το βιβλίο εξετάζει αυτή την ένταση ανάμεσα σε άνθρωπο, τεχνολογία και κοινωνία χωρίς να ταυτίζει απλώς αποδοτικότητα και πρόοδο.",
        "Γραφειοκρατία, ψηφιοποίηση, τεχνητή νοημοσύνη και δείκτες διαμορφώνουν το πλαίσιο. Μέσα από καθημερινές παρατηρήσεις, χιουμοριστικά σενάρια και προσωπικούς στοχασμούς, ο Benjamin Trinidad Segura εξετάζει την επιρροή αυτών των δομών στη σκέψη και στη συμβίωση. Κρίσιμο είναι επίσης ποιος αναλαμβάνει την ευθύνη όταν κανόνες ή τεχνικά συστήματα προδιαμορφώνουν όλο και περισσότερο τις αποφάσεις.",
      ],
      themes: ["Γραφειοκρατία και διαδικασίες που αυτοσυντηρούνται", "Ψηφιοποίηση, τεχνητή νοημοσύνη και ανθρώπινη αυτονομία", "Αποδοτικότητα, δείκτες και ευθύνη"],
      questions: ["Αυτή η διαδικασία βοηθά τους ανθρώπους ή κυρίως συντηρεί τον εαυτό της;", "Τι χάνεται όταν ένας δείκτης γίνεται σημαντικότερος από το ανθρώπινο πλαίσιό του;", "Ποιος παραμένει υπεύθυνος όταν αυτοματοποιείται μια απόφαση;"],
      expectations: "Ο εκδότης περιγράφει 15 κεφάλαια και 17 εικονογραφήσεις που συνδυάζουν κοινωνική κριτική, χιούμορ και αισιοδοξία. Το βιβλίο προσκαλεί σε εξέταση της τεχνολογίας και της δικής μας σκέψης. Εστιάζει στην οπτική και την ευθύνη, όχι σε τεχνικό οδηγό συγκεκριμένου εργαλείου τεχνητής νοημοσύνης.",
      readership: "Για όσους αναζητούν άλλη οπτική στην εργασία, την τεχνολογία και τους κοινωνικούς κανόνες, ιδιαίτερα όταν εργάζονται με διαδικασίες και δείκτες.",
      motivation: "Η δημοσιευμένη βιογραφία περιγράφει το ενδιαφέρον του Benjamin να ανοίγει οπτικές και να ενθαρρύνει την ανεξάρτητη σκέψη. Η περιγραφή του βιβλίου το συνδέει με την τεχνολογία στην υπηρεσία του ανθρώπου, αντί με την προσαρμογή του ανθρώπου στα υπάρχοντα συστήματα.",
    },
    "die-punkte-dazwischen": {
      description: [
        "Αφού χάνει τη δουλειά του, ένας άντρας ταξιδεύει στην Ισπανία αναζητώντας απόσταση και προσανατολισμό στο Camino de Santiago. Μια απροσδόκητη στροφή τον οδηγεί στο Cañamero της Εξτρεμαδούρας, όπου βρίσκονται οι οικογενειακές του ρίζες. Μια πεζοπορία και ένα μοιρασμένο πορτοκάλι ανήκουν στην αρχή μιας ιστορίας όπου συναντήσεις και συζητήσεις αλλάζουν την εικόνα της ζωής του.",
        "Το φιλοσοφικό μυθιστόρημα με αυτοβιογραφική έμπνευση συνδέει αναμνήσεις και νέες φιλίες με ερωτήματα για επιτυχία, ευτυχία, ευθύνη, πίστη και νόημα. Εξετάζει επίσης πώς αποφάσεις και φαινομενικά ανεξάρτητα γεγονότα μπορούν να συνδεθούν μόνο εκ των υστέρων. Προσεγγίζει αυτά τα ερωτήματα μέσω μιας διαδρομής ζωής, αντί να τα αντιμετωπίζει ως αφηρημένες θέσεις.",
      ],
      themes: ["Διαδρομές ζωής, νέα ξεκινήματα και οικογενειακές ρίζες", "Συναντήσεις, φιλία και αίσθηση του ανήκειν", "Επιτυχία, ευτυχία, ευθύνη, πίστη και νόημα"],
      questions: ["Ποια ιδέα για μια γεμάτη ζωή με καθοδηγεί τώρα;", "Ποιες συναντήσεις άλλαξαν την κατεύθυνση της διαδρομής μου;", "Τι βλέπω μόνο εκ των υστέρων και τι μπορεί να μείνει ανοιχτό προς το παρόν;"],
      expectations: "Μια αφηγηματική διαδρομή με φιλοσοφικά ερωτήματα, χιουμοριστικές συζητήσεις και προσωπικές αναφορές. Η επίσημη περιγραφή αναφέρει έξι εικονογραφήσεις και 36 ερωτήσεις στοχασμού για τη ζωή του αναγνώστη. Είναι μυθιστόρημα: η αυτοβιογραφική έμπνευση δεν το μετατρέπει σε πλήρη πραγματολογική αφήγηση της ζωής του συγγραφέα.",
      readership: "Για αναγνώστες φιλοσοφικών ιστοριών κοντά στην καθημερινότητα που ενδιαφέρονται για τον προσανατολισμό, τις ανθρώπινες συναντήσεις και το νόημα.",
      motivation: "Ο εκδότης αναφέρει προσωπικά βιώματα, τις ισπανικές ρίζες του Benjamin, την πίστη του και πραγματικές συναντήσεις ως έμπνευση. Η βιογραφία συνδέει το βιβλίο με την επιθυμία να ανοίξει οπτικές και να δώσει ενθάρρυνση για την προσωπική διαδρομή του αναγνώστη.",
    },
  },
  ru: {
    "human-context": {
      description: [
        "HUMAN CONTEXT исследует разницу между тем, что мы видим в человеке, и выводами, которые из этого делаем. Резюме, оценки и первые впечатления дают информацию. Другой вопрос — отражают ли они возможности, уязвимость и условия жизни. Книга рассматривает, как эти фрагменты формируют наше представление о других.",
        "Её взгляд не ограничивается работой и рекрутингом. Он охватывает близость, представление о себе и чужие суждения, социальные категории и ответственность. Benjamin Trinidad Segura связывает эти темы с готовностью пересмотреть оценку. Вместо полного объяснения человека он спрашивает, что может отсутствовать в кажущемся однозначным описании.",
      ],
      themes: ["Восприятие, предубеждения и первые впечатления", "Образ себя и других, близость и уязвимость", "Категории, показатели и ответственность"],
      questions: ["Что я знаю об этом человеке, а что лишь предполагаю?", "Какие возможности остаются невидимыми в резюме или оценке?", "Что заставило бы меня пересмотреть первое впечатление?"],
      expectations: "Размышления о человеческом восприятии и границах упрощённых суждений в формате нон-фикшн. Издатель подчёркивает открытые вопросы и смену взгляда. Он не обещает тест личности или метод, который окончательно объясняет человека.",
      readership: "Для читателей, интересующихся представлениями о людях, социальными суждениями или рекрутингом и желающих пересмотреть привычные категории.",
      motivation: "Публичная биография связывает опыт Benjamin в рекрутинге с наблюдениями о развитии и человеческих возможностях. Издатель представляет эту книгу как приглашение пересмотреть привычные суждения и заметить человека за первым впечатлением.",
    },
    "human-enter-button": {
      description: [
        "HUMAN ENTER BUTTON начинается с повседневности среди форм, процессов и автоматизированных решений. Системы должны облегчать работу. Но их обслуживание порой занимает столько внимания, что исходная цель отходит на второй план. Книга исследует это напряжение между человеком, технологией и обществом, не приравнивая эффективность к прогрессу.",
        "Контекст задают бюрократия, цифровизация, искусственный интеллект и показатели. Через повседневные наблюдения, юмористические сценарии и личные размышления Benjamin Trinidad Segura спрашивает, как такие структуры влияют на мышление и совместную жизнь. Важно и то, кто принимает ответственность, когда правила или технические системы всё сильнее предопределяют решения.",
      ],
      themes: ["Бюрократия и самоподдерживающиеся процессы", "Цифровизация, ИИ и человеческая самостоятельность", "Эффективность, показатели и ответственность"],
      questions: ["Этот процесс помогает людям или главным образом поддерживает сам себя?", "Что теряется, когда показатель важнее человеческого контекста?", "Кто остаётся ответственным при автоматизации решения?"],
      expectations: "Издатель описывает 15 глав и 17 иллюстраций, соединяющих социальную критику, юмор и надежду. Книга приглашает задуматься о технологии и собственном мышлении. В центре — взгляд и ответственность, а не техническая инструкция по конкретному инструменту ИИ.",
      readership: "Для тех, кто хочет иначе взглянуть на работу, технологии и социальные правила, особенно если сам работает с процессами и показателями.",
      motivation: "Опубликованная биография говорит о стремлении Benjamin открывать новые взгляды и побуждать к самостоятельному мышлению. Описание книги связывает это с технологией на службе человека, а не с подстраиванием людей под существующие системы.",
    },
    "die-punkte-dazwischen": {
      description: [
        "Потеряв работу, мужчина отправляется в Испанию и ищет дистанцию и направление на Пути святого Иакова. Неожиданный поворот приводит его в Cañamero в Эстремадуре, где находятся корни его семьи. Прогулка и разделённый апельсин становятся частью начала истории, в которой встречи и разговоры меняют его взгляд на собственную жизнь.",
        "Философский роман с автобиографическими мотивами соединяет воспоминания и новые дружеские связи с вопросами об успехе, счастье, ответственности, вере и смысле. Он также рассматривает, как решения и кажущиеся независимыми события могут обнаружить связь лишь задним числом. История подходит к этим вопросам через жизненный путь, а не через отвлечённые тезисы.",
      ],
      themes: ["Жизненные пути, новые начала и семейные корни", "Встречи, дружба и принадлежность", "Успех, счастье, ответственность, вера и смысл"],
      questions: ["Какое представление о наполненной жизни ведёт меня сейчас?", "Какие встречи изменили направление моего пути?", "Что я вижу лишь задним числом, а что пока может остаться открытым?"],
      expectations: "Рассказ о путешествии с философскими вопросами, юмористическими разговорами и личными связями. Официальное описание упоминает шесть иллюстраций и 36 вопросов для размышления о собственной жизни. Это роман: автобиографическое вдохновение не делает его полным документальным рассказом об авторе.",
      readership: "Для читателей философских историй, близких к повседневности, которых интересуют поиск направления, человеческие встречи и вопросы смысла.",
      motivation: "Издатель называет источниками вдохновения личный опыт, испанские корни Benjamin, его веру и реальные встречи. Биография связывает книгу со стремлением открывать новые взгляды и поддерживать читателей на собственном пути.",
    },
  },
};

export function getBookEditorial(slug: string, locale: Locale): BookEditorial | undefined {
  return Object.hasOwn(bookEditorial[locale], slug) ? bookEditorial[locale][slug as PublishedBookSlug] : undefined;
}

/** Public essays verified on btshq.online; resolved again from the current public reader. */
export const bookWritingReferences: Record<PublishedBookSlug, readonly string[]> = {
  "human-context": ["ich-bin-mehr-als-mein-lebenslauf"],
  "human-enter-button": ["wenn-unternehmen-ki-nutzen-durfen-aber-bewerber-nicht"],
  "die-punkte-dazwischen": ["vielleicht-war-es-kein-verlust-vielleicht-war-es-eine-neue-richtung"],
};
