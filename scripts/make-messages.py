"""Generates messages/{en,fr,de,es,ja}.json. `ui` = interface strings; `content` = project copy keyed by the English text."""
import json, os, sys

ROOT = sys.argv[1]

UI_KEYS = ["about", "email", "gallery", "list", "languageName", "languageMobile", "DOMESTICS", "SOLUTIONS", "EXPLORATION",
           "backToTop", "aboutTagline", "aboutText", "portfolioDownload", "cvDownload", "skipToProjects", "projectsLabel",
           "galleryLabel", "copyEmail", "chooseLanguage", "aboutTitle", "galleryTitle", "notFound", "notFoundTitle", "openMenu", "closeMenu", "backHome"]

UI = {
 "en": ["ABOUT", "EMAIL", "GALLERY", "LIST", "ENGLISH", "LANGUAGE", "DOMESTICS", "SOLUTIONS", "EXPLORATION",
        "BACK TO TOP", "Industrial Designer based in Toronto", "I work through experimentation. Problem solving. Questioning.",
        "Portfolio Download", "CV Download", "Skip to projects", "Projects", "Gallery", "Copy email address", "Choose language",
        "About", "Gallery", "page\nnot found", "Page not found", "Open menu", "Close menu", "back to the home page"],
 "fr": ["À PROPOS", "E-MAIL", "GALERIE", "LISTE", "FRANÇAIS", "LANGUE", "DOMESTIQUES", "SOLUTIONS", "EXPLORATION",
        "RETOUR EN HAUT", "Designer industriel basé à Toronto", "Je travaille par l’expérimentation. Résoudre des problèmes. Questionner.",
        "Télécharger le portfolio", "Télécharger le CV", "Aller aux projets", "Projets", "Galerie", "Copier l’adresse e-mail", "Choisir la langue",
        "À propos", "Galerie", "page\nintrouvable", "Page introuvable", "Ouvrir le menu", "Fermer le menu", "retour à l’accueil"],
 "de": ["ÜBER MICH", "E-MAIL", "GALERIE", "LISTE", "DEUTSCH", "SPRACHE", "WOHNEN", "LÖSUNGEN", "EXPLORATION",
        "NACH OBEN", "Industriedesigner in Toronto", "Ich arbeite durch Experimentieren. Probleme lösen. Hinterfragen.",
        "Portfolio herunterladen", "Lebenslauf herunterladen", "Zu den Projekten", "Projekte", "Galerie", "E-Mail-Adresse kopieren", "Sprache wählen",
        "Über mich", "Galerie", "Seite\nnicht gefunden", "Seite nicht gefunden", "Menü öffnen", "Menü schließen", "zurück zur Startseite"],
 "es": ["SOBRE MÍ", "CORREO", "GALERÍA", "LISTA", "ESPAÑOL", "IDIOMA", "DOMÉSTICOS", "SOLUCIONES", "EXPLORACIÓN",
        "VOLVER ARRIBA", "Diseñador industrial con sede en Toronto", "Trabajo a través de la experimentación. Resolver problemas. Cuestionar.",
        "Descargar portafolio", "Descargar CV", "Ir a los proyectos", "Proyectos", "Galería", "Copiar correo electrónico", "Elegir idioma",
        "Sobre mí", "Galería", "página\nno encontrada", "Página no encontrada", "Abrir menú", "Cerrar menú", "volver a la página de inicio"],
 "ja": ["プロフィール", "メール", "ギャラリー", "リスト", "日本語", "言語", "暮らし", "ソリューション", "探求",
        "トップへ戻る", "トロントを拠点とするインダストリアルデザイナー", "実験を通して制作する。問題を解決する。問い続ける。",
        "ポートフォリオをダウンロード", "履歴書をダウンロード", "プロジェクトへ移動", "プロジェクト", "ギャラリー", "メールアドレスをコピー", "言語を選択",
        "プロフィール", "ギャラリー", "ページが\n見つかりません", "ページが見つかりません", "メニューを開く", "メニューを閉じる", "ホームページに戻る"],
}

# English → [fr, de, es, ja]
C = {
 "ORIGINS": ["ORIGINES", "URSPRUNG", "ORÍGENES", "原点"],
 "PROCESS": ["PROCESSUS", "PROZESS", "PROCESO", "プロセス"],
 "MECHANISM": ["MÉCANISME", "MECHANISMUS", "MECANISMO", "機構"],
 "FINAL": ["RÉSULTAT", "ERGEBNIS", "RESULTADO", "完成"],
 "DEFINING SCOPE": ["DÉFINIR LE CADRE", "UMFANG DEFINIEREN", "DEFINIR EL ALCANCE", "範囲の定義"],
 "DEFINING TYPOLOGY": ["DÉFINIR LA TYPOLOGIE", "TYPOLOGIE DEFINIEREN", "DEFINIR LA TIPOLOGÍA", "類型の定義"],
 "APPROACH": ["APPROCHE", "ANSATZ", "ENFOQUE", "アプローチ"],
 "FRAME": ["STRUCTURE", "RAHMEN", "ESTRUCTURA", "フレーム"],
 "TOOLS": ["OUTILS", "WERKZEUGE", "HERRAMIENTAS", "ツール"],
 "FABRICATION": ["FABRICATION", "FERTIGUNG", "FABRICACIÓN", "製作"],
 "AFFORDANCES": ["AFFORDANCES", "AFFORDANZEN", "AFFORDANCES", "アフォーダンス"],
 "REFERENCE": ["RÉFÉRENCE", "REFERENZ", "REFERENCIA", "参照"],
 "TESTING": ["ESSAIS", "TESTS", "PRUEBAS", "テスト"],
 "MOCKUPS/IDEATION": ["MAQUETTES/IDÉATION", "MOCKUPS/IDEENFINDUNG", "MAQUETAS/IDEACIÓN", "モックアップ／アイデア"],

 "Presented @ ICFF New York 2026": [
  "Présentée @ ICFF New York 2026", "Präsentiert @ ICFF New York 2026", "Presentada @ ICFF New York 2026", "ICFF New York 2026にて発表"],
 "Watching herons scavenge from fish markets inspired a lamp to mimic their profile and action.": [
  "Observer des hérons fouiller les marchés aux poissons m’a inspiré une lampe qui imite leur silhouette et leurs gestes.",
  "Reiher, die auf Fischmärkten nach Futter suchen, inspirierten eine Leuchte, die ihre Silhouette und Bewegung nachahmt.",
  "Ver a las garzas rebuscar en los mercados de pescado inspiró una lámpara que imita su perfil y su movimiento.",
  "魚市場で餌をあさるサギの姿から、その輪郭と動きを模したランプが生まれた。"],
 "The guiding problem was the development of a hinge that hides the point of articulation without compromising the visual integrity of the object": [
  "Le défi central était de concevoir une charnière qui dissimule le point d’articulation sans compromettre l’intégrité visuelle de l’objet",
  "Die zentrale Aufgabe war ein Gelenk, das den Drehpunkt verbirgt, ohne die visuelle Integrität des Objekts zu beeinträchtigen",
  "El problema central fue desarrollar una bisagra que oculte el punto de articulación sin comprometer la integridad visual del objeto",
  "課題の核心は、オブジェクトの視覚的な完成度を損なうことなく、可動部を隠すヒンジを開発することだった"],
 "The object is my reaction to a fabled mid-century paradise. The final product evokes this sedative nostalgia through ubiquitous MCM design language, hardwood glow, and form to ground it as unmistakably surf.": [
  "L’objet est ma réponse à un paradis mid-century devenu légende. Le résultat évoque cette nostalgie apaisante par le langage omniprésent du design MCM, l’éclat du bois massif et une forme qui l’ancre résolument dans l’univers du surf.",
  "Das Objekt ist meine Antwort auf ein sagenumwobenes Mid-Century-Paradies. Das Ergebnis weckt diese beruhigende Nostalgie durch die allgegenwärtige MCM-Formensprache, den Glanz von Massivholz und eine Form, die es unverkennbar im Surfen verortet.",
  "El objeto es mi reacción a un legendario paraíso de mediados de siglo. El resultado evoca esa nostalgia sedante a través del omnipresente lenguaje de diseño MCM, el brillo de la madera maciza y una forma que lo ancla inconfundiblemente en el surf.",
  "このオブジェクトは、伝説となったミッドセンチュリーの楽園への私なりの応答である。完成品は、普遍的なMCMのデザイン言語、無垢材の艶、そしてまぎれもなくサーフを感じさせるフォルムによって、その穏やかなノスタルジーを呼び起こす。"],
 "Finding a moulded plywood seat on the side of the road, I was inspired to take it and reimagine where the lifecycle of an object ends. I took the opportunity to explore the forms and manufacturing processes of iconic 20th century furniture design.": [
  "En trouvant une assise en contreplaqué moulé au bord de la route, j’ai eu envie de la récupérer et de repenser l’endroit où s’arrête le cycle de vie d’un objet. J’en ai profité pour explorer les formes et les procédés de fabrication du mobilier emblématique du XXe siècle.",
  "Ein Sitz aus Formsperrholz am Straßenrand inspirierte mich, ihn mitzunehmen und neu zu denken, wo der Lebenszyklus eines Objekts endet. Dabei erkundete ich die Formen und Herstellungsverfahren ikonischer Möbel des 20. Jahrhunderts.",
  "Al encontrar un asiento de contrachapado moldeado al borde de la carretera, me inspiré para llevármelo y replantear dónde termina el ciclo de vida de un objeto. Aproveché para explorar las formas y los procesos de fabricación del mobiliario icónico del siglo XX.",
  "道端で見つけた成形合板の座面をきっかけに、それを持ち帰り、モノのライフサイクルがどこで終わるのかを考え直した。この機会に、20世紀を代表する家具デザインのフォルムと製造工程を探求した。"],
 "The object explores the necessity of control within the design process. How much of an object should be predetermined, and how can we let materials and processes dictate its form?\n\nDisassembling a retired painter’s ladder allowed me to question this, by fusing the object’s uncontrollable patina with the intentionality of a designer.": [
  "L’objet interroge la nécessité du contrôle dans le processus de design. Quelle part d’un objet doit être prédéterminée, et comment laisser les matériaux et les procédés dicter sa forme ?\n\nDémonter une vieille échelle de peintre m’a permis de questionner cela, en mêlant la patine incontrôlable de l’objet à l’intention du designer.",
  "Das Objekt untersucht, wie viel Kontrolle der Gestaltungsprozess braucht. Wie viel eines Objekts sollte vorbestimmt sein, und wie können Materialien und Prozesse seine Form bestimmen?\n\nDas Zerlegen einer ausgedienten Malerleiter erlaubte mir, dies zu hinterfragen, indem ich die unkontrollierbare Patina des Objekts mit der Absicht eines Gestalters verband.",
  "El objeto explora la necesidad del control dentro del proceso de diseño. ¿Cuánto de un objeto debería estar predeterminado, y cómo podemos dejar que los materiales y los procesos dicten su forma?\n\nDesmontar una vieja escalera de pintor me permitió cuestionarlo, fusionando la pátina incontrolable del objeto con la intención de un diseñador.",
  "このオブジェクトは、デザインプロセスにおけるコントロールの必要性を問う。モノはどこまであらかじめ決められるべきか。そして素材と工程にどこまで形を委ねられるのか。\n\n使い古された塗装用の脚立を解体することで、制御できない経年の風合いとデザイナーの意図を融合させ、この問いに向き合った。"],
 "Independent design project during 2026 internship with Teknion": [
  "Projet de design indépendant réalisé lors d’un stage chez Teknion en 2026",
  "Eigenständiges Designprojekt während eines Praktikums bei Teknion 2026",
  "Proyecto de diseño independiente durante unas prácticas en Teknion en 2026",
  "2026年Teknionでのインターンシップ中に取り組んだ個人デザインプロジェクト"],
 "Brief:\n“Develop a jig for us to better measure comfort during prototyping for new seating products”": [
  "Brief :\n« Développer un gabarit pour mieux mesurer le confort lors du prototypage de nouveaux sièges »",
  "Aufgabe:\n„Entwickle eine Vorrichtung, mit der wir den Komfort beim Prototyping neuer Sitzmöbel besser messen können“",
  "Encargo:\n«Desarrollar una plantilla que nos permita medir mejor el confort durante el prototipado de nuevos asientos»",
  "課題：\n「新しいシーティング製品のプロトタイピングで、座り心地をより正確に測るための治具を開発すること」"],
 "To start off, I determined the most necessary physical attributes designers would need to manipulate when prototyping a seating product.": [
  "Pour commencer, j’ai défini les attributs physiques que les designers ont le plus besoin d’ajuster lors du prototypage d’un siège.",
  "Zunächst bestimmte ich die wichtigsten physischen Eigenschaften, die Designer beim Prototyping eines Sitzmöbels verändern müssen.",
  "Para empezar, determiné los atributos físicos más necesarios que los diseñadores tendrían que ajustar al prototipar un asiento.",
  "まず、シーティング製品のプロトタイピングでデザイナーが調整する必要のある、最も重要な物理的要素を洗い出した。"],
 "This list very quickly ballooned past my project’s 4 month scope, so I pushed pause and narrowed my scope through selected constraints.": [
  "Cette liste a très vite dépassé le cadre de quatre mois du projet ; j’ai donc fait une pause et resserré le périmètre à l’aide de contraintes choisies.",
  "Diese Liste sprengte sehr schnell den viermonatigen Rahmen meines Projekts, also hielt ich inne und grenzte den Umfang durch gezielte Einschränkungen ein.",
  "Esta lista superó muy rápido el alcance de cuatro meses de mi proyecto, así que hice una pausa y acoté el alcance mediante restricciones seleccionadas.",
  "このリストはすぐに4か月というプロジェクトの範囲を超えてしまったため、一度立ち止まり、条件を絞り込んで範囲を狭めた。"],
 "My first constraint narrowed the scope of the seating-jig to a single typology: conference seating\n\nIts variety in styles and prevalence in modern office environments provided a valuable case study for this project.": [
  "Ma première contrainte a limité le gabarit à une seule typologie : le siège de conférence\n\nSa variété de styles et sa présence dans les bureaux d’aujourd’hui en ont fait une étude de cas précieuse pour ce projet.",
  "Meine erste Einschränkung begrenzte die Sitzvorrichtung auf eine einzige Typologie: Konferenzstühle\n\nIhre stilistische Vielfalt und ihre Verbreitung in modernen Büros machten sie zu einer wertvollen Fallstudie für dieses Projekt.",
  "Mi primera restricción limitó la plantilla a una sola tipología: la silla de conferencias\n\nSu variedad de estilos y su presencia en las oficinas actuales la convirtieron en un caso de estudio valioso para este proyecto.",
  "最初の条件として、治具の対象を一つの類型、すなわち会議用チェアに絞った。\n\nその多様なスタイルと現代のオフィスでの普及度は、このプロジェクトにとって貴重なケーススタディとなった。"],
 "By breaking down conference seating to its most fundamental movements, I set a list of universal movements the seating-jig must afford. These affordances would be baked into the frame.\n\nI could then design additive tools to go atop the frame and help with finer adjustment.": [
  "En décomposant le siège de conférence en ses mouvements les plus fondamentaux, j’ai établi une liste de mouvements universels que le gabarit devait permettre. Ces affordances seraient intégrées à la structure.\n\nJe pouvais ensuite concevoir des outils additionnels à fixer sur la structure pour affiner les réglages.",
  "Indem ich Konferenzstühle auf ihre grundlegendsten Bewegungen herunterbrach, legte ich eine Liste universeller Bewegungen fest, die die Vorrichtung ermöglichen muss. Diese Affordanzen sollten fest im Rahmen verankert sein.\n\nAnschließend konnte ich zusätzliche Werkzeuge entwerfen, die auf den Rahmen gesetzt werden und feinere Einstellungen erlauben.",
  "Al descomponer la silla de conferencias en sus movimientos más fundamentales, establecí una lista de movimientos universales que la plantilla debía permitir. Estas affordances quedarían integradas en la estructura.\n\nDespués pude diseñar herramientas adicionales que se colocan sobre la estructura y ayudan a un ajuste más fino.",
  "会議用チェアを最も基本的な動きに分解し、治具が備えるべき普遍的な動きのリストを定めた。これらのアフォーダンスはフレームに組み込む。\n\nそのうえで、フレームの上に取り付けて微調整を助ける追加ツールをデザインした。"],
 "Breaking the greater issue into manageable categories allowed me to better specify and solve for factors that influence comfort across conference seating.": [
  "Découper le problème global en catégories maîtrisables m’a permis de mieux définir et résoudre les facteurs qui influencent le confort des sièges de conférence.",
  "Das übergeordnete Problem in überschaubare Kategorien zu zerlegen, half mir, die Faktoren, die den Komfort von Konferenzstühlen beeinflussen, genauer zu bestimmen und zu lösen.",
  "Dividir el problema general en categorías manejables me permitió especificar y resolver mejor los factores que influyen en el confort de las sillas de conferencias.",
  "大きな課題を扱いやすいカテゴリーに分けたことで、会議用チェアの座り心地に影響する要因をより明確にし、解決することができた。"],
 "This decomposition allowed me to create a product that properly addresses necessary affordances while, providing users freedom to manipulate it for their specific needs.": [
  "Cette décomposition m’a permis de créer un produit qui répond aux affordances nécessaires tout en laissant aux utilisateurs la liberté de l’adapter à leurs besoins.",
  "Diese Zerlegung ermöglichte ein Produkt, das die nötigen Affordanzen erfüllt und den Nutzern zugleich die Freiheit lässt, es an ihre eigenen Bedürfnisse anzupassen.",
  "Esta descomposición me permitió crear un producto que atiende las affordances necesarias y, al mismo tiempo, da a los usuarios libertad para adaptarlo a sus necesidades.",
  "この分解により、必要なアフォーダンスを満たしながら、ユーザーが自分の目的に合わせて自由に調整できる製品をつくることができた。"],
 "Design of an adaptable cycling cleat to be worn over everyday footwear.\n\nBrief:\n“Design a product which solves an everyday issue using a recycled material”": [
  "Conception d’une cale de vélo adaptable à porter sur des chaussures du quotidien.\n\nBrief :\n« Concevoir un produit qui résout un problème du quotidien à l’aide d’un matériau recyclé »",
  "Entwurf einer anpassbaren Fahrradplatte, die über Alltagsschuhen getragen wird.\n\nAufgabe:\n„Gestalte ein Produkt, das ein Alltagsproblem mit einem recycelten Material löst“",
  "Diseño de una cala de ciclismo adaptable para usar sobre el calzado cotidiano.\n\nEncargo:\n«Diseñar un producto que resuelva un problema cotidiano con un material reciclado»",
  "普段の靴の上から装着できる、調整可能なサイクリング用クリートのデザイン。\n\n課題：\n「リサイクル素材を使って日常の問題を解決する製品をデザインすること」"],
 "As a cyclist, I choose to ride with clipless pedals for the increased connection, power, and confidence they provide.\n\nProblem: Clipless pedals require specialized footwear.\n\nIn order to combat this, I sought to develop a product that allows commuters to access clipless pedals without the need for specialized footwear.": [
  "En tant que cycliste, je roule avec des pédales automatiques pour la connexion, la puissance et l’assurance qu’elles procurent.\n\nProblème : les pédales automatiques exigent des chaussures spécifiques.\n\nPour y remédier, j’ai cherché à développer un produit qui permet aux cyclistes urbains d’utiliser des pédales automatiques sans chaussures spécifiques.",
  "Als Radfahrer fahre ich mit Klickpedalen, weil sie mehr Verbindung, Kraft und Sicherheit bieten.\n\nProblem: Klickpedale erfordern spezielle Schuhe.\n\nUm das zu ändern, wollte ich ein Produkt entwickeln, mit dem Pendler Klickpedale ohne spezielle Schuhe nutzen können.",
  "Como ciclista, uso pedales automáticos por la conexión, la potencia y la confianza que ofrecen.\n\nProblema: los pedales automáticos requieren calzado específico.\n\nPara resolverlo, busqué desarrollar un producto que permita a quienes se desplazan en bici usar pedales automáticos sin necesidad de calzado específico.",
  "サイクリストとして、私はつながり、パワー、安心感を得られるビンディングペダルを使っている。\n\n問題：ビンディングペダルには専用のシューズが必要。\n\nこれを解決するため、専用シューズなしで通勤者がビンディングペダルを使える製品の開発を目指した。"],
 "From my time growing up in the Rocky Mountains, my first instinct pointed to a “microspike” or “crampon” style construction. Compact, lightweight, and able to be formed over any footwear.\n\nIf these tools can be trusted for mountaineering, how can we adapt them to cycling?": [
  "Ayant grandi dans les Rocheuses, mon premier réflexe s’est tourné vers une construction de type « microspike » ou « crampon ». Compacte, légère et capable d’épouser n’importe quelle chaussure.\n\nSi l’on peut se fier à ces outils en alpinisme, comment les adapter au vélo ?",
  "Da ich in den Rocky Mountains aufgewachsen bin, dachte ich zuerst an eine Konstruktion nach Art von „Microspikes“ oder „Steigeisen“. Kompakt, leicht und an jeden Schuh anpassbar.\n\nWenn man sich beim Bergsteigen auf diese Werkzeuge verlassen kann, wie lassen sie sich auf das Radfahren übertragen?",
  "Por haber crecido en las Montañas Rocosas, mi primer instinto apuntó a una construcción tipo «microspike» o «crampón». Compacta, ligera y capaz de adaptarse a cualquier calzado.\n\nSi se puede confiar en estas herramientas para el alpinismo, ¿cómo podemos adaptarlas al ciclismo?",
  "ロッキー山脈で育った経験から、最初に思い浮かんだのは「マイクロスパイク」や「アイゼン」のような構造だった。コンパクトで軽く、どんな靴にもフィットする。\n\n登山で頼りにされる道具なら、サイクリングにどう応用できるだろうか。"],
 "Turns out: firehoses have an expiration date.\nThe rubberized weave afforded a strong and durable material and allowed me to divert waste from landfills.": [
  "Il s’avère que les lances à incendie ont une date de péremption.\nLeur tissage caoutchouté offre un matériau solide et durable, et m’a permis de détourner des déchets des décharges.",
  "Wie sich zeigt: Feuerwehrschläuche haben ein Ablaufdatum.\nDas gummierte Gewebe lieferte ein starkes, langlebiges Material und half, Abfall von Deponien fernzuhalten.",
  "Resulta que las mangueras contra incendios tienen fecha de caducidad.\nSu tejido engomado ofreció un material resistente y duradero, y me permitió desviar residuos de los vertederos.",
  "実は、消防ホースには使用期限がある。\nゴム引きの織物は強く耐久性のある素材となり、埋め立てられるはずの廃棄物を活かすことができた。"],
 "Disassembling a worn out cycling cleat better informed necessary affordances": [
  "Démonter une cale de vélo usée m’a éclairé sur les affordances nécessaires",
  "Das Zerlegen einer abgenutzten Fahrradplatte zeigte, welche Affordanzen nötig sind",
  "Desmontar una cala de ciclismo desgastada me ayudó a entender las affordances necesarias",
  "使い古したサイクリング用クリートを分解し、必要なアフォーダンスを把握した"],
 "Using these learnings, I developed a skin using 3D modelling and a last, translating the form into kraft paper to mimic folding pattern for the final material": [
  "À partir de ces apprentissages, j’ai développé une enveloppe grâce à la modélisation 3D et à une forme de chaussure, en transposant le volume en papier kraft pour reproduire le motif de pliage du matériau final",
  "Mit diesen Erkenntnissen entwickelte ich mithilfe von 3D-Modellierung und eines Leistens eine Hülle und übertrug die Form in Kraftpapier, um das Faltmuster des finalen Materials nachzubilden",
  "Con estos aprendizajes desarrollé una envoltura mediante modelado 3D y una horma, trasladando la forma a papel kraft para imitar el patrón de plegado del material final",
  "この学びをもとに、3Dモデリングと靴型を使ってスキンを開発し、そのフォルムをクラフト紙に落とし込んで最終素材の折りパターンを再現した"],
 "Final prototype on-foot": [
  "Prototype final porté", "Finaler Prototyp am Fuß", "Prototipo final puesto", "最終プロトタイプの着用"],
 "Proposed redesign to OCAD University’s student portal as part of: Intro to UX/UI": [
  "Proposition de refonte du portail étudiant de l’Université OCAD, dans le cadre du cours : Intro to UX/UI",
  "Vorschlag für eine Neugestaltung des Studierendenportals der OCAD University im Rahmen von: Intro to UX/UI",
  "Propuesta de rediseño del portal estudiantil de OCAD University dentro del curso: Intro to UX/UI",
  "授業「Intro to UX/UI」の一環として提案した、OCAD大学の学生ポータルのリデザイン"],
 "The official OCADU opening page feels cluttered by an overabundance of options and a seeming lack of hierarchy.": [
  "La page d’accueil officielle d’OCADU paraît encombrée par une surabondance d’options et une apparente absence de hiérarchie.",
  "Die offizielle Startseite von OCADU wirkt durch zu viele Optionen und eine scheinbar fehlende Hierarchie überladen.",
  "La página de inicio oficial de OCADU se siente saturada por un exceso de opciones y una aparente falta de jerarquía.",
  "OCADUの公式トップページは、選択肢が多すぎるうえに階層が見えにくく、雑然とした印象を与える。"],
 "Wireframes block out the noise, allowing for better identification of specific flaws in the app’s structure.": [
  "Les wireframes éliminent le bruit et permettent de mieux repérer les défauts précis de la structure de l’application.",
  "Wireframes blenden das Rauschen aus und machen konkrete Schwächen in der Struktur der App besser erkennbar.",
  "Los wireframes eliminan el ruido y permiten identificar mejor los fallos concretos de la estructura de la app.",
  "ワイヤーフレームはノイズを取り除き、アプリ構造の具体的な欠点を見つけやすくする。"],
 "I then looked to the pinnacle of communicative infrastructure: Metro Signage. Drawing on their success allowed me to create a highly intuitive user experience.": [
  "Je me suis ensuite tourné vers le sommet de l’infrastructure communicante : la signalétique du métro. M’inspirer de sa réussite m’a permis de créer une expérience utilisateur très intuitive.",
  "Dann wandte ich mich dem Gipfel kommunikativer Infrastruktur zu: der U-Bahn-Beschilderung. Ihr Erfolg half mir, ein äußerst intuitives Nutzererlebnis zu schaffen.",
  "Después me fijé en la cumbre de la infraestructura comunicativa: la señalética del metro. Inspirarme en su éxito me permitió crear una experiencia de usuario muy intuitiva.",
  "次に、情報を伝えるインフラの頂点である地下鉄のサインに目を向けた。その成功に学ぶことで、極めて直感的なユーザー体験をつくることができた。"],
 "Collapsible tape dispenser with @subjectobject_to": [
  "Dévidoir de ruban adhésif pliable avec @subjectobject_to",
  "Zusammenklappbarer Klebebandabroller mit @subjectobject_to",
  "Dispensador de cinta plegable con @subjectobject_to",
  "@subjectobject_to と制作した折りたたみ式テープディスペンサー"],
 "Miscellaneous Castings. Aluminium and bronze": [
  "Fontes diverses. Aluminium et bronze", "Verschiedene Gussstücke. Aluminium und Bronze",
  "Fundiciones diversas. Aluminio y bronce", "さまざまな鋳造品。アルミニウムとブロンズ"],
}

LOCALES = ["en", "fr", "de", "es", "ja"]
os.makedirs(os.path.join(ROOT, "messages"), exist_ok=True)
for i, loc in enumerate(LOCALES):
    ui = dict(zip(UI_KEYS, UI[loc]))
    assert len(UI[loc]) == len(UI_KEYS), loc
    # List of [english, translation] pairs: next-intl forbids "." in object keys, and captions contain full stops.
    content = [] if loc == "en" else [[k, v[i - 1]] for k, v in C.items()]
    data = {"ui": ui, "content": content}
    with open(os.path.join(ROOT, "messages", f"{loc}.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
print("wrote", LOCALES, "content keys:", len(C))
