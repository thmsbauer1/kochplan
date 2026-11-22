/* naehrwerte.js – ungefähre Kalorien für den Kochplan
   Werte je 100 g (roh bzw. wie gekauft), gerundet nach gängigen Nährwerttabellen (BLS/USDA).
   Felder: k = kcal je 100 g, e = Eiweiß in g je 100 g, st = Gramm je Stück/Dose/Bund/Scheibe/Zehe (essbarer Anteil, Dosen abgetropft),
           el = Gramm je Esslöffel, y = Garfaktor (trockene Ware nimmt beim Kochen Wasser auf: 100 g Reis → 260 g gekocht).
   Das Ergebnis ist eine Einschätzung (etwa ±15 %), keine exakte Nährwertangabe. */
window.NAEHRWERTE = {
  "risottoreis":{k:350,y:2.8,e:7},"champignons":{k:22,e:3},"blumenkohl":{k:25,st:600,e:2},"garam masala":{k:300,el:6,e:12},
  "cashewkerne":{k:580,e:18},"sojasprossen":{k:30,e:3},"gochujang":{k:200,el:20,e:4},"sesamöl":{k:884,el:10,e:0},
  "speisestärke":{k:350,el:10,e:0.3},"pak choi":{k:13,st:250,e:1.5},"ananas in stücken":{k:60,st:340,e:0.4},"tomatenmark":{k:80,el:15,e:4},
  "reisessig":{k:20,el:15,e:0},"udon-nudeln":{k:140,e:4},"spitzkohl":{k:25,e:1.4},"aubergine":{k:24,st:300,e:1},
  "getrocknete aprikosen":{k:240,e:3.4},"ras el hanout":{k:300,el:6,e:10},"grüne oliven":{k:145,e:1.3},
  "avocado":{k:160,st:150,e:2},"babyspinat":{k:23,e:2.9},"baguette":{k:260,st:250,e:8.5},"balsamico":{k:90,el:15,e:0.5},
  "basilikum":{k:23,st:20,e:3},"basmatireis":{k:350,y:2.6,e:8},"berglinsen":{k:330,y:2.4,e:24},"brokkoli":{k:34,st:400,e:3.5},
  "bulgur":{k:340,y:2.5,e:12},"cherrytomaten":{k:20,e:1},"chiliflocken":{k:0,e:0},"ciabatta":{k:260,st:300,e:9},
  "couscous":{k:360,y:2.5,e:12},"currypulver":{k:325,el:6,e:13},"dill":{k:43,st:20,e:3.5},"edamame":{k:120,e:11},
  "eier":{k:140,st:55,e:13},"ei":{k:140,st:55,e:13},"eisbergsalat":{k:14,st:500,e:1},"erbsen":{k:80,e:6},"erdnussbutter":{k:600,el:15,e:25},
  "feta":{k:270,e:17},"fladenbrot":{k:260,st:400,e:9},"frischkäse light":{k:160,e:10},"frischkäse":{k:250,e:6},"frühlingszwiebeln":{k:32,st:100,e:2},
  "garnelen":{k:70,e:18},"gehackte tomaten":{k:22,st:400,e:1.2},"gelbe currypaste":{k:110,el:15,e:2},"rote currypaste":{k:110,el:15,e:2},
  "gemüsebrühe":{k:2,e:0.1},"geriebener käse":{k:360,e:27},"gnocchi":{k:160,e:4},"griechischer joghurt":{k:120,e:5},
  "gurke":{k:12,st:400,e:0.6},"gyros-gewürz":{k:300,el:6,e:10},"halloumi":{k:320,e:21},"hokkaido-kürbis":{k:50,st:1000,e:1.5},
  "honig":{k:304,el:20,e:0.3},"hähnchenbrust":{k:105,e:23},"ingwer":{k:80,st:20,e:1.8},"kabeljaufilet":{k:77,e:18},
  "karotten":{k:36,st:80,e:0.9},"kartoffeln festkochend":{k:72,e:2},"kartoffeln":{k:72,e:2},"kichererbsen":{k:120,st:240,e:7},
  "kidneybohnen":{k:110,st:250,e:8},"knoblauch":{k:140,st:4,e:6},"kokosmilch":{k:180,st:400,e:2},"kokosmilch light":{k:75,st:400,e:1},"koriander":{k:23,st:20,e:2},
  "kreuzkümmel":{k:375,el:6,e:18},"kurkuma":{k:350,el:6,e:8},"kürbiskerne":{k:560,e:30},"lachsfilet":{k:200,e:20},
  "lauch":{k:30,st:250,e:1.5},"limette":{k:30,st:40,e:0.7},"zitrone":{k:35,st:40,e:0.7},"magerquark":{k:67,e:12},"mais":{k:80,st:285,e:3},
  "mehl":{k:350,e:10},"mie-nudeln":{k:360,y:2.3,e:11},"milch":{k:50,e:3.4},"minze":{k:45,st:20,e:3.8},"mozzarella":{k:250,st:125,e:18},
  "naturjoghurt":{k:65,e:3.5},"olivenöl":{k:884,el:10,e:0},"öl":{k:884,el:10,e:0},"paella-reis":{k:350,y:3,e:7},"panko":{k:380,e:10},
  "paprika rot":{k:35,st:160,e:1},"paprika gelb":{k:30,st:160,e:1},"paprika":{k:32,st:160,e:1},"paprikapulver":{k:300,el:6,e:14},
  "parmesan":{k:400,e:32},"petersilie":{k:50,st:30,e:3},"pinienkerne":{k:680,e:14},"putenbrust":{k:105,e:24},"quinoa":{k:360,y:2.7,e:14},
  "ricotta":{k:150,e:9},"romanasalat":{k:17,st:300,e:1.2},"rote linsen":{k:340,y:2.5,e:24},"rote zwiebel":{k:40,st:100,e:1.2},
  "rotkohl":{k:30,e:1.5},"rucola":{k:25,e:2.6},"safran":{k:0,e:0},"salz":{k:0,e:0},"salz, pfeffer":{k:0,e:0},"pfeffer":{k:0,e:0},
  "schmand":{k:240,e:2.5},"schnittlauch":{k:30,st:25,e:3.6},"schwarze bohnen":{k:130,st:240,e:8},"seelachsfilet":{k:80,e:18},
  "senf":{k:90,el:15,e:6},"sesam":{k:570,el:8,e:18},"sojasauce":{k:55,el:15,e:8},"stangensellerie":{k:16,st:60,e:0.7},
  "suppennudeln":{k:360,y:2.3,e:12},"sushireis oder basmati":{k:350,y:2.4,e:7},"süßkartoffeln":{k:86,st:300,e:1.6},
  "thunfisch im eigenen saft":{k:110,st:150,e:26},"tofu natur":{k:125,e:15},"tofu":{k:125,e:15},"vollkornpasta":{k:350,y:2.3,e:13},
  "vollkornspaghetti":{k:350,y:2.3,e:13},"vollkorntoast":{k:250,st:30,e:9},"weizen-tortillas":{k:300,st:60,e:8},
  "weiße bohnen":{k:110,st:250,e:7},"zucchini":{k:20,st:250,e:1.5},"zuckerschoten":{k:42,e:3},"zwiebel":{k:40,st:100,e:1.2}
};
/* Für eigene Rezepte: grobe Werte nach Stichwort, wenn die Zutat nicht in der Liste steht */
window.NAEHRWERTE_REGELN = [
  [/olivenöl|rapsöl|\böl\b/i,{k:884,el:10,e:0}],[/butter/i,{k:740,el:12,e:0.7}],[/sahne/i,{k:300,e:2.4}],[/crème fraîche|creme fraiche/i,{k:290,e:2.5}],
  [/parmesan|pecorino/i,{k:400,e:32}],[/käse|gouda|emmentaler|cheddar/i,{k:360,e:25}],[/mozzarella/i,{k:250,st:125,e:18}],
  [/quark/i,{k:70,e:12}],[/joghurt/i,{k:65,e:4}],[/milch/i,{k:50,e:3.4}],[/\beier?\b/i,{k:140,st:55,e:13}],
  [/spaghetti|nudel|pasta|penne|fusilli|tagliatelle|lasagne/i,{k:355,y:2.3,e:12}],[/reis/i,{k:350,y:2.6,e:7}],
  [/linsen/i,{k:335,y:2.4,e:24}],[/couscous|bulgur|quinoa|hirse/i,{k:355,y:2.5,e:12}],[/haferflocken/i,{k:370,e:13}],
  [/kichererbsen|bohnen/i,{k:115,st:240,e:7.5}],[/kartoffel/i,{k:72,e:2}],[/süßkartoffel/i,{k:86,st:300,e:1.6}],
  [/brot|brötchen|toast|baguette|ciabatta|tortilla|wrap/i,{k:260,st:60,e:9}],[/mehl/i,{k:350,e:10}],[/zucker/i,{k:400,el:15,e:0}],
  [/honig|sirup/i,{k:310,el:20,e:0.3}],[/nüsse|nuss|mandeln|kerne|cashew/i,{k:600,e:18}],[/erdnussbutter|tahin/i,{k:600,el:15,e:25}],
  [/lachs/i,{k:200,e:20}],[/thunfisch/i,{k:110,st:150,e:26}],[/garnele|shrimp|scampi/i,{k:70,e:18}],[/fisch|kabeljau|seelachs|forelle|dorade/i,{k:85,e:18}],
  [/hähnchen|haehnchen|huhn|pute|geflügel/i,{k:110,e:23}],[/hackfleisch|hack/i,{k:250,e:20}],[/rind/i,{k:150,e:21}],[/schwein/i,{k:180,e:21}],
  [/schinken/i,{k:120,e:20}],[/speck|bacon/i,{k:400,e:13}],[/wurst/i,{k:280,e:13}],[/tofu/i,{k:125,e:15}],
  [/kokosmilch light/i,{k:75,st:400,e:1}],[/kokosmilch/i,{k:180,st:400,e:2}],[/tomaten.*dose|passierte|gehackte tomaten/i,{k:22,st:400,e:1.2}],[/avocado/i,{k:160,st:150,e:2}],
  [/salz|pfeffer|gewürz|kräuter|zimt|chili|curry|paprikapulver|safran/i,{k:0,e:0}],[/brühe|fond/i,{k:2,e:0.1}],[/wasser/i,{k:0,e:0}]
];
