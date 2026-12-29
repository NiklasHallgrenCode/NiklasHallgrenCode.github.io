/* The theory: five official areas, one idea per lesson. All text the reader sees is Swedish.
   Wording follows Trafikförordningen, Vägmärkesförordningen and Förordningen om vägtrafikdefinitioner.
   Text markup: **bold**, [link](#hash). Block types: p, h, ul, ol, key (the rule), why, tip (memory hook), trap, table, signs, scene, fig, tool.
   words = [term, definition]: the glossary (Begrepp), also used as flashcards. */
(() => {
  const AREAS = [
    { id: 'rules', sv: 'Trafikregler', blurb: 'Vem som ska väja, hur fort du får köra och var du får stanna.' },
    { id: 'safety', sv: 'Trafiksäkerhet', blurb: 'Hastighet, avstånd, mörker och halka, och vad du gör när något går fel.' },
    { id: 'car', sv: 'Fordonskännedom och manövrering', blurb: 'Kontroller, koppling och växlar, däck, varningslampor, last, försäkring och besiktning.' },
    { id: 'env', sv: 'Miljö', blurb: 'Vad bilen släpper ut och hur du kör sparsamt.' },
    { id: 'you', sv: 'Personliga förutsättningar', blurb: 'Alkohol, trötthet, uppmärksamhet, attityd och vad som händer om du bryter mot reglerna.' }
  ];

  const LESSONS = [
    /* ---------- Trafikregler ---------- */
    { id: 'r-basics', area: 'rules', sv: 'Grundregler och anvisningar',
      core: 'Polisman först, sedan trafiksignal, sedan vägmärken, sist de allmänna trafikreglerna.',
      body: [
        ['p', 'När två anvisningar säger olika saker följer du den som står högst upp här.'],
        ['ol', ['Tecken av en polisman eller någon annan som har rätt att dirigera trafiken.', 'Trafiksignal med fast rött, gult eller grönt ljus. Den gäller före märkena för väjningsplikt och stopplikt.', 'Vägmärken och vägmarkeringar.', 'Allmänna trafikregler, till exempel högerregeln.']],
        ['p', 'Exempel: signalen visar grönt och under den sitter märket för väjningsplikt. Då följer du signalen. Om den slocknar eller blinkar gult gäller märket igen.'],
        ['h', 'Tre skyldigheter som alltid gäller'],
        ['ul', ['Visa den omsorg och varsamhet som situationen kräver, så att du undviker olyckor.', 'Visa särskild hänsyn mot barn, äldre, skolpatruller och personer med funktionsnedsättning.', 'Hindra eller stör inte andra i onödan. Det är också förbjudet att köra överdrivet långsamt eller bromsa plötsligt utan giltigt skäl.']],
        ['key', 'Ordet förkörsrätt finns inte i trafikreglerna. De säger bara vem som har **väjningsplikt**, alltså vem som ska väja.'],
        ['why', 'Den som tänker ”de ska väja för mig” slutar titta. Den som tänker ”de ska väja, men gör de det?” är beredd att bromsa.'],
        ['h', 'De här ska du alltid släppa fram'],
        ['ul', ['Utryckningsfordon med blåljus och siren: lämna fri väg.', 'Tåg, och i regel även spårvagnar: lämna fri väg.', 'Grupper av barn med en ledare, begravningsföljen, militärkolonner och andra processioner: kör inte igenom dem.']]
      ],
      words: [
        ['trafikant', 'Den som färdas eller uppehåller sig på en väg, eller i ett fordon på väg eller i terräng.'],
        ['väjningsplikt', 'Skyldighet att låta andra passera först. Visa tydligt att du tänker väja genom att i god tid sänka hastigheten eller stanna.'],
        ['anvisning', 'Det du ska följa enligt vägmärken, vägmarkeringar, trafiksignaler eller tecken av en polisman.'],
        ['utryckningsfordon', 'Fordon med blåljus och siren, till exempel polisbil, brandbil och ambulans.']] },

    { id: 'r-signs', area: 'rules', sv: 'Vägmärken',
      core: 'Formen och färgen visar vad märket vill, redan innan du ser symbolen.',
      body: [
        ['table', { head: ['Så ser det ut', 'Typ av märke', 'Det betyder'], rows: [
          ['Gul triangel med röd bård', 'Varningsmärke', 'Se upp'],
          ['Gul cirkel med röd bård', 'Förbudsmärke', 'Du får inte'],
          ['Blå cirkel', 'Påbudsmärke', 'Du ska'],
          ['Blå eller grön rektangel', 'Anvisningsmärke', 'Här gäller eller börjar något särskilt'],
          ['En helt egen form', 'Väjningspliktsmärke', 'Vem som ska väja']] }],
        ['signs', 'A15 C31 D3 E19 B1 B2 B4'],
        ['why', 'Märkena för väjningsplikt, stopplikt och huvudled har former som inget annat märke har. Därför känner du igen dem även bakifrån och när de är täckta av snö.'],
        ['h', 'Hur långt gäller ett märke?'],
        ['ul', ['Ett **förbud** gäller från märket till nästa korsning med en annan väg. Utfarter från fastigheter, parkeringsplatser och bensinstationer räknas inte som korsningar.', 'En **hastighetsbegränsning** gäller även efter korsningen, tills ett märke visar en ny hastighet.', '**Förbud mot omkörning** gäller fram till slutmärket.', 'Ett **områdesmärke** gäller på alla gator i området, fram till märket för slut på område.', 'Ett märke som sitter över ett körfält gäller bara det körfältet.']],
        ['h', 'Tilläggstavlor'],
        ['signs', 'T6 T1 T2 T11 T15'],
        ['tip', 'Tider på en tilläggstavla: **svarta** siffror = vardagar, men inte dagen före en sön- eller helgdag. Siffror **(inom parentes)** = vardag före sön- och helgdag. **Röda** siffror = sön- och helgdagar. En vanlig vecka betyder det måndag–fredag, lördag och söndag.'],
        ['h', 'Vägvisarnas färger'],
        ['signs', 'F-blue F-green F-white F-yellow F-brown F-orange'],
        ['p', 'Alla vägmärken, vägmarkeringar och signaler finns under [Vägmärken](#signs). Där kan du också öva på dem.']
      ],
      words: [
        ['varningsmärke', 'Varnar för en fara längre fram. Gul triangel med röd bård.'],
        ['förbudsmärke', 'Anger ett förbud eller en begränsning, till exempel högsta tillåtna hastighet. Oftast gul cirkel med röd bård.'],
        ['påbudsmärke', 'Anger vad du ska göra, till exempel åt vilket håll du ska köra. Blå cirkel.'],
        ['anvisningsmärke', 'Upplyser om vad som gäller på en viss plats, väg eller vägsträcka, till exempel motorväg eller parkering.'],
        ['tilläggstavla', 'Tavla under ett vägmärke med kompletterande anvisningar, till exempel tid, avstånd eller riktning.'],
        ['vardag', 'Alla dagar utom söndagar och helgdagar. Lördagen är alltså en vardag, närmare bestämt vardag före sön- och helgdag.'],
        ['enskild väg', 'Väg som varken staten eller kommunen ansvarar för. Ägaren får ofta bestämma om motordrivna fordon får köra där.']] },

    { id: 'r-markings', area: 'rules', sv: 'Vägmarkeringar',
      core: 'Ju längre streck och ju kortare mellanrum, desto farligare är det att korsa linjen.',
      body: [
        ['signs', 'M1 M3 M8 M10'],
        ['ul', ['**Korta streck, långa mellanrum** (mittlinje eller körfältslinje): du får korsa linjen när det kan ske utan fara.', '**Långa streck, korta mellanrum** (varningslinje): linjen är olämplig att korsa, till exempel för att sikten är dålig eller för att en heldragen linje kommer.', '**Heldragen linje:** du får inte korsa den med något hjul.', '**Två linjer bredvid varandra:** den som är närmast dig gäller för dig.']],
        ['key', 'Du får korsa en heldragen linje bara i några få fall, och då med särskild försiktighet: för att passera ett hinder, när utrymmet i en korsning inte räcker eller för att köra till eller från en fastighet.'],
        ['h', 'Linjer där du ska stanna eller väja'],
        ['signs', 'M13 M14 M18'],
        ['ul', ['**Stopplinje:** stanna vid den när du har stopplikt eller rött ljus.', '**Väjningslinje:** trianglar tvärs över vägen, ofta kallade hajtänder. Passera dem inte när du behöver väja.', '**Målad triangel:** du kommer snart att få väjningsplikt eller stopplikt.']],
        ['h', 'Pilar och spärrområden'],
        ['signs', 'M19 M20 M9'],
        ['p', 'Körfältspilar visar vilket körfält som är lämpligt i nästa korsning. Är körfältet avgränsat med heldragen linje måste du köra som pilen visar, även om du har ändrat dig.'],
        ['h', 'Gula linjer vid kanten'],
        ['signs', 'M21 M22 M23'],
        ['tip', 'Heldragen gul linje = du får varken stanna eller parkera. Streckad gul linje = du får inte parkera. Samma logik som i mitten av vägen: heldraget är strängast.']
      ],
      words: [
        ['heldragen linje', 'Linje som du inte får korsa med något hjul, utom i några få undantagsfall.'],
        ['varningslinje', 'Långa streck med korta mellanrum. Linjen är olämplig att korsa, eller så kommer snart en heldragen linje.'],
        ['mittlinje', 'Skiljer körfält för trafik i motsatta riktningar.'],
        ['körfältslinje', 'Skiljer körfält för trafik i samma riktning.'],
        ['kantlinje', 'Visar körbanans yttre gräns.'],
        ['stopplinje', 'Bred linje där du ska stanna vid stopplikt eller rött ljus.'],
        ['väjningslinje', 'Rad med trianglar (hajtänder) som du inte bör passera när du väjer.'],
        ['spärrområde', 'Område med snedställda streck och heldragen linje runt om. Du får inte köra eller stanna där.'],
        ['körfält', 'Längsgående del av körbanan som är markerad med linjer, eller som är bred nog för en rad bilar.'],
        ['körbana', 'Den del av vägen som är avsedd för fordon. Cykelbana och vägren räknas inte dit.'],
        ['vägren', 'Del av vägen för fordon som varken är körbana eller cykelbana. Den ligger utanför kantlinjen.']] },

    { id: 'r-lights', area: 'rules', sv: 'Trafiksignaler och tecken av polisman',
      core: 'Gult betyder stanna, inte gasa.',
      body: [
        ['signs', 'S1 S2 S3 S4 S5'],
        ['ul', ['**Rött:** stanna vid stopplinjen.', '**Rött och gult:** stanna fortfarande, men gör dig redo att köra.', '**Grönt:** kör, om du kan komma igenom hela korsningen. När du svänger ska du släppa fram mötande trafik och väja för gående och cyklande.', '**Gult:** stanna. Fortsätt bara om du är så nära att det skulle vara farligt att stanna.', '**Blinkande gult eller släckt signal:** signalen reglerar inte trafiken. Följ vägmärkena. Finns det inga märken gäller högerregeln.']],
        ['p', '**Grön pil** betyder att du får köra i pilens riktning, även om en annan signal visar rött.'],
        ['h', 'Körfältssignaler'],
        ['signs', 'S6 S7 S8'],
        ['h', 'Två röda ljus som blinkar växelvis'],
        ['signs', 'S9'],
        ['p', 'Stanna alltid. Signalen finns bland annat vid plankorsningar, öppningsbara broar, färjelägen och utryckningsstationer.'],
        ['h', 'När en polisman dirigerar trafiken'],
        ['signs', 'P1 P2 P4'],
        ['tip', 'Se polismannens kropp som en vägg. Ser du bröstet eller ryggen: stanna. Kommer du från sidan, längs armarna: kör.'],
        ['p', 'Polismannens tecken gäller före allt annat. Om polismannen vinkar fram dig mot rött ljus så kör du.']
      ],
      words: [
        ['trafiksignal', 'Ljussignal som reglerar trafiken. Fast sken gäller före märkena för väjningsplikt och stopplikt.'],
        ['körfältssignal', 'Signal över ett körfält. Grön pil: körfältet får användas. Gul pil: byt körfält. Rött kryss: körfältet är stängt.'],
        ['växelvis blinkande rött ljus', 'Två röda ljus som blinkar i tur och ordning. Du ska stanna, till exempel vid en plankorsning eller en öppningsbar bro.']] },

    { id: 'r-priority', area: 'rules', sv: 'Väjningsregler',
      core: 'Inga vägmärken? Väj för trafik från höger. Finns det märken är det de som gäller.',
      body: [
        ['table', { head: ['Du möter', 'Regel', 'Det här gör du'], rows: [
          ['Inga märken, eller varning för vägkorsning (märke A28)', 'Högerregeln', 'Väjer för fordon från höger'],
          ['Triangel med spetsen nedåt, väjningslinje', 'Väjningsplikt', 'Väjer för fordon från båda hållen på den korsande vägen'],
          ['Åttkantigt rött märke', 'Stopplikt', 'Stannar helt och väjer sedan'],
          ['Gul fyrkant som står på spetsen', 'Huvudled', 'Trafiken på anslutande vägar väjer för dig, fram till slutmärket'],
          ['Du kör ut från en fastighet, parkeringsplats, bensinstation, stig eller cykelgata', 'Utfartsregeln', 'Väjer för alla'],
          ['Du ska svänga till vänster', 'Svängningsregeln', 'Släpper fram mötande trafik']] }],
        ['signs', 'A28 B1 B2 B4 B5 A29'],
        ['scene', 'right1'],
        ['scene', 'left'],
        ['scene', 'exit'],
        ['key', 'Visa tydligt att du tänker väja: sänk hastigheten i god tid eller stanna. Kör vidare först när det kan ske utan fara och utan att du hindrar någon.'],
        ['trap', 'Högerregeln gäller också på parkeringsplatser och i T-korsningar. Kör du rakt fram på en gata utan märken ska du ändå väja för en bil från en liten sidogata till höger.'],
        ['p', 'Kommer det bilar från alla fyra håll till en korsning med högerregeln ska alla väja för någon. Då säger reglerna inte vem som ska köra först. Sök ögonkontakt och kom överens.'],
        ['why', 'En väg kan ha väjningsplikt på alla anslutande vägar utan att vara huvudled. Den är huvudled bara om den är utmärkt med den gula fyrkanten, och då är det också förbjudet att parkera.']
      ],
      words: [
        ['högerregeln', 'När två fordons kurser skär varandra ska du väja för det fordon som kommer från höger, om inget annat gäller.'],
        ['stopplikt', 'Skyldighet att stanna helt vid stopplinjen, eller precis före den korsande vägen, och sedan väja.'],
        ['huvudled', 'Väg där trafiken på anslutande vägar har väjningsplikt eller stopplikt. Det är förbjudet att parkera på den.'],
        ['utfartsregeln', 'Du ska väja när du kör ut från till exempel en fastighet, parkeringsplats, bensinstation, gågata eller cykelgata.'],
        ['svängningsregeln', 'När du svänger får du inte hindra mötande trafik eller trafiken på den väg du kör in på.']] },

    { id: 'r-round', area: 'rules', sv: 'Cirkulationsplats',
      core: 'Väj för alla fordon som redan är i cirkulationsplatsen. Blinka höger innan du kör ut.',
      body: [
        ['scene', 'round'],
        ['ol', ['Sänk farten i god tid och välj körfält. Märken och pilar bestämmer. Finns det inga väljer du höger körfält för att köra åt höger eller rakt fram, och vänster körfält för att köra åt vänster eller vända.', 'Väj för gående på övergångsstället och se upp för cyklister innan du kör in.', 'Väj för alla fordon i cirkulationsplatsen. De kommer från vänster.', 'Kör in när det finns en lucka, utan att någon behöver bromsa.', 'När du har passerat utfarten före din: titta i spegeln, blinka höger och kontrollera döda vinkeln.', 'Kör ut med låg hastighet och släpp fram gående och cyklande.']],
        ['signs', 'A30 D3 B1'],
        ['tip', 'In: titta åt vänster. Ut: blinka höger, titta åt höger.'],
        ['p', 'Du ska ge tecken när du kör ut och när du byter körfält. Många blinkar också vänster på väg in när de ska till vänster. Det hjälper dem som väntar.'],
        ['trap', 'Säg inte rondell när du menar hela platsen. **Rondellen** är bara den runda ytan i mitten. Det du kör i heter **cirkulationsplats**.']
      ],
      words: [
        ['cirkulationsplats', 'Plats utmärkt med vägmärke där du kör motsols runt en rondell och väjer för fordon som redan är där.'],
        ['rondell', 'Den runda ytan i mitten av en cirkulationsplats.']] },

    { id: 'r-crossings', area: 'rules', sv: 'Övergångsställe, cykelpassage och cykelöverfart',
      core: 'Du väjer vid obevakade övergångsställen och vid cykelöverfarter. Vid en cykelpassage väjer cyklisten, men du ska ändå anpassa hastigheten.',
      body: [
        ['table', { head: ['Plats', 'Så känner du igen den', 'Vem väjer?'], rows: [
          ['Obevakat övergångsställe', 'Vita streck och blått märke, ingen trafiksignal', '**Du**, för den som har gått ut eller just ska gå ut'],
          ['Bevakat övergångsställe', 'Vita streck och trafiksignal', 'Signalen bestämmer, men den som redan har gått ut ska få gå klart'],
          ['Cykelöverfart', 'Vita rutor, väjningslinje och blått märke med cykel', '**Du**, för den som cyklar på den eller just ska cykla ut'],
          ['Cykelpassage', 'Bara vita rutor', '**Cyklisten.** Du anpassar hastigheten']] }],
        ['signs', 'B3 B8 M15 M16'],
        ['scene', 'bike'],
        ['key', 'När du har svängt i en korsning eller kör ut ur en cirkulationsplats ska du köra med låg hastighet och släppa fram både gående och cyklande, även vid en cykelpassage.'],
        ['ul', ['Sänk farten innan du ser någon. Du ska kunna stanna för den som kliver ut.', 'Kör aldrig om strax före eller på ett obevakat övergångsställe, en obevakad cykelpassage eller en cykelöverfart. Bilen framför kan ha stannat för någon som du inte ser.', 'Stanna inte på ett övergångsställe. Är det kö framför dig väntar du före det.', 'Den som leder sin cykel räknas som gående.']],
        ['tip', 'Hajtänderna pekar mot den som ska väja. Pekar de mot dig vid de vita rutorna är det en cykelöverfart, och då är det du som väjer.']
      ],
      words: [
        ['övergångsställe', 'Del av vägen där gående ska korsa körbanan. Visas med vägmarkering eller vägmärke.'],
        ['bevakat övergångsställe', 'Övergångsställe där trafiken regleras med trafiksignaler eller av en polisman.'],
        ['obevakat övergångsställe', 'Övergångsställe utan trafiksignal och polisman. Du har väjningsplikt mot den som har gått ut eller just ska gå ut.'],
        ['cykelpassage', 'Plats med vita rutor där cyklande korsar körbanan. Är den obevakad har cyklisten väjningsplikt, men du ska anpassa hastigheten.'],
        ['cykelöverfart', 'Plats med vita rutor, väjningslinje och vägmärke där du har väjningsplikt mot cyklande och förare av moped klass II.']] },

    { id: 'r-transit', area: 'rules', sv: 'Buss, spårvagn och utryckningsfordon',
      core: 'Släpp ut bussen där gränsen är högst 50. Lämna fri väg för spårvagnar och utryckningsfordon.',
      body: [
        ['h', 'Buss'],
        ['scene', 'bus'],
        ['ul', ['**Högst 50 km/h:** när en buss blinkar för att lämna hållplatsen ska du sakta ner, och stanna om det behövs.', '**Över 50 km/h:** bussen får vänta. Se ändå upp för den som springer till eller från bussen.', 'Du får inte köra i ett körfält för fordon i linjetrafik (busskörfält). Du får inte heller stanna där.']],
        ['signs', 'D10 E22'],
        ['h', 'Spårvagn'],
        ['ul', ['I regel ska du lämna fri väg för spårvagnar. De kan inte styra undan och behöver lång sträcka för att stanna.', 'Kör om en spårvagn till **höger**. Till vänster bara om skenorna ligger för nära högerkanten eller på en enkelriktad väg.', 'Har en spårvagn eller buss stannat vid en hållplats utan refug? Ska du köra förbi till höger måste du stanna och släppa fram dem som kliver på och av.']],
        ['signs', 'A37'],
        ['h', 'Utryckningsfordon'],
        ['ul', ['Blåljus och siren: lämna fri väg. Sakta ner, håll åt höger, blinka och stanna om det behövs.', 'Välj en plats där de kommer förbi. Inte mitt i en korsning och inte strax före ett backkrön.', 'Utsätt ingen annan för fara för att lämna plats.', 'Det kan komma fler. Titta en gång till innan du kör vidare.']]
      ],
      words: [
        ['fordon i linjetrafik', 'Bussar och andra fordon som kör passagerare på en bestämd linje efter tidtabell.'],
        ['refug', 'Upphöjd yta i vägen som skiljer trafiken åt, eller där gående och passagerare kan stå säkert.'],
        ['lämna fri väg', 'Att släppa fram någon helt, och stanna om det behövs. Gäller utryckningsfordon, tåg och i regel spårvagnar.']] },

    { id: 'r-rail', area: 'rules', sv: 'Plankorsning',
      core: 'Kör ut på spåret först när du vet att du kan komma över hela vägen.',
      body: [
        ['signs', 'A35 A35b A36 A38 A39 S9'],
        ['ol', ['Sänk farten vid varningsmärket. Avståndsmärkena räknar ner: tre streck, två, ett.', 'Titta och lyssna åt båda hållen, även när det finns bommar och ljussignal.', 'Stanna om ljussignalen blinkar rött, om en ljudsignal hörs, om bommarna rör sig eller om ett tåg närmar sig.', 'Är det kö på andra sidan? Vänta före spåret tills hela bilen får plats.', 'Kör över på låg växel och växla inte på spåret.', 'När tåget har passerat: vänta tills ljussignalen slocknar. Det kan komma ett tåg till.']],
        ['key', 'Kör aldrig ut mot rött ljus, ljudsignal eller en bom som rör sig. Ett tåg behöver mycket lång sträcka för att stanna och kan inte styra undan.'],
        ['h', 'Om det går fel'],
        ['signs', 'E35'],
        ['ul', ['**Du är instängd mellan bommarna:** kör vidare, rakt igenom bommen.', '**Bilen stannar på spåret:** se till att alla kommer ut och bort från spåret. Ring sedan 112.']],
        ['p', 'Du får inte stanna i en plankorsning och inte parkera närmare än **30 meter** från den. Det är också förbjudet att köra om strax före eller i en plankorsning, om den inte har bommar eller vanliga trafiksignaler.'],
        ['tip', 'Nytt från den 5 januari 2027: varningsmärket visar ett spår med bom i stället för en grind. På bommens baksida kommer det gröna märket Kör genom bommen. De gamla märkena får sitta kvar till 2041, så lär dig båda.']
      ],
      words: [
        ['plankorsning', 'Korsning i samma plan mellan en väg och en järnväg, eller en spårväg på särskild banvall.'],
        ['kryssmärke', 'Märket som står precis före en korsning med järnväg eller spårväg. Där väntar du när ett tåg kommer.'],
        ['bom', 'Fälls ner över vägen när ett tåg kommer. Är du instängd mellan bommarna kör du igenom.']] },

    { id: 'r-speed', area: 'rules', sv: 'Hastighetsregler',
      core: 'Hastighetsgränsen är ett tak. Du ska alltid kunna stanna på den del av vägen som du ser framför dig.',
      body: [
        ['table', { head: ['Var', 'Högsta tillåtna hastighet om inget märke visar något annat'], rows: [
          ['Inom tättbebyggt område', '**50** km/h, men kommunen kan bestämma 30 eller 40'],
          ['Utanför tättbebyggt område (bashastighet)', '**70** km/h'],
          ['Motorväg', '**110** km/h'],
          ['Cykelgata', '**30** km/h'],
          ['Gågata och gångfartsområde', 'Gångfart']] }],
        ['p', 'Vägmärken kan tillåta 80, 90, 100 eller 110 på andra vägar och upp till 120 på vissa motorvägar.'],
        ['signs', 'C31 C32 E5 E6 E11 E13'],
        ['h', 'Vissa fordon har egna gränser'],
        ['table', { head: ['Fordon', 'Högst'], rows: [
          ['Personbil med släpvagn', '**80** km/h'],
          ['Tung lastbil', '90 på motorväg och motortrafikled, annars 80'],
          ['Tung buss', '100 om alla har plats med bilbälte, annars 90'],
          ['Moped klass I (EU-moped)', '45'],
          ['A-traktor', '30'],
          ['Bil som bogserar en annan bil', '30']] }],
        ['h', 'När du måste sänka hastigheten extra'],
        ['ul', ['**Dålig sikt:** mörker, dimma, bländning, skarpa kurvor och backkrön.', '**Människor nära:** tättbebyggt område, övergångsställen, barn, en buss eller spårvagn som har stannat.', '**Dåligt grepp eller trångt:** halka, smal väg, vägarbete, en olycksplats eller djur på vägen.']],
        ['tip', 'Tre ord täcker hela listan: **sikt, människor, grepp.** Är du osäker på något av dem lättar du på gasen.'],
        ['trap', 'Det är också förbjudet att köra överdrivet långsamt utan giltigt skäl. Det lockar andra till farliga omkörningar.']
      ],
      words: [
        ['bashastighet', 'Högsta tillåtna hastighet utanför tättbebyggt område när inget annat är utmärkt: 70 km/h.'],
        ['tättbebyggt område', 'Område som är utmärkt med vägmärke. Där är högsta tillåtna hastighet 50 km/h om inget annat är utmärkt.'],
        ['gångfart', 'Samma hastighet som en gående.'],
        ['backkrön', 'Toppen av en backe, där du inte ser vad som finns på andra sidan.']] },

    { id: 'r-lanes', area: 'rules', sv: 'Placering, körfält och svängar',
      core: 'Spegel, blinkers, döda vinkeln. Byt sedan.',
      body: [
        ['ul', ['Kör i körfältet längst till höger. Där gränsen är **högst 70** och det finns minst två markerade körfält i din riktning får du välja det som passar bäst för din fortsatta färd.', '**Högersväng:** håll så nära körbanans högra kant som möjligt. **Vänstersväng:** håll så nära körbanans mitt som möjligt, eller nära vänstra kanten på en enkelriktad väg.', 'Avsluta varje sväng på höger sida av vägen du kör in på.', 'Placera dig i god tid. Då ser andra vart du ska.']],
        ['h', 'Byta körfält'],
        ['fig', 'blind'],
        ['ol', ['Titta i inre backspegeln och sedan i sidospegeln.', 'Blinka.', 'Titta över axeln. En hel bil får plats i döda vinkeln.', 'Byt körfält mjukt, utan att någon behöver bromsa.', 'Stäng av blinkersen.']],
        ['key', 'Ge tecken med körriktningsvisaren när du ska starta från vägkanten, vända, svänga, byta körfält eller flytta dig tydligt i sidled. Tecknet visar vad du vill göra. Det ger dig aldrig rätt att göra det.'],
        ['h', 'När två körfält blir ett'],
        ['signs', 'E15 A5'],
        ['p', '**Sammanvävning:** ingen har väjningsplikt. Alla anpassar sig till varandra, ungefär som tänderna i ett blixtlås. **Ditt körfält tar slut och du måste korsa en körfältslinje:** då är det du som byter körfält, och du väntar på en lucka. Vill någon annan in i ditt körfält ska du anpassa farten så att det går lätt.'],
        ['h', 'Vända och backa'],
        ['p', 'Du får vända eller backa bara om det kan ske utan fara och utan att du hindrar någon. På motorväg och motortrafikled är det alltid förbjudet. Är sikten dålig ber du någon stå utanför och dirigera dig.'],
        ['signs', 'C25 C26 D1 D2 E16'],
        ['p', 'Vägrenen är till för cyklister, mopeder och långsamma fordon. Du får använda den tillfälligt för att släppa förbi andra, men inte om kantlinjen är heldragen.']
      ],
      words: [
        ['döda vinkeln', 'Området snett bakom och bredvid bilen som du inte ser i speglarna.'],
        ['körriktningsvisare', 'Lampor som visar åt vilket håll du tänker svänga eller flytta bilen. Kallas till vardags blinkers.'],
        ['körfältsbyte', 'Att flytta bilen från ett körfält till ett annat. Det får bara ske utan fara och utan onödigt hinder för andra.'],
        ['sammanvävning', 'Två körfält eller körbanor löper samman till ett. Alla förare ska anpassa sig till varandra.']] },

    { id: 'r-overtake', area: 'rules', sv: 'Möte och omkörning',
      core: 'Du måste aldrig köra om. Undrar du om utrymmet räcker, då räcker det inte.',
      body: [
        ['h', 'Möte'],
        ['scene', 'narrow'],
        ['key', 'Den som har hindret på sin sida ska stanna om det behövs för att den mötande ska komma förbi. Märkena B6 och B7 kan ändra på det.'],
        ['signs', 'B6 B7'],
        ['h', 'Innan du kör om'],
        ['ol', ['Är det tillåtet här?', 'Är vägen fri tillräckligt långt fram, och finns det plats att köra in igen?', 'Har någon bakom dig börjat köra om dig, eller blinkar bilen framför vänster?', 'Spegel, blinkers, döda vinkeln. Byt körfält i god tid, kör förbi snabbt och håll stort avstånd i sidled.', 'Kör in igen när du ser hela fronten på den andra bilen i inre backspegeln.']],
        ['h', 'Förbjudet att köra om'],
        ['ul', ['Strax före eller i en **vägkorsning**. Undantag: trafiken regleras med trafiksignaler eller av en polisman, de som kör på den korsande vägen har väjningsplikt eller stopplikt, eller du kör om till höger.', 'Vid ett **backkrön** eller i en **kurva** där sikten är skymd, om du måste använda körfältet för mötande trafik.', 'Strax före eller på ett obevakat **övergångsställe**, en obevakad **cykelpassage** eller en **cykelöverfart**.', 'Strax före eller i en **plankorsning**, om den inte har bommar eller vanliga trafiksignaler.', 'Från märket **förbud mot omkörning** till slutmärket.']],
        ['signs', 'C27 C28'],
        ['p', 'Tvåhjuliga fordon utan sidvagn får du köra om även vid korsningar, backkrön och plankorsningar. Men aldrig strax före eller på ett obevakat övergångsställe, en obevakad cykelpassage eller en cykelöverfart.'],
        ['h', 'Till vänster eller till höger?'],
        ['p', 'Kör om till vänster. Kör om till höger bara när fordonet framför svänger vänster eller tydligt förbereder det. I tät kö i alla körfält räknas det inte som omkörning att köra förbi till höger.'],
        ['h', 'När någon kör om dig'],
        ['p', 'Håll åt höger och **öka inte farten**. Sakta ner om det behövs för att den andra ska komma förbi.'],
        ['why', 'Två bilar som möts i 90 km/h närmar sig varandra med 50 meter i sekunden. Och den som kör 100 i stället för 90 i en mil tjänar bara ungefär 40 sekunder.']
      ],
      words: [
        ['möte', 'När två fordon som kör åt olika håll passerar varandra.'],
        ['omkörning', 'När du kör förbi ett fordon som färdas åt samma håll. I tät kö i alla körfält räknas det inte som omkörning.'],
        ['skymd sikt', 'När du inte ser tillräckligt långt fram, till exempel vid ett backkrön, i en kurva eller bakom en häck.']] },

    { id: 'r-parking', area: 'rules', sv: 'Stannande och parkering',
      core: '10 meter vid övergångsställen och korsningar, 20 före en busshållplats, 30 från en plankorsning.',
      body: [
        ['p', 'Att **stanna** är att stå stilla för att någon ska kliva på eller av, eller för att lasta och lossa. Att **parkera** är att stå stilla av någon annan anledning än trafiken eller en fara, även om du sitter kvar i bilen med motorn i gång.'],
        ['fig', 'parking'],
        ['h', 'Förbjudet att stanna och parkera'],
        ['ul', ['På eller inom **10 m före** ett övergångsställe, en cykelpassage, en cykelöverfart eller en korsande cykelbana eller gångbana.', 'I en vägkorsning eller inom **10 m** från den korsande körbanans närmaste ytterkant.', 'Vid en busshållplats: **20 m före till 5 m efter** märket, om ingen markering visar något annat. Du får släppa av och på passagerare om du inte hindrar busstrafiken.', 'Där det är mindre än **3 m** mellan bilen och en heldragen linje.', 'Vid backkrön eller kurvor med skymd sikt, i tunnlar och vägportar, i cirkulationsplatser, körfält för fordon i linjetrafik, cykelfält och spärrområden, i plankorsningar och där du skymmer ett vägmärke eller en trafiksignal.']],
        ['h', 'Förbjudet att parkera'],
        ['ul', ['Inom **30 m** från en plankorsning.', 'På en huvudled.', 'Framför infarten till en fastighet.', 'Bredvid ett annat fordon som står vid körbanans kant.', 'På en mötesplats som är utmärkt med vägmärke.']],
        ['tip', '**10–20–30.** Tio meter vid övergångsställen och korsningar, tjugo före busshållplatsen, trettio från järnvägen.'],
        ['h', 'När du får parkera'],
        ['ul', ['På höger sida i färdriktningen. På en enkelriktad väg också på vänster sida.', 'Högst **24 timmar** i följd på vardagar, utom vardag före sön- och helgdag, om inget annat är skyltat.', 'Med parkeringsskiva: ställ in den på närmast följande halvtimme. Kommer du 10.10 ställer du in 10.30. Kommer du 10.40 ställer du in 11.00.', 'I mörker på en väg utan belysning: ha parkeringsljuset tänt.']],
        ['signs', 'C35 C39 C38 E19 E20 E21 T16 T17 T24'],
        ['tip', 'Ett rött streck på blått = förbjudet att parkera. Ett rött kryss = förbjudet att stanna också.'],
        ['trap', 'Läs tilläggstavlorna uppifrån och ner, och kontrollera datum, tid och pilar. Svarta tider gäller inte på en lördag, men det gör tiderna inom parentes.']
      ],
      words: [
        ['stannande', 'Att stå stilla till exempel för att någon ska kliva på eller av, eller för att lasta och lossa.'],
        ['parkering', 'Att ställa upp fordonet av någon annan anledning än trafiken, en fara, på- och avstigning eller lastning. Gäller även om föraren sitter kvar.'],
        ['parkeringsskiva', 'P-skiva i vindrutan. Den ställs in på närmast följande halvtimme när du parkerar.'],
        ['datumparkering', 'På jämna datum får du inte parkera på sidan med jämna husnummer, på udda datum inte på sidan med udda husnummer.'],
        ['ändamålsplats', 'Plats där du bara får stanna eller parkera för det ändamål som står på märket, till exempel lastning.'],
        ['mötesplats', 'Utmärkt plats på en smal väg där fordon kan mötas. Det är förbjudet att parkera där.'],
        ['laddplats', 'Plats där bara fordon som kan laddas med el från en laddstolpe eller ett uttag får parkera.']] },

    { id: 'r-special', area: 'rules', sv: 'Motorväg, gågata, gångfartsområde och cykelgata',
      core: 'Vissa vägmärken slår på en hel uppsättning regler, som gäller fram till slutmärket.',
      body: [
        ['table', { head: ['Väg', 'Hastighet', 'Särskilda regler'], rows: [
          ['Motorväg', '110 om inget annat visas', 'Förbjudet att vända, backa och stanna. Inga gående, cyklister eller mopeder'],
          ['Motortrafikled', 'Enligt vägmärkena', 'Samma regler som på motorväg, men du kan möta trafik utan mitträcke emellan'],
          ['Gågata', 'Gångfart', 'Du får bara korsa gatan, eller köra dit med varor, boende, hotellgäster eller någon som är sjuk eller rörelsehindrad'],
          ['Gångfartsområde', 'Gångfart', 'Alla får köra här, men på de gåendes villkor'],
          ['Cykelgata', 'Högst 30', 'Du anpassar hastigheten till cykeltrafiken och har väjningsplikt när du kör in']] }],
        ['signs', 'E1 E3 E7 E9 E33'],
        ['key', 'På en gågata och i ett gångfartsområde har du väjningsplikt mot gående, och du får inte parkera om inget vägmärke visar en parkeringsplats. På en cykelgata får du bara parkera på särskilt anordnade parkeringsplatser.'],
        ['key', 'När du kör **ut** från en gågata, ett gångfartsområde eller en cykelgata har du väjningsplikt mot alla fordon.'],
        ['p', 'En gul vägvisare med röd bård leder till en enskild väg. Där kan ägaren bestämma vilka motordrivna fordon som får köra.'],
        ['p', 'Det är förbjudet att köra motordrivna fordon i terräng på barmark, och begränsat på snötäckt mark.'],
        ['tip', 'Märket för **gångfartsområde** har ett hus: där bor och leker människor. Märket för **gågata** visar bara gående: där hör bilar inte hemma.']
      ],
      words: [
        ['motorväg', 'Väg utmärkt med motorvägsmärket. Skilda körbanor, inga korsningar i samma plan och 110 km/h om inget annat är utmärkt.'],
        ['motortrafikled', 'Väg med samma trafikregler som en motorväg, men ofta med mötande trafik utan mitträcke.'],
        ['gågata', 'Gata för gående. Motordrivna fordon får bara korsa den eller köra dit i några få fall, och då i gångfart.'],
        ['gångfartsområde', 'Område där alla får köra, men i gångfart och med väjningsplikt mot gående.'],
        ['cykelgata', 'Gata där du anpassar hastigheten till cykeltrafiken. Högst 30 km/h, och väjningsplikt när du kör in.']] },

    { id: 'r-lamps', area: 'rules', sv: 'Belysning och signaler',
      core: 'Halvljus alltid. Helljus när du inte ser tillräckligt långt. Dimljus bara i dimma och kraftig nederbörd.',
      body: [
        ['table', { head: ['Ljus', 'Använd det', 'Men inte'], rows: [
          ['Halvljus', 'Alltid när du kör', ''],
          ['Varselljus', 'I stället för halvljus i klart dagsljus', 'I skymning, gryning, mörker eller dåligt väder'],
          ['Helljus', 'På mörka vägar', 'På väl upplysta vägar, nära bakom någon eller så att du bländar mötande'],
          ['Dimljus', 'I stället för halvljus i dimma och kraftig nederbörd', 'Tillsammans med halvljus'],
          ['Dimbakljus', 'I dimma och kraftig nederbörd', 'När det bländar dem som kör bakom dig'],
          ['Parkeringsljus', 'När du har parkerat på en mörk väg utan belysning', 'När du kör']] }],
        ['trap', 'Många bilar tänder bara ljuset fram i dagsljus. I regn, dimma och tunnlar är bilen då mörk bak. Slå själv om till halvljus.'],
        ['ul', ['**Signalhorn:** bara för att förebygga eller avvärja fara, och inte längre än nödvändigt. Inte för att hälsa, och inte för att du är arg.', '**Varningsblinkers:** när du har stannat på en farlig plats, eller för att varna dem bakom dig för en plötslig kö.', '**Blända ingen:** torka av strålkastarna på vintern, och sänk dem när bagageutrymmet är tungt lastat.']],
        ['tip', 'Kontrollampor på instrumentpanelen: **blå** = helljus, **grön** = halvljus eller blinkers, **gul** = dimbakljus.']
      ],
      words: [
        ['halvljus', 'Det vanliga ljuset när du kör. Det är riktat nedåt så att det inte bländar andra.'],
        ['helljus', 'Starkt ljus som lyser långt fram men bländar andra. Används på mörka vägar när du inte möter någon.'],
        ['varselljus', 'Ljus fram som gör att bilen syns i dagsljus. Lamporna bak är då ofta släckta.'],
        ['dimljus', 'Strålkastare fram med lågt och brett ljus. Får användas i stället för halvljus i dimma och kraftig nederbörd.'],
        ['dimbakljus', 'Starkt rött ljus bak. Får bara användas när sikten är mycket dålig, till exempel i dimma och kraftig nederbörd.'],
        ['varningsblinkers', 'Alla blinkers blinkar samtidigt för att varna andra.']] },

    /* ---------- Trafiksäkerhet ---------- */
    { id: 's-stop', area: 'safety', sv: 'Hastighet och stoppsträcka',
      core: 'Dubbel hastighet ger dubbel reaktionssträcka, men fyra gånger så lång bromssträcka.',
      body: [
        ['key', '**Stoppsträcka** = reaktionssträcka + bromssträcka.'],
        ['table', { head: ['Tumregel', 'I 50 km/h', 'I 90 km/h'], rows: [
          ['Reaktionssträcka på en sekund: hastigheten ÷ 10 × 3', '5 × 3 = **15 m**', '9 × 3 = **27 m**'],
          ['Bromssträcka på torr väg: (hastigheten ÷ 10)² × 0,4', '25 × 0,4 = **10 m**', '81 × 0,4 = **32 m**'],
          ['Stoppsträcka', '**25 m**', '**59 m**']] }],
        ['tool', 'stop'],
        ['p', 'Tumregeln räknar med att du är pigg och att vägen är torr och jämn. Trafikverket räknar med längre stoppsträckor: ungefär 17 m i 30 km/h och 35 m i 50 km/h.'],
        ['h', 'Det här gör stoppsträckan längre'],
        ['ul', ['**Reaktionssträckan:** högre hastighet, trötthet, alkohol, mobilen, överraskningar.', '**Bromssträckan:** högre hastighet, vått eller halt väglag, nedförsbacke, slitna däck, tung last.']],
        ['h', 'Vad hastigheten betyder i en krock'],
        ['ul', ['En gående som blir påkörd i 50 km/h löper fem gånger så stor risk att dö som i 30 km/h.', 'Att krocka i 90 km/h är som att falla från tionde våningen.', 'I 30 km/h stannar du på ungefär 17 m. I 50 km/h har du då knappt hunnit börja bromsa, och kör på hindret i nästan full fart.']],
        ['why', 'Tidsvinsten är liten. Den som kör 100 i stället för 90 i en mil tjänar bara ungefär 40 sekunder.']
      ],
      words: [
        ['stoppsträcka', 'Sträckan från att du upptäcker faran till att bilen står stilla. Reaktionssträcka + bromssträcka.'],
        ['reaktionssträcka', 'Sträckan du hinner köra från att du upptäcker faran till att du börjar bromsa.'],
        ['bromssträcka', 'Sträckan från att bilen börjar bromsa till att den står stilla.'],
        ['reaktionstid', 'Tiden från att du upptäcker något till att du reagerar. Ungefär en sekund om du är pigg och beredd.'],
        ['väglag', 'Hur vägytan är just nu, till exempel torr, våt, snöig eller isig.']] },

    { id: 's-gap', area: 'safety', sv: 'Avstånd, avsökning och riskbedömning',
      core: 'Minst tre sekunder till fordonet framför. Mer när det är vått, mörkt eller halt.',
      body: [
        ['p', 'Välj ut ett vägmärke eller en lyktstolpe. När fordonet framför passerar den räknar du ”ettusenett, ettusentvå, ettusentre”. Du ska inte komma fram dit innan du har räknat klart.'],
        ['table', { head: ['Hastighet', 'Tre sekunder motsvarar'], rows: [['30 km/h', '25 m'], ['50 km/h', '42 m'], ['70 km/h', '58 m'], ['90 km/h', '75 m'], ['110 km/h', '92 m']] }],
        ['p', 'Trafikreglerna anger inget mått. De säger att avståndet ska vara så långt att du inte riskerar att köra på fordonet framför om det saktar in eller stannar.'],
        ['h', 'Så söker du av vägen'],
        ['ul', ['Titta **långt fram** först, så långt som du ser vägen. Titta sedan nära och i speglarna. Håll blicken i rörelse.', 'Titta i backspegeln innan du bromsar, svänger, byter körfält eller ändrar hastighet.', 'Leta efter det du **inte** ser: bakom den parkerade skåpbilen, runt kurvan, framför bussen.']],
        ['h', 'Tre frågor att ställa dig själv'],
        ['ol', ['Vad kan hända här?', 'Hur skulle jag först märka det?', 'Vad gör jag då, och hinner jag det i den här hastigheten?']],
        ['tip', 'En boll rullar ut: snart kommer ett barn. En parkerad bil har svängda framhjul eller tända lampor: den kan köra ut. Bromsljus två bilar fram: börja sakta ner nu.'],
        ['h', 'När någon ligger för nära bakom dig'],
        ['p', 'Bromsa inte för att ge den andra en läxa. Öka avståndet **framåt**, så att du kan bromsa mjukt, och släpp förbi när det går.']
      ],
      words: [
        ['tresekundersregeln', 'Tumregel: håll minst tre sekunders avstånd till fordonet framför, och mer när det är vått, mörkt eller halt.'],
        ['avsökning', 'Att hela tiden flytta blicken för att upptäcka faror i tid: långt fram, nära, i speglarna och åt sidorna.'],
        ['riskbedömning', 'Att fundera ut vad som kan hända och anpassa körningen innan det händer.'],
        ['samspel', 'Att visa vad du tänker göra, läsa av vad andra tänker göra och anpassa er till varandra.']] },

    { id: 's-people', area: 'safety', sv: 'Oskyddade trafikanter',
      core: 'De gör också misstag, men har ingen bil som skyddar dem. Ge dem tid och plats.',
      body: [
        ['ul', ['**Barn** har svårt att bedöma hastighet och avstånd, handlar på impuls och skyms av parkerade bilar. Ser du ett barn kan det komma fler.', '**Äldre** kan se, höra och röra sig sämre. Vänta lugnt och rusa inte motorn.', '**Den som har vit käpp eller ledarhund:** stanna, vänta och tuta inte.', '**Cyklister** väjer för gropar och vinglar när det blåser. Kör förbi långsamt med stort avstånd i sidled, eller vänta.', '**Moped klass II** (högst 25 km/h) körs ofta på cykelbanan. **Moped klass I** (högst 45 km/h) körs på vägen.', '**Motorcyklister** är lätta att missa, och de är närmare än de ser ut att vara.', '**Hästar** kan bli skrämda och skena. Kör förbi långsamt och med stort avstånd. Rusa inte motorn och stänk inte.']],
        ['key', 'Innan du svänger höger: titta över höger axel efter en cyklist som ska rakt fram. Innan du öppnar bildörren: titta i spegeln och över axeln.'],
        ['h', 'I mörker'],
        ['table', { head: ['I halvljus ser du', 'På ungefär'], rows: [['En person i mörka kläder', '**20–30 m**'], ['En person med reflex', '**125 m**']] }],
        ['why', 'I 70 km/h behöver du mer än 40 meter för att stanna. Utan reflex ser du personen för sent.'],
        ['h', 'Lastbilar och bussar'],
        ['p', 'De har stora döda vinklar framför, bakom och längs höger sida. Ser du inte förarens speglar kan föraren inte se dig. Träng dig aldrig in till höger om en lastbil som ska svänga.']
      ],
      words: [
        ['oskyddade trafikanter', 'De som inte har en kaross runt sig: gående, cyklister, mopedister, motorcyklister och ryttare.'],
        ['reflex', 'Kastar tillbaka ljuset från strålkastarna. I halvljus syns du på ungefär 125 meter i stället för 20–30.'],
        ['moped klass I', 'Moped för högst 45 km/h, även kallad EU-moped. Får inte köras på cykelbana eller motorväg.'],
        ['moped klass II', 'Moped för högst 25 km/h. Körs i regel på cykelbana där det finns en.']] },

    { id: 's-country', area: 'safety', sv: 'Landsväg och viltolycka',
      core: 'Bromsa före kurvan, inte i den. Har du sett ett djur kommer det ofta fler.',
      body: [
        ['h', 'Kurvor, backkrön och möten'],
        ['ul', ['De allvarliga olyckorna på landsväg är ofta singelolyckor, där en bil kör av vägen, och mötesolyckor.', 'Sänk farten medan vägen fortfarande är rak. Håll jämn fart genom kurvan.', 'Håll åt höger före ett backkrön eller en skymd kurva. Det kan komma någon på din sida.', 'Ett hjul utanför vägkanten? Sänk farten först och styr sedan mjukt tillbaka. Ett häftigt ryck kan kasta dig ut i det mötande körfältet.', 'Bakom en traktor: håll så stort avstånd att du ser förbi den, och vänta på en säker plats att köra om.']],
        ['h', 'Vilt på vägen'],
        ['ul', ['Det sker ungefär 175 viltolyckor om dagen i Sverige. Risken är störst i gryning och skymning, och på våren och hösten.', 'Sänk farten vid varningsmärket, där viltstängslet slutar och där skog möter åker.', 'Står det ett djur på vägen: bromsa hårt. Måste du väja, så styr **bakom** djuret.']],
        ['signs', 'A19 T1'],
        ['h', 'Om du kör på ett djur'],
        ['ol', ['Stanna, slå på varningsblinkersen och ställ ut varningstriangeln.', 'Märk ut platsen med en viltolycksremsa eller en påse, där djuret sprang från vägen.', 'Ring **112** direkt. Du är skyldig att göra det om du har kört på björn, varg, järv, lo, älg, hjort, rådjur, utter, vildsvin, mufflonfår eller örn, även om djuret sprang därifrån och verkade oskadat.', 'Följ inte efter ett skadat djur.']],
        ['trap', 'Björn, varg, lo och vildsvin kan vara farliga. Kör ungefär **200 meter** till innan du stannar, märker ut platsen och ringer.']
      ],
      words: [
        ['viltolycka', 'Krock med ett vilt djur. Gäller det till exempel älg, rådjur eller vildsvin ska du märka ut platsen och ringa 112.'],
        ['viltolycksremsa', 'Remsa som du märker ut platsen med, så att jägaren som söker efter djuret hittar rätt.'],
        ['viltstängsel', 'Stängsel längs vägen som håller djuren borta. Där det slutar är risken extra stor.'],
        ['singelolycka', 'Olycka där bara ett fordon är inblandat, till exempel när en bil kör av vägen.'],
        ['mötesolycka', 'Krock mellan fordon som kör åt olika håll.']] },

    { id: 's-motorway', area: 'safety', sv: 'Körning på motorväg',
      core: 'Kom upp i trafikens hastighet innan du kör in, och håll åt höger när du inte kör om.',
      body: [
        ['h', 'Påfart'],
        ['ol', ['Titta på trafiken tidigt, redan på påfarten.', 'Öka hastigheten i accelerationsfältet tills du kör lika fort som de andra.', 'Spegel, blinkers, döda vinkeln. Kör mjukt in i en lucka.', 'Lämna accelerationsfältet så snart det går utan fara. Undvik att stanna i slutet av det.']],
        ['p', 'Saknas accelerationsfält har du väjningsplikt. Är du redan på motorvägen anpassar du hastigheten eller byter körfält, så att andra kommer in.'],
        ['h', 'Ute på motorvägen'],
        ['ul', ['Gå tillbaka till höger körfält så snart du har kört om.', 'Håll minst tre sekunders avstånd. I 110 km/h är det mer än 90 meter.', 'Byt körfält i god tid när du ska köra om. Någon bakifrån kan komma mycket fortare än du tror.', 'Ser du en kö framför dig? Sakta ner tidigt, slå på varningsblinkersen, håll koll i backspegeln och lämna plats så att du kan styra undan.']],
        ['h', 'Avfart'],
        ['ul', ['Blinka i god tid och håll farten tills du är inne i retardationsfältet. Bromsa där.', 'Titta på hastighetsmätaren. Efter en timme i 110 känns 60 som gångfart. Det kallas **fartblindhet**.', 'Missade du din avfart? Ta nästa. Backa aldrig och vänd aldrig.']],
        ['signs', 'E1 E2 E13 S6 S7'],
        ['trap', 'Du får bara stanna på utmärkta parkerings- och rastplatser. Ett telefonsamtal eller ett trött barn är ingen nödsituation: kör till nästa rastplats.']
      ],
      words: [
        ['accelerationsfält', 'Körfält som bara är till för dem som ska köra in på vägen. Där kommer du upp i samma hastighet som trafiken.'],
        ['retardationsfält', 'Körfält som bara är till för avfart. Där saktar du ner.'],
        ['påfart', 'Väg som leder in på en motorväg eller motortrafikled. Motsatsen är avfart.'],
        ['trafikplats', 'Plats där vägar möts i olika plan och binds ihop med på- och avfarter.'],
        ['fartblindhet', 'När du har kört fort länge känns en lägre hastighet långsammare än den är. Lita på hastighetsmätaren.']] },

    { id: 's-dark', area: 'safety', sv: 'Mörker, regn och dimma',
      core: 'Ser du sämre, kör långsammare. Du ska kunna stanna inom den sträcka som ljuset når.',
      body: [
        ['h', 'Helljus och halvljus'],
        ['ul', ['Blända av innan du bländar någon: före en kurva eller ett backkrön om du ser ljus bakom, och för tåg och båtar bredvid vägen.', 'När du möter någon: titta längs vägens högra kant, inte in i ljuset.', 'Slå på helljuset igen så snart ni har mötts.', 'Nära bakom någon: halvljus. När du kör om: slå på helljuset när du är jämsides. När du blir omkörd: byt till halvljus när den andra bilen är jämsides med dig.']],
        ['h', 'Regn'],
        ['ul', ['Bromssträckan blir längre och vattnet som sprutar upp skymmer sikten. Sänk farten och håll större avstånd.', '**Vattenplaning:** däcken flyter på vattnet och styrningen känns lätt. Släpp gasen, trampa ner kopplingen, bromsa inte och håll ratten stilla tills däcken får grepp igen.', 'Risken ökar med hög hastighet, slitna däck och djupa hjulspår.']],
        ['h', 'Dimma'],
        ['ul', ['Använd halvljus eller dimljus. Helljuset lyser bara upp dimman framför dig.', 'Andra ser ut att vara längre bort och köra långsammare än de gör.', 'Följ den högra kantlinjen, och släck dimbakljuset när sikten blir bättre.']],
        ['h', 'Låg sol'],
        ['p', 'Rengör vindrutan även på insidan, fäll ner solskyddet och sänk farten. Har du solen i ryggen är det de du möter som blir bländade.'],
        ['why', 'En mörkklädd gående syns först på 20–30 meter i halvljus. I 50 km/h är stoppsträckan ungefär 35 meter enligt Trafikverket.']
      ],
      words: [
        ['bländning', 'När starkt ljus gör att du tillfälligt ser sämre, till exempel från mötande bilar eller en låg sol.'],
        ['blända av', 'Att byta från helljus till halvljus.'],
        ['vattenplaning', 'När däcken flyter på vatten och tappar kontakten med vägen. Då går det varken att styra eller bromsa.']] },

    { id: 's-winter', area: 'safety', sv: 'Halka och vinterväglag',
      core: 'På is är det bara låg hastighet och långt avstånd som hjälper.',
      body: [
        ['h', 'Här blir det halt först'],
        ['ul', ['På broar, i skugga, nära vatten och i gläntor i skogen.', 'Runt **0 °C**. Våt is är halast av allt.', 'Före korsningar och övergångsställen, där andra bilar har polerat snön.', 'I det första regnet efter en torr period, och på blöta löv.']],
        ['h', 'Så kör du'],
        ['ul', ['Gör allt mjukt och en sak i taget: bromsa, styr, gasa.', 'Känn av väglaget med en kort, försiktig inbromsning när ingen är nära.', 'Håll minst dubbelt så långt avstånd till bilen framför.', 'Starta på tvåans växel om hjulen spinner. Motorbromsa i nedförsbackar.', 'Ta bort snö och is från **alla** rutor, lyktor och taket innan du kör.']],
        ['h', 'Om bilen får sladd'],
        ['ol', ['Släpp gasen och trampa ner kopplingen.', 'Titta och styr dit du **vill** köra, inte mot diket.', 'Räcker det inte? Bromsa så hårt du kan och fortsätt att styra. Med låsningsfria bromsar kan du göra båda samtidigt.']],
        ['key', 'Låsningsfria bromsar (ABS) gör att du kan styra medan du bromsar. De gör inte isen mindre hal.'],
        ['p', '**Understyrning:** framhjulen tappar greppet och bilen fortsätter rakt fram. Lätta på gasen och räta upp ratten lite. **Överstyrning:** bakhjulen tappar greppet och bakvagnen glider ut. Styr åt det håll du vill köra.'],
        ['signs', 'A10 A27 C44'],
        ['tip', 'Ha det här i bilen på vintern: isskrapa, borste, spade, varma kläder, reflexväst och laddad mobil.']
      ],
      words: [
        ['vinterväglag', 'När det finns snö, is, snömodd eller frost på någon del av vägen.'],
        ['väggrepp', 'Hur bra däcken fäster mot vägen.'],
        ['sladd', 'När hjulen tappar greppet och bilen glider åt ett annat håll än du styr.'],
        ['understyrning', 'Framhjulen tappar greppet. Bilen svänger mindre än du styr och fortsätter rakt fram.'],
        ['överstyrning', 'Bakhjulen tappar greppet. Bakvagnen glider utåt och bilen svänger mer än du styr.']] },

    { id: 's-belts', area: 'safety', sv: 'Bälte, barn i bil och krockkudde',
      core: 'Alla ska ha bälte. Barn under 135 cm ska ha bilbarnstol eller bälteskudde, och åka bakåtvänt så länge det går.',
      body: [
        ['ul', ['Alla ska använda bilbälte, både fram och bak. **Du** ansvarar för passagerare under 15 år.', 'Barn som är kortare än **135 cm** ska använda bilbarnstol, bälteskudde eller en annan särskild skyddsanordning för barn.', 'Låt barnet åka bakåtvänt så länge som möjligt, minst till **4–5 års ålder**.', 'Sätt aldrig en bakåtvänd bilbarnstol framför en **aktiv krockkudde**. Trafikverket råder att ingen som är kortare än **140 cm** sitter där.', 'Ta aldrig fler passagerare än bilen är registrerad för.']],
        ['why', 'Ett litet barns huvud är tungt och nacken är svag. I en frontalkrock fördelar en bakåtvänd stol kraften över hela ryggen. Risken för skador blir ungefär fem gånger mindre.'],
        ['h', 'Så skyddar bältet bäst'],
        ['ul', ['Det ska ligga platt och tätt mot kroppen, utan att vara snott. Ta av tjocka jackor.', 'Höftbandet ska ligga lågt över höfterna. Är du gravid ska det ligga under magen.', 'Kan du nypa ihop ett veck i barnets bälte sitter det för löst.']],
        ['h', 'Resten av bilen'],
        ['ul', ['**Nackskydd:** överkanten ska vara i höjd med hjässan, och så nära huvudet som möjligt. Det skyddar nacken om någon kör på dig bakifrån.', '**Krockkudde:** skyddar tillsammans med bältet, inte i stället för det. Sitt inte för nära ratten.', '**Lösa saker** blir projektiler i en krock. Lägg bagaget i bagageutrymmet, tätt mot baksätet och med det tyngsta underst.']]
      ],
      words: [
        ['särskild skyddsanordning för barn', 'Lagens samlingsnamn för babyskydd, bilbarnstol, bältesstol och bälteskudde. Krävs för barn som är kortare än 135 cm.'],
        ['bälteskudde', 'Kudde som lyfter barnet så att bilens bälte hamnar rätt över höfter och axel.'],
        ['nackskydd', 'Stöd bakom huvudet som minskar risken för nackskador när någon kör på bilen bakifrån.'],
        ['krockkudde', 'Kudde som blåses upp i en krock. Den skyddar bara rätt om du också har bälte.']] },

    { id: 's-tunnels', area: 'safety', sv: 'Tunnel, vägarbete och kö',
      core: 'Där det inte finns plats för misstag: lägre hastighet, längre avstånd och inga överraskningar.',
      body: [
        ['h', 'Tunnel'],
        ['ul', ['Före tunneln: ta av solglasögonen, slå på halvljuset, avsluta telefonsamtalet och sätt på radion.', 'I tunneln: håll långt avstånd och undvik att byta körfält. Stanna inte och vänd inte.', '**Motorstopp:** slå på varningsblinkersen, kör in på en nöduppställningsplats eller så långt åt sidan som möjligt och stäng av motorn. Ring från en nödtelefon eller tryck på assistansknappen på tunnelväggen.', '**Brand:** lämna bilen med nyckeln i, varna andra och gå till närmaste nödutgång. Ring 112.']],
        ['signs', 'A26 E26 E27'],
        ['h', 'Vägarbete'],
        ['ul', ['Människor arbetar alldeles intill bilen. Håll den tillfälliga hastighetsgränsen, även när du inte ser någon.', 'Du måste följa tecken av en vakt och tillfälliga trafiksignaler.', 'En tillfällig hastighetsbegränsning gäller fram till märket C32 eller tills en ny hastighet är utmärkt.', 'Orange vägvisare visar vägen vid en **omledning**.']],
        ['signs', 'A20 C32 F-orange X3'],
        ['h', 'Kö'],
        ['ul', ['Sakta ner tidigt, slå på varningsblinkersen och titta i backspegeln tills någon har stannat bakom dig.', 'Lämna så mycket plats att du ser bakdäcken på bilen framför. Då kan du styra ut om det behövs.', 'Hoppa inte mellan körfälten. Du vinner ingen tid på det och gör andra irriterade.', 'I tät kö i alla körfält får bara den som kör längst till höger byta körfält. Andra får göra det bara för att stanna eller parkera, eller för att hamna i rätt körfält före en korsning.']],
        ['signs', 'A34']
      ],
      words: [
        ['nöduppställningsplats', 'Plats där du får ställa bilen vid haveri eller motorstopp, till exempel i en tunnel.'],
        ['omledning', 'Tillfällig väg som du ska köra när den vanliga vägen är avstängd.'],
        ['nödutgång', 'Utgång som leder till en säker plats om det brinner, till exempel i en tunnel.']] },

    { id: 's-accident', area: 'safety', sv: 'Haveri, olycka och första hjälpen',
      core: 'Varna, lämna, larma.',
      body: [
        ['h', 'När bilen går sönder'],
        ['ol', ['**Varna:** slå på varningsblinkersen. Ställ ut varningstriangeln minst **100 meter** bakom bilen. Gå bakom räcket, inte på vägen.', '**Lämna:** alla ska ut ur bilen och bakom räcket. Vänta inte i bilen.', '**Larma:** ring efter bärgning. Är någon i fara ringer du **112**.']],
        ['p', 'Du måste ställa ut varningstriangeln när bilen har blivit stående på en väg med högre gräns än 50 där det är förbjudet att stanna.'],
        ['h', 'Först på en olycksplats'],
        ['ol', ['Stanna säkert, slå på varningsblinkersen och skaffa dig en överblick.', 'Varna andra trafikanter.', 'Ring **112**: var är du, vad har hänt, hur många är skadade?', 'Hjälp först den som är i störst fara.']],
        ['table', { head: ['Personen', 'Det här gör du'], rows: [
          ['Andas inte normalt', 'Starta hjärt-lungräddning (HLR): **30** kompressioner, **2** inblåsningar. Tryck 5–6 cm djupt, 100–120 gånger i minuten. Hämta en hjärtstartare om det finns en'],
          ['Är medvetslös men andas normalt', 'Lägg personen i stabilt sidoläge med huvudet bakåtböjt'],
          ['Blöder kraftigt', 'Tryck hårt direkt på såret'],
          ['Är blek, kallsvettig och orolig', 'Chock: lägg personen ner, håll personen varm och stanna kvar']] }],
        ['p', 'Flytta inte en skadad person om inte brand eller trafik gör platsen farlig.'],
        ['h', 'Det här kräver lagen'],
        ['ul', ['Alla som är inblandade ska stanna kvar, hjälpa till och uppge namn och adress om någon frågar. Det spelar ingen roll vems felet var.', 'Är någon skadad? Kontakta polisen, om skadan inte är obetydlig.', 'Har du kört på en parkerad bil och hittar inte ägaren? Kontakta ägaren eller polisen så snart som möjligt.', 'Flytta fordon som står farligt eller i vägen. Om någon har dött eller skadats svårt får de flyttas bara om de är en fara för annan trafik.']],
        ['trap', 'Att köra därifrån är ett brott, **smitning**, även efter en liten repa på en parkeringsplats.']
      ],
      words: [
        ['varningstriangel', 'Röd triangel med reflexer som du ställer ut minst 100 meter bakom en bil som har blivit stående.'],
        ['bärgning', 'När en bil som inte går att köra hämtas av en bärgningsbil.'],
        ['smitning', 'Att lämna en olycksplats utan att hjälpa till och uppge vem du är. Det är ett brott.'],
        ['hjärt-lungräddning', 'HLR. 30 kompressioner och 2 inblåsningar, om och om igen, på någon som inte andas normalt.'],
        ['stabilt sidoläge', 'Så lägger du en medvetslös person som andas normalt. Kallades tidigare framstupa sidoläge.']] },

    /* ---------- Fordonskännedom och manövrering ---------- */
    { id: 'c-check', area: 'car', sv: 'Säkerhetskontroll',
      core: 'Runt bilen, under motorhuven, bakom ratten. Körprovet börjar med en del av den här kontrollen.',
      body: [
        ['table', { cap: 'Runt bilen', head: ['Kontrollera', 'Det är bra när'], rows: [
          ['Lyktor, bromsljus, blinkers och skyltbelysning', 'Alla fungerar och är hela och rena. Är du ensam kan du kontrollera bromsljusen mot en vägg'],
          ['Reflexer', 'De är hela och rena'],
          ['Däck och fälgar', 'Mönsterdjupet räcker, det finns inga sprickor eller bulor, lufttrycket är rätt och inga hjulbultar är lösa'],
          ['Rutor, speglar och registreringsskyltar', 'De är rena, utan snö och is'],
          ['Under bilen', 'Där finns ingen färsk olja eller vätska']] }],
        ['table', { cap: 'Under motorhuven', head: ['Kontrollera', 'Det är bra när'], rows: [
          ['Motorolja', 'Nivån är mellan min och max på oljestickan. Mät på plan mark när motorn har varit avstängd några minuter'],
          ['Kylarvätska', 'Nivån är mellan min och max. Öppna aldrig locket när motorn är varm'],
          ['Bromsvätska', 'Nivån är mellan min och max. Sjunker den beror det på slitage eller läckage'],
          ['Spolarvätska', 'Den är påfylld, med frostskydd på vintern']] }],
        ['table', { cap: 'Bakom ratten', head: ['Kontrollera', 'Det är bra när'], rows: [
          ['Färdbroms', 'Pedalen känns fast, tar högt upp och sjunker inte när du håller den nere'],
          ['Bromsservo', 'Pumpa med pedalen när motorn är avstängd, håll den nere och starta motorn. Pedalen ska då sjunka lite'],
          ['Parkeringsbroms', 'Den håller kvar bilen i en backe'],
          ['Styrning', 'Det finns nästan inget glapp. Servostyrningen gör ratten lätt när motorn startar'],
          ['Signalhorn, vindrutetorkare och spolare', 'De fungerar och ger fri sikt'],
          ['Varningslampor', 'De tänds när du slår på tändningen och slocknar när motorn har startat']] }],
        ['h', 'Din körställning'],
        ['ol', ['Stolen: du ska kunna trampa ner kopplingen eller bromsen helt med lätt böjt knä.', 'Ryggstödet: handlederna når rattens överkant när axlarna vilar mot ryggstödet.', 'Nackskyddet, sedan speglarna, sedan bältet.', 'Kontrollera att alla har bälte på sig och att inget ligger löst.']],
        ['tip', 'Gå samma runda varje gång och säg högt vad du kontrollerar. Så gör du också på körprovet.']
      ],
      words: [
        ['säkerhetskontroll', 'Kontroll av att bilen är säker att köra: belysning, däck, bromsar, styrning, vätskor och förarplats.'],
        ['färdbroms', 'Den vanliga bromsen, som du använder när du kör. Kallas också fotbroms.'],
        ['parkeringsbroms', 'Bromsen som håller bilen stilla när den är parkerad. Kallas också handbroms.'],
        ['bromsservo', 'Förstärker kraften när du trampar på bromsen. Utan servo måste du trampa mycket hårdare.'],
        ['servostyrning', 'Gör ratten lätt att vrida när motorn är i gång.'],
        ['glapp', 'När du kan vrida ratten lite utan att hjulen svänger. Stort glapp är ett fel som måste åtgärdas.'],
        ['bromsvätska', 'För över kraften från bromspedalen till hjulen. Sjunker nivån kan det bero på slitna bromsbelägg eller läckage.'],
        ['kylarvätska', 'Kyler motorn. Öppna aldrig locket när motorn är varm.'],
        ['spolarvätska', 'Vätska till vindrutespolarna. Ska ha frostskydd på vintern.']] },

    { id: 'c-tyres', area: 'car', sv: 'Däck',
      core: 'Fyra ytor, var och en ungefär så stor som din hand, är allt som håller dig kvar på vägen.',
      body: [
        ['table', { head: ['Mönsterdjup', 'Enligt lag', 'Rekommenderat'], rows: [['Sommardäck', '**1,6 mm**', '3 mm'], ['Vinterdäck, när de krävs', '**3 mm**', '5 mm']] }],
        ['key', 'Vinterdäck krävs **1 december–31 mars** när det är vinterväglag, det vill säga snö, is, snömodd eller frost på någon del av vägen.'],
        ['ul', ['**Dubbdäck** är tillåtna **1 oktober–15 april**, och annars bara om det är eller befaras bli vinterväglag.', 'Vinterdäck utan dubbar ska vara märkta med alptopp/snöflinga.', 'Blanda aldrig dubbade och odubbade däck på samma bil. Har bilen dubbdäck ska även släpvagnen ha det när vinterdäck krävs.', 'Sätt de bästa däcken **bak**. En sladd med bakhjulen är svårast att häva.']],
        ['h', 'Däcktryck'],
        ['ul', ['Kontrollera trycket en gång i månaden, när däcken är kalla. Rätt värde står vid förardörren, på insidan av tankluckan eller i instruktionsboken.', '**För lågt tryck:** trög styrning, varma däck, högre bränsleförbrukning och slitage på båda kanterna.', '**För högt tryck:** sämre väggrepp och slitage i mitten.', 'Tung last: höj trycket enligt tabellen.']],
        ['h', 'Ålder och skador'],
        ['ul', ['De fyra sista siffrorna i DOT-märkningen är vecka och år. 1825 = vecka 18 år 2025.', 'Byt däck efter ungefär 6 års användning, eller 10 år efter att de tillverkades.', 'Har däcket en bula eller ett djupt snitt? Byt det direkt. Är det ojämnt slitet? Låt en verkstad kontrollera hjulinställningen.']]
      ],
      words: [
        ['mönsterdjup', 'Hur djupa spåren i däcket är. Minst 1,6 mm på sommardäck och 3 mm på vinterdäck när de krävs.'],
        ['däcktryck', 'Lufttrycket i däcket. Mäts när däcket är kallt.'],
        ['dubbdäck', 'Vinterdäck med dubbar av metall. Tillåtna 1 oktober–15 april, och annars vid vinterväglag.'],
        ['hjulinställning', 'Vinklarna som hjulen står i. Är de fel slits däcken ojämnt och bilen kan dra snett.']] },

    { id: 'c-gears', area: 'car', sv: 'Växellåda och koppling',
      core: 'Hitta dragläget, så kan du starta, krypköra och växla mjukt.',
      body: [
        ['p', 'En bensin- eller dieselmotor måste snurra hela tiden, även när bilen står stilla. Därför finns **kopplingen**. Med pedalen nedtrampad är motorn skild från hjulen. Med pedalen uppe sitter de ihop.'],
        ['h', 'Starta'],
        ['ol', ['Trampa ner kopplingen helt och lägg i ettans växel.', 'Titta i speglarna och över axeln.', 'Släpp upp kopplingen långsamt till **dragläget**. Varvtalet sjunker lite och bilen vill i väg.', 'Håll foten stilla där och ge lite gas.', 'Släpp upp resten av kopplingen när bilen rullar.']],
        ['p', 'Öva dragläget utan gas: på plan mark kan du släppa upp kopplingen så långsamt att bilen börjar rulla av sig själv. Prova gärna i [körspelet](spel/) först.'],
        ['h', 'Motorstopp'],
        ['p', 'Motorn stannar om du släpper upp kopplingen för fort, eller om du bromsar till stopp utan att trampa ner den. Håll bilen stilla med bromsen, trampa ner kopplingen och starta igen. Många nyare bilar startar själva när du trampar ner kopplingen.'],
        ['p', 'Ett enstaka motorstopp på körprovet gör dig inte underkänd, så länge det inte blir farligt.'],
        ['h', 'Vilken växel?'],
        ['table', { head: ['Växel', 'Passar ungefär'], rows: [['1', 'Start och krypkörning'], ['2', '15–30 km/h'], ['3', '30–45 km/h'], ['4', '45–60 km/h'], ['5', 'Över 60 km/h']] }],
        ['ul', ['**Växla upp** tidigt, vid ungefär 2 000–2 500 varv per minut. Då drar motorn mindre bränsle. Det är en tumregel, för alla bilar är olika.', '**Växla ner** när du har bromsat ner till den fart du ska ha. Du får hoppa över växlar, till exempel från fyran till tvåan före en korsning.', '**För hög växel:** motorn skakar och orkar inte dra.', '**För låg växel:** motorn låter högt och drar mycket bränsle.', 'Ha inte foten på kopplingen när du inte växlar. Då slits den.']],
        ['tip', 'Bromsa först, växla sedan. Då räcker det ofta med en enda växling.'],
        ['trap', 'Rulla inte med kopplingen nedtrampad eller i friläge. Då kan du inte motorbromsa, och du kan inte gasa direkt om du behöver komma undan.'],
        ['h', 'Start i lutning'],
        ['ol', ['Håll bilen stilla med fotbromsen eller parkeringsbromsen.', 'Släpp upp kopplingen till dragläget och ge lite mer gas än på plan mark.', 'Lossa bromsen först när du känner att motorn drar. Då rullar du inte bakåt.']],
        ['p', 'Många bilar har en starthjälp som håller kvar bromsen någon sekund i backar. Lär dig ändå att starta utan den.'],
        ['h', 'Automat'],
        ['ul', ['**P** är parkering, **R** back, **N** friläge och **D** fram.', 'Höger fot sköter både gas och broms. Vänster fot vilar.', 'Håll foten på bromsen när du lägger i D eller R. Många automater börjar krypa så fort du släpper den.', 'Elbilar har ingen kopplingspedal och räknas därför som automatväxlade.']],
        ['key', 'Gör du körprovet i en automatväxlad bil får du **villkor 78** på körkortet. Då får du bara köra automat. Vill du köra manuellt senare måste du göra ett nytt körprov.']
      ],
      words: [
        ['koppling', 'Skiljer motorn från hjulen när du trampar ner kopplingspedalen, så att du kan växla och stå stilla med motorn i gång.'],
        ['dragläge', 'Läget där kopplingen börjar ta och motorn börjar dra bilen.'],
        ['motorstopp', 'När motorn stannar utan att du har stängt av den, till exempel för att du släppte upp kopplingen för fort.'],
        ['varvtal', 'Hur fort motorn snurrar, i varv per minut. Visas på varvräknaren.'],
        ['friläge', 'Ingen växel ligger i, så motorn kan inte driva hjulen. Heter N i en automat.'],
        ['villkor 78', 'Villkor på körkortet som betyder att du bara får köra automatväxlade bilar.']] },

    { id: 'c-brakes', area: 'car', sv: 'Bromsar, styrning och förarstöd',
      core: 'Förarstöden hjälper en försiktig förare. De kan inte trolla bort fysiken.',
      body: [
        ['table', { head: ['System', 'Vad det gör', 'Vad det inte klarar'], rows: [
          ['Låsningsfria bromsar (ABS)', 'Hindrar hjulen från att låsa sig, så att du kan styra medan du bromsar hårt', 'Att alltid göra bromssträckan kortare'],
          ['Antisladdsystem (ESC)', 'Bromsar enskilda hjul för att häva en sladd. Halverar antalet svåra sladdolyckor', 'Att rädda dig om du kör alldeles för fort'],
          ['Antispinnsystem', 'Hindrar hjulen från att spinna när du gasar', 'Att hjälpa dig att bromsa'],
          ['Automatisk nödbroms', 'Bromsar om du inte gör det', 'Att se allt, särskilt inte när sensorn är smutsig'],
          ['Körfältsassistans och adaptiv farthållare', 'Hjälper till att hålla körfältet och avståndet', 'Att köra åt dig. Det är fortfarande du som är förare']] }],
        ['key', 'Nödbromsning med ABS: trampa så hårt du kan och håll pedalen nere, även om den vibrerar. Styr undan för hindret.'],
        ['h', 'Vad bromspedalen berättar'],
        ['ul', ['**Svampig:** det finns luft i systemet.', '**Sjunker sakta:** det läcker.', '**Bilen drar åt ena sidan:** bromsarna tar ojämnt.', '**Skrapar eller gnisslar:** bromsbeläggen är slitna.', '**Stenhård:** bromsservon fungerar inte, till exempel för att motorn är avstängd. Det går att bromsa, men du måste trampa mycket hårdare.', '**Tar sämre i en lång nedförsbacke:** bromsarna är överhettade. Motorbromsa på låg växel i stället.']],
        ['p', 'Bromsarna har två skilda kretsar. Slutar den ena fungera bromsar den andra, men pedalen går djupare och bromssträckan blir längre. Kör inte vidare utan låt laga bilen.'],
        ['h', 'Balans'],
        ['p', 'När du bromsar hårt flyttas tyngden till framhjulen, och då kan bakhjulen börja glida. Tung last längst bak gör bilen lätt fram, och då styr den sämre.']
      ],
      words: [
        ['låsningsfria bromsar', 'ABS. Hindrar hjulen från att låsa sig, så att du kan styra medan du bromsar hårt.'],
        ['antisladdsystem', 'ESC eller ESP. Bromsar enskilda hjul för att hjälpa dig ur en sladd.'],
        ['farthållare', 'Håller den hastighet du ställer in. En adaptiv farthållare håller också avstånd till bilen framför.'],
        ['bromsbelägg', 'Slitdelen som trycks mot bromsskivan när du bromsar.'],
        ['effektiv bromsning', 'Att stanna på så kort sträcka som möjligt med full kontroll över bilen. Kan ingå i körprovet.']] },

    { id: 'c-lamps', area: 'car', sv: 'Varningslampor och motor',
      core: 'Röd: stanna. Gul: låt laga det snart. Grön eller blå: något är påslaget.',
      body: [
        ['fig', 'lamps'],
        ['p', '**Gul motorlampa:** det är fel på avgasreningen. Kör försiktigt och boka tid på en verkstad. **Gul ABS-lampa:** bromsarna fungerar, men hjulen kan låsa sig.'],
        ['tip', 'Samma färger som i en trafiksignal: rött stoppar dig, gult varnar dig, grönt är lugnt.'],
        ['h', 'Olika typer av bilar'],
        ['ul', ['**Bensin och diesel:** tanka aldrig fel. Har du gjort det ska du inte starta motorn.', '**Hybrid och laddhybrid:** elmotor och förbränningsmotor. Bara laddhybriden kan laddas från ett uttag.', '**Elbil:** tyst, så andra kanske inte hör dig. Tung och snabb. Den bromsar och laddar batteriet när du släpper gasen. Kyla gör räckvidden kortare.', '**Gasbil:** tankas med fordonsgas på särskilda tankställen.']],
        ['trap', 'Låt aldrig motorn gå i ett stängt garage. Kolmonoxid luktar ingenting, och den är dödlig.'],
        ['h', 'Urladdat batteri'],
        ['p', 'Så använder du startkablar: röd kabel från plus till plus. Sedan svart kabel från minus på det laddade batteriet till blank metall på den andra bilen, en bit från batteriet. Ta bort kablarna i omvänd ordning.']
      ],
      words: [
        ['varningslampa', 'Lampa på instrumentpanelen. Röd: stanna så snart det är säkert. Gul: låt kontrollera bilen snart.'],
        ['oljetryck', 'Trycket som pressar runt oljan i motorn. Lyser oljelampan rött stänger du av motorn direkt.'],
        ['generator', 'Laddar batteriet när motorn går. Lyser batterilampan laddas batteriet inte.'],
        ['laddhybrid', 'Bil med förbränningsmotor och elmotor som kan laddas från ett uttag.'],
        ['kolmonoxid', 'Giftig gas i avgaserna. Den syns inte och luktar inte. Kallas också koloxid.'],
        ['startkablar', 'Kablar för att starta en bil med urladdat batteri med hjälp av en annan bils batteri.']] },

    { id: 'c-load', area: 'car', sv: 'Last, släp och vikter',
      core: 'Tjänstevikt + maximilast = totalvikt.',
      body: [
        ['table', { head: ['Ord', 'Betyder'], rows: [
          ['Tjänstevikt', 'Bilen körklar, med förare, bränsle och verktyg'],
          ['Maximilast', 'Det mesta du får lasta: passagerare och bagage'],
          ['Totalvikt', 'Tjänstevikt + maximilast. Det mesta bilen får väga'],
          ['Bruttovikt', 'Det bilen väger just nu']] }],
        ['p', 'Exempel: tjänstevikten är 1 500 kg och totalvikten är 2 000 kg. Då får du lasta 500 kg, och dina passagerare räknas in i det.'],
        ['h', 'Släp som du får dra med B-körkort'],
        ['ul', ['Ett **lätt släp** med totalvikt högst **750 kg**, alltid.', 'Ett **tyngre släp**, om bilens och släpets totalvikter tillsammans är högst **3 500 kg**.', 'Mer än så: **utökad B** (B96) upp till 4 250 kg tillsammans, eller **BE** för släp upp till 3 500 kg.']],
        ['trap', 'För körkortet är det släpets **totalvikt** som räknas, även om släpet är tomt. Hur tungt släp bilen klarar är en annan gräns, som står i registreringsbeviset.'],
        ['ul', ['Kör högst **80 km/h** med släp.', 'Med släp blir bromssträckan längre, du behöver mer plats i svängar och du är känsligare för vind.', 'Lasta så att en del av vikten trycker på dragkroken. Det kallas **kultryck**. Är släpet för lätt fram kan det börja slingra.', 'Kontrollera innan du kör: kopplingen, säkerhetsvajern, belysningen, däcken och lasten.']],
        ['h', 'Så lastar du'],
        ['ul', ['Lägg tunga saker långt ner och nära hjulaxlarna, och spänn fast dem så att de inte kan röra sig.', 'Last på taket höjer tyngdpunkten. Bilen blir sämre i kurvor, känsligare för vind och drar mer bränsle.', 'Lasten får inte skymma sikten, lyktorna eller registreringsskylten.']],
        ['h', 'Last som sticker ut'],
        ['ul', ['Mer än **1 m** bakom bilen: märk ut den. Framför bilen: märk alltid ut den, om den inte är kortare än 1 m och syns tydligt.', 'Högst **20 cm** utanför bilen på varje sida, och högst **260 cm** bred totalt.', 'I mörker: rött ljus och röd reflex bakåt, vitt ljus och vit reflex framåt.']]
      ],
      words: [
        ['tjänstevikt', 'Bilens vikt när den är körklar, med förare, bränsle, verktyg och reservhjul.'],
        ['totalvikt', 'Tjänstevikten plus maximilasten. Så mycket får fordonet väga som mest.'],
        ['maximilast', 'Totalvikten minus tjänstevikten. Så mycket får du lasta, passagerarna inräknade.'],
        ['bruttovikt', 'Fordonets vikt just nu, med förare, passagerare och last.'],
        ['lätt släp', 'Släp med totalvikt högst 750 kg, eller tyngre om bilens och släpets totalvikter tillsammans är högst 3 500 kg.'],
        ['kultryck', 'Släpets tryck nedåt på bilens dragkula.']] },

    { id: 'c-papers', area: 'car', sv: 'Besiktning, försäkring och registrering',
      core: 'Försäkrad, besiktad och skattad. Annars får bilen stå.',
      body: [
        ['h', 'Kontrollbesiktning'],
        ['p', 'Första gången inom **36 månader**, sedan efter **24 månader** och därefter var **14:e månad**. Missar du det får bilen automatiskt **körförbud**. Då får du bara köra kortaste lämpliga väg till besiktning eller verkstad.'],
        ['tip', '36–24–14: ju äldre bil, desto oftare besiktning.'],
        ['h', 'Försäkring'],
        ['table', { head: ['Försäkring', 'Täcker'], rows: [
          ['Trafikförsäkring, som lagen kräver', 'Skador på människor, och skador på andras egendom'],
          ['Halvförsäkring', 'Dessutom stöld, brand, glas och vissa motorfel'],
          ['Helförsäkring', 'Dessutom skador på din egen bil som du själv har orsakat']] }],
        ['p', 'Trafikförsäkringen måste finnas så länge bilen är i trafik enligt registret, även om den står stilla. Bara en **avställning** tar bort kravet.'],
        ['h', 'Ägaren och föraren'],
        ['ul', ['Den registrerade ägaren ansvarar för skatt, försäkring och besiktning.', 'Föraren ska veta att bilen är säker att köra, även när den är lånad.', 'Lånar du ut bilen till någon utan körkort gör även du dig skyldig till ett brott.', 'Anmäl ägarbyte direkt.']],
        ['h', 'Det här får du köra med B-körkort'],
        ['ul', ['Personbil eller lätt lastbil med totalvikt högst **3 500 kg** och högst åtta passagerare.', 'Moped klass I, A-traktor, traktor och motorcykel med tre eller fyra hjul (trehjulig över 15 kW först från 21 år).', 'Inte tvåhjulig motorcykel.']],
        ['p', 'Ha alltid med dig körkortet när du kör.']
      ],
      words: [
        ['kontrollbesiktning', 'Regelbunden kontroll av att bilen är säker och uppfyller miljökraven. Första gången inom 36 månader.'],
        ['körförbud', 'Förbud mot att använda ett fordon, till exempel för att det inte har besiktats i tid.'],
        ['trafikförsäkring', 'Försäkring som alla bilar i trafik måste ha. Täcker skador på människor och på andras egendom.'],
        ['halvförsäkring', 'Trafikförsäkring plus skydd mot bland annat stöld, brand, glasskador och vissa motorfel.'],
        ['helförsäkring', 'Halvförsäkring plus vagnskadeförsäkring, som täcker skador på din egen bil.'],
        ['registreringsbevis', 'Handling med uppgifter om bilen, till exempel vikter och hur tungt släp den får dra.'],
        ['avställd', 'Bilen är anmäld som tagen ur trafik. Den får inte köras och behöver ingen trafikförsäkring.']] },

    /* ---------- Miljö ---------- */
    { id: 'e-emissions', area: 'env', sv: 'Utsläpp och miljöpåverkan',
      core: 'Fossila bränslen gör klimatet varmare. Däck och vägbana ger partiklar, vad bilen än går på.',
      body: [
        ['table', { head: ['Vad', 'Kommer från', 'Påverkan'], rows: [
          ['Koldioxid', 'När bensin och diesel förbränns', 'Förstärker växthuseffekten. Kan inte renas bort, bara minskas genom att bilen drar mindre'],
          ['Kväveoxider', 'Varma motorer, framför allt dieselmotorer', 'Skadar luftvägarna, försurar mark och vatten och bidrar till marknära ozon'],
          ['Kolväten', 'Oförbränt bränsle och kalla motorer', 'Bidrar till marknära ozon. En del kan orsaka cancer'],
          ['Kolmonoxid', 'Ofullständig förbränning', 'Giftigt att andas in'],
          ['Partiklar', 'Dubbar och däck mot asfalten, bromsar och avgaser', 'Skadar lungor och hjärta'],
          ['Buller', 'Däck och motorer', 'Ger stress och dålig sömn']] }],
        ['key', 'Katalysatorn renar bort det mesta av de giftiga gaserna, men bara när den är varm. Koldioxid kan den inte ta bort.'],
        ['why', 'Därför är de första kilometrarna de smutsigaste. På en kort resa hinner motorn aldrig bli varm, och när det är kallt ute är det ännu värre.'],
        ['p', 'Förnybara drivmedel och el minskar klimatpåverkan, men det går fortfarande åt energi och material för att tillverka och driva bilen. Den renaste kilometern är den som ingen kör.']
      ],
      words: [
        ['koldioxid', 'Gas som bildas när bensin och diesel förbränns. Den förstärker växthuseffekten och kan inte renas bort.'],
        ['växthuseffekten', 'Gaser i atmosfären håller kvar värme. Mer koldioxid gör jorden varmare.'],
        ['kväveoxider', 'Gaser som bildas i varma motorer. De skadar luftvägarna och försurar mark och vatten.'],
        ['kolväten', 'Rester av oförbränt bränsle i avgaserna. De bidrar till marknära ozon, och en del kan orsaka cancer.'],
        ['katalysator', 'Renar avgaserna från kväveoxider, kolväten och kolmonoxid när den är varm.'],
        ['partiklar', 'Små korn från däck, vägbana, bromsar och avgaser. De skadar lungor och hjärta.']] },

    { id: 'e-eco', area: 'env', sv: 'Sparsam körning',
      core: 'Varje gång du bromsar slösar du bort bränsle som du har betalat för. Titta långt fram, så behöver du sällan bromsa.',
      body: [
        ['ul', ['**Planera.** Upptäck det röda ljuset tidigt, släpp gasen och rulla fram. Har du tur är det grönt när du kommer dit.', '**Rulla med växeln i.** När du släpper gasen motorbromsar bilen och drar inget bränsle.', '**Kom snabbt upp i rätt hastighet** och kör sedan på så hög växel som motorn klarar utan att gå tungt.', '**Håll jämn hastighet.** Låt bilen tappa lite fart uppför och ta igen den nedför.', '**Kör lite långsammare.** Över 70–75 km/h kostar varje ökning med 10 km/h ungefär 0,5–1 dl mer bränsle per mil.']],
        ['h', 'Innan du kör'],
        ['ul', ['Kontrollera däcktrycket.', 'Ta av takbox och takräcke, och töm bagageutrymmet på det du inte behöver.', 'Använd motorvärmare när det är kallt.', 'Undvik tomgångskörning. Skrapa rutorna med motorn avstängd. Många kommuner har en gräns för hur länge motorn får gå på tomgång.', 'Luftkonditionering och stolsvärme drar energi. Stäng av det du inte behöver.']],
        ['why', 'Förare som har lärt sig sparsam körning använder i snitt ungefär 7 % mindre bränsle. Det är också lugnare och säkrare, för den som planerar upptäcker faror tidigare.'],
        ['key', 'Sparsam körning är en av de saker som bedöms på körprovet.'],
        ['trap', 'Sparsam körning är inte samma sak som långsam körning. Hindra inte trafiken för att spara bränsle.']
      ],
      words: [
        ['sparsam körning', 'Att köra så att bilen drar så lite bränsle eller el som möjligt. Kallas också ecodriving.'],
        ['framförhållning', 'Att titta långt fram och planera, så att du slipper bromsa och gasa i onödan.'],
        ['motorbromsa', 'Att släppa gasen med växeln i, så att motorn saktar ner bilen.'],
        ['tomgångskörning', 'När motorn är i gång men bilen står stilla.'],
        ['motorvärmare', 'Värmer motorn innan du startar, så att den drar mindre bränsle och släpper ut mindre.']] },

    { id: 'e-choices', area: 'env', sv: 'Resval och miljözoner',
      core: 'Fråga dig först om du behöver ta bilen över huvud taget.',
      body: [
        ['ul', ['Gå eller cykla de korta resorna. Det är de som släpper ut mest per kilometer.', 'Samla flera ärenden i en resa medan motorn är varm.', 'Samåk, eller åk buss eller tåg.']],
        ['h', 'Miljözoner'],
        ['signs', 'E31 C44'],
        ['table', { head: ['Klass', 'Gäller för', 'Får köra'], rows: [
          ['1', 'Tunga lastbilar och bussar', 'Nyare motorer med lägre utsläpp'],
          ['2', 'Personbilar, lätta lastbilar och lätta bussar', 'Bensin: Euro 5 eller bättre. Diesel: Euro 6'],
          ['3', 'Alla dessa', 'Fordon som drivs med el, bränsleceller eller gas']] }],
        ['p', 'Kommunen bestämmer var miljözonerna ska finnas. Vilken Euroklass din bil har står i vägtrafikregistret.'],
        ['h', 'Ta hand om bilen och vattnet'],
        ['ul', ['Tvätta bilen i en biltvätt. På gatan rinner olja och tungmetaller rakt ut i sjöar och vattendrag.', 'Lämna olja, batterier, kemikalier och gamla däck till återvinning.', 'Lämna en uttjänt bil till en auktoriserad bilskrotare.']],
        ['p', 'I Stockholm och Göteborg betalar du trängselskatt under vissa tider. Kameror läser av registreringsskylten. Syftet är att färre ska köra i rusningstrafik.']
      ],
      words: [
        ['miljözon', 'Område där bara fordon som klarar vissa utsläppskrav får köra.'],
        ['kollektivtrafik', 'Buss, tåg, spårvagn, tunnelbana och båt som alla kan resa med.'],
        ['samåkning', 'När flera som ska åt samma håll åker i samma bil.'],
        ['trängselskatt', 'Skatt på att köra in i, ut ur eller genom delar av Stockholm och Göteborg under vissa tider.']] },

    /* ---------- Personliga förutsättningar ---------- */
    { id: 'y-alcohol', area: 'you', sv: 'Alkohol',
      core: 'Den enda säkra mängden är ingen alls.',
      body: [
        ['table', { head: ['I blodet', 'Brott', 'Straff'], rows: [
          ['**0,2 promille** eller mer', 'Rattfylleri', 'Böter eller fängelse i högst 6 månader'],
          ['**1,0 promille** eller mer', 'Grovt rattfylleri', 'Fängelse i högst 2 år']] }],
        ['p', 'Du kan dömas för grovt rattfylleri även under 1,0 promille, om du var avsevärt påverkad eller om du körde så att det innebar en påtaglig fara. Du förlorar också körkortet.'],
        ['h', 'Så påverkas du'],
        ['ul', ['Du reagerar långsammare och synfältet blir smalare.', 'Omdömet blir sämre samtidigt som självförtroendet växer. Det börjar redan med det första glaset.', 'Du tar risker som du aldrig skulle ta när du är nykter.']],
        ['h', 'Dagen efter'],
        ['ul', ['Bara **tid** gör dig nykter. Kaffe, mat, dusch och träning hjälper inte.', 'Hur fort alkoholen försvinner varierar. Du kan inte räkna ut det exakt.', 'Även med 0,0 promille kör du klart sämre när du är bakfull. I tester ungefär 20 % sämre.']],
        ['why', 'År 2025 dog 203 personer i vägtrafiken i Sverige. 35 av dem dog i olyckor med alkohol eller droger inblandade. Det är ungefär var sjätte.'],
        ['h', 'Det här kan du göra'],
        ['ul', ['Bestäm hur du ska ta dig hem **innan** du går ut.', 'Åk aldrig med en förare som har druckit.', 'Stoppa en vän som tänker köra: ta nyckeln, ring en taxi, erbjud en sovplats. Kör personen ändå ringer du 112.']]
      ],
      words: [
        ['rattfylleri', 'Att köra med minst 0,2 promille alkohol i blodet, eller med narkotika i kroppen.'],
        ['grovt rattfylleri', 'Att köra med minst 1,0 promille alkohol i blodet, avsevärt påverkad eller på ett sätt som innebär påtaglig fara.'],
        ['promille', 'Tusendel. Visar hur stor del av blodet som är alkohol.'],
        ['alkolås', 'Föraren måste blåsa i alkolåset, och bilen startar bara om föraren är nykter.']] },

    { id: 'y-drugs', area: 'you', sv: 'Droger och läkemedel',
      core: 'Narkotika: nolltolerans. Läkemedel: du måste själv bedöma om du kan köra.',
      body: [
        ['key', 'Har du spår av narkotika i blodet när du kör är det **rattfylleri**. Det enda undantaget är läkemedel som en läkare har ordinerat och som du tar enligt ordinationen.'],
        ['ul', ['Spår kan finnas kvar i kroppen i dagar eller veckor, långt efter att du har slutat känna av dem.', 'Cannabis gör att du reagerar långsammare och bedömer tid och avstånd fel.', 'Uppiggande droger gör att du överskattar dig själv och inte märker hur trött du är.', 'Alkohol och droger tillsammans är värre än var för sig.']],
        ['h', 'Läkemedel'],
        ['ul', ['Sömnmedel, starka smärtstillande, lugnande läkemedel och en del allergitabletter kan göra dig dåsig eller långsam.', 'Läs bipacksedeln och fråga på apoteket.', 'Var extra försiktig när du börjar, slutar eller ändrar dosen.', 'Ta aldrig någon annans receptbelagda läkemedel.']],
        ['trap', 'Ett recept gör dig inte lämplig att köra. Är du så påverkad att du inte kan köra säkert är det ändå ett brott.'],
        ['p', 'Sjukdom räknas också. Du får inte köra om du är för sjuk, för trött eller för påverkad för att göra det säkert.']
      ],
      words: [
        ['narkotika', 'Till exempel cannabis, kokain och amfetamin, men också vissa starka läkemedel.'],
        ['nolltolerans', 'Ingen mängd är tillåten. Det gäller för narkotika när du kör.'],
        ['bipacksedel', 'Informationen i läkemedelsförpackningen. Där står om läkemedlet kan påverka din körförmåga.'],
        ['körförmåga', 'Hur väl du klarar att köra just nu. Den blir sämre av till exempel alkohol, trötthet, sjukdom och vissa läkemedel.']] },

    { id: 'y-tired', area: 'you', sv: 'Trötthet, stress och distraktion',
      core: 'Bara sömn hjälper mot trötthet. Allt i mobilen kan vänta.',
      body: [
        ['h', 'Trött'],
        ['ul', ['Varningstecken: du gäspar, ögonlocken är tunga, nacken är stel, du vinglar i körfältet eller minns inte de senaste kilometrarna.', 'Risken är störst på natten och tidigt på morgonen, efter nattarbete och på långa, enformiga vägar.', 'Det här hjälper: stanna på en säker plats, sov 15–20 minuter och rör på dig.', 'Det här hjälper inte: hög musik, öppet fönster, att prata.']],
        ['key', 'Det är förbjudet att köra när du är för trött för att göra det säkert. Trötthet spelar in i 10–40 % av olyckorna.'],
        ['h', 'Stressad'],
        ['ul', ['Stress gör att du ser mindre av det som händer och tar fler chanser.', 'Åk tio minuter tidigare. Det är hela lösningen.', 'Beter sig någon illa? Släpp det. Svara aldrig med bilen.']],
        ['h', 'Distraherad'],
        ['ul', ['Det är förbjudet att hålla mobilen i handen när du kör. Annat som du gör, till exempel att prata i handsfree, är bara tillåtet om det inte påverkar körningen.', 'I 90 km/h hinner du köra **50 meter** i blindo om du tittar ner i två sekunder.', 'Ställ in navigatorn, musiken och stolen innan du startar.', 'Ett samtal i handsfree tar också uppmärksamhet. Säg ”jag ringer upp dig”.']],
        ['p', 'Den som åker med kan hjälpa till: läsa kartan, eller vara tyst en stund.']
      ],
      words: [
        ['distraktion', 'Något som tar din uppmärksamhet från körningen, till exempel mobilen.'],
        ['mikrosömn', 'När du somnar i några sekunder, ofta utan att märka det.'],
        ['uppmärksamhet', 'Att ha tankarna och blicken på trafiken. Den räcker inte till allt på en gång.']] },

    { id: 'y-senses', area: 'you', sv: 'Syn, reaktion och perception',
      core: 'Du ser det du letar efter. Bestäm dig därför för att leta efter cykeln.',
      body: [
        ['ul', ['Du ser skarpt bara i en liten punkt i mitten av synfältet. Resten uppfattar mest rörelser. **Håll därför blicken i rörelse.**', 'Ju fortare du kör, desto smalare blir det område där du hinner uppfatta något. Det kallas **tunnelseende**.', 'Du ser det du väntar dig att se. Många som kör ut framför en motorcykel har faktiskt tittat, men bara efter bilar.', 'Du styr dit du tittar. Vid en sladd: titta dit du vill, inte på trädet.']],
        ['h', 'Fel hastighet, fel avstånd'],
        ['ul', ['Efter en lång körning i hög hastighet känns 50 som att stå stilla. **Lita på hastighetsmätaren, inte på känslan.**', 'Små och mörka fordon, och fordon med bara en lykta, ser ut att vara längre bort än de är.', 'I dimma och mörker verkar allt gå långsammare och vara längre bort.']],
        ['h', 'Reaktionstid'],
        ['table', { head: ['Du är', 'Reaktionstid, ungefär'], rows: [['Pigg och beredd', '1 sekund'], ['Överraskad, trött eller upptagen med mobilen', '2 sekunder eller mer']] }],
        ['why', 'Därför håller du foten över bromsen när du passerar en skola. Då är du redan beredd, och sparar en hel sekund.'],
        ['h', 'Sådant som skymmer'],
        ['ul', ['Stolparna bredvid vindrutan kan dölja en hel bil eller en cyklist. Rör på huvudet.', 'Ögonen behöver flera minuter för att vänja sig vid mörker, och längre tid ju äldre du blir.', 'Behöver du glasögon eller linser för att få köra? Då måste du ha dem på dig.']]
      ],
      words: [
        ['perception', 'Hur hjärnan uppfattar och tolkar det du ser, hör och känner.'],
        ['synfält', 'Allt du kan se utan att flytta blicken.'],
        ['tunnelseende', 'När du bara uppfattar det som finns rakt fram, till exempel vid hög hastighet, stress eller alkohol.'],
        ['bromsberedskap', 'Att släppa gasen och hålla foten över bromsen, beredd att bromsa.']] },

    { id: 'y-attitude', area: 'you', sv: 'Attityd, grupptryck och oerfarenhet',
      core: 'Nya förare krockar sällan för att de har dålig körteknik. De krockar för att de bedömer risken fel.',
      body: [
        ['ul', ['De första åren med körkort är olycksrisken flera gånger större än för erfarna förare.', 'De flesta av oss tror att vi kör bättre än genomsnittet. Det kan inte stämma.', 'Sena kvällar, helger och vänner i bilen ökar risken ännu mer.', 'Att vara skicklig med bilen kan göra det värre, om det gör dig modigare.']],
        ['h', 'Grupptryck'],
        ['p', 'Det är sällan någon som ropar ”kör fortare!”. Oftare är det du som vill imponera. Bestäm redan nu vad du ska säga:'],
        ['ul', ['Som förare: ”Jag kör, jag bestämmer hastigheten.”', 'Som passagerare: ”Sakta ner, eller släpp av mig här.” Ett tydligt ord hjälper oftare än du tror.']],
        ['h', 'Självkännedom'],
        ['p', 'Teoriprovet frågar om det här, och förarprövaren märker det. Avsluta meningarna ärligt:'],
        ['ul', ['Jag blir irriterad i trafiken när …', 'Jag kör gärna för fort när …', 'Det jag har övat minst på är …', 'Om jag är sen brukar jag …']],
        ['key', 'Övning är det bästa skyddet. De som börjar när de är 16 och kör mycket före provet har färre olyckor per kilometer efteråt.'],
        ['why', 'Med erfarenhet går grunderna av sig själva. Då är huvudet fritt att leta efter faror.']
      ],
      words: [
        ['attityd', 'Din inställning, till exempel till hastighet, regler och andra trafikanter.'],
        ['grupptryck', 'När du gör något för att passa in eller imponera, även om ingen har bett dig om det.'],
        ['riskmedvetenhet', 'Att känna till riskerna och ta hänsyn till dem när du kör.'],
        ['självkännedom', 'Att veta hur du själv reagerar, till exempel när du är stressad, arg eller trött.']] },

    { id: 'y-law', area: 'you', sv: 'Påföljder och prövotid',
      core: 'De två första åren är en prövotid. Förlorar du körkortet då måste du göra om proven.',
      body: [
        ['key', '**Prövotiden** är två år från dagen då du klarade körprovet. Blir körkortet återkallat för något som har hänt under den tiden behöver du ett nytt körkortstillstånd, gå riskutbildningen på nytt och göra om båda proven.'],
        ['h', 'Det här kan leda till återkallelse av körkortet'],
        ['ul', ['Rattfylleri, både med alkohol och med narkotika.', 'Grov vårdslöshet i trafik, och smitning.', 'Fortkörning. Normalt mer än **30 km/h** för fort, eller mer än **20 km/h** för fort där gränsen är 30 eller lägre.', 'Att köra mot rött ljus, strunta i stopplikten, inte väja vid ett övergångsställe eller köra om där det är förbjudet.', 'Upprepade mindre trafikbrott.']],
        ['ul', ['**Spärrtiden** är mellan **1 månad och 3 år**. Vid grovt rattfylleri är den minst 1 år.', 'Är spärrtiden längre än 1 år måste du göra om proven, även efter prövotiden.', 'I lindrigare fall kan du få en varning i stället. Den vägs in om det händer något mer.', 'Efter rattfylleri med alkohol kan du ansöka om att få köra med alkolås i stället.']],
        ['h', 'Andra följder'],
        ['ul', ['Böter eller fängelse.', 'Försäkringsbolaget kan kräva tillbaka pengar av dig.', 'Att köra utan körkort är ett brott, **olovlig körning**. Det är också ett brott att låta någon utan körkort köra din bil.']],
        ['p', 'Polisen kan omhänderta körkortet direkt på platsen.']
      ],
      words: [
        ['prövotid', 'De två första åren med B-körkort, räknat från dagen för körprovet. Blir körkortet återkallat då måste du göra om proven.'],
        ['återkallelse', 'Transportstyrelsens beslut att ditt körkort inte längre gäller.'],
        ['spärrtid', 'Tiden efter en återkallelse då du inte kan få ett nytt körkort. Minst en månad och högst tre år.'],
        ['varning', 'Mildare åtgärd än återkallelse. Du får behålla körkortet, men risken att förlora det är stor om det händer något mer.'],
        ['olovlig körning', 'Att köra utan att ha rätt körkort.'],
        ['vårdslöshet i trafik', 'Att vara klart mindre försiktig än vad som krävs för att undvika en olycka. Det är ett brott.']] }
  ];

  /* ---------- Siffror att kunna: används också som kort ---------- */
  const NUMBERS = [
    { sv: 'Stanna och parkera', tip: '10–20–30: övergångsställe och korsning, busshållplats, järnväg.', items: [
      ['n-cross', '10 m', 'Så långt före ett övergångsställe eller en cykelpassage är det förbjudet att stanna', 'Och aldrig på det.'],
      ['n-junction', '10 m', 'Så nära en korsning är det förbjudet att stanna', 'Räknat från den korsande körbanans närmaste ytterkant.'],
      ['n-bus', '20 + 5 m', 'Så långt före och efter märket för busshållplats är det förbjudet att stanna', '20 m före och 5 m efter, om ingen markering visar något annat.'],
      ['n-rail', '30 m', 'Så nära en plankorsning är det förbjudet att parkera', 'Att stanna i den är aldrig tillåtet.'],
      ['n-solid', '3 m', 'Minsta avstånd mellan en stillastående bil och en heldragen linje', 'Annars måste andra korsa linjen.'],
      ['n-24h', '24 timmar', 'Så länge får du som mest parkera på vardagar om inget annat är skyltat', 'Gäller inte vardag före sön- och helgdag.']] },
    { sv: 'Hastighet', tip: '50 i tättbebyggt område, 70 utanför, 110 på motorväg.', items: [
      ['n-50', '50 km/h', 'Högsta tillåtna hastighet inom tättbebyggt område om inget annat är skyltat', 'Kommunen kan bestämma 30 eller 40.'],
      ['n-70', '70 km/h', 'Högsta tillåtna hastighet utanför tättbebyggt område om inget annat är skyltat', 'Kallas bashastighet.'],
      ['n-110', '110 km/h', 'Högsta tillåtna hastighet på motorväg om inget annat är skyltat', 'Upp till 120 där det är skyltat.'],
      ['n-30', '30 km/h', 'Högsta tillåtna hastighet på en cykelgata', 'Och du anpassar hastigheten till cykeltrafiken.'],
      ['n-trailer', '80 km/h', 'Högsta tillåtna hastighet för personbil med släp', ''],
      ['n-buslimit', '50 km/h', 'Upp till den här hastighetsgränsen måste du släppa ut en buss från hållplatsen', ''],
      ['n-lane', '70 km/h', 'Upp till den här hastighetsgränsen får du välja körfält fritt', 'Om det finns minst två markerade körfält i din riktning.'],
      ['n-moped', '45 / 25 km/h', 'Högsta hastighet för moped klass I och moped klass II', 'Klass I körs på vägen, klass II oftast på cykelbana.'],
      ['n-tow', '30 km/h', 'Högsta tillåtna hastighet när en bil bogserar en annan bil', '']] },
    { sv: 'Avstånd och stoppsträcka', tip: 'Dubbel hastighet, fyra gånger så lång bromssträcka.', items: [
      ['n-3s', '3 sekunder', 'Minsta avstånd till fordonet framför när väglaget är bra', 'Mer när det är vått, mörkt eller halt.'],
      ['n-reaction', '÷ 10 × 3', 'Tumregel för reaktionssträckan i meter', '50 km/h: 5 × 3 = 15 m, på en sekund.'],
      ['n-brake', '(÷ 10)² × 0,4', 'Tumregel för bromssträckan i meter på torr väg', '50 km/h: 25 × 0,4 = 10 m.'],
      ['n-x4', '× 4', 'Så mycket längre blir bromssträckan när hastigheten fördubblas', ''],
      ['n-triangle', '100 m', 'Så långt bakom bilen ställer du minst ut varningstriangeln', 'Den krävs där gränsen är högre än 50 och det är förbjudet att stanna.'],
      ['n-dark', '20–30 m', 'På det avståndet ser du en person i mörka kläder i halvljus', 'Med reflex: ungefär 125 m.'],
      ['n-wild', '200 m', 'Så långt kör du till om du har kört på en björn, varg, lo eller ett vildsvin', 'Sedan stannar du, märker ut platsen och ringer 112.']] },
    { sv: 'Däck', tip: '3 mm på vintern, 1,6 mm på sommaren.', items: [
      ['n-summer', '1,6 mm', 'Minsta mönsterdjup på sommardäck enligt lag', 'Minst 3 mm rekommenderas.'],
      ['n-winter', '3 mm', 'Minsta mönsterdjup på vinterdäck när de krävs', 'Minst 5 mm rekommenderas.'],
      ['n-wdates', '1 dec–31 mars', 'Då krävs vinterdäck, om det är vinterväglag', ''],
      ['n-studs', '1 okt–15 april', 'Då är dubbdäck tillåtna', 'Annars bara om det är eller befaras bli vinterväglag.']] },
    { sv: 'Personer i bilen', tip: '', items: [
      ['n-135', '135 cm', 'Barn som är kortare än så ska ha bilbarnstol eller bälteskudde', ''],
      ['n-140', '140 cm', 'Den som är kortare än så bör inte sitta framför en aktiv krockkudde', 'Trafikverkets råd.'],
      ['n-15', '15 år', 'Du ansvarar för att passagerare under den åldern använder bälte', ''],
      ['n-rear', '4–5 år', 'Barn bör åka bakåtvänt minst till den åldern', 'Gärna längre.']] },
    { sv: 'Alkohol och påföljder', tip: '', items: [
      ['n-02', '0,2 promille', 'Gräns för rattfylleri', ''],
      ['n-10', '1,0 promille', 'Gräns för grovt rattfylleri', 'Lägre om du var avsevärt påverkad.'],
      ['n-trial', '2 år', 'Så lång är prövotiden', 'Räknat från dagen för körprovet.'],
      ['n-block', '1 månad–3 år', 'Så lång kan spärrtiden vara', '']] },
    { sv: 'Vikter och last', tip: '', items: [
      ['n-750', '750 kg', 'Högsta totalvikt för ett släp som du alltid får dra med B-körkort', 'Det är ett lätt släp.'],
      ['n-3500', '3 500 kg', 'Högsta sammanlagda totalvikt för bil och tyngre släp med B-körkort', 'Också högsta totalvikt för själva bilen.'],
      ['n-4250', '4 250 kg', 'Högsta sammanlagda totalvikt med utökad B (B96)', ''],
      ['n-1m', '1 m', 'Last som sticker ut mer än så bakom bilen ska märkas ut', ''],
      ['n-20cm', '20 cm', 'Så långt får last sticka ut på varje sida', 'Och högst 260 cm bred totalt.']] },
    { sv: 'Kontrollbesiktning', tip: '36–24–14.', items: [
      ['n-insp1', '36 månader', 'Senast då ska en ny bil besiktas första gången', ''],
      ['n-insp2', '24 månader', 'Längsta tid mellan första och andra besiktningen', ''],
      ['n-insp3', '14 månader', 'Längsta tid mellan besiktningarna därefter', '']] },
    { sv: 'Första hjälpen', tip: '', items: [
      ['n-cpr', '30 : 2', 'Kompressioner och inblåsningar vid hjärt-lungräddning', 'Tryck 5–6 cm djupt, 100–120 gånger i minuten.'],
      ['n-112', '112', 'Nödnumret. Ring det också när du har kört på ett vilt djur', '']] },
    { sv: 'Körkortet', tip: '', items: [
      ['n-16', '16 år', 'Lägsta ålder för att övningsköra med personbil', ''],
      ['n-24', '24 år', 'Lägsta ålder för att vara handledare', 'Med körkort i minst 5 av de senaste 10 åren.'],
      ['n-5y', '5 år', 'Så länge gäller körkortstillståndet, och högst så länge riskutbildningen', ''],
      ['n-52', '52 av 65', 'Så många rätt behöver du för att klara teoriprovet', '70 frågor, varav 5 testfrågor inte räknas. 50 minuter.'],
      ['n-1y', '1 år', 'Så länge gäller ett godkänt teoriprov', 'Du måste klara körprovet inom den tiden.']] }
  ];

  window.KK = window.KK || {};
  Object.assign(window.KK, { AREAS, LESSONS, NUMBERS });
})();
