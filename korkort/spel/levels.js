/* The game's content: what stands along the roads, the levels, and what the game says when you do something right or wrong. */
(() => {
  const KS = window.KS;

  /* Crossings, parked cars, the bus stop and the railway. s: metres from the first of the two nodes. side: 1 is the right side seen from that node. */
  KS.dress = W => {
    const f = W.feature;
    f('S1', 'S2', { t: 'zebra', s: 118 }); f('S5', 'R1', { t: 'zebra', s: 112 }); f('C31', 'C41', { t: 'zebra', s: 82 }); f('C53', 'S5', { t: 'zebra', s: 62, bike: true, w: 3 }); f('R1', 'R3', { t: 'zebra', s: 118, bike: true, w: 3 });
    f('S5', 'R1', { t: 'busstop', s: 62, side: 1 }); f('S2', 'S1', { t: 'busstop', s: 60, side: 1 });
    f('V31', 'V32', { t: 'parked', s: 48, side: 1, len: 22, n: 3, off: .55, gap: true, room: .65 }); f('V22', 'V32', { t: 'parked', s: 64, side: 1, len: 13, n: 2, block: 2.35 }); f('V12', 'V22', { t: 'parked', s: 66, side: -1, len: 12, n: 2, off: .55, room: .65 });
    f('V13', 'S1', { t: 'parked', s: 58, side: 1, len: 13, n: 2, block: 2.35 }); f('C41', 'S4', { t: 'parked', s: 60, side: 1, len: 24, n: 4, off: .5, bay: true }); f('S3', 'C33', { t: 'parked', s: 62, side: 1, len: 24, n: 4, off: .5, bay: true });
    /* The practice road: lines to stop at, cones where you brake, and signs before the bends and the hill */
    for (const s of [212, 618]) f('T0', 'T1', { t: 'line', s }); f('T0', 'T1', { t: 'cones', s: 882 });
    for (const [s, ...list] of [[34, ['C31-50', .95]], [212, ['#Stanna här', 2.6]], [228, ['A2', 1.05]], [545, ['A4', 1.05]], [618, ['#Stanna här', 2.6]], [660, ['A3', 1.05]], [882, ['#Bromsa här', 2.6]]]) f('T0', 'T1', { t: 'sign', s, list });
    f('L1', 'L2', { t: 'rail', s: 262, h: Math.PI / 2 + .02 });
    /* Where the parked cars stand. The gap is where the child runs out. */
    W.props = []; let body = 0; for (const e of W.E) for (const p of e.feats) if (p.t === 'parked') {
      const dir = p.s < e.len / 2 || !p.gap ? 1 : -1, at = p.gap ? [-9, -3.2, 2.4, 13.2].map(d => p.s + d * dir) : Array.from({ length: p.n }, (_, i) => p.s + (i - (p.n - 1) / 2) * p.len / p.n), off = p.block ? e.hw - 1.05 : p.bay ? e.hw + 1.4 : e.hw + .75;
      for (const s of at) { const q = e.path.at(s, p.side * off, {}); W.props.push({ kind: 'car', type: 'car', x: q.x, z: q.z, h: q.h + (p.side < 0 ? Math.PI : 0), len: 4.5, wid: 1.85, solid: true, body: body++ % 3, still: true }); }
    }
  };

  /* What you did wrong (t), why it matters (w) and the lesson that explains it (l). hard: the kind of mistake that makes an examiner step in. */
  KS.RULES = {
    'hogerregeln': { hard: 1, t: 'Du släppte inte fram den som kom från höger', w: 'Korsningen har inga märken om väjning. Då gäller högerregeln: du väjer för fordon som kommer från höger.', l: 'r-priority' },
    'vajningsplikt': { hard: 1, t: 'Du körde ut framför någon', w: 'Triangeln och hajtänderna betyder väjningsplikt. Du väjer för fordon från båda hållen och kör först när ingen behöver bromsa.', l: 'r-priority' },
    'stopplikt': { hard: 1, t: 'Du körde ut framför någon', w: 'Vid stopplikt stannar du helt och väjer sedan för fordon från båda hållen. Kör först när ingen behöver bromsa.', l: 'r-priority' },
    'stopplikt-stanna': { hard: 1, t: 'Du stannade inte helt', w: 'Vid stopplikt ska hjulen stå stilla vid stopplinjen, även när det är tomt på vägen.', l: 'r-priority' },
    'vanstersvang': { hard: 1, t: 'Du svängde framför en mötande', w: 'När du svänger vänster släpper du först fram dem som kommer emot dig och ska rakt fram eller åt höger.', l: 'r-priority' },
    'cirkulation': { hard: 1, t: 'Du körde in framför någon i cirkulationsplatsen', w: 'Du väjer för alla fordon som redan är i cirkulationsplatsen. De kommer från vänster.', l: 'r-round' },
    'rott': { hard: 1, t: 'Du körde mot rött ljus', w: 'Rött betyder stanna vid stopplinjen. Rött och gult tillsammans betyder också stanna, men gör dig redo att köra.', l: 'r-lights' },
    'gult': { hard: 1, t: 'Du körde mot gult ljus', w: 'Gult betyder stanna. Du får fortsätta bara om du är så nära att det skulle vara farligt att stanna, och här hade du hunnit.', l: 'r-lights' },
    'overgangsstalle': { hard: 1, t: 'Du släppte inte fram den gående', w: 'Vid ett obevakat övergångsställe har du väjningsplikt mot den som har gått ut på det eller just ska gå ut.', l: 'r-crossings' },
    'svang-gaende': { hard: 1, t: 'Du släppte inte fram den gående', w: 'När du har svängt kör du med låg hastighet och släpper fram dem som går över vägen du kör in på, även när du har grönt.', l: 'r-crossings' },
    'svang-cykel': { hard: 1, t: 'Du svängde framför en cyklist', w: 'När du svänger ska du släppa fram den som cyklar rakt fram på cykelpassagen. Titta över axeln innan du svänger.', l: 'r-crossings' },
    'cykeloverfart': { hard: 1, t: 'Du släppte inte fram cyklisten', w: 'Vid en cykelöverfart har du väjningsplikt mot den som cyklar på den eller just ska cykla ut.', l: 'r-crossings' },
    'hinder': { hard: 1, t: 'Du tvingade en mötande att bromsa', w: 'Hindret var på din sida. Då är det du som stannar, om det behövs för att den mötande ska komma förbi.', l: 'r-overtake' },
    'buss': { hard: 1, t: 'Du släppte inte ut bussen', w: 'Där gränsen är högst 50 ska du sakta ner, och stanna om det behövs, när en buss blinkar för att lämna hållplatsen.', l: 'r-transit' },
    'barn': { hard: 1, t: 'Du hann inte stanna för barnet', w: 'Efter en boll kommer ofta ett barn. Bromsa direkt när du ser bollen, innan du ser barnet.', l: 's-people' },
    'tag': { hard: 1, t: 'Du körde mot rött blinkande ljus', w: 'När ljussignalen blinkar rött stannar du före spåret. Vänta tills den har slocknat. Det kan komma ett tåg till.', l: 'r-rail' },
    'pafart': { hard: 1, t: 'Du trängde dig in på motorvägen', w: 'I accelerationsfältet anpassar du hastigheten och kör in i en lucka, så att ingen behöver bromsa hårt.', l: 's-motorway' },
    'korfaltsbyte': { hard: 1, t: 'Du bytte körfält för nära någon', w: 'Byt körfält bara när det kan ske utan fara och utan att du hindrar någon. Titta i speglarna och i döda vinkeln först.', l: 'r-lanes' },
    'krock': { hard: 1, t: 'Du krockade', w: 'Håll avstånd, och kör aldrig fortare än att du kan stanna på den del av vägen som du ser framför dig.', l: 's-stop' },
    'krock-person': { hard: 1, t: 'Du körde på någon', w: 'Den som går eller cyklar har ingen bil som skyddar. Sänk hastigheten i god tid där någon kan dyka upp.', l: 's-people' },
    'krock-djur': { hard: 1, t: 'Du körde på ett djur', w: 'Bromsa hårt när du ser ett djur på vägen. Om du kör på en älg på riktigt ska du märka ut platsen och ringa 112, även om djuret springer därifrån.', l: 's-country' },
    'krock-tag': { hard: 1, t: 'Du kolliderade med tåget', w: 'Ett tåg kan inte styra undan och behöver mycket lång sträcka för att stanna. Stanna alltid före spåret när signalen blinkar.', l: 'r-rail' },
    'hastighet-grov': { hard: 1, t: 'Du körde alldeles för fort', w: 'Dubbel hastighet ger fyra gånger så lång bromssträcka. Titta på hastighetsmätaren ofta, särskilt efter ett nytt märke.', l: 'r-speed' },
    'hastighet': { t: 'Du körde för fort', w: 'Hastighetsgränsen är ett tak, inte ett mål. Titta på hastighetsmätaren ofta, särskilt efter ett nytt märke.', l: 'r-speed' },
    'avstand': { t: 'Du låg för nära fordonet framför', w: 'Håll minst tre sekunders avstånd, och mer när det är vått, mörkt eller halt.', l: 's-gap' },
    'kurva': { t: 'Du körde för fort i kurvan', w: 'Bromsa före kurvan, medan vägen är rak. Håll sedan jämn fart genom den.', l: 's-country' },
    'fort-korsning': { t: 'Du kom för fort till korsningen', w: 'Visa tydligt att du tänker väja. Sänk hastigheten i god tid eller stanna.', l: 'r-priority' },
    'titta-hoger': { t: 'Du tittade inte åt höger', w: 'Vid högerregeln kommer de som du ska väja för från höger. Vrid på huvudet innan du kör in i korsningen.', l: 'r-priority' },
    'titta-bada': { t: 'Du tittade inte åt båda hållen', w: 'Vid väjningsplikt och stopplikt kan det komma någon från båda hållen. Titta åt vänster, åt höger och åt vänster igen.', l: 'r-priority' },
    'titta-cirkulation': { t: 'Du tittade inte åt vänster', w: 'De som redan är i cirkulationsplatsen kommer från vänster. Titta dit innan du kör in.', l: 'r-round' },
    'doda-vinkeln': { t: 'Du kontrollerade inte döda vinkeln', w: 'Innan du svänger höger tittar du över höger axel. Där kan det finnas en cyklist som ska rakt fram.', l: 's-people' },
    'doda-vinkeln-start': { t: 'Du tittade inte över vänster axel', w: 'Innan du kör ut från vägkanten tittar du i speglarna och över vänster axel.', l: 'r-lanes' },
    'doda-vinkeln-korfalt': { t: 'Du kontrollerade inte döda vinkeln', w: 'En hel bil får plats i döda vinkeln. Titta över axeln varje gång du byter körfält.', l: 'r-lanes' },
    'blinkers': { t: 'Du svängde utan att blinka', w: 'Blinka i god tid innan du svänger. Då vet andra vart du ska.', l: 'r-lanes' },
    'blinkers-sent': { t: 'Du blinkade för sent', w: 'Blinka i god tid före svängen, så att andra hinner se vart du ska.', l: 'r-lanes' },
    'blinkers-fel': { t: 'Blinkersen visade fel', w: 'Tecknet ska visa vad du tänker göra. Annars kan någon lita på det och köra ut framför dig.', l: 'r-lanes' },
    'blinkers-ut': { t: 'Du blinkade inte när du körde ut', w: 'Blinka höger när du har passerat utfarten före din. Då ser de som väntar att du ska ut.', l: 'r-round' },
    'blinkers-start': { t: 'Du körde ut utan att blinka', w: 'Ge tecken med blinkersen innan du kör ut från vägkanten.', l: 'r-lanes' },
    'blinkers-korfalt': { t: 'Du bytte körfält utan att blinka i tid', w: 'Spegel, blinkers, döda vinkeln. Byt sedan.', l: 'r-lanes' },
    'blinkers-avfart': { t: 'Du blinkade inte i tid före avfarten', w: 'Blinka i god tid, och håll farten tills du är inne i retardationsfältet.', l: 's-motorway' },
    'blinkers-kvar': { t: 'Du glömde att stänga av blinkersen', w: 'Efter ett körfältsbyte får du ofta stänga av blinkersen själv. Titta efter den gröna lampan.', l: 'r-lanes' },
    'stanna-overgang': { t: 'Du stannade på övergångsstället', w: 'Är det kö framför dig, eller måste du vänta, så stannar du före övergångsstället.', l: 'r-crossings' },
    'stannat-onodigt': { t: 'Du stod still utan anledning', w: 'Det fanns ingen att väja för. Kör när det är fritt, så att du inte hindrar dem bakom dig.', l: 'r-basics' },
    'langsamt': { t: 'Du körde onödigt långsamt', w: 'Det är förbjudet att köra överdrivet långsamt utan giltigt skäl. För låg hastighet kan också göra dig underkänd på körprovet.', l: 'r-speed' },
    'accel-slut': { t: 'Accelerationsfältet tog slut', w: 'Öka hastigheten tidigt och välj din lucka medan du har väg kvar.', l: 's-motorway' },
    'fart-pafart': { t: 'Du körde in för långsamt', w: 'Öka hastigheten i accelerationsfältet tills du kör lika fort som de andra.', l: 's-motorway' },
    'missad-avfart': { t: 'Du missade avfarten', w: 'På riktigt tar du nästa avfart. Backa aldrig och vänd aldrig på en motorväg.', l: 's-motorway' },
    'hall-hoger': { t: 'Du låg kvar i vänster körfält', w: 'Gå tillbaka till höger körfält så snart du har kört om.', l: 's-motorway' },
    'broms-avfart': { t: 'Du bromsade för tidigt', w: 'Håll farten tills du är inne i retardationsfältet. Bromsa där.', l: 's-motorway' },
    'korfalt': { t: 'Du höll dig inte i ditt körfält', w: 'Titta långt fram, dit du ska. Då håller bilen rakare kurs än om du tittar nära.', l: 'r-lanes' },
    'kantsten': { t: 'Du körde på kantstenen', w: 'Håll ungefär en meter till kanten, och mer om någon går eller cyklar där.', l: 'r-lanes' },
    'fel-sida': { hard: 1, t: 'Du körde på fel sida av vägen', w: 'I Sverige kör du till höger. Håll dig till höger om mittlinjen, också i svängar.', l: 'r-lanes' },
    'av-vagen': { hard: 1, t: 'Du körde av vägen', w: 'Sänk hastigheten innan du behöver styra mycket. I låg fart hinner du rätta till.', l: 's-country' },
    'enkelriktat': { hard: 1, t: 'Du svängde in mot körriktningen', w: 'Vägen är enkelriktad, så här möter du de andra bilarna. Titta efter märket Förbud mot infart med fordon innan du svänger in någonstans.', l: 'r-signs' },
    'motorstopp': { t: 'Du fick motorstopp flera gånger', w: 'Ett enstaka motorstopp gör inget. Trampa ner kopplingen innan bilen stannar, och låt den komma upp långsamt genom dragläget när du startar.', l: 'c-gears' },
    'rullar-bakat': { t: 'Du rullade bakåt i backen', w: 'Någon kan stå tätt bakom dig. Håll kvar bilen med fotbromsen eller parkeringsbromsen tills du känner att motorn drar.', l: 'c-gears' },
    'hogt-varv': { t: 'Du körde länge på för låg växel', w: 'Växla upp redan vid 2 000–2 500 varv per minut. Då drar motorn mindre bränsle och låter mindre. Sparsam körning bedöms på körprovet.', l: 'c-gears' },
    'ovn-linje': { t: 'Du stannade inte vid linjen', w: 'Titta på linjen i god tid och bromsa mjukt, så att fronten hamnar strax före den.', l: 's-stop' },
    'ovn-fart': { t: 'Du hade för låg fart när du började bromsa', w: 'På körprovet gör du en effektiv bromsning från minst 50 km/h. Kom upp i fart i god tid före konerna.', l: 'c-brakes' },
    'ovn-broms': { t: 'Du bromsade inte tillräckligt hårt', w: 'Trampa hårt på bromsen direkt och håll den nere tills bilen står stilla. ABS gör att du ändå kan styra.', l: 'c-brakes' },
    'gaende-morker': { t: 'Du körde för fort förbi någon i mörkret', w: 'I halvljus ser du en person i mörka kläder först på 20–30 meters håll. Kör så att du kan stanna på den sträcka som ljuset når.', l: 's-dark' },
    'blanda': { t: 'Du bländade någon', w: 'Byt till halvljus innan du bländar en mötande eller någon som du kör nära bakom.', l: 's-dark' },
    'helljus-upplyst': { t: 'Du hade helljus på en upplyst väg', w: 'På väl upplysta vägar kör du med halvljus.', l: 'r-lamps' },
    'halvljus-morkt': { t: 'Du körde länge med halvljus i mörkret', w: 'Slå på helljuset när vägen är mörk och du inte bländar någon. Du ska kunna stanna inom den sträcka som ljuset når.', l: 's-dark' }
  };

  /* The levels. route: the nodes you drive through. ev: who you meet at each junction, as [from, to] seen from the map. off: seconds before (-) or after you. */
  const car = (from, to, off = 0, o = {}) => ({ from, to, off, ...o }), wait = (from, to, off = -.8, o = {}) => ({ from, to, off, wait: true, ...o });
  KS.LEVELS = [
    { id: 'bilen', title: 'Lära känna bilen', about: 'En övningsplats utan annan trafik. Starta, styr, stanna vid en linje, starta i en uppförsbacke och bromsa hårt.', learn: ['Titta långt fram, dit du vill att bilen ska', 'Bromsa före kurvan, medan vägen är rak', 'Rulla inte bakåt när du startar i en backe'],
      stick: ['Trampa ner kopplingen innan du växlar och innan bilen stannar', 'Släpp upp kopplingen långsamt genom dragläget när du startar', 'Växla upp redan vid 2 000–2 500 varv per minut'],
      route: ['T0', 'T1'], start: 14, stopShort: 56, teach: true, drill: true,
      extra: [{ t: 'drill', do: 'start', title: 'Starta', edge: ['T0', 'T1'], s: 15, from: 2, to: 27 }, { t: 'drill', do: 'gears', title: 'Kom upp i fart', edge: ['T0', 'T1'], s: 100, from: 56, to: 42 }, { t: 'drill', do: 'line', title: 'Stanna vid linjen', edge: ['T0', 'T1'], s: 212, from: 68, to: 9 }, { t: 'drill', do: 'bends', title: 'Kurvor', edge: ['T0', 'T1'], s: 300, from: 78, to: 188 },
        { t: 'drill', do: 'hill', title: 'Start i uppförsbacke', edge: ['T0', 'T1'], s: 618, from: 128, to: 26 }, { t: 'drill', do: 'brake', title: 'Effektiv bromsning', edge: ['T0', 'T1'], s: 882, from: 116, to: 60 }] },
    { id: 'lugna', title: 'Lugna gator', about: 'Högerregeln, start från vägkanten och ett bostadsområde där det kan hända saker.', learn: ['Väj för fordon från höger när det inte finns några märken', 'Titta åt höger före varje korsning', 'Var beredd på barn mellan parkerade bilar'],
      route: ['W1', 'V12', 'V22', 'V21', 'V31', 'V32', 'V33', 'V23', 'V13'], start: 12, kerb: true, stopShort: 30, teach: true,
      ev: { V12: { cars: [car('V13', 'V11', .2)] }, V22: { cars: [car('V32', 'V12', .4)] }, V21: { cars: [wait('V11', 'V31')] }, V31: {}, V32: { cars: [car('V22', 'V31', .2)] }, V33: {}, V23: { cars: [car('V22', 'V33', .1)] } },
      extra: [{ t: 'child', edge: ['V31', 'V32'], s: 56 }] },
    { id: 'marken', title: 'Märken som bestämmer', about: 'Väjningsplikt, stopplikt och huvudled. Och en trafiksignal som blinkar gult.', learn: ['Väjningsplikt: väj för fordon från båda hållen', 'Stopplikt: stanna helt, även när det är tomt', 'Huvudled: de andra väjer, men titta ändå'],
      route: ['V12', 'V13', 'S1', 'S2', 'F1', 'C33', 'C43', 'S4', 'C41'], start: 18, stopShort: 48, blink: ['S4'],
      ev: { V13: { cars: [wait('V23', 'V12')] }, S1: { cars: [car('SW', 'S2', -.6), car('S2', 'SW', 1), car('SW', 'S2', 3.4)] }, S2: { bikes: [{ from: 'S1', to: 'S3', off: .2 }] }, F1: { cars: [car('C33', 'F0', 1.6), car('F0', 'C33', 4.2)] }, C33: { cars: [wait('S3', 'E33')] }, C43: { cars: [car('C53', 'C33', .4)] }, S4: { cars: [car('S5', 'S3', .2), car('S3', 'S5', 1.8)] } },
      extra: [{ t: 'narrow', edge: ['V13', 'S1'], s: 58, route: ['SW', 'S1', 'V13', 'V23'] }] },
    { id: 'gaende', sky: 'mulet', title: 'Gående och cyklister', about: 'Övergångsställen, en cykelöverfart, en högersväng med cyklister och en buss vid hållplatsen.', learn: ['Väj för den som går eller just ska gå ut på ett obevakat övergångsställe', 'Titta över höger axel innan du svänger höger', 'Släpp ut bussen där gränsen är högst 50'],
      route: ['SW', 'S1', 'S2', 'S3', 'S4', 'C43', 'C53', 'S5', 'R1'], start: 120, stopShort: 48,
      ev: { S1: { cars: [wait('V13', 'SW')] }, S2: {}, S3: { light: 'green' }, S4: { light: 'green', bikes: [{ from: 'S3', to: 'S5', off: .2 }], walk: [{ leg: 'C43', side: -1 }] }, C43: { walk: [{ leg: 'C53', side: 1 }] }, C53: {}, S5: { cars: [car('S4', 'R1', .2)] } },
      extra: [{ t: 'zebra', edge: ['S1', 'S2'], s: 118, walk: [{ side: 1 }] }, { t: 'zebra', edge: ['C53', 'S5'], s: 62, bike: 1 }, { t: 'bus', edge: ['S5', 'R1'], s: 62, route: ['S5', 'R1', 'L1'] }] },
    { id: 'signaler', title: 'Trafiksignaler', about: 'Rött, gult och grönt, och vänstersvängar där du släpper fram mötande.', learn: ['Gult betyder stanna, inte gasa', 'Grönt betyder kör, men släpp fram mötande när du svänger vänster', 'Gående har ofta grönt samtidigt som du svänger'],
      route: ['S2', 'S3', 'S4', 'C41', 'C31', 'S3', 'S4', 'C43'], start: 20, stopShort: 34,
      ev: { S3: { light: 'red', cars: [car('C31', 'C33', -2.5)] }, S4: { light: 'green', cars: [car('S5', 'S3', .3), car('S5', 'S3', 2.6)] }, C41: { cars: [car('C51', 'C31', .3)] }, C31: { cars: [car('V33', 'C41', .4)] }, 'S3#2': { light: 'yellow', cars: [car('C33', 'C31', 14)] }, 'S4#2': { light: 'green', walk: [{ leg: 'C43', side: 1 }] } } },
    { id: 'cirkulation', sky: 'kvall', title: 'Cirkulationsplatser', about: 'Första, andra och tredje avfarten, med trafik från vänster.', learn: ['Väj för alla som redan är i cirkulationsplatsen', 'Blinka höger när du har passerat utfarten före din', 'Kör ut långsamt och släpp fram gående och cyklister'],
      route: ['C43', 'C53', 'R3', 'R1', 'R2', 'C51', 'S5', 'R1', 'R3'], start: 24, stopShort: 90,
      ev: { C53: {}, R3: { cars: [car('R1', 'L3', -.4)] }, R1: { cars: [car('S5', 'L1', .2), car('S5', 'R2', 2.2)] }, R2: { cars: [car('C51', 'E5', .4)] }, C51: { cars: [car('C41', 'R2', .3)] }, S5: { cars: [car('S4', 'R1', -.4), car('R1', 'S4', 1)] }, 'R1#2': { cars: [car('R2', 'R3', .3)] } } },
    { id: 'landsvag', title: 'Landsväg', about: 'Högre fart, en plankorsning, vilt på vägen och en traktor.', learn: ['Håll minst tre sekunders avstånd', 'Vänta tills signalen vid plankorsningen har slocknat', 'Har du sett ett djur kommer det ofta fler'],
      route: ['S5', 'R1', 'L1', 'L2', 'L3', 'R3', 'C53'], start: 122, stopShort: 90, traffic: .5,
      ev: { R1: { cars: [car('R2', 'R3', .2)] }, L1: { cars: [wait('L9', 'R1')] }, L2: { cars: [car('L8', 'L3', .5), car('L8', 'L3', 2.8)] }, L3: {}, R3: { cars: [car('M0', 'R1', .3)] } },
      extra: [{ t: 'rail', edge: ['L1', 'L2'], s: 262 }, { t: 'elk', edge: ['L2', 'L3'], s: 265 }, { t: 'lead', edge: ['L3', 'R3'], s: 200, gap: 150, len: 420, type: 'tractor', title: 'Bakom traktorn', route: ['L2', 'L3', 'R3', 'M0'], color: '#2f6b3a' }] },
    { id: 'motorvag', title: 'Motorväg', about: 'Påfart, omkörning och avfart i 110.', learn: ['Kom upp i trafikens hastighet i accelerationsfältet', 'Spegel, blinkers, döda vinkeln. Byt sedan', 'Tillbaka till höger körfält så snart du har kört om'],
      route: ['R1', 'R3', 'M0', 'M1', 'M2', 'M3', 'M5'], start: 96, stopShort: 60, motorway: true, ev: { R3: {}, M3: {} } },
    { id: 'morker', title: 'Mörker och halka', about: 'En vinterkväll med snö på vägen. Helljus och halvljus, längre bromssträcka och någon utan reflex.', learn: ['Helljus när vägen är mörk, halvljus innan du bländar någon', 'Dubbelt så långt avstånd när det är halt', 'Bromsa tidigt och mjukt'],
      route: ['L2', 'L3', 'R3', 'C53', 'C43'], start: 60, stopShort: 60, night: true, ice: true, traffic: 1.1,
      ev: { L3: {}, R3: { cars: [car('M0', 'R1', .3)] }, C53: {} }, extra: [{ t: 'elk', edge: ['L2', 'L3'], s: 300 }, { t: 'dark', edge: ['L3', 'R3'], s: 520 }] },
    { id: 'uppkorning', title: 'Uppkörningen', about: 'Förarprövaren säger vart du ska köra. Inga tips på vägen.', learn: ['Kör som du har lärt dig', 'Ett enda farligt misstag räcker för att du ska bli underkänd'], exam: true, traffic: .6,
      route: ['N2', 'V21', 'V22', 'V12', 'V13', 'S1', 'S2', 'S3', 'S4', 'C41', 'C51', 'R2', 'R1', 'S5', 'C53'], start: 14, kerb: true, stopShort: 40,
      ev: { V21: [{ cars: [car('V11', 'V31', .1)] }, {}], V22: [{ cars: [wait('V32', 'V12')] }, {}], V12: {}, V13: {}, S1: [{ cars: [car('SW', 'S2', -.4), car('S2', 'SW', 1.4)] }, { cars: [car('S2', 'SW', .2), car('SW', 'S2', 1.8), car('SW', 'S2', 4)] }], S2: { cars: [wait('F1', 'V33')] }, S3: [{ light: 'yellow' }, { light: 'green' }], S4: [{ light: 'green', cars: [car('S5', 'S3', .5)] }, { light: 'red' }], C41: {}, C51: {}, R2: [{ cars: [car('N5', 'R1', -.2)] }, {}], R1: [{ cars: [car('L1', 'S5', .1)] }, { cars: [car('R3', 'S5', .2)] }], S5: [{ bikes: [{ from: 'R1', to: 'S4', off: .2, left: true }], cars: [car('S4', 'R1', .2)] }, { cars: [car('S4', 'R1', .4)] }] },
      extra: [{ t: 'zebra', edge: ['S1', 'S2'], s: 118, any: [{ walk: [{ side: -1 }] }, { walk: [{ side: 1 }] }] }, { t: 'narrow', edge: ['V13', 'S1'], s: 58, route: ['SW', 'S1', 'V13', 'V23'], any: [{}, { off: null }] }] }
  ];
})();
