/* The way to a B licence in Swedish: steps with rules and prices, driving skills, test days and sources. Facts checked 28 December 2026.
   Skill names follow Trafikverket's list of what the driving test can contain, where there is one.
   Text markup is the same as in lessons.js: **bold**, [link](#hash). */
(() => {
  const TS = 'https://www.transportstyrelsen.se/sv/vagtrafik/korkort/ta-korkort/';
  const TV = 'https://www.trafikverket.se/korkort/';
  const SFS = 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/';

  /* date: { key, label, y, what, again, end? } – the page works out when it runs out, y years later. again = what to do then */
  const STEPS = [
    { id: 'eye', sv: 'Gör en synundersökning', chips: ['Hos optiker', 'Högst 2 månader gammal'],
      body: [['ul', ['Boka en synundersökning för körkort hos en legitimerad optiker.', 'Be optikern skicka resultatet direkt till Transportstyrelsen. Ett synintyg på papper går också bra.', 'Gör den precis innan du ansöker om körkortstillstånd. Synintyget får vara högst två månader gammalt.']]],
      links: [] },
    { id: 'permit', sv: 'Ansök om körkortstillstånd', chips: ['Gratis', 'Upp till 4 veckor', 'Gäller 5 år'],
      body: [['p', 'Du måste ha körkortstillstånd för att få övningsköra. Transportstyrelsen prövar om du är lämplig att köra, bland annat om din syn och hälsa är tillräckligt bra.'],
        ['ul', ['Ansök i e-tjänsten med e-legitimation, eller skicka in blanketten.', 'Svara sanningsenligt på frågorna i hälsodeklarationen.', 'Du kan ansöka före 16 års ålder, men du får inte övningsköra förrän du har fyllt 16.', 'Körkortstillståndet går inte att förlänga. Går det ut ansöker du om ett nytt.']]],
      date: { key: 'permit', label: 'Körkortstillståndet beviljades den', y: 5, what: 'Körkortstillståndet', again: 'Ansök om ett nytt.' },
      links: [['Ansök hos Transportstyrelsen', TS + 'korkortstillstand/']] },
    { id: 'team', sv: 'Skaffa handledare eller trafikskola', chips: ['Handledare: upp till 4 veckor', 'Gäller 5 år'],
      body: [['p', 'Gör gärna både och: trafikskolan lär dig nya saker, och privat övningskörning ger dig timmarna.'],
        ['h', 'Privat övningskörning'],
        ['ul', ['Handledaren ska ha fyllt 24 år och ha haft körkort i minst fem av de senaste tio åren.', 'Handledaren ansöker om att bli godkänd för just **dig**. Det räcker inte att vara godkänd för någon annan.', 'I bilen ska ni ha ditt körkortstillstånd, din legitimation, handledarbeviset och den gröna skylten ÖVNINGSKÖR, väl synlig bakifrån.', 'Handledaren räknas som förare och ska vara nykter, utvilad och inte ha mobilen i handen.']],
        ['h', 'Trafikskola'],
        ['ul', ['Där behöver du bara körkortstillståndet och legitimation. Många trafikskolor har också riskutbildning.']],
        ['trap', 'På äldre sidor står det att ni båda måste gå en introduktionsutbildning. Det kravet togs bort den 1 augusti 2026.']],
      date: { key: 'sup', label: 'Handledaren godkändes den', y: 5, what: 'Handledarskapet', again: 'Handledaren måste ansöka igen.' },
      links: [['Regler för handledare', TS + 'handledarskap-och-ovningskorning/handledare/'], ['Regler för övningskörning', TS + 'handledarskap-och-ovningskorning/ovningskora/']] },
    { id: 'theory', sv: 'Läs teorin', meter: 'theory', chips: [],
      body: [['p', 'Läs samtidigt som du övningskör. En regel som du använde på vägen i går är lättare att komma ihåg i dag.'],
        ['ul', ['Ta en eller två lektioner om dagen, svara på frågorna och markera lektionen som klar.', 'Gör dagens kort under [Öva](#practise). De kommer tillbaka precis innan du hinner glömma dem.', 'Tumregel: du är redo när du har klarat tre övningsprov i rad med några poängs marginal.']]],
      go: ['#theory', 'Öppna lektionerna'], links: [] },
    { id: 'drive', sv: 'Övningskör', meter: 'drive', chips: ['Från 16 år'],
      body: [['p', 'Från en tom parkeringsplats till ett genrep inför körprovet, en ny sak i taget. Markera hur långt du har kommit och skriv upp varje körpass.']],
      go: ['#drive', 'Öppna körplanen'], links: [] },
    { id: 'risk1', sv: 'Gå riskutbildning del 1', chips: ['Före teoriprovet', 'Gäller 5 år'],
      body: [['ul', ['Kallas ofta riskettan. Den handlar om alkohol, droger, trötthet och andra riskfyllda beteenden i trafiken.', 'Båda delarna ska vara klara före **teoriprovet**, inte bara före körprovet.', 'Utbildaren registrerar att du har gått den. Du behöver inte skicka in något.', 'Varje utbildare sätter sitt eget pris, så jämför några stycken.']]],
      date: { key: 'risk1', label: 'Del 1 klar den', y: 5, what: 'Riskutbildning del 1', again: 'Du måste gå den igen.' },
      links: [['Hitta en utbildare', 'https://listautbildare.transportstyrelsen.se/'], ['Om riskutbildningen', TS + 'riskutbildning/riskutbildning-bil/']] },
    { id: 'risk2', sv: 'Gå riskutbildning del 2', chips: ['Halkbana', 'Gäller 5 år'],
      body: [['ul', ['Kallas ofta risktvåan. Den handlar om hastighet, säkerhet och körning i olika väg- och väderförhållanden, med övningar på halkbana.', 'Gå den sent i utbildningen, när du kan hantera bilen utan att tänka på det. Då lär du dig mer.', 'Kontrollera att kursen gäller personbil. Den för motorcykel räknas inte.']]],
      date: { key: 'risk2', label: 'Del 2 klar den', y: 5, what: 'Riskutbildning del 2', again: 'Du måste gå den igen.' },
      links: [['Hitta en utbildare', 'https://listautbildare.transportstyrelsen.se/']] },
    { id: 'book', sv: 'Boka teoriprov och körprov', chips: ['1 420 kr + bil 800 kr', 'Du ska ha fyllt 18'],
      body: [['ul', ['Boka teoriprovet och körprovet samtidigt, med två eller tre veckor emellan. Då hinner du göra om teoriprovet om det behövs.', 'Hyr bil samtidigt. Din egen bil är **inte** tillåten. Det måste vara Trafikverkets bil eller en bil från en trafikskola.', 'Finns det inga tider? Titta ofta, för avbokade tider kommer tillbaka.', 'Kan du inte komma ska du avboka minst 24 timmar före.']]],
      dates: [{ key: 'ktestAt', label: 'Teoriprovet är bokat till' }, { key: 'dtestAt', label: 'Körprovet är bokat till' }],
      links: [['Boka hos Trafikverket', 'https://fp.trafikverket.se/boka/#/'], ['Priser', TV + 'boka-betala-och-avboka-prov/priser/']] },
    { id: 'ktest', sv: 'Klara teoriprovet', chips: ['70 frågor', '50 minuter', '52 av 65 rätt'],
      body: [['ul', ['I lagen heter det **kunskapsprov**. Du kan göra det på 15 språk.', 'Fem av de 70 frågorna är testfrågor som inte räknas. Du får inte veta vilka.', 'Var där minst 30 minuter före. Först kontrolleras din legitimation, och du blir fotograferad.', 'Du ser direkt på skärmen om du är godkänd, och inom vilka områden du svarade fel.', 'Blir du underkänd kan du försöka igen en annan dag.']],
        ['key', 'Ett godkänt teoriprov gäller i ett år. Du måste klara körprovet inom den tiden.'],
        ['p', 'Allt du ska ta med och tänka på står under [Provdagen](#drive/test).']],
      go: ['#practise/mock', 'Gör ett övningsprov'],
      date: { key: 'ktest', label: 'Teoriprovet godkänt den', y: 1, what: 'Teoriprovet', again: 'Du måste göra om det.' },
      links: [['Om teoriprovet', TV + 'ta-korkort/personbil-och-latt-lastbil/']] },
    { id: 'dtest', sv: 'Klara körprovet', chips: ['45 minuter', 'Tätort och landsväg'],
      body: [['p', 'Körprovet kallas ofta uppkörning. Du gör en säkerhetskontroll, några manövrer och kör i tätort och på landsväg. Förarprövaren bedömer körningen som helhet.'],
        ['p', 'Gör du provet med automatväxlad bil får du villkoret kod 78 på körkortet och får bara köra automat. Vill du köra manuellt senare måste du göra ett nytt körprov.']],
      go: ['#drive/test', 'Se hur provet går till'],
      date: { key: 'dtest', label: 'Körprovet godkänt den', y: 2, what: 'Prövotiden', end: 'slutar' },
      links: [['Trafikverket om körprovet', TV + 'ta-korkort/personbil-och-latt-lastbil/sa-gar-korprovet-till/']] },
    { id: 'licence', sv: 'Få körkortet', chips: ['450 kr', '2 års prövotid'],
      body: [['ul', ['Du får köra från den dag då körkortet är utfärdat. Datumet står på Mina sidor hos Transportstyrelsen.', 'Körkortet kommer med rekommenderat brev. Tills du har fått det får du bara köra i Sverige, med legitimation på dig, i högst två månader.', 'De två första åren är en **prövotid**, räknat från dagen då du klarade körprovet. Blir körkortet återkallat under den tiden börjar du om med körkortstillstånd, riskutbildning och båda proven.', 'Körkortet ska förnyas inom tio år. Sista giltighetsdagen står på det.']]],
      links: [['Mina sidor', 'https://minasidor.transportstyrelsen.se/']] }
  ];

  const COSTS = {
    rows: [['Körkortstillstånd', 'gratis'], ['Teoriprov', '420 kr', '520 kr efter kl. 18 och på helger'], ['Körprov', '1 000 kr', '1 400 kr efter kl. 18 och på helger'], ['Hyra av Trafikverkets bil', '800 kr'], ['Foto på förarprovskontoret', '120 kr'], ['Tillverkningsavgift för körkortet', '450 kr', 'från den 1 januari 2027, innan dess 375 kr']],
    sum: '2 790 kr',
    note: 'Utöver det betalar du för synundersökningen, riskutbildningens båda delar och eventuella körlektioner. De företagen sätter sina egna priser, så jämför. Varje nytt försök på ett prov kostar fullt pris igen.'
  };

  const CHANGES = [
    ['1 augusti 2026', 'Introduktionsutbildningen för elev och handledare är borttagen. Handledaren måste fortfarande bli godkänd.'],
    ['19 augusti 2026', 'Ett godkänt teoriprov gäller i ett år. Tidigare var det fyra månader.'],
    ['1 januari 2027', 'Tillverkningsavgiften för körkortet höjs från 375 till 450 kr.'],
    ['5 januari 2027', 'Ny symbol på varningsmärket för järnvägskorsning med bommar, och ett nytt märke på bommarna: Kör genom bommen. De gamla märkena får sitta kvar till 2041, så lär dig båda.']
  ];

  /* skills: [id, name, how, ready when, lesson] */
  const STAGES = [
    { id: 'car', sv: 'Lära känna bilen', where: 'En tom parkeringsplats eller gårdsplan, i dagsljus. Även här behöver du körkortstillstånd och en godkänd handledare.', skills: [
      ['seat', 'Körställning', 'Trampa ner pedalerna helt: knät ska fortfarande vara lätt böjt. Handlederna ska nå rattens överkant. Nackskyddets överkant ska vara i höjd med hjässan.', 'Du gör det varje gång, innan du startar motorn.', 's-belts'],
      ['start', 'Starta och stanna', 'Trampa ner kopplingen, lägg i ettans växel och släpp sedan upp kopplingen långsamt tills bilen vill i väg. Det kallas dragläge. Håll kvar foten där ett ögonblick.', 'Tio starter i rad utan motorstopp, och stopp som ingen märker.', 'c-gears'],
      ['gears', 'Växla', 'Titta på vägen, inte på växelspaken. Växla upp tidigt. Bromsa först ner farten och välj sedan den växel som passar. Med automat hoppar du över det här.', 'Du växlar utan att titta och hoppar över växlar när det passar.', 'c-gears'],
      ['steer', 'Styra', 'Titta långt fram, dit du vill. Händerna följer blicken.', 'Du kör slalom mellan koner eller kassar utan att nudda dem.', ''],
      ['creep', 'Krypkörning', 'Styr farten med kopplingen i dragläge och en lätt fot på bromsen. Du behöver det i köer och korsningar och när du parkerar.', 'Du rullar i gångfart i 20 meter och stannar exakt vid en linje.', 'c-gears'],
      ['reverse', 'Backning', 'Vrid dig om och titta genom bakrutan. Kör sakta, och håll koll på bilens front när du svänger, för den går utåt.', 'Du backar rakt och runt ett hörn, och har koll på alla omkring dig.', ''],
      ['hill', 'Start i lutning', 'Håll bilen stilla med fotbromsen eller parkeringsbromsen tills motorn drar, och släpp sedan.', 'Bilen rullar inte bakåt alls, inte ens i en brant backe.', 'c-gears'],
      ['controls', 'Användande av reglage', 'Leta upp reglagen för blinkers, hel- och halvljus, vindrutetorkare, defroster och varningsblinkers medan bilen står stilla. Använd dem sedan när du kör.', 'Du hittar rätt reglage utan att titta ner.', 'r-lamps'],
      ['check', 'Säkerhetskontroll', 'Belysning, däck, bromsar, styrning, vätskor, vindrutetorkare och signalhorn. Säg högt vad du tittar på och varför.', 'Du kan visa och förklara varje punkt utan fusklapp.', 'c-check'],
      ['brake', 'Effektiv bromsning', 'På en tom väg som handledaren väljer. Trampa hårt på bromsen direkt och håll den nere tills du står stilla, med kopplingen nedtrampad om bilen är manuell. Pedalen vibrerar när ABS arbetar. Fortsätt att trampa.', 'Du stannar från 50 km/h utan att lätta på bromsen. På körprovet gör du det från minst 50.', 'c-brakes'] ] },
    { id: 'quiet', sv: 'Lugna gator', where: 'Ett bostadsområde med lite trafik. Kör samma runda tills den känns tråkig.', skills: [
      ['scan', 'Avsökning', 'Långt fram först, sedan nära, sedan speglarna, om och om igen. Säg vad du ser.', 'Du ser en boll, ett bromsljus eller en öppen bildörr innan handledaren gör det.', 's-gap'],
      ['place', 'Placering', 'Till höger, men med en dryg meter till parkerade bilar, om någon skulle öppna en dörr.', 'Du håller rätt placering utan att tänka på det, även när du växlar.', 'r-lanes'],
      ['pull', 'Start från vägkant', 'Titta i speglarna, blinka vänster och titta över axeln precis innan du kör ut.', 'Du kör ut mjukt utan att någon behöver bromsa eller väja.', 'r-lanes'],
      ['rrule', 'Högerregeln', 'Sänk farten före varje korsning utan vägmärken, och titta åt höger tidigt.', 'Du säger vem som ska väja innan du är framme vid korsningen, varje gång.', 'r-priority'],
      ['turns', 'Svänga', 'Speglar, blinkers, titta över axeln. Bromsa sedan och sväng. Till vänster släpper du fram mötande trafik.', 'Du svänger lugnt och genar aldrig.', 'r-lanes'],
      ['meet', 'Möte på smala gator', 'Är hindret på din sida så väntar du. Stanna tidigt, där det finns plats.', 'Du stannar på rätt ställe och slipper backa.', 'r-overtake'],
      ['uturn', 'Vändning', 'Välj en plats där du ser långt åt båda hållen. En sidogata är ofta bättre än själva vägen.', 'Du väljer själv en bra plats och vänder med få rörelser.', ''],
      ['kerb', 'Fickparkering', 'Stanna bredvid den främre bilen, backa sakta, sväng in och räta sedan upp. Titta runt dig hela tiden.', 'Tre i rad, högst två handsbredder från trottoarkanten, på en gata med lite trafik.', 'r-parking'],
      ['bay', 'Parkering i ruta', 'Backa in när du kan. Då ser du bra när du ska köra ut.', 'Du står rakt mellan linjerna, både när du har kört in och när du har backat in.', 'r-parking'] ] },
    { id: 'town', sv: 'Körning i tätort', where: 'Börja en söndagsmorgon och gå sedan över till tider med mer trafik.', skills: [
      ['yield', 'Väjningsplikt och stopplikt', 'Visa tidigt att du tänker väja: sänk farten i god tid. Vid stopplikt står du stilla vid linjen och kryper sedan fram tills du ser.', 'De andra behöver aldrig undra om du tänker väja.', 'r-priority'],
      ['lights', 'Signalreglerad korsning', 'Titta på signalen på långt håll. Har den varit grön länge? Var beredd på gult.', 'Gult överraskar dig aldrig, och du blir aldrig stående i en korsning.', 'r-lights'],
      ['round', 'Cirkulationsplats', 'Sänk farten, titta åt vänster och välj körfält innan du kör in. Blinka höger när du ska ut.', 'Du hittar luckan medan du rullar, även där det finns två körfält.', 'r-round'],
      ['lanes', 'Körfält och körfältsbyte', 'Läs vägvisarna tidigt och lägg dig i rätt körfält i god tid. Spegel, blinkers, titta över axeln, byt.', 'Ingen behöver bromsa för dig.', 'r-lanes'],
      ['cross', 'Oskyddade trafikanter', 'Ha foten över bromsen när du närmar dig ett övergångsställe. Titta över höger axel före varje högersväng.', 'Du ser den som ska gå över innan personen är framme vid vägkanten.', 'r-crossings'],
      ['buses', 'Passerande av stillastående fordon', 'Släpp ut bussen där gränsen är högst 50. Räkna med att någon springer ut framför bussen eller öppnar en bildörr.', 'Du saktar ner bredvid varje buss som står stilla.', 'r-transit'],
      ['works', 'Körning i vägarbetsområde', 'Följ de orange märkena, håll den lägre hastigheten och se upp för människor och maskiner.', 'Du kommer igenom utan plötsliga stopp eller körfältsbyten.', 's-tunnels'],
      ['find', 'Självständig körning mot mål', 'Handledaren säger vart ni ska, och du gör resten. Kör du fel fortsätter du lugnt och vänder när det är säkert.', 'Du hittar fram med bara vägvisarna, och en felkörning stressar dig inte.', ''] ] },
    { id: 'country', sv: 'Körning på landsväg', where: 'Vägar där gränsen är 70 till 90, först i dagsljus och på torr väg.', skills: [
      ['bends', 'Kurvor', 'Bromsa före kurvan, medan vägen är rak. Titta så långt genom kurvan som du kan.', 'Du behöver aldrig bromsa mitt i en kurva.', 's-country'],
      ['join', 'Infart till och sväng från landsväg', 'När du kör in: vänta på en stor lucka och öka sedan farten snabbt. När du svänger av: blinka tidigt och bromsa sent, men mjukt.', 'Du bedömer luckan rätt, och ingen bakom dig blir överraskad.', 's-country'],
      ['over', 'Omkörning', 'Fråga först: behöver jag, får jag, kan jag? Gör det sedan snabbt. Avbryt så fort du är osäker.', 'Du kan säga varför du kör om, eller varför du låter bli.', 'r-overtake'],
      ['being', 'Möte och att bli omkörd', 'Håll åt höger, och titta längs högerkanten när du möter tunga lastbilar. Öka aldrig farten när någon kör om dig.', 'Du hjälper den andra föraren att komma förbi på ett säkert sätt.', 'r-overtake'],
      ['rail', 'Järnvägskorsning', 'Sänk farten, titta åt båda hållen och kör över först när det finns plats för dig på andra sidan.', 'Du vet alltid var du skulle stanna innan du är framme vid spåret.', 'r-rail'],
      ['narrow', 'Smal och krokig väg', 'Kör så att du kan stanna på den del av vägen som du ser. Kan det komma en bil: på halva den sträckan.', 'Du möter en traktor efter ett backkrön utan att bli rädd.', 's-country'] ] },
    { id: 'motorway', sv: 'Motorväg och motortrafikled', where: 'Kör första gången när det är lugnt, och bara två eller tre avfarter.', skills: [
      ['mjoin', 'Påfart', 'Använd hela accelerationsfältet för att komma upp i samma hastighet som de andra. Spegel, blinkers, titta över axeln, kör mjukt in.', 'Du kör in i trafikens hastighet utan att någon behöver bromsa.', 's-motorway'],
      ['mlanes', 'Körfältsbyte och omkörning', 'Titta långt bakåt, för andra kan komma mycket fortare. Gå tillbaka till höger när du har kört om.', 'Du håller till höger utom när du kör om.', 's-motorway'],
      ['mgap', 'Avstånd', 'Tre sekunder till bilen framför, mer i regn. Titta förbi den, på bilarna längre fram.', 'Du håller avståndet även när andra kör in framför dig.', 's-gap'],
      ['mexit', 'Avfart', 'Lägg dig till höger i god tid, blinka och bromsa i retardationsfältet, inte före. Titta på hastighetsmätaren: efter motorvägen känns 70 långsamt.', 'Du har rätt hastighet när avfarten tar slut.', 's-motorway'],
      ['tunnel', 'Tunnel', 'Av med solglasögonen, på med halvljuset och radion. Lägg märke till nödutgångarna.', 'Du kan säga vad du skulle göra om det kom rök.', 's-tunnels'] ] },
    { id: 'hard', sv: 'Mörker och halka', where: 'Vänta tills bilen känns lätt att hantera. Ta vara på hösten och vintern när de kommer.', skills: [
      ['beam', 'Helljus och halvljus', 'Blända av i god tid när du möter någon och när du kommer nära en bil framför. Slå på helljuset igen så snart ni har mötts.', 'Du bländar aldrig någon och glömmer aldrig att slå på helljuset igen.', 'r-lamps'],
      ['dark', 'Nedsatt sikt och mörker', 'Sänk farten när du bara har halvljus. Titta längs högerkanten när du möter någon.', 'Du håller en hastighet där du hinner stanna för en person i mörka kläder.', 's-dark'],
      ['rain', 'Regn och vattenplaning', 'Lägre hastighet, längre avstånd, och undvik hjulspåren där vattnet står.', 'Du märker när styrningen känns lätt, och du vet vad du ska göra.', 's-dark'],
      ['ice', 'Riskfyllt väglag', 'Gör allt mjukt. Känn av väglaget med en försiktig inbromsning där ingen är bakom dig.', 'Du känner hur halt det är innan du behöver veta det.', 's-winter'],
      ['winter', 'Planera en vinterresa', 'Kontrollera väder och väglag, gör rent alla rutor och lyktor och räkna med extra tid.', 'Du kan också bestämma dig för att inte köra.', 's-winter'] ] },
    { id: 'whole', sv: 'Hela körningen', where: 'Olika sorters vägar som du inte känner till, på olika orter och tider.', skills: [
      ['long', '45 minuter på egen hand', 'Tätort, landsväg och en parkering i samma körning. Handledaren säger bara vart ni ska.', 'Handledaren behövde inte säga eller göra något, två gånger i rad.', ''],
      ['talk', 'Kommentarskörning', 'Berätta för handledaren om risker innan de blir till något: ”bussen står stilla, någon kan springa ut”.', 'Du pratar om vad som kan hända, inte bara om vad som händer.', 's-gap'],
      ['eco', 'Sparsam körning', 'Planera så att du sällan behöver stanna. Rulla med växeln i fram mot rött ljus.', 'Det har blivit ditt vanliga sätt att köra.', 'e-eco'],
      ['why', 'Förklara dina val', 'Välj tre situationer efter körningen och säg varför du gjorde som du gjorde.', 'Du hittar dina egna misstag innan någon annan påpekar dem.', 'y-attitude'],
      ['trial', 'Genrep inför körprovet', 'Låt en trafikskola, eller en annan godkänd handledare, spela förarprövare. Börja med säkerhetskontrollen.', 'Du hade blivit godkänd.', ''] ] }
  ];

  /* ways to describe a drive in the log */
  const CONDITIONS = [['town', 'Tätort'], ['country', 'Landsväg'], ['motorway', 'Motorväg'], ['dark', 'Mörker'], ['rain', 'Regn'], ['ice', 'Snö eller is'], ['new', 'Okända vägar']];

  const TESTDAY = {
    theory: [['k-id', 'Fysisk, giltig id-handling. Freja eID och digitalt BankID-kort gäller inte'], ['k-early', 'På plats 30 minuter före, för legitimationskontroll och foto'], ['k-risk', 'Riskutbildningens båda delar är klara och registrerade'], ['k-permit', 'Körkortstillståndet gäller fortfarande'], ['k-eyes', 'Glasögon eller linser om du behöver dem, men inga smarta glasögon med kamera'], ['k-phone', 'Mobilen helt avstängd. Miniräknare finns på plats'], ['k-sleep', 'Du har sovit och ätit']],
    drive: [['d-id', 'Samma sorts id-handling som vid teoriprovet'], ['d-pass', 'Teoriprovet blev godkänt för mindre än ett år sedan'], ['d-car', 'Bilen är bokad: Trafikverkets eller en trafikskolas'], ['d-gear', 'Du har övat i samma sorts bil, manuell eller automat'], ['d-eyes', 'Glasögon eller linser om du behöver dem, men inga smarta glasögon med kamera'], ['d-shoes', 'Skor som du brukar köra i'], ['d-check', 'Du har repeterat säkerhetskontrollen'], ['d-sleep', 'Du har sovit och ätit']],
    course: ['Förarprövaren möter dig och ni går till bilen tillsammans. Är du nervös så säg det. Det är mycket vanligt, och då kan ni prata en stund innan ni börjar.', '**Säkerhetskontroll.** Du får kontrollera några saker: belysning, signalhorn, vindrutetorkare, styrning, bromsar, däck, vätskor eller varningslampor. Är något fel berättar du vad du skulle göra. Når du inte eller klarar du inte något ber du om hjälp.', 'Du ställer in stolen, nackskyddet, ratten, speglarna och bältet.', '**Särskild manövrering.** Något av det här: effektiv bromsning från minst 50 km/h, parkering, backning, start i lutning, vändning eller start från vägkant.', '**Körning i trafik** i tätort och på landsväg, kanske också på motorväg. En del av tiden kör du självständigt mot ett mål som du känner till eller som är skyltat.', 'Förarprövaren kan ställa frågor om något som hände på vägen.'],
    judge: ['Fordonskännedom', 'Manövrering', 'Miljö och sparsam körning', 'Trafikregler', 'Trafiksäkerhet och beteende'],
    know: ['Ett enstaka motorstopp gör dig inte underkänd. Starta lugnt igen.', 'En felkörning gör dig inte underkänd. Vänd när det är säkert och fortsätt.', 'För låg hastighet **kan** göra dig underkänd, eftersom det kan visa att du planerar dåligt.', 'Du får använda backkameran, men bara som komplement till att titta runt dig.', 'Det är normalt med två förarprövare i bilen. Den ena kan vara under utbildning.']
  };

  const SUPERVISOR = ['Du räknas som förare. Reglerna om alkohol, trötthet och mobil gäller dig.', 'Ta med handledarbeviset. Eleven tar med körkortstillståndet och legitimation. Skylten ÖVNINGSKÖR sitter bak.', 'Bestäm en ny sak att öva på innan ni startar, och välj en plats som passar.', 'Säg vart ni ska tidigt och lugnt: ”Sväng höger i nästa korsning.”', 'Titta själv i speglarna, hela tiden.', 'Låt eleven berätta först efteråt: vad gick bra, och vad ska ni öva på nästa gång?'];

  const SOURCES = [
    ['Trafikverket', [['Prov för personbil och lätt lastbil', TV + 'ta-korkort/personbil-och-latt-lastbil/'], ['Så går körprovet till', TV + 'ta-korkort/personbil-och-latt-lastbil/sa-gar-korprovet-till/'], ['Teoriprovet på annat språk', TV + 'ta-korkort/personbil-och-latt-lastbil/teoriprovet-pa-annat-sprak/'], ['Före provet', TV + 'ta-korkort/fore-provet/'], ['Priser', TV + 'boka-betala-och-avboka-prov/priser/'], ['Säkerhet på väg', 'https://www.trafikverket.se/resa-och-trafik/trafiksakerhet/sakerhet-pa-vag/'], ['Säkerhet i vägtunnlar', 'https://www.trafikverket.se/resa-och-trafik/trafiksakerhet/sakerhet-pa-vag/sakerhet-i-vagtunnlar/'], ['Säkerhet vid plankorsningar', 'https://www.trafikverket.se/resa-och-trafik/trafiksakerhet/sakerhet-vid-jarnvag/sakerhet-vid-plankorsningar/']]],
    ['Transportstyrelsen', [['Körkortstillstånd', TS + 'korkortstillstand/'], ['Övningsköra', TS + 'handledarskap-och-ovningskorning/ovningskora/'], ['Riskutbildning', TS + 'riskutbildning/riskutbildning-bil/'], ['Nytt körkort efter återkallelse', 'https://www.transportstyrelsen.se/sv/vagtrafik/korkort/forlorat-korkort/nytt-korkort-efter-aterkallelse/'], ['Vägmärken', 'https://www.transportstyrelsen.se/sv/vagtrafik/trafikregler-och-vagmarken/vagmarken/'], ['Vinterdäck', 'https://www.transportstyrelsen.se/sv/vagtrafik/fordon/fordonsregler/dack/vinterdack/'], ['Kursplan för behörighet B', 'https://www.transportstyrelsen.se/TSFS/TSFS%202011_20.pdf']]],
    ['Lagar och förordningar', [['Trafikförordningen', SFS + 'trafikforordning-19981276_sfs-1998-1276/'], ['Förordningen om vägtrafikdefinitioner', SFS + 'forordning-2001651-om-vagtrafikdefinitioner_sfs-2001-651/'], ['Vägmärkesförordningen', SFS + 'vagmarkesforordning-200790_sfs-2007-90/'], ['Körkortslagen', SFS + 'korkortslag-1998488_sfs-1998-488/'], ['Lagen om straff för vissa trafikbrott', SFS + 'lag-1951649-om-straff-for-vissa-trafikbrott_sfs-1951-649/']]],
    ['Mer', [['NTF, frågor och svar', 'https://ntf.se/fragor-och-svar/bil/'], ['1177, första hjälpen', 'https://www.1177.se/olyckor--skador/akuta-rad---forsta-hjalpen/']]]
  ];

  Object.assign(window.KK, { ROAD: { STEPS, COSTS, CHANGES, STAGES, CONDITIONS, TESTDAY, SUPERVISOR, SOURCES } });
})();
