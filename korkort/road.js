/* The way to a B licence: steps with rules and prices, driving skills, test days and sources. Facts checked 28 December 2026.
   Text markup is the same as in lessons.js: *svenska*, **bold**, [link](#hash). */
(() => {
  const TS = 'https://www.transportstyrelsen.se/sv/vagtrafik/korkort/ta-korkort/';
  const TV = 'https://www.trafikverket.se/korkort/';

  /* date: { key, label, valid: { y } | { y, note }, what } – the page works out when it runs out */
  const STEPS = [
    { id: 'eye', en: 'Get an eye test', sv: 'Synintyg', chips: ['Optician', 'Max 2 months old'],
      body: [['ul', ['Book a driving-licence eye test with an optician.', 'Ask them to send the result straight to Transportstyrelsen. A paper certificate also works.', 'Do it just before you apply for the permit: the certificate may be at most two months old.']]],
      links: [] },
    { id: 'permit', en: 'Apply for a learner’s permit', sv: 'Körkortstillstånd', chips: ['Free', 'Up to 4 weeks', 'Valid 5 years'],
      body: [['p', 'The permit is what lets you practise. Transportstyrelsen checks your health and that you are suited to drive.'],
        ['ul', ['Apply online with an *e-legitimation*, or send in the paper form.', 'Fill in the health declaration (*hälsodeklaration*) truthfully.', 'You can apply at any age, but you may not practise until you are 16.', 'The permit can’t be extended. If it runs out, you apply again.']]],
      date: { key: 'permit', label: 'Permit granted on', y: 5, what: 'Learner’s permit' },
      links: [['Apply at Transportstyrelsen', TS + 'korkortstillstand/']] },
    { id: 'team', en: 'Choose how to practise', sv: 'Trafikskola och handledare', chips: ['Supervisor: up to 4 weeks', 'Approval valid 5 years'],
      body: [['p', 'Mix both if you can: the school teaches you new things, private practice gives you the hours.'],
        ['h', 'Private practice'],
        ['ul', ['Your supervisor (*handledare*) must be at least 24 and have held a licence for at least five of the last ten years.', 'They apply to be approved for **you**. Being approved for someone else is not enough.', 'In the car you need: your permit, your ID, the supervisor’s certificate, and the green sign ÖVNINGSKÖR that can be read from behind.', 'The supervisor counts as the driver: sober, rested and with no phone in the hand.']],
        ['h', 'Driving school'],
        ['ul', ['You only need your permit. The school also signs you up for the risk training.']],
        ['trap', 'Older pages tell you both to take an introduction course (*introduktionsutbildning*). It was scrapped on 1 August 2026.']],
      date: { key: 'sup', label: 'Supervisor approved on', y: 5, what: 'Supervisor’s approval' },
      links: [['Rules for supervisors', TS + 'handledarskap-och-ovningskorning/handledare/'], ['Rules for practice driving', TS + 'handledarskap-och-ovningskorning/ovningskora/']] },
    { id: 'theory', en: 'Learn the theory', sv: 'Teori', meter: 'theory', chips: [],
      body: [['p', 'Read alongside the driving. A rule you used on the road yesterday is easier to remember today.'],
        ['ul', ['Take one or two lessons a day, answer the questions and mark the lesson as learned.', 'Do the day’s cards under [Practise](#practise). They come back just before you would forget them.', 'Rule of thumb: you are ready when you have passed three mock tests in a row with some points to spare.']]],
      go: ['#theory', 'Open the lessons'], links: [] },
    { id: 'drive', en: 'Practise driving', sv: 'Övningskörning', meter: 'drive', chips: ['From age 16'],
      body: [['p', 'From an empty car park to a full trial test, one new thing at a time. Tick off how far you have come and log each drive.']],
      go: ['#drive', 'Open the driving plan'], links: [] },
    { id: 'risk1', en: 'Take risk training, part 1', sv: 'Riskutbildning del 1, ”riskettan”', chips: ['Before the theory test', 'Valid 5 years'],
      body: [['ul', ['About alcohol, drugs, tiredness and risky behaviour in traffic.', 'Both parts must be done before the **theory** test, not just before the driving test.', 'The organiser reports that you have done it. You don’t send in anything.', 'Each organiser sets its own price, so compare a few.']]],
      date: { key: 'risk1', label: 'Part 1 done on', y: 5, what: 'Risk training, part 1' },
      links: [['Find a course', 'https://listautbildare.transportstyrelsen.se/'], ['About risk training', TS + 'riskutbildning/riskutbildning-bil/']] },
    { id: 'risk2', en: 'Take risk training, part 2', sv: 'Riskutbildning del 2, ”risktvåan”', chips: ['Skid track', 'Valid 5 years'],
      body: [['ul', ['About speed, safety and driving on different roads and in different weather, with practice on a skid track (*halkbana*).', 'Take it late in your training, when you handle the car without thinking. You learn more from it then.', 'Check that the course is for cars. The one for motorcycles doesn’t count.']]],
      date: { key: 'risk2', label: 'Part 2 done on', y: 5, what: 'Risk training, part 2' },
      links: [['Find a course', 'https://listautbildare.transportstyrelsen.se/']] },
    { id: 'book', en: 'Book both tests', sv: 'Boka prov', chips: ['1,420 kr + car 800 kr', 'You must be 18'],
      body: [['ul', ['Book the theory test and the driving test at the same time, with two or three weeks between them. Then there is room for a second try at the theory.', 'Book a car too. Your own car is **not** allowed: it has to be Trafikverket’s car or one from a driving school.', 'No times left? Look again often, since cancelled times come back.', 'If you can’t come, cancel at least 24 hours before.']]],
      dates: [{ key: 'ktestAt', label: 'Theory test booked for' }, { key: 'dtestAt', label: 'Driving test booked for' }],
      links: [['Book at Trafikverket', 'https://fp.trafikverket.se/boka/#/'], ['Prices', TV + 'boka-betala-och-avboka-prov/priser/']] },
    { id: 'ktest', en: 'Pass the theory test', sv: 'Kunskapsprov', chips: ['70 questions', '50 minutes', '52 of 65 to pass'],
      body: [['ul', ['You can take it in English or 14 other languages. You choose when you book, and you can switch to Swedish during the test.', 'Five of the 70 questions are being tried out and don’t count. You aren’t told which ones.', 'Be there at least 30 minutes early: ID check and photo come first.', 'You see on the screen at once if you passed, and which areas you got wrong.', 'If you fail, you can try again another day.']],
        ['key', 'A pass is valid for one year. You must pass the driving test within that time.'],
        ['p', 'Everything to bring and remember is on the [test-day list](#drive/test).']],
      go: ['#practise/mock', 'Take a mock test'],
      date: { key: 'ktest', label: 'Theory test passed on', y: 1, what: 'Theory test pass' },
      links: [['About the theory test', TV + 'ta-korkort/personbil-och-latt-lastbil/']] },
    { id: 'dtest', en: 'Pass the driving test', sv: 'Körprov', chips: ['45 minutes', 'Town and country'],
      body: [['p', 'A safety check, a few manoeuvres, and driving in town and on country roads. The examiner judges the drive as a whole.'],
        ['p', 'An automatic car gives you code 78 on the licence: you may only drive automatics. To drive a manual later, you take a new driving test.']],
      go: ['#drive/test', 'See how the test works'],
      links: [['Trafikverket on the driving test', TV + 'ta-korkort/personbil-och-latt-lastbil/sa-gar-korprovet-till/']] },
    { id: 'licence', en: 'Get your licence', sv: 'Körkort', chips: ['450 kr', '2-year probation'],
      body: [['ul', ['You may drive from the day the licence is issued. See the date on *Mina sidor* at Transportstyrelsen.', 'The card comes by registered post. Until you have it, you may only drive in Sweden, with your ID on you, for at most two months.', 'The first two years are a probation period (*prövotid*). If your licence is revoked then, you start over: permit, risk training and both tests.', 'Renew the card every ten years.']]],
      date: { key: 'licence', label: 'Licence issued on', y: 2, what: 'Probation period', end: 'ends' },
      links: [['Mina sidor', 'https://minasidor.transportstyrelsen.se/']] }
  ];

  const COSTS = {
    rows: [['Learner’s permit', 'free'], ['Theory test', '420 kr', '520 kr evenings and weekends'], ['Driving test', '1,000 kr', '1,400 kr evenings and weekends'], ['Trafikverket’s car for the test', '800 kr'], ['Photo at the test centre', '120 kr'], ['Licence', '450 kr', 'from 1 January 2027, before that 375 kr']],
    sum: '2,790 kr',
    note: 'On top come the eye test, both parts of the risk training and any driving lessons. Those companies set their own prices, so compare. Every new try at a test costs the full price again.'
  };

  const CHANGES = [
    ['1 Aug 2026', 'The introduction course for learner and supervisor is gone. The supervisor must still be approved.'],
    ['19 Aug 2026', 'A passed theory test is valid for one year. It used to be four months.'],
    ['1 Jan 2027', 'The licence costs 450 kr instead of 375 kr.'],
    ['5 Jan 2027', 'New symbol for level crossings with barriers, and a new sign on the barriers: *Kör genom bommen*. The old signs stay up for years, so learn both.']
  ];

  /* skills: [id, English, Swedish, how, ready when, lesson] */
  const STAGES = [
    { id: 'car', en: 'Get to know the car', sv: 'Lära känna bilen', where: 'An empty car park or yard, in daylight. You need the permit and an approved supervisor here too.', skills: [
      ['seat', 'Seat, wheel, mirrors and belt', 'Körställning', 'Press the pedals all the way down: your knee should still be slightly bent. Your wrists reach the top of the wheel. Head restraint level with the top of your head.', 'You do it every time, before you start the engine.', 's-belts'],
      ['start', 'Pull away and stop', 'Starta och stanna', 'Clutch down, first gear, then let the clutch up slowly until the car wants to go (*dragläge*). Hold it there a moment.', 'Ten starts in a row without a stall, and stops that nobody notices.', ''],
      ['gears', 'Change gear', 'Växla', 'Look at the road, not at the lever. Change up early. Slow down with the brake, then pick the gear that fits. In an automatic, skip this one.', 'You change without looking and skip gears when it suits.', 'e-eco'],
      ['steer', 'Steer', 'Styra', 'Look far ahead, where you want to go. The hands follow the eyes.', 'You drive a slalom between cones or bags without touching them.', ''],
      ['creep', 'Creep', 'Krypköra', 'Control the speed with the clutch at the biting point and a light foot on the brake. You need it in queues, junctions and when you park.', 'You roll at walking pace for 20 metres and stop exactly at a line.', ''],
      ['reverse', 'Reverse', 'Backa', 'Turn round and look through the rear window. Go slowly, and check the front corners when you turn, since they swing out.', 'You reverse in a straight line and round a corner, and you notice everyone around you.', ''],
      ['hill', 'Start on a hill', 'Start i backe', 'Hold the car with the brake or the parking brake until the engine pulls, then release.', 'The car doesn’t roll back at all, not even on a steep hill.', ''],
      ['check', 'Do the safety check', 'Säkerhetskontroll', 'Lights, tyres, brakes, steering, fluids, wipers, horn. Say out loud what you look at and why.', 'You can show and explain every point without notes.', 'c-check'],
      ['brake', 'Brake as hard as you can', 'Effektiv bromsning', 'On an empty road that your supervisor picks. Hit the brake at once and keep it down until you stand still, with the clutch down in a manual. The pedal shakes when the ABS works; keep pressing.', 'You stop from 50 km/h without letting up. On the test you do it from at least 50.', 'c-brakes'] ] },
    { id: 'quiet', en: 'Quiet streets', sv: 'Lugna gator', where: 'A residential area with little traffic. Drive the same loop until it feels boring.', skills: [
      ['scan', 'Look far, near and in the mirrors', 'Avsökning', 'Far ahead first, then near, then the mirrors, over and over. Say what you see.', 'You see a ball, a brake light or an open car door before your supervisor does.', 's-gap'],
      ['place', 'Keep your place on the road', 'Placering', 'To the right, but with a good metre to parked cars, in case a door opens.', 'You keep your place without thinking about it, also when you change gear.', 'r-lanes'],
      ['rrule', 'Use the right-hand rule', 'Högerregeln', 'Slow down before every junction without signs, and look right early.', 'You say who goes first before you reach the junction, every time.', 'r-priority'],
      ['turns', 'Turn right and left', 'Svänga', 'Mirrors, signal, shoulder, then brake and turn. To the left, let oncoming traffic go first.', 'Your turns are calm, and you never cut the corner.', 'r-lanes'],
      ['meet', 'Meet others in narrow streets', 'Möte', 'If the obstacle is on your side, you wait. Stop early, where there is room.', 'You stop in the right place instead of having to reverse.', 'r-overtake'],
      ['uturn', 'Turn round', 'Vända', 'Pick a place where you see well both ways. Side streets are often better than the road itself.', 'You choose a good place yourself and do it in few moves.', ''],
      ['kerb', 'Park between two cars', 'Fickparkera', 'Stop beside the front car, reverse slowly, turn in, then straighten up. Look around all the time.', 'Three in a row, at most two hands from the kerb, on a street with some traffic.', 'r-parking'],
      ['bay', 'Park in a bay', 'Parkera i ruta', 'Reverse in when you can. Then you see well when you leave.', 'You stand straight inside the lines, forwards and in reverse.', 'r-parking'] ] },
    { id: 'town', en: 'Town traffic', sv: 'Stadstrafik', where: 'Start on a Sunday morning, then move on to busier hours.', skills: [
      ['yield', 'Give way and stop', 'Väjningsplikt och stopplikt', 'Show early that you will wait: slow down in good time. At a stop sign, stand still at the line, then creep forward until you see.', 'The others never need to wonder if you will wait.', 'r-priority'],
      ['lights', 'Drive through traffic lights', 'Trafiksignaler', 'Look at the light from far away. Has it been green for long? Be ready for yellow.', 'Yellow never surprises you, and you never get stuck in a junction.', 'r-lights'],
      ['round', 'Drive through roundabouts', 'Cirkulationsplats', 'Slow down, look left and choose your lane before you drive in. Signal right when you leave.', 'You find the gap while rolling, also in one with two lanes.', 'r-round'],
      ['lanes', 'Choose and change lane', 'Körfält och körfältsbyte', 'Read the signs early and get into your lane in good time. Mirror, signal, shoulder, move.', 'Nobody needs to brake for you.', 'r-lanes'],
      ['cross', 'Pass crossings and cyclists', 'Övergångsställen och cyklister', 'Foot over the brake when you get near a crossing. Look over your right shoulder before every right turn.', 'You see people who are about to cross before they reach the kerb.', 'r-crossings'],
      ['buses', 'Drive among buses and trams', 'Bussar och spårvagnar', 'Let the bus out where the limit is 50 or lower. Expect someone to run across in front of it.', 'You slow down beside every bus that stands still.', 'r-transit'],
      ['works', 'Pass roadworks', 'Vägarbete', 'Follow the orange signs, keep the lower speed and watch out for people and machines.', 'You find your way through without a sudden stop or change of lane.', 's-tunnels'],
      ['find', 'Find the way yourself', 'Självständig körning', 'Your supervisor names a place, you do the rest. If you go wrong, drive on calmly and turn round when it is safe.', 'You get there using only the signs, and a wrong turn doesn’t stress you.', ''] ] },
    { id: 'country', en: 'Country roads', sv: 'Landsväg', where: 'Roads with limits of 70 to 90, first in daylight and on dry roads.', skills: [
      ['bends', 'Drive through bends', 'Kurvor', 'Brake before the bend, on the straight. Look as far through it as you can.', 'You never have to brake in the middle of a bend.', 's-country'],
      ['join', 'Join and leave a main road', 'Infart och avfart', 'When you join: wait for a big gap, then speed up briskly. When you leave: signal early and brake late, but gently.', 'You judge the gap right, and nobody behind you gets a surprise.', 's-country'],
      ['over', 'Overtake', 'Omkörning', 'Ask first: do I need to, may I, can I? Then do it quickly. Give it up as soon as you are unsure.', 'You can say why you overtake, or why you don’t.', 'r-overtake'],
      ['being', 'Meet others and be overtaken', 'Möte och att bli omkörd', 'Keep right and look at the right edge when you meet heavy lorries. Never speed up when someone passes you.', 'You help the other driver to get past safely.', 'r-overtake'],
      ['rail', 'Cross a railway', 'Plankorsning', 'Slow down, look both ways and drive over only when there is room for you on the other side.', 'You always know where you would stop before you reach the track.', 'r-rail'],
      ['narrow', 'Drive on narrow, winding roads', 'Smal och krokig väg', 'Drive so that you can stop on the part of the road that you can see. If a car can come the other way: on half of it.', 'You meet a tractor behind a crest without a scare.', 's-country'] ] },
    { id: 'motorway', en: 'Motorway', sv: 'Motorväg', where: 'Go first at a quiet time and drive two or three exits.', skills: [
      ['mjoin', 'Join', 'Påfart', 'Use the whole acceleration lane to reach the same speed as the others. Mirror, signal, shoulder, slide in.', 'You enter at traffic speed without anyone having to brake.', 's-motorway'],
      ['mlanes', 'Change lane and overtake', 'Körfältsbyte och omkörning', 'Look far back: others may come much faster. Go back to the right when you have passed.', 'You stay right except when you overtake.', 's-motorway'],
      ['mgap', 'Keep your distance', 'Avstånd', 'Three seconds to the car ahead, more in rain. Look past it, at the cars further on.', 'You keep the gap also when others cut in.', 's-gap'],
      ['mexit', 'Leave', 'Avfart', 'Get right in good time, signal, and brake on the exit lane, not before. Look at the speedometer: after the motorway, 70 feels slow.', 'You reach the end of the exit at the right speed.', 's-motorway'],
      ['tunnel', 'Drive through a tunnel', 'Tunnel', 'Sunglasses off, dipped beam on, radio on. Notice the emergency exits.', 'You can say what you would do if smoke appeared.', 's-tunnels'] ] },
    { id: 'hard', en: 'Dark and slippery', sv: 'Mörker och halka', where: 'Wait until the car is easy to handle. Autumn and winter are a chance, so use them.', skills: [
      ['beam', 'Switch between main and dipped beam', 'Helljus och halvljus', 'Dip in time for oncoming cars, and when you get close behind someone. Back to main beam as soon as you have met.', 'You never dazzle anyone, and you never forget to switch back.', 'r-lamps'],
      ['dark', 'Drive in the dark', 'Mörkerkörning', 'Slow down on dipped beam. Look at the right edge when you meet someone.', 'You keep a speed where you could stop for a person in dark clothes.', 's-dark'],
      ['rain', 'Drive in heavy rain', 'Regn och vattenplaning', 'Lower speed, longer gap, and avoid the ruts where the water stands.', 'You notice when the steering feels light, and you know what to do.', 's-dark'],
      ['ice', 'Drive on slippery roads', 'Halt väglag', 'Do everything gently. Try the grip with a careful brake where no one is behind you.', 'You feel how slippery it is before you need to know.', 's-winter'],
      ['winter', 'Plan a winter trip', 'Planera en vinterresa', 'Check the weather and the road, clear all the windows and the lights, allow extra time.', 'You can also decide not to drive.', 's-winter'] ] },
    { id: 'whole', en: 'Put it together', sv: 'Hela resan', where: 'Mixed roads you don’t know, in different towns and at different times.', skills: [
      ['long', 'Drive 45 minutes without help', '45 minuter på egen hand', 'Town, country road and a parking in the same trip. Your supervisor only says where to go.', 'Your supervisor didn’t have to say or do anything, twice in a row.', ''],
      ['talk', 'Say what you see', 'Kommentarskörning', 'Tell your supervisor about risks before they turn into something: “bus stands still, someone may run out”.', 'You talk about what may happen, not only about what is happening.', 's-gap'],
      ['eco', 'Drive with little fuel', 'Sparsam körning', 'Plan so that you rarely need to stop. Let the car roll in gear towards a red light.', 'It has become your normal way of driving.', 'e-eco'],
      ['why', 'Explain your choices', 'Förklara dina val', 'After the drive, pick three situations and say why you did as you did.', 'You find your own mistakes before anyone points them out.', 'y-attitude'],
      ['trial', 'Do a trial driving test', 'Övningsprov', 'Let someone who isn’t your usual supervisor play examiner, for example a driving school. Start with the safety check.', 'They would have passed you.', ''] ] }
  ];

  /* ways to describe a drive in the log */
  const CONDITIONS = [['town', 'Town'], ['country', 'Country road'], ['motorway', 'Motorway'], ['dark', 'Dark'], ['rain', 'Rain'], ['ice', 'Snow or ice'], ['new', 'Unknown roads']];

  const TESTDAY = {
    theory: [['k-id', 'Physical, valid ID. Digital ID such as BankID or Freja doesn’t count'], ['k-early', 'At the test centre 30 minutes early, for the ID check and the photo'], ['k-risk', 'Both parts of the risk training done and registered'], ['k-permit', 'Permit still valid'], ['k-eyes', 'Glasses or lenses if you need them, but no smart glasses with a camera'], ['k-phone', 'Phone switched off. There is a calculator on the spot'], ['k-sleep', 'Slept and eaten']],
    drive: [['d-id', 'The same kind of ID as for the theory test'], ['d-pass', 'Theory test passed less than a year ago'], ['d-car', 'Car booked: Trafikverket’s or a driving school’s'], ['d-gear', 'You have practised in the same kind of car, manual or automatic'], ['d-eyes', 'Glasses or lenses if you need them, but no smart glasses with a camera'], ['d-shoes', 'Shoes you usually drive in'], ['d-check', 'Repeated the safety check'], ['d-sleep', 'Slept and eaten']],
    course: ['The examiner meets you and you walk to the car together. If you are nervous, say so. It is very common, and then you can talk for a moment before you start.', '**Safety check.** They pick some points: lights, horn, wipers, steering, brakes, tyres, fluids, warning lamps. If something is wrong, say what you would do. If you can’t reach or manage something, ask for help.', 'You set the seat, head restraint, wheel, mirrors and belt.', '**Manoeuvres.** Some of these: hard braking from at least 50 km/h, parking, reversing, starting on a hill, turning round, starting from the kerb.', '**Driving** in town and on country roads, perhaps on a motorway. For a part of it you find the way yourself, to a place you know or that is on the signs.', 'They may ask about something that happened on the way.'],
    judge: [['Knowing the car', 'Fordonskännedom'], ['Handling the car', 'Manövrering'], ['Environment and fuel', 'Miljö och sparsam körning'], ['Traffic rules', 'Trafikregler'], ['Safety and behaviour', 'Trafiksäkerhet och beteende']],
    know: ['One stall doesn’t fail you. Start again calmly.', 'A wrong turn doesn’t fail you. Turn round when it is safe and carry on.', 'Driving too slowly **can** fail you, since it may show that you plan badly.', 'You may use a reversing camera, but only to add to what you see when you look around.', 'Two examiners in the car is normal. One of them may be in training.']
  };

  const SUPERVISOR = ['You count as the driver. The rules on alcohol, tiredness and phones apply to you.', 'Bring your certificate. The learner brings the permit and ID. The ÖVNINGSKÖR sign sits at the back.', 'Agree on one new thing before you start, and pick a place that suits it.', 'Say directions early and calmly: “Turn right at the next junction.”', 'Look in the mirrors yourself, all the time.', 'Afterwards, let the learner tell you first what went well and what to try next time.'];

  const SOURCES = [
    ['Trafikverket', [['Tests for category B', TV + 'ta-korkort/personbil-och-latt-lastbil/'], ['The driving test', TV + 'ta-korkort/personbil-och-latt-lastbil/sa-gar-korprovet-till/'], ['Theory test in other languages', TV + 'ta-korkort/personbil-och-latt-lastbil/teoriprovet-pa-annat-sprak/'], ['Before the test', TV + 'ta-korkort/fore-provet/'], ['Prices', TV + 'boka-betala-och-avboka-prov/priser/'], ['Road safety', 'https://www.trafikverket.se/resa-och-trafik/trafiksakerhet/sakerhet-pa-vag/'], ['Level crossings', 'https://www.trafikverket.se/resa-och-trafik/trafiksakerhet/sakerhet-vid-jarnvag/sakerhet-vid-plankorsningar/']]],
    ['Transportstyrelsen', [['Learner’s permit', TS + 'korkortstillstand/'], ['Practice driving', TS + 'handledarskap-och-ovningskorning/ovningskora/'], ['Risk training', TS + 'riskutbildning/riskutbildning-bil/'], ['Road signs', 'https://www.transportstyrelsen.se/sv/vagtrafik/trafikregler-och-vagmarken/vagmarken/'], ['Winter tyres', 'https://www.transportstyrelsen.se/sv/vagtrafik/fordon/fordonsregler/dack/vinterdack/'], ['Curriculum for category B', 'https://www.transportstyrelsen.se/TSFS/TSFS%202011_20.pdf']]],
    ['The law', [['Trafikförordningen, traffic rules', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/trafikforordning-19981276_sfs-1998-1276/'], ['Körkortslagen, licences', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/korkortslag-1998488_sfs-1998-488/'], ['Vägmärkesförordningen, signs', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/vagmarkesforordning-200790_sfs-2007-90/'], ['Trafikbrottslagen, traffic crimes', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-1951649-om-straff-for-vissa-trafikbrott_sfs-1951-649/']]],
    ['Also', [['NTF, questions and answers', 'https://ntf.se/fragor-och-svar/bil/'], ['1177, first aid', 'https://www.1177.se/olyckor--skador/akuta-rad---forsta-hjalpen/']]]
  ];

  Object.assign(window.KK, { ROAD: { STEPS, COSTS, CHANGES, STAGES, CONDITIONS, TESTDAY, SUPERVISOR, SOURCES } });
})();
