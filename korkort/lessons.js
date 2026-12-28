/* The theory: five official areas, one idea per lesson.
   Text markup: *svenska* = Swedish term, **bold**. Block types: p, h, ul, ol, key (the rule), why, tip (memory hook), trap, table, signs, scene, fig, tool. */
(() => {
  const AREAS = [
    { id: 'rules', en: 'Traffic rules', sv: 'Trafikregler', blurb: 'Who goes first, how fast you may drive and where you may stop.' },
    { id: 'safety', en: 'Road safety', sv: 'Trafiksäkerhet', blurb: 'Speed, distance, darkness, ice, and what to do when something goes wrong.' },
    { id: 'car', en: 'Your car', sv: 'Fordonskännedom och manövrering', blurb: 'Checks, tyres, warning lamps, loads and papers.' },
    { id: 'env', en: 'Environment', sv: 'Miljö', blurb: 'What a car lets out, and how to use less fuel.' },
    { id: 'you', en: 'You, the driver', sv: 'Personliga förutsättningar', blurb: 'Alcohol, tiredness, attention, attitude and the law.' }
  ];

  const LESSONS = [
    /* ---------- Traffic rules ---------- */
    { id: 'r-basics', area: 'rules', en: 'Who decides', sv: 'Grundregler och anvisningar',
      core: 'Police first, then traffic lights, then signs, then the general rules.',
      body: [
        ['p', 'When two instructions disagree, follow the one highest on this list.'],
        ['ol', ['A police officer or another authorised guard directing traffic.', 'Traffic lights showing red, yellow or green.', 'Signs and road markings.', 'The general rules, such as the right-hand rule.']],
        ['p', 'Example: the light is green, and below it hangs a give-way sign. You follow the light. If the light goes dark, the sign counts again.'],
        ['h', 'Three duties that always apply'],
        ['ul', ['Be as careful as the situation demands, so that you avoid accidents.', 'Take extra care around children, older people, school patrols and people with a disability.', 'Do not hinder or disturb others without need. Driving far too slowly, or braking hard for no reason, is also against the rules.']],
        ['key', 'In Sweden nobody “has” right of way. The law only says who must **give** way (*väjningsplikt*).'],
        ['why', 'If you think “I have priority”, you stop looking. If you think “they should wait, but will they?”, you keep a way out.'],
        ['h', 'Always let these through'],
        ['ul', ['Emergency vehicles with blue lights and siren: give them a free path.', 'Trains and, as a rule, trams.', 'Groups of children with a leader, and processions such as a funeral: do not drive through them.']]
      ],
      words: [['trafikant', 'road user'], ['väjningsplikt', 'duty to give way'], ['anvisning', 'instruction'], ['utryckningsfordon', 'emergency vehicle'], ['hänsyn', 'consideration'], ['hindra', 'to hinder, to block']] },

    { id: 'r-signs', area: 'rules', en: 'Read signs by their shape', sv: 'Vägmärken',
      core: 'Shape and colour tell you what a sign wants before you can see the symbol.',
      body: [
        ['table', { head: ['Looks like', 'Kind of sign', 'It says'], rows: [
          ['Yellow triangle, red border', 'Warning (*varningsmärke*)', 'Watch out'],
          ['Yellow circle, red border', 'Prohibition (*förbudsmärke*)', 'Don’t'],
          ['Blue circle', 'Mandatory (*påbudsmärke*)', 'You must'],
          ['Blue or green rectangle', 'Information (*anvisningsmärke*)', 'Here you may, or here something starts'],
          ['A shape of its own', 'Priority (*väjningspliktsmärke*)', 'Who goes first']] }],
        ['signs', 'A15 C31 D3 E19 B1 B2 B4'],
        ['why', 'Give way, stop and priority road have shapes that no other sign has. You recognise them from behind, and when they are covered in snow.'],
        ['h', 'How long does a sign apply?'],
        ['ul', ['A **prohibition** applies from the sign to the next junction with another road. Exits from properties, car parks and petrol stations do not count as junctions.', 'A **speed limit** carries on past junctions, until a new limit is signed.', '**No overtaking** carries on until the end sign.', 'A **zone** sign applies on every street in the zone until the end-of-zone sign.', 'A sign hanging over a lane applies to that lane only.']],
        ['h', 'The small plates below'],
        ['signs', 'T6 T1 T2 T11 T15'],
        ['tip', 'Times on a plate: **black** = weekdays, **(brackets)** = the day before a Sunday or public holiday, **red** = Sundays and public holidays. In a normal week that is Monday–Friday, Saturday, Sunday.'],
        ['h', 'Colours on direction signs'],
        ['signs', 'F-blue F-green F-white F-yellow F-brown F-orange'],
        ['p', 'Every sign, marking and signal is in the [Signs](#signs) tab, with a trainer.']
      ],
      words: [['varningsmärke', 'warning sign'], ['förbudsmärke', 'prohibition sign'], ['påbudsmärke', 'mandatory sign'], ['anvisningsmärke', 'information sign'], ['tilläggstavla', 'extra plate below a sign'], ['vardag', 'weekday'], ['helgdag', 'public holiday'], ['enskild väg', 'private road']] },

    { id: 'r-markings', area: 'rules', en: 'Road markings', sv: 'Vägmarkeringar',
      core: 'The longer the lines and the shorter the gaps, the more dangerous it is to cross them.',
      body: [
        ['signs', 'M1 M3 M8 M10'],
        ['ul', ['**Short lines, long gaps:** you may cross when it is safe.', '**Long lines, short gaps** (*varningslinje*): poor view ahead, or a solid line is coming.', '**Solid line:** do not cross it with any wheel.', '**Two lines side by side:** the one nearest to you is yours.']],
        ['key', 'You may cross a solid line only in a few cases, and then with great care: to pass an obstacle, when the lane is too tight in a junction, or to drive to or from a property.'],
        ['h', 'Lines that tell you to wait'],
        ['signs', 'M13 M14 M18'],
        ['ul', ['**Stop line:** stop before it, at a stop sign or a red light.', '**Shark teeth** (*väjningslinje*): wait here while you give way.', '**Painted triangle:** you will soon have to give way or stop.']],
        ['h', 'Arrows and no-go areas'],
        ['signs', 'M19 M20 M9'],
        ['p', 'Lane arrows show the right lane for the next junction. With a solid lane line beside them they are binding, even if you have changed your mind.'],
        ['h', 'Yellow at the kerb'],
        ['signs', 'M21 M22 M23'],
        ['tip', 'Solid yellow = no stopping. Broken yellow = no parking. The same logic as in the road: solid is stricter.']
      ],
      words: [['heldragen linje', 'solid line'], ['varningslinje', 'warning line'], ['kantlinje', 'edge line'], ['stopplinje', 'stop line'], ['väjningslinje', 'give-way line, shark teeth'], ['spärrområde', 'painted no-go area'], ['körfält', 'lane'], ['körbana', 'carriageway'], ['vägren', 'shoulder']] },

    { id: 'r-lights', area: 'rules', en: 'Traffic lights and police signals', sv: 'Trafiksignaler och polisens tecken',
      core: 'Yellow means stop, not hurry.',
      body: [
        ['signs', 'S1 S2 S3 S4 S5'],
        ['ul', ['**Red:** stop at the line.', '**Red and yellow:** still stop, but get ready.', '**Green:** drive, if you can get all the way through the junction. When you turn you must let oncoming traffic, pedestrians and cyclists finish.', '**Yellow:** stop. Only go on if you are so close that stopping would be dangerous.', '**Flashing yellow or dark:** the lights are not in charge. Follow the signs. No signs? Then the right-hand rule applies.']],
        ['p', 'A **green arrow** lets you go in its direction, even if another light shows red.'],
        ['h', 'Lights above the lanes'],
        ['signs', 'S6 S7 S8'],
        ['h', 'Two red lights that take turns'],
        ['signs', 'S9'],
        ['p', 'Always stop. You meet them at level crossings, opening bridges, ferries and fire stations.'],
        ['h', 'Police directing traffic'],
        ['signs', 'P1 P2 P4'],
        ['tip', 'Think of the officer’s body as a wall. Facing the chest or the back: stop. Along the arms: go.'],
        ['p', 'The police outrank everything else. If an officer waves you forward on red, you drive.']
      ],
      words: [['trafiksignal', 'traffic light'], ['rött ljus', 'red light'], ['blinkande gult', 'flashing yellow'], ['körfältssignal', 'lane signal'], ['polisman', 'police officer'], ['stanna', 'to stop']] },

    { id: 'r-priority', area: 'rules', en: 'Who goes first', sv: 'Väjningsregler',
      core: 'No signs? Give way to the right. Signs? They decide.',
      body: [
        ['table', { head: ['What you meet', 'Name', 'What you do'], rows: [
          ['No signs, or the X warning sign', '*Högerregeln*', 'Give way to vehicles from your right'],
          ['Triangle pointing down, shark teeth', '*Väjningsplikt*', 'Give way to both directions on the crossing road'],
          ['Octagon', '*Stopplikt*', 'Stop completely, then give way'],
          ['Yellow diamond', '*Huvudled*', 'Side roads give way to you, until the end sign'],
          ['You come out of a property, car park, petrol station, path or cycle street', '*Utfartsregeln*', 'Give way to everyone'],
          ['You turn left', '*Svängningsregeln*', 'Give way to oncoming traffic']] }],
        ['signs', 'A28 B1 B2 B4 B5 A29'],
        ['scene', 'right1'],
        ['scene', 'left'],
        ['scene', 'exit'],
        ['key', 'Show that you are giving way: lift off early and brake gently in good time. You may only drive when you do not force anyone to brake or swerve.'],
        ['trap', 'The right-hand rule also applies in car parks and in T-junctions. If you drive straight on along an unsigned street, a car from a small side street on the right still goes first.'],
        ['p', 'Four cars in a right-hand-rule junction all wait for each other? Then nobody goes first by law. Make eye contact and let someone wave the others on.'],
        ['why', 'A road can have give-way signs at every side street without being a *huvudled*. It only becomes one with the yellow diamond, and then parking is banned too.']
      ],
      words: [['högerregeln', 'right-hand rule'], ['stopplikt', 'duty to stop'], ['huvudled', 'priority road'], ['utfart', 'exit from a property or car park'], ['vägkorsning', 'junction'], ['mötande', 'oncoming'], ['svänga', 'to turn'], ['rakt fram', 'straight ahead']] },

    { id: 'r-round', area: 'rules', en: 'Roundabouts', sv: 'Cirkulationsplats',
      core: 'Give way to everyone already in the roundabout. Signal right before you leave.',
      body: [
        ['scene', 'round'],
        ['ol', ['Slow down early and pick your lane. Signs and arrows decide. Without them: right lane to go right or straight on, left lane to go left or turn back.', 'Before the roundabout: give way to people at the zebra crossing, and look out for cyclists.', 'Give way to all traffic in the roundabout. It comes from your left.', 'Drive in when there is a gap, without making anyone brake.', 'When you have passed the exit before yours: check the mirror, signal right, look over your shoulder.', 'Leave at low speed and let pedestrians and cyclists pass.']],
        ['signs', 'A30 D3 B1'],
        ['tip', 'In: look left. Out: signal right, look right.'],
        ['p', 'You must signal when you leave and when you change lane. Many drivers also signal left on the way in when they are going left. It helps those who wait.'],
        ['trap', 'The blue round sign alone only says “drive anticlockwise”. The triangle next to it is what makes you give way.']
      ],
      words: [['cirkulationsplats', 'roundabout'], ['körfältsbyte', 'lane change'], ['avfart', 'exit, slip road'], ['lucka', 'gap'], ['moturs', 'anticlockwise']] },

    { id: 'r-crossings', area: 'rules', en: 'Crossings for people and bikes', sv: 'Övergångsställe, cykelpassage och cykelöverfart',
      core: 'You give way at a zebra crossing and at a cykelöverfart. At a cykelpassage the cyclist gives way, but you still slow down.',
      body: [
        ['table', { head: ['Crossing', 'How you know it', 'Who gives way'], rows: [
          ['*Övergångsställe* without lights', 'Zebra stripes, blue sign', '**You**, to anyone on it or about to step out'],
          ['*Övergångsställe* with lights', 'Zebra stripes and signals', 'The lights decide, but let people who are already out finish'],
          ['*Cykelöverfart*', 'Squares, shark teeth and a blue bike sign', '**You**, to cyclists on it or about to ride out'],
          ['*Cykelpassage*', 'Squares only', '**The cyclist.** You adapt your speed']] }],
        ['signs', 'B3 B8 M15 M16'],
        ['scene', 'bike'],
        ['key', 'When you have turned in a junction, or are leaving a roundabout, you must drive slowly and let both pedestrians and cyclists cross, also at a plain cykelpassage.'],
        ['ul', ['Slow down before you see anyone. You must be able to stop for the person who steps out.', 'Never overtake just before or on a crossing without lights. The car in front may have stopped for someone you cannot see.', 'Do not stop on a crossing. If there is a queue ahead, wait before it.', 'Someone walking with a bike counts as a pedestrian.']],
        ['tip', 'Shark teeth always point at the one who must wait. Shark teeth towards you at the squares? Then it is a cykelöverfart, and you wait.']
      ],
      words: [['övergångsställe', 'pedestrian crossing'], ['cykelpassage', 'cycle passage (cyclist gives way)'], ['cykelöverfart', 'cycle crossing (you give way)'], ['gående', 'pedestrian'], ['cyklist', 'cyclist'], ['obevakat', 'without signals'], ['bevakat', 'with signals']] },

    { id: 'r-transit', area: 'rules', en: 'Buses, trams and blue lights', sv: 'Buss, spårvagn och utryckningsfordon',
      core: 'Let the bus out where the limit is 50 or lower. Give way to trams. Make room for blue lights.',
      body: [
        ['h', 'Buses'],
        ['scene', 'bus'],
        ['ul', ['Limit **50 or lower:** when a bus signals to leave its stop, slow down and stop if you have to.', 'Limit **above 50:** the bus must wait. You still watch out for people running to or from it.', 'A bus lane (*körfält för fordon i linjetrafik*) is not for you, not even for a short stop.']],
        ['signs', 'D10 E22'],
        ['h', 'Trams'],
        ['ul', ['As a rule you give way to trams. They cannot steer away, and they need a long distance to stop.', 'Overtake a moving tram on the **right**. On the left only if the track runs too close to the right edge, or on a one-way road.', 'A tram or bus has stopped where there is no island for the passengers? If you pass on the right, stop and let people get on and off.']],
        ['signs', 'A37'],
        ['h', 'Emergency vehicles'],
        ['ul', ['Blue lights and siren: give a free path. Slow down, keep right, signal, and stop if it helps.', 'Pick a spot where they can get past. Not the middle of a junction, and not just before a crest.', 'Do not put anyone else at risk to make room.', 'More than one may be coming. Look again before you pull out.']]
      ],
      words: [['busshållplats', 'bus stop'], ['spårvagn', 'tram'], ['linjetrafik', 'scheduled bus traffic'], ['refug', 'traffic island'], ['fri väg', 'free path'], ['blåljus', 'blue lights'], ['passagerare', 'passenger']] },

    { id: 'r-rail', area: 'rules', en: 'Level crossings', sv: 'Plankorsning',
      core: 'Drive onto the track only when you know you can get off it on the other side.',
      body: [
        ['signs', 'A35 A35b A36 A38 A39 S9'],
        ['ol', ['Slow down at the warning sign. The posts count down: three stripes, two, one.', 'Look and listen both ways, also when there are barriers and lights.', 'Stop if the lights flash red, a bell rings, the barriers move or a train is coming.', 'Queue on the other side? Wait before the track until there is room for your whole car.', 'Cross in a low gear, and do not change gear on the track.', 'After the train: wait until the lights go out. There may be another train.']],
        ['key', 'Never drive out against a red light, a sound signal or a moving barrier. A train needs a very long distance to stop and cannot steer.'],
        ['h', 'If it goes wrong'],
        ['signs', 'E35'],
        ['ul', ['**Trapped between the barriers:** drive on, straight through the barrier.', '**The car stops on the track:** get everyone out and away from the track, then call 112.']],
        ['p', 'You may not stop on a level crossing, and not park within **30 metres** of it. Overtaking just before it is banned, unless it has barriers or ordinary traffic lights.'],
        ['tip', 'New from 5 January 2027: the warning sign shows a track with a barrier instead of a gate, and the green sign on the back of the barrier says “drive through”. The old gate sign may stay up until 2041, so learn both.']
      ],
      words: [['plankorsning', 'level crossing'], ['järnväg', 'railway'], ['bommar', 'barriers'], ['spår', 'track'], ['kryssmärke', 'crossbuck'], ['ljudsignal', 'sound signal']] },

    { id: 'r-speed', area: 'rules', en: 'Speed limits', sv: 'Hastighetsregler',
      core: 'The limit is a ceiling. The real rule is that you can always stop on the stretch you can see.',
      body: [
        ['table', { head: ['Where', 'Limit if no sign says otherwise'], rows: [
          ['Built-up area (*tättbebyggt område*)', '**50** km/h, but the municipality can set 30 or 40'],
          ['Outside built-up areas (*bashastighet*)', '**70** km/h'],
          ['Motorway (*motorväg*)', '**110** km/h'],
          ['Cycle street (*cykelgata*)', '**30** km/h'],
          ['*Gågata* and *gångfartsområde*', 'Walking pace']] }],
        ['p', 'Signs can allow 80, 90, 100 or 110 on other roads, and up to 120 on some motorways.'],
        ['signs', 'C31 C32 E5 E6 E11 E13'],
        ['h', 'Some vehicles have limits of their own'],
        ['table', { head: ['Vehicle', 'At most'], rows: [
          ['Car with a trailer', '**80** km/h'],
          ['Heavy lorry', '90 on motorways and expressways, otherwise 80'],
          ['Heavy bus', '100 if everyone has a seat belt, otherwise 90'],
          ['Moped class I (*EU-moped*)', '45'],
          ['A-tractor', '30'],
          ['Car towing another car', '30']] }],
        ['h', 'When the law wants you to slow down more'],
        ['ul', ['**You can’t see well:** darkness, fog, glare, sharp bends, crests.', '**People are close:** built-up areas, crossings, children, a bus or tram that has stopped.', '**Grip or space is short:** ice, narrow roads, roadworks, an accident, animals on the road.']],
        ['tip', 'Three words cover the whole list: **view, people, grip.** If one of them is bad, lift off.'],
        ['trap', 'Driving much too slowly for no reason is also against the rules. It tempts others into bad overtaking.']
      ],
      words: [['hastighetsbegränsning', 'speed limit'], ['bashastighet', 'default speed limit'], ['tättbebyggt område', 'built-up area'], ['gångfart', 'walking pace'], ['sikt', 'visibility'], ['backkrön', 'crest of a hill'], ['kurva', 'bend']] },

    { id: 'r-lanes', area: 'rules', en: 'Lanes, position and turning', sv: 'Placering, körfält och svängar',
      core: 'Mirror, signal, shoulder, move.',
      body: [
        ['ul', ['Drive in the lane furthest to the right. Where the limit is **70 or lower** and there are at least two marked lanes in your direction, you may choose the lane that suits you.', '**Turning right:** keep close to the right edge. **Turning left:** keep close to the centre line, or to the left edge on a one-way street.', 'Finish every turn on the right side of the road you enter.', 'Get into position early. It tells others where you are going.']],
        ['h', 'Changing lane'],
        ['fig', 'blind'],
        ['ol', ['Look in the inside mirror, then the side mirror.', 'Signal.', 'Look over your shoulder. A whole car fits in the blind spot (*döda vinkeln*).', 'Move over gently, without making anyone brake.', 'Turn the signal off.']],
        ['key', 'Signal when you pull out from the kerb, turn, turn round, change lane or move clearly sideways. The signal shows what you want. It never gives you the right to do it.'],
        ['h', 'Two lanes that become one'],
        ['signs', 'E15 A5'],
        ['p', '**Merging** (*sammanvävning*): nobody goes first. Adapt to each other, like a zip. **Your lane ends and you have to cross a lane line:** then you are the one changing lane, and you wait for a gap. If someone signals to come into your lane, make it easy for them.'],
        ['h', 'Turning round and reversing'],
        ['p', 'Allowed only when it is without danger and does not hinder anyone. Never on a motorway or expressway. If you are unsure of the view, ask someone to stand outside and guide you.'],
        ['signs', 'C25 C26 D1 D2 E16'],
        ['p', 'The shoulder (*vägren*) is for cyclists, mopeds and slow vehicles. You may use it for a moment to let others pass, but not if the edge line is solid.']
      ],
      words: [['placering', 'position on the road'], ['döda vinkeln', 'blind spot'], ['backspegel', 'mirror'], ['körriktningsvisare', 'indicator (everyday word: blinkers)'], ['sammanvävning', 'merging'], ['vända', 'to turn round'], ['backa', 'to reverse'], ['enkelriktad', 'one-way']] },

    { id: 'r-overtake', area: 'rules', en: 'Meeting and overtaking', sv: 'Möte och omkörning',
      core: 'You never have to overtake. If you wonder whether there is room, there isn’t.',
      body: [
        ['h', 'Meeting'],
        ['scene', 'narrow'],
        ['key', 'The one who has the obstacle on their side waits. Signs B6 and B7 can say otherwise.'],
        ['signs', 'B6 B7'],
        ['h', 'Before you overtake'],
        ['ol', ['Is it allowed here?', 'Is the road free far enough, and is there room to go back in?', 'Has someone behind started to overtake you, or has the car ahead signalled left?', 'Mirror, signal, shoulder. Pull out early, pass quickly, keep a wide gap.', 'Go back when you see the whole front of the car in your inside mirror.']],
        ['h', 'No overtaking'],
        ['ul', ['Just before or in a **junction**, unless there are traffic lights or police, the crossing road has give-way or stop signs, or you pass on the right of someone turning left.', 'At a hidden **crest or bend**, if you need the oncoming lane.', 'Just before or on a **crossing** for pedestrians or cyclists without lights.', 'Just before or on a **level crossing**, unless it has barriers or ordinary traffic lights.', 'From the **no-overtaking sign** to its end sign.']],
        ['signs', 'C27 C28'],
        ['p', 'Two-wheelers without a sidecar may be overtaken at junctions, crests and level crossings, but never at a crossing for pedestrians or cyclists.'],
        ['h', 'Left or right?'],
        ['p', 'Overtake on the left. On the right only when the one ahead is turning left, or clearly about to. In dense queues, passing on the right does not count as overtaking.'],
        ['h', 'When you are being overtaken'],
        ['p', 'Keep right and **never speed up**. Ease off if they need room.'],
        ['why', 'At 90 km/h two cars meet at 50 metres per second. And driving at 100 instead of 90 for ten kilometres saves about 40 seconds.']
      ],
      words: [['möte', 'meeting oncoming traffic'], ['omkörning', 'overtaking'], ['hinder', 'obstacle'], ['skymd sikt', 'blocked view'], ['korsa', 'to cross'], ['smal väg', 'narrow road']] },

    { id: 'r-parking', area: 'rules', en: 'Stopping and parking', sv: 'Stannande och parkering',
      core: '10 metres at crossings and junctions, 20 before a bus stop, 30 from a level crossing.',
      body: [
        ['p', '*Stannande* is a short stop, for example to let someone out. *Parkering* is every other standstill that traffic does not force on you, even if you sit in the car with the engine running.'],
        ['fig', 'parking'],
        ['h', 'No stopping and no parking'],
        ['ul', ['On, and within **10 m before**, a pedestrian crossing, cykelpassage, cykelöverfart, or a foot or cycle path that crosses the road.', 'In a junction, and within **10 m** of the nearest edge of the crossing road.', 'At a bus stop: **20 m before to 5 m after** the sign, unless markings show something else. You may let people on and off if no bus is hindered.', 'Where there is less than **3 m** to a solid line.', 'Near a hidden crest or bend, in tunnels and underpasses, in roundabouts, bus lanes, cycle lanes and painted no-go areas, on level crossings, and where you hide a sign or signal.']],
        ['h', 'No parking'],
        ['ul', ['Within **30 m** of a level crossing.', 'On a priority road (*huvudled*).', 'In front of a driveway.', 'Beside another parked car.', 'At a passing place (sign M).']],
        ['tip', '**10–20–30.** Ten metres at crossings and junctions, twenty before the bus stop, thirty from the railway.'],
        ['h', 'When you may park'],
        ['ul', ['On the right side of the road. On a one-way road also on the left.', 'For at most **24 hours** in a row on weekdays, if nothing else is signed.', 'With a parking disc (*P-skiva*): set it to the next whole or half hour after you arrive.', 'In the dark on an unlit road: leave the parking lights on.']],
        ['signs', 'C35 C39 C38 E19 E20 E21 T16 T17 T24'],
        ['tip', 'One red line on blue = no parking. Two lines = no stopping either.'],
        ['trap', 'Read the plates from the top down, and check the date, the time and the arrows. Black times do not apply on a Saturday; the ones in brackets do.']
      ],
      words: [['stannande', 'short stop'], ['parkering', 'parking'], ['parkeringsskiva', 'parking disc'], ['avgift', 'fee'], ['datumparkering', 'alternate-date parking'], ['laddplats', 'charging bay'], ['mötesplats', 'passing place'], ['infart', 'driveway, entrance']] },

    { id: 'r-special', area: 'rules', en: 'Streets with rules of their own', sv: 'Motorväg, gågata, gångfartsområde och cykelgata',
      core: 'Some signs switch on a whole set of rules that lasts until the end sign.',
      body: [
        ['table', { head: ['Street', 'Speed', 'Special rules'], rows: [
          ['*Motorväg*', '110 unless signed', 'No U-turn, reversing or stopping. No cyclists, pedestrians or moped class I'],
          ['*Motortrafikled*', 'As signed', 'Same as motorway, but you may meet oncoming traffic with no barrier'],
          ['*Gågata*', 'Walking pace', 'Cars may only cross, or drive to deliver, to a home or hotel there, or with someone ill or disabled'],
          ['*Gångfartsområde*', 'Walking pace', 'Everyone may drive here, on the pedestrians’ terms'],
          ['*Cykelgata*', '30', 'You adapt to the cyclists, and give way when you drive in']] }],
        ['signs', 'E1 E3 E7 E9 E33'],
        ['key', 'On a gågata and in a gångfartsområde you give way to pedestrians. On all three slow streets you may only park in marked places.'],
        ['key', 'When you drive **out** of a gågata, gångfartsområde or cykelgata, you give way to all traffic.'],
        ['p', 'A yellow direction sign with a red border leads to a private road (*enskild väg*). The owner decides which vehicles may use it.'],
        ['p', 'Driving a car off-road in nature is banned on bare ground, and limited on snow.'],
        ['tip', '**Gångfartsområde** has a house on the sign: people live and play there. **Gågata** only shows people: cars do not belong there.']
      ],
      words: [['motorväg', 'motorway'], ['motortrafikled', 'expressway'], ['gågata', 'pedestrian street'], ['gångfartsområde', 'walking-speed area'], ['cykelgata', 'cycle street'], ['allmän väg', 'public road'], ['upphör', 'ends']] },

    { id: 'r-lamps', area: 'rules', en: 'Lights and horn', sv: 'Belysning och signaler',
      core: 'Dipped beam always. Main beam when you can’t see far enough. Fog lights only in fog, heavy rain or snow.',
      body: [
        ['table', { head: ['Light', 'Use it', 'Not'], rows: [
          ['*Halvljus* (dipped beam)', 'Whenever you drive', ''],
          ['*Varselljus* (daytime lights)', 'Instead of dipped beam in good daylight', 'In dusk, dawn, darkness or bad weather'],
          ['*Helljus* (main beam)', 'On dark roads', 'On well-lit roads, close behind someone, or towards oncoming traffic'],
          ['*Dimljus* (front fog lights)', 'Instead of dipped beam in fog or heavy rain or snow', 'Together with dipped beam'],
          ['*Dimbakljus* (rear fog light)', 'In fog or heavy rain or snow', 'When it dazzles those behind you'],
          ['*Parkeringsljus*', 'Parked on an unlit road in the dark', 'As driving lights']] }],
        ['trap', 'Many cars light up only the front in daylight. In rain, fog or a tunnel your back is then dark. Switch to dipped beam yourself.'],
        ['ul', ['**Horn:** only to prevent danger, and no longer than needed. Not to say hello, and not because you are angry.', '**Hazard lights** (*varningsblinkers*): when you have stopped in a dangerous place, or to warn those behind of a sudden queue.', '**Never dazzle:** wipe your headlights in winter, and lower them when the boot is heavily loaded.']],
        ['tip', 'Lamps on the dashboard: **blue** = main beam, **green** = dipped beam or indicators, **yellow** = rear fog light.']
      ],
      words: [['halvljus', 'dipped beam'], ['helljus', 'main beam'], ['varselljus', 'daytime running lights'], ['dimljus', 'front fog lights'], ['dimbakljus', 'rear fog light'], ['varningsblinkers', 'hazard lights'], ['blända', 'to dazzle'], ['signalhorn', 'horn']] },

    /* ---------- Road safety ---------- */
    { id: 's-stop', area: 'safety', en: 'Speed and stopping distance', sv: 'Hastighet och stoppsträcka',
      core: 'Twice the speed: twice the reaction distance, but four times the braking distance.',
      body: [
        ['key', 'Stopping distance (*stoppsträcka*) = reaction distance (*reaktionssträcka*) + braking distance (*bromssträcka*).'],
        ['table', { head: ['Rule of thumb', 'At 50 km/h', 'At 90 km/h'], rows: [
          ['Reaction: speed ÷ 10 × 3, for one second', '5 × 3 = **15 m**', '9 × 3 = **27 m**'],
          ['Braking, dry road: (speed ÷ 10)² × 0.4', '25 × 0.4 = **10 m**', '81 × 0.4 = **32 m**'],
          ['Stopping distance', '**25 m**', '**59 m**']] }],
        ['tool', 'stop'],
        ['p', 'The rule of thumb assumes that you are alert and the road is perfect. Trafikverket counts with longer distances: about 17 m at 30 km/h and 35 m at 50 km/h.'],
        ['h', 'What makes it longer'],
        ['ul', ['**Reaction:** tiredness, alcohol, the phone, surprise.', '**Braking:** speed, wet or icy road, downhill, worn tyres, a heavy load.']],
        ['h', 'What speed does in a crash'],
        ['ul', ['A pedestrian hit at 50 is five times as likely to die as one hit at 30.', 'A crash at 90 is like falling from the tenth floor.', 'At 30 you stop in about 17 m. At 50 you have hardly begun to brake by then, and hit at almost full speed.']],
        ['why', 'The gain is small. Driving 100 instead of 90 for ten kilometres saves about 40 seconds.']
      ],
      words: [['stoppsträcka', 'stopping distance'], ['reaktionssträcka', 'reaction distance'], ['bromssträcka', 'braking distance'], ['reaktionstid', 'reaction time'], ['väglag', 'road conditions'], ['krock', 'crash']] },

    { id: 's-gap', area: 'safety', en: 'Distance and looking ahead', sv: 'Avstånd, avsökning och riskbedömning',
      core: 'Three seconds to the car ahead. More when it is wet, dark or slippery.',
      body: [
        ['p', 'Pick a sign or a lamp post. When the car ahead passes it, count “ett tusen ett, ett tusen två, ett tusen tre”. You should not get there before you have finished.'],
        ['table', { head: ['Speed', 'Three seconds is'], rows: [['30 km/h', '25 m'], ['50 km/h', '42 m'], ['70 km/h', '58 m'], ['90 km/h', '75 m'], ['110 km/h', '92 m']] }],
        ['p', 'The law gives no number. It says that you must be able to avoid a crash if the one ahead brakes or stops.'],
        ['h', 'Look like a good driver'],
        ['ul', ['**Far ahead** first, to the end of the road you can see. Then near, then the mirrors. Keep your eyes moving.', 'Check the mirror before you brake, turn, change lane or change speed.', 'Look for what you **cannot** see: behind the parked van, round the bend, beyond the bus.']],
        ['h', 'Three questions to ask yourself'],
        ['ol', ['What could happen here?', 'How would I notice it first?', 'What do I do then, and can I do it at this speed?']],
        ['tip', 'A ball rolls out: a child is coming. Wheels turned out or lights on in a parked car: it may pull out. Brake lights two cars ahead: start slowing now.'],
        ['h', 'Someone is too close behind you'],
        ['p', 'Don’t brake to teach them a lesson. Make a **bigger** gap ahead, so that you can brake gently, and let them pass when you can.']
      ],
      words: [['avstånd', 'distance'], ['avsökning', 'scanning'], ['riskbedömning', 'risk assessment'], ['samspel', 'interaction between road users'], ['uppmärksam', 'attentive'], ['bakomvarande', 'the one behind'], ['framförvarande', 'the one ahead']] },

    { id: 's-people', area: 'safety', en: 'People without a car around them', sv: 'Oskyddade trafikanter',
      core: 'They make mistakes too, but they pay with their bodies. Give them time and space.',
      body: [
        ['ul', ['**Children** judge speed and distance badly, act on impulse and are hidden by parked cars. See one, expect more.', '**Older people** may see, hear and move more slowly. Wait calmly and do not rev.', '**People with a white cane or guide dog:** stop, wait, and don’t use the horn.', '**Cyclists** swerve for holes and wobble in the wind. Pass slowly with a wide gap, or wait.', '**Moped class II** (max 25 km/h) often uses cycle paths. **Moped class I** (max 45) drives on the road.', '**Motorcyclists** are easy to miss and closer than they look.', '**Horses** can bolt. Pass slowly, far out, without revving or splashing.']],
        ['key', 'Before you turn right: look over your right shoulder for a cyclist going straight on. Before you open the door: mirror and shoulder.'],
        ['h', 'In the dark'],
        ['table', { head: ['In your dipped beam you see', 'From about'], rows: [['Someone in dark clothes', '**20–30 m**'], ['Someone with a reflector (*reflex*)', '**125 m**']] }],
        ['why', 'At 70 km/h you need more than 40 metres to stop. Without a reflector you see the person too late.'],
        ['h', 'Lorries and buses'],
        ['p', 'They have large blind spots in front, behind and along the right side. If you can’t see the driver’s mirrors, the driver can’t see you. Never squeeze in on the right of a lorry that is about to turn.']
      ],
      words: [['oskyddade trafikanter', 'vulnerable road users'], ['barn', 'child, children'], ['äldre', 'older people'], ['reflex', 'reflector'], ['synskadad', 'visually impaired'], ['cykelbana', 'cycle path'], ['gångbana', 'footpath, pavement']] },

    { id: 's-country', area: 'safety', en: 'Country roads and wildlife', sv: 'Landsväg och viltolycka',
      core: 'Brake before the bend, not in it. See one animal, expect the next.',
      body: [
        ['h', 'Bends, crests and meetings'],
        ['ul', ['The serious crashes here are driving off the road alone, and meeting someone head-on.', 'Slow down while the road is still straight. Hold an even speed through the bend.', 'Keep right before a crest or a hidden bend. Someone may come on your side.', 'A wheel over the edge? Let the speed drop first, then steer back gently. A sharp pull throws you into the oncoming lane.', 'Behind a tractor: keep your distance, so that you can see past it, and wait for a safe place.']],
        ['h', 'Animals'],
        ['ul', ['There are about 175 wildlife accidents a day in Sweden. Dawn and dusk, spring and autumn are worst.', 'Slow down at the warning sign, where the fence ends and where forest meets field.', 'If an animal stands on the road: brake hard. If you must steer, aim **behind** it.']],
        ['signs', 'A19 T1'],
        ['h', 'If you hit an animal'],
        ['ol', ['Stop, switch on the hazard lights and put out the triangle.', 'Mark the place with a wildlife strip (*viltolycksremsa*) or a bag, on the side where the animal ran.', 'Call **112** at once. This is a duty for bear, wolf, wolverine, lynx, moose, deer, roe deer, otter, wild boar, mouflon and eagle, even if the animal ran off and looked unhurt.', 'Don’t follow a wounded animal.']],
        ['trap', 'Wild boar, bear, lynx or wolf: they can be dangerous. Drive on about **200 metres** before you stop, mark and call.']
      ],
      words: [['landsväg', 'country road'], ['viltolycka', 'collision with wildlife'], ['älg', 'moose'], ['rådjur', 'roe deer'], ['vildsvin', 'wild boar'], ['gryning', 'dawn'], ['skymning', 'dusk'], ['viltstängsel', 'wildlife fence']] },

    { id: 's-motorway', area: 'safety', en: 'Motorway driving', sv: 'Körning på motorväg',
      core: 'Match the traffic’s speed before you join, and keep right unless you are overtaking.',
      body: [
        ['h', 'Joining'],
        ['ol', ['Look at the traffic early, already on the slip road.', 'Speed up on the acceleration lane (*accelerationsfält*) until you drive as fast as the others.', 'Mirror, signal, shoulder. Slide into a gap.', 'Leave the acceleration lane as soon as it is safe. Don’t stop at the end of it if you can avoid it.']],
        ['p', 'Without an acceleration lane you must give way. If you are already on the motorway: adapt your speed or move left, so that others can get in.'],
        ['h', 'On the way'],
        ['ul', ['Right lane as soon as you have overtaken.', 'Three seconds, at least. At 110 that is over 90 metres.', 'Pull out early when you overtake. Someone behind may come much faster than you think.', 'See a queue ahead? Slow down early, switch on the hazard lights, watch the mirror and leave room to steer away.']],
        ['h', 'Leaving'],
        ['ul', ['Signal in good time and keep your speed until you are in the deceleration lane (*retardationsfält*). Brake there.', 'Look at the speedometer. After an hour at 110, 60 feels like walking (*fartblindhet*).', 'Missed your exit? Take the next one. Never reverse, never turn round.']],
        ['signs', 'E1 E2 E13 S6 S7'],
        ['trap', 'You may only stop at marked places. A phone call or a tired child is not an emergency: drive to the next rest area.']
      ],
      words: [['påfart', 'slip road on'], ['accelerationsfält', 'acceleration lane'], ['retardationsfält', 'deceleration lane'], ['fartblindhet', 'speed blindness'], ['trafikplats', 'motorway interchange'], ['kö', 'queue'], ['rastplats', 'rest area']] },

    { id: 's-dark', area: 'safety', en: 'Darkness, rain and fog', sv: 'Mörker, regn och dimma',
      core: 'See less, drive slower. You must be able to stop within what your lights show.',
      body: [
        ['h', 'Main beam and dipped beam'],
        ['ul', ['Dip before you dazzle anyone: before a bend or crest if you see light behind it, and for trains and boats beside the road.', 'When you meet someone: look along the right edge of the road, not into the lights.', 'Go back to main beam as soon as you have met.', 'Close behind someone: dipped beam. Overtaking: switch to main beam when you are level with them. Being overtaken: dip when they have come past.']],
        ['h', 'Rain'],
        ['ul', ['Braking takes longer, and spray hides the road. Slow down and keep a bigger gap.', '**Aquaplaning** (*vattenplaning*): the tyres float on the water and the steering goes light. Lift off, don’t brake, keep the wheel straight and wait until the tyres grip.', 'High speed, worn tyres and deep ruts make it more likely.']],
        ['h', 'Fog'],
        ['ul', ['Dipped beam or front fog lights. Main beam only lights up the fog in front of you.', 'Others look further away and slower than they are.', 'Follow the right edge line, and turn off the rear fog light when the view clears.']],
        ['h', 'Low sun'],
        ['p', 'Clean the windscreen on the inside too, use the visor and slow down. If the sun is behind you, the ones you meet are blinded.'],
        ['why', 'At night a dark-dressed pedestrian appears 20–30 metres ahead in dipped beam. At 50 km/h Trafikverket’s stopping distance is about 35.']
      ],
      words: [['mörker', 'darkness'], ['bländning', 'glare'], ['vattenplaning', 'aquaplaning'], ['dimma', 'fog'], ['regn', 'rain'], ['vindruta', 'windscreen'], ['möte i mörker', 'meeting in the dark']] },

    { id: 's-winter', area: 'safety', en: 'Winter and slippery roads', sv: 'Halka och vinterväglag',
      core: 'On ice only low speed and a long distance save you.',
      body: [
        ['h', 'Where it gets slippery first'],
        ['ul', ['On bridges, in shade, beside water and in forest gaps.', 'Around **0 °C**. Wet ice is the most slippery of all.', 'Before junctions and crossings, where others have polished the snow.', 'In the first rain after a dry spell, and on wet leaves.']],
        ['h', 'How to drive'],
        ['ul', ['Do everything gently: brake, steer and accelerate one at a time.', 'Test the grip with a short, careful brake when nobody is near.', 'At least double the distance to the car ahead.', 'Start in second gear if the wheels spin. Use engine braking downhill.', 'Clear **all** windows, lights and the roof before you leave.']],
        ['h', 'If the car skids (*sladd*)'],
        ['ol', ['Foot off the accelerator, clutch down.', 'Look and steer where you **want** to go, not at the ditch.', 'Not enough? Brake as hard as you can and keep steering. ABS lets you do both.']],
        ['key', 'ABS helps you steer while you brake. It does not make ice less slippery.'],
        ['p', '**Understeer** (*understyrning*): the front slides straight on. Ease off and straighten the wheel a little. **Oversteer** (*överstyrning*): the rear swings out. Steer in the direction you want to go.'],
        ['signs', 'A10 A27 C44'],
        ['tip', 'Pack for winter: scraper, brush, shovel, warm clothes, reflective vest, charged phone.']
      ],
      words: [['halka', 'slipperiness'], ['vinterväglag', 'winter road conditions'], ['sladd', 'skid'], ['understyrning', 'understeer'], ['överstyrning', 'oversteer'], ['väggrepp', 'road grip'], ['motorbroms', 'engine braking']] },

    { id: 's-belts', area: 'safety', en: 'Belts, child seats and airbags', sv: 'Bälte, barn i bil och krockkudde',
      core: 'Everyone wears a belt. Under 135 cm: a child seat, facing backwards as long as possible.',
      body: [
        ['ul', ['Everyone must wear a belt, in the front and in the back. **You** are responsible for passengers under 15.', 'Children shorter than **135 cm** must use a child seat or booster (*särskild skyddsanordning*).', 'Rear-facing seat as long as possible, at least until the child is **4–5 years** old.', 'Never a rear-facing seat in front of an **active airbag**. Trafikverket advises that nobody under **140 cm** sits there.', 'Never more passengers than the car is registered for.']],
        ['why', 'A small child’s head is heavy and the neck is weak. In a frontal crash a rear-facing seat spreads the force over the whole back. The risk of injury is about five times lower.'],
        ['h', 'How the belt works best'],
        ['ul', ['Flat, untwisted, and tight against the body. Take off thick jackets.', 'The lap part low over the hips. Pregnant women: below the belly.', 'If you can pinch a fold in the child’s belt, it is too loose.']],
        ['h', 'The rest of the car'],
        ['ul', ['**Head restraint** (*nackskydd*): top level with the top of your head, close to it. It protects the neck when you are hit from behind.', '**Airbag** (*krockkudde*): works together with the belt, not instead of it. Don’t sit too close to the wheel.', '**Loose things** become projectiles. Put luggage in the boot, against the back seat, heaviest at the bottom.']]
      ],
      words: [['bilbälte', 'seat belt'], ['bilbarnstol', 'child car seat'], ['bakåtvänd', 'rear-facing'], ['krockkudde', 'airbag'], ['nackskydd', 'head restraint'], ['bälteskudde', 'booster cushion'], ['baksäte', 'back seat']] },

    { id: 's-tunnels', area: 'safety', en: 'Tunnels, roadworks and queues', sv: 'Tunnel, vägarbete och kö',
      core: 'Where there is no room for mistakes: slower, longer gaps, no surprises.',
      body: [
        ['h', 'Tunnels'],
        ['ul', ['Before: sunglasses off, dipped beam on, end the phone call, turn on the radio.', 'Inside: keep a long distance and stay in your lane. No stopping, no turning round.', '**Breakdown:** hazard lights, stop in an emergency bay or far to the side, engine off, call from an emergency phone.', '**Fire:** leave the car with the key in it, warn others and walk to the nearest emergency exit. Call 112.']],
        ['signs', 'A26 E26 E27'],
        ['h', 'Roadworks'],
        ['ul', ['People work right beside your car. Keep the temporary limit, also when you see nobody.', 'A guard or a temporary signal must be obeyed.', 'The limit on yellow and red signs applies until sign C32 or a new limit.', 'Orange direction signs show the way round (*omledning*).']],
        ['signs', 'A20 C32 F-orange X3'],
        ['h', 'Queues'],
        ['ul', ['Slow down early, use the hazard lights and look in the mirror until someone has stopped behind you.', 'Leave enough space to see the tyres of the car ahead. Then you can steer out.', 'Don’t jump between lanes. It gains nothing and annoys everyone.', 'In dense queues in every lane, only someone in the far right lane may change lane. Others may do it only to stop, or to reach the lane they need before a junction.']],
        ['signs', 'A34']
      ],
      words: [['tunnel', 'tunnel'], ['nödutgång', 'emergency exit'], ['nödtelefon', 'emergency phone'], ['vägarbete', 'roadworks'], ['omledning', 'diversion'], ['tillfällig', 'temporary']] },

    { id: 's-accident', area: 'safety', en: 'Breakdown, accident and first aid', sv: 'Haveri, olycka och första hjälpen',
      core: 'Warn, leave, call. In Swedish: varna, lämna, larma.',
      body: [
        ['h', 'Your car breaks down'],
        ['ol', ['**Varna:** hazard lights on. Put the triangle at least **100 metres** back. Walk behind the barrier, not on the road.', '**Lämna:** everyone out and behind the barrier. Don’t wait in the car.', '**Larma:** call for recovery. If anyone is in danger, call **112**.']],
        ['p', 'The triangle is required where the limit is above 50 and stopping is not allowed.'],
        ['h', 'First at an accident'],
        ['ol', ['Stop safely, hazard lights on, get an overview.', 'Warn other traffic.', 'Call **112**: where, what has happened, how many are hurt.', 'Help the ones in most danger first.']],
        ['table', { head: ['The person', 'You'], rows: [
          ['Does not breathe normally', 'Start CPR: **30** compressions, **2** breaths. Press 5–6 cm deep, 100–120 a minute. Get a defibrillator if there is one'],
          ['Is unconscious but breathes', 'Put them on their side with the head tilted back (*framstupa sidoläge*)'],
          ['Bleeds heavily', 'Press hard, straight on the wound'],
          ['Is pale, cold, sweaty, anxious', 'Shock: lay them down, keep them warm, stay with them']] }],
        ['p', 'Don’t move an injured person unless fire or traffic makes the place dangerous.'],
        ['h', 'What the law demands'],
        ['ul', ['Everyone involved must stop, help, and give their name and address, no matter whose fault it was.', 'Someone is hurt? Report it to the police, unless the injury is trivial.', 'You hit a parked car and can’t find the owner? Report it to the police at once.', 'Move cars that block the road, unless someone has died or is badly hurt.']],
        ['trap', 'Driving away is a crime (*smitning*), also after a small scratch in a car park.']
      ],
      words: [['varningstriangel', 'warning triangle'], ['larma', 'to call for help'], ['bärgning', 'vehicle recovery'], ['smitning', 'hit and run'], ['andning', 'breathing'], ['blödning', 'bleeding'], ['hjärt-lungräddning', 'CPR'], ['medvetslös', 'unconscious']] },

    /* ---------- Your car ---------- */
    { id: 'c-check', area: 'car', en: 'The safety check', sv: 'Säkerhetskontroll',
      core: 'Outside, under the bonnet, behind the wheel. The driving test starts with a part of this.',
      body: [
        ['table', { cap: 'Outside', head: ['Check', 'It is fine when'], rows: [
          ['Lights, brake lights, indicators, number-plate light', 'All work, whole and clean. Check brake lights against a wall'],
          ['Reflectors', 'Whole and clean'],
          ['Tyres and rims', 'Enough tread, no cracks or bulges, right pressure, no loose wheel nuts'],
          ['Windows, mirrors, number plates', 'Clean, no snow or ice'],
          ['Under the car', 'No fresh oil or water']] }],
        ['table', { cap: 'Under the bonnet', head: ['Check', 'It is fine when'], rows: [
          ['Engine oil (*motorolja*)', 'Between min and max on the dipstick. Level ground, engine off a few minutes'],
          ['Coolant (*kylarvätska*)', 'Between min and max. Never open it hot'],
          ['Brake fluid (*bromsvätska*)', 'Between min and max. A falling level means wear or a leak'],
          ['Washer fluid (*spolarvätska*)', 'Filled, with antifreeze in winter']] }],
        ['table', { cap: 'Behind the wheel', head: ['Check', 'It is fine when'], rows: [
          ['Foot brake', 'The pedal is firm, high, and does not sink while you press'],
          ['Brake servo', 'Pump the pedal with the engine off, hold it, start the engine: the pedal sinks a little'],
          ['Parking brake', 'Holds the car on a slope'],
          ['Steering', 'Almost no free play. Power steering makes the wheel light when the engine starts'],
          ['Horn, wipers, washers', 'Work and leave a clear view'],
          ['Warning lamps', 'Light up at start, then go out']] }],
        ['h', 'Your driving position'],
        ['ol', ['Seat: you can press the clutch or brake fully with a slightly bent knee.', 'Backrest: wrists reach the top of the wheel with your shoulders against the seat.', 'Head restraint, then mirrors, then belt.', 'Check that everyone is belted and nothing lies loose.']],
        ['tip', 'Walk the same round every time, and say it out loud. That is how you will do it at the test.']
      ],
      words: [['säkerhetskontroll', 'safety check'], ['motorolja', 'engine oil'], ['kylarvätska', 'coolant'], ['bromsvätska', 'brake fluid'], ['spolarvätska', 'washer fluid'], ['färdbroms', 'foot brake'], ['parkeringsbroms', 'parking brake'], ['servostyrning', 'power steering'], ['vindrutetorkare', 'windscreen wipers']] },

    { id: 'c-tyres', area: 'car', en: 'Tyres', sv: 'Däck',
      core: 'Four patches, each about as big as your hand, are all that holds you on the road.',
      body: [
        ['table', { head: ['Tread depth (*mönsterdjup*)', 'By law', 'Advised'], rows: [['Summer tyres', '**1.6 mm**', '3 mm'], ['Winter tyres, when they are required', '**3 mm**', '5 mm']] }],
        ['key', 'Winter tyres are required **1 December–31 March** when there are winter road conditions: snow, ice, slush or frost on any part of the road.'],
        ['ul', ['Studded tyres (*dubbdäck*) are allowed **1 October–15 April**, and at other times if there are winter conditions or they are expected.', 'Winter tyres without studs must have the mountain-and-snowflake symbol.', 'Never mix studded and unstudded on the same car. If the car has studs, the trailer needs them too.', 'Put the best tyres on the **rear** wheels. A rear that lets go is the hardest skid to save.']],
        ['h', 'Pressure (*däcktryck*)'],
        ['ul', ['Check it once a month, with cold tyres. The right value is on the door frame, the fuel cap or in the manual.', '**Too low:** sluggish steering, hot tyres, more fuel, wear on both edges.', '**Too high:** less grip, wear in the middle.', 'Heavy load: raise the pressure as the table says.']],
        ['h', 'Age and damage'],
        ['ul', ['The last four digits of the DOT code are week and year. 1825 = week 18, 2025.', 'Change tyres after about 6 years of use, or 10 years from when they were made.', 'A bulge or a deep cut: change at once. Uneven wear: have the wheel alignment checked.']]
      ],
      words: [['däck', 'tyre'], ['mönsterdjup', 'tread depth'], ['däcktryck', 'tyre pressure'], ['dubbdäck', 'studded tyres'], ['sommardäck', 'summer tyres'], ['vinterdäck', 'winter tyres'], ['slitage', 'wear'], ['reservhjul', 'spare wheel']] },

    { id: 'c-brakes', area: 'car', en: 'Brakes, steering and driver aids', sv: 'Bromsar, styrning och förarstöd',
      core: 'The aids help a careful driver. They cannot beat physics.',
      body: [
        ['table', { head: ['System', 'What it does', 'What it can’t do'], rows: [
          ['ABS (*låsningsfria bromsar*)', 'Stops the wheels from locking, so you can steer while braking hard', 'Always shorten the distance'],
          ['ESC (*antisladdsystem*)', 'Brakes single wheels to stop a skid. Halves the number of severe skidding crashes', 'Save you if you drive far too fast'],
          ['Traction control (*antispinnsystem*)', 'Stops the wheels from spinning when you accelerate', 'Help you brake'],
          ['Emergency braking (*automatisk nödbroms*)', 'Brakes if you don’t', 'See everything, above all with a dirty sensor'],
          ['Lane assist, adaptive cruise control', 'Keep the lane and the distance', 'Take over. You are still the driver']] }],
        ['key', 'Emergency stop with ABS: stamp on the brake and keep it down, even if the pedal shakes. Steer round the obstacle.'],
        ['h', 'What the brake pedal tells you'],
        ['ul', ['**Spongy:** air in the system.', '**Slowly sinks:** a leak.', '**Pulls to one side:** the brakes grip unevenly.', '**Grinds or squeals:** worn pads.', '**Hard as stone:** the servo is not working, for example because the engine is off. It still brakes, but you must press much harder.', '**Fades on a long downhill:** overheated. Use a low gear instead.']],
        ['p', 'The brakes have two separate circuits. If one fails, the other still brakes, but the pedal goes deeper and the stop takes longer. Stop driving and have it repaired.'],
        ['h', 'Balance'],
        ['p', 'Hard braking moves weight to the front wheels, and the rear can slide. A heavy load at the back makes the front light, and the car steers worse.']
      ],
      words: [['låsningsfria bromsar', 'ABS brakes'], ['antisladdsystem', 'electronic stability control'], ['farthållare', 'cruise control'], ['nödbromsa', 'to brake in an emergency'], ['bromsbelägg', 'brake pads'], ['ratt', 'steering wheel'], ['koppling', 'clutch'], ['växel', 'gear']] },

    { id: 'c-lamps', area: 'car', en: 'Warning lamps and engines', sv: 'Varningslampor och motor',
      core: 'Red: stop. Yellow: have it fixed soon. Green or blue: something is switched on.',
      body: [
        ['fig', 'lamps'],
        ['p', '**Yellow engine lamp:** the exhaust cleaning has a fault. Drive gently and book a workshop. **Yellow ABS lamp:** the brakes work, but the wheels can lock.'],
        ['tip', 'Same colours as a traffic light: red stops you, yellow warns you, green is fine.'],
        ['h', 'What drives the car'],
        ['ul', ['**Petrol and diesel:** never fill the wrong one. If you do, don’t start the engine.', '**Hybrid and plug-in hybrid** (*laddhybrid*): electric motor plus combustion engine. Only the plug-in can charge from a socket.', '**Electric** (*elbil*): quiet, so others may not hear you. Heavy and quick. It brakes and charges when you lift off. Cold weather shortens the range.', '**Gas** (*fordonsgas*): needs its own type of filling station.']],
        ['trap', 'Never run an engine in a closed garage. Carbon monoxide (*kolmonoxid*) has no smell, and it kills.'],
        ['h', 'A flat battery'],
        ['p', 'Jump leads: red from plus to plus. Then black from minus on the good battery to bare metal on the other car, away from the battery. Remove them in the opposite order.']
      ],
      words: [['varningslampa', 'warning lamp'], ['oljetryck', 'oil pressure'], ['generator', 'alternator'], ['laddhybrid', 'plug-in hybrid'], ['elbil', 'electric car'], ['verkstad', 'garage, workshop'], ['kolmonoxid', 'carbon monoxide'], ['startkablar', 'jump leads']] },

    { id: 'c-load', area: 'car', en: 'Loads, trailers and weights', sv: 'Last, släp och vikter',
      core: 'Kerb weight + maximum load = total weight.',
      body: [
        ['table', { head: ['Word', 'Means'], rows: [
          ['*Tjänstevikt*', 'The car ready to drive, with driver, fuel and tools'],
          ['*Maximilast*', 'The most it may carry: passengers and luggage'],
          ['*Totalvikt*', 'Tjänstevikt + maximilast. The most the car may weigh'],
          ['*Bruttovikt*', 'What it weighs right now']] }],
        ['p', 'Example: tjänstevikt 1,500 kg and totalvikt 2,000 kg. You may load 500 kg, and your passengers are part of that.'],
        ['h', 'What you may tow with a B licence'],
        ['ul', ['A **light trailer**, total weight up to **750 kg**, always.', 'A **heavier trailer**, if the total weights of car and trailer add up to at most **3,500 kg**.', 'More than that: **B96** (*utökad B*) up to 4,250 kg together, or **BE** for trailers up to 3,500 kg.']],
        ['trap', 'For the licence, the trailer’s *totalvikt* counts, even if it is empty. What the car can pull is a separate limit in the registration certificate.'],
        ['ul', ['At most **80 km/h** with a trailer.', 'Longer to stop, wider in bends, more sensitive to wind.', 'Load so that some weight presses on the tow ball (*kultryck*). Too light at the front and the trailer starts to snake.', 'Before you go: coupling, safety wire, lights, tyres, load.']],
        ['h', 'How to load'],
        ['ul', ['Heavy things low down, close to the axles, and tied so that they can’t move.', 'A roof load raises the centre of gravity: worse in bends, more wind, more fuel.', 'The load must not block your view, your lights or the number plate.']],
        ['h', 'When it sticks out'],
        ['ul', ['More than **1 m** behind: mark it. In front: always mark it, unless it is under 1 m and clearly visible.', 'At most **20 cm** outside each side, and **260 cm** wide in all.', 'In the dark: red light and red reflector behind, white light in front.']]
      ],
      words: [['tjänstevikt', 'kerb weight'], ['totalvikt', 'maximum total weight'], ['maximilast', 'maximum load'], ['bruttovikt', 'actual weight now'], ['släpvagn', 'trailer'], ['dragkrok', 'tow bar'], ['last', 'load'], ['kultryck', 'weight on the tow ball']] },

    { id: 'c-papers', area: 'car', en: 'Inspection, insurance and papers', sv: 'Besiktning, försäkring och papper',
      core: 'Insured, inspected and taxed, or the car stays parked.',
      body: [
        ['h', 'Inspection (*kontrollbesiktning*)'],
        ['p', 'First within **36 months**, then after **24 months**, then every **14 months**. Miss it and the car gets a driving ban (*körförbud*) by itself. Then you may only drive the shortest way to an inspection or a workshop.'],
        ['tip', '36–24–14: the older the car, the more often.'],
        ['h', 'Insurance (*försäkring*)'],
        ['table', { head: ['Insurance', 'Covers'], rows: [
          ['*Trafikförsäkring*, required by law', 'Injuries to people, and damage to others’ property'],
          ['*Halvförsäkring*', 'Plus theft, fire, glass and some engine faults'],
          ['*Helförsäkring*', 'Plus damage you cause to your own car']] }],
        ['p', 'Trafikförsäkring is needed as long as the car is in traffic use, even if it stands still. Only *avställning* (taking it off the road) ends it.'],
        ['h', 'The owner and the driver'],
        ['ul', ['The registered owner answers for tax, insurance and inspection.', 'The driver must know that the car is safe to drive, also when it is borrowed.', 'Lending the car to someone without a licence is a crime for you too.', 'Report a change of owner straight away.']],
        ['h', 'What a B licence lets you drive'],
        ['ul', ['Car or light lorry up to **3,500 kg** total weight, with at most 8 passenger seats.', 'Moped class I, A-tractor, tractor, and three- or four-wheeled motorcycles (over 15 kW with three wheels: from age 21).', 'Not two-wheeled motorcycles.']],
        ['p', 'Always have the licence with you when you drive.']
      ],
      words: [['kontrollbesiktning', 'vehicle inspection'], ['körförbud', 'driving ban for a vehicle'], ['trafikförsäkring', 'compulsory traffic insurance'], ['halvförsäkring', 'partial insurance'], ['helförsäkring', 'comprehensive insurance'], ['registreringsbevis', 'registration certificate'], ['avställd', 'taken off the road'], ['ägare', 'owner']] },

    /* ---------- Environment ---------- */
    { id: 'e-emissions', area: 'env', en: 'What a car lets out', sv: 'Utsläpp och miljöpåverkan',
      core: 'Fossil fuel heats the climate. Tyres and roads make dust, whatever the car runs on.',
      body: [
        ['table', { head: ['What', 'Comes from', 'Does'], rows: [
          ['Carbon dioxide (*koldioxid*)', 'Burning petrol and diesel', 'Heats the climate. No filter removes it, only using less fuel'],
          ['Nitrogen oxides (*kväveoxider*)', 'Hot engines, above all diesel', 'Hurt the airways, acidify lakes, help form ozone'],
          ['Hydrocarbons (*kolväten*)', 'Unburnt fuel, cold engines', 'Help form ozone. Some cause cancer'],
          ['Carbon monoxide (*kolmonoxid*)', 'Incomplete burning', 'Poisonous to breathe'],
          ['Particles (*partiklar*)', 'Studs and tyres on asphalt, brakes, exhaust', 'Harm lungs and heart'],
          ['Noise (*buller*)', 'Tyres and engines', 'Stress and bad sleep']] }],
        ['key', 'The catalytic converter (*katalysator*) cleans most of the poisonous gases, but only when it is hot, and it cannot remove carbon dioxide.'],
        ['why', 'That is why the first kilometres are the dirtiest. On a short trip the engine never gets warm, and in cold weather it is worse.'],
        ['p', 'Renewable fuel and electricity lower the climate impact, but building the car and making the energy still cost something. The cleanest kilometre is the one nobody drives.']
      ],
      words: [['utsläpp', 'emissions'], ['koldioxid', 'carbon dioxide'], ['växthuseffekten', 'the greenhouse effect'], ['avgaser', 'exhaust fumes'], ['katalysator', 'catalytic converter'], ['partiklar', 'particles'], ['buller', 'noise'], ['förnybar', 'renewable']] },

    { id: 'e-eco', area: 'env', en: 'Eco-driving', sv: 'Sparsam körning',
      core: 'Every time you brake, you throw away fuel you have paid for. Look ahead and you rarely need to.',
      body: [
        ['ul', ['**Plan.** See the red light early, lift off and roll towards it. With luck it is green when you arrive.', '**Roll with the gear in.** When you lift off, the engine brakes the car and uses no fuel.', '**Get up to speed briskly**, then use the highest gear the engine takes without strain.', '**Keep an even speed.** Let the car lose a little uphill and gain it back downhill.', '**Drive a bit slower.** Above 70–75 km/h, every extra 10 km/h costs about 0.5–1 dl more fuel per 10 km.']],
        ['h', 'Before you start'],
        ['ul', ['Right tyre pressure.', 'Take off the roof box and rack, and empty the boot.', 'Use an engine heater (*motorvärmare*) when it is cold.', 'Don’t idle. Scrape the windows with the engine off. Many towns have a limit for idling (*tomgångskörning*).', 'Air conditioning and heated seats use energy. Turn off what you don’t need.']],
        ['why', 'Drivers who learn this use about 7 % less fuel on average. It is also calmer and safer: planning ahead is the same skill as spotting danger.'],
        ['key', 'Economical driving is one of the areas you are judged on in the driving test.'],
        ['trap', 'Eco-driving is not slow driving. Don’t hold up traffic to save fuel.']
      ],
      words: [['sparsam körning', 'eco-driving'], ['motorbromsa', 'to use engine braking'], ['tomgångskörning', 'idling'], ['bränsleförbrukning', 'fuel consumption'], ['motorvärmare', 'engine heater'], ['takbox', 'roof box'], ['jämn fart', 'even speed']] },

    { id: 'e-choices', area: 'env', en: 'Smarter trips and environmental zones', sv: 'Resval och miljözoner',
      core: 'First ask whether you need the car at all.',
      body: [
        ['ul', ['Walk or cycle the short trips. They are the ones that pollute most per kilometre.', 'Combine errands into one trip with a warm engine.', 'Share the ride (*samåkning*), or take the bus or train.']],
        ['h', 'Environmental zones (*miljözoner*)'],
        ['signs', 'E31 C44'],
        ['table', { head: ['Class', 'Applies to', 'Lets in'], rows: [
          ['1', 'Heavy lorries and buses', 'Newer, cleaner engines'],
          ['2', 'Cars, light lorries and light buses', 'Petrol: Euro 5 or better. Diesel: Euro 6'],
          ['3', 'All of these', 'Electric, fuel-cell and gas vehicles']] }],
        ['p', 'Cities decide where the zones are. Your car’s Euro class is in the vehicle register.'],
        ['h', 'Take care of the car, and the water'],
        ['ul', ['Wash the car in a car wash. On the street, oil and heavy metals run straight into lakes and streams.', 'Leave oil, batteries, chemicals and old tyres for recycling.', 'Have a scrap car taken care of by an authorised breaker (*auktoriserad bilskrot*).']],
        ['p', 'In Stockholm and Gothenburg a congestion tax (*trängselskatt*) is charged by camera at certain times. It is there to make fewer people drive in the rush hour.']
      ],
      words: [['miljözon', 'environmental zone'], ['kollektivtrafik', 'public transport'], ['samåkning', 'car sharing, lift sharing'], ['trängselskatt', 'congestion tax'], ['återvinning', 'recycling'], ['biltvätt', 'car wash']] },

    /* ---------- You, the driver ---------- */
    { id: 'y-alcohol', area: 'you', en: 'Alcohol', sv: 'Alkohol',
      core: 'The only safe amount is none.',
      body: [
        ['table', { head: ['In your blood', 'Crime', 'Punishment'], rows: [
          ['**0.2 ‰** or more', '*Rattfylleri*', 'Fines, or prison for up to 6 months'],
          ['**1.0 ‰** or more', '*Grovt rattfylleri*', 'Prison for up to 2 years']] }],
        ['p', 'You can be convicted of the serious crime below 1.0 ‰ too, if you were badly affected or your driving was very dangerous. You also lose the licence.'],
        ['h', 'What it does'],
        ['ul', ['Your reactions get slower and your field of view narrower.', 'Your judgement gets worse while your confidence grows. That starts with the first glass.', 'You take risks you would never take sober.']],
        ['h', 'The day after'],
        ['ul', ['Only **time** makes you sober. Coffee, food, a shower or exercise does not.', 'How fast you burn alcohol varies. You can’t work it out exactly.', 'Even at 0.0 ‰ a hangover makes you drive clearly worse. In tests, about 20 %.']],
        ['why', 'In 2025, 35 of the 203 people killed on Swedish roads died in crashes with alcohol or drugs involved. That is one in six.'],
        ['h', 'What you can do'],
        ['ul', ['Decide how you get home **before** you go out.', 'Never get into a car with a driver who has been drinking.', 'Stop a friend: take the key, call a taxi, offer a bed. If they drive anyway, call 112.']]
      ],
      words: [['rattfylleri', 'drink-driving'], ['grovt rattfylleri', 'aggravated drink-driving'], ['promille', 'per mille, blood alcohol level'], ['nykter', 'sober'], ['bakfull', 'hung over'], ['alkolås', 'alcohol lock'], ['böter', 'fine']] },

    { id: 'y-drugs', area: 'you', en: 'Drugs and medicine', sv: 'Droger och läkemedel',
      core: 'Narcotics: zero tolerance. Medicine: you must judge for yourself whether you can drive.',
      body: [
        ['key', 'Any trace of narcotics in your blood when you drive is *rattfylleri*. The only exception is medicine that a doctor has prescribed and that you take as told.'],
        ['ul', ['Traces can stay in the body for days or weeks, long after you stop feeling anything.', 'Cannabis slows your reactions and ruins your sense of time and distance.', 'Stimulants make you overrate yourself and hide how tired you are.', 'Alcohol and drugs together are worse than each on its own.']],
        ['h', 'Medicine'],
        ['ul', ['Sleeping pills, strong painkillers, calming medicine and some allergy pills can make you drowsy or slow.', 'Read the leaflet and ask the pharmacy.', 'Be extra careful when you start, stop or change the dose.', 'Never use someone else’s prescription medicine.']],
        ['trap', 'A prescription does not make you fit to drive. If you are affected so that you can’t drive safely, it is still a crime.'],
        ['p', 'Illness counts too. You may not drive if you are too ill, too tired or too affected to do it safely.']
      ],
      words: [['narkotika', 'narcotics'], ['läkemedel', 'medicine'], ['påverkad', 'under the influence'], ['recept', 'prescription'], ['biverkning', 'side effect'], ['nolltolerans', 'zero tolerance']] },

    { id: 'y-tired', area: 'you', en: 'Tired, stressed, distracted', sv: 'Trötthet, stress och distraktion',
      core: 'Only sleep cures tiredness. Everything on the phone can wait.',
      body: [
        ['h', 'Tired'],
        ['ul', ['Signs: yawning, heavy eyelids, stiff neck, drifting in the lane, not remembering the last kilometres.', 'Worst at night and early in the morning, after night work, and on long, dull roads.', 'What helps: stop in a safe place, sleep 15–20 minutes, move about.', 'What doesn’t: loud music, an open window, talking.']],
        ['key', 'It is illegal to drive when you are too tired to do it safely. Tiredness plays a part in 10–40 % of crashes.'],
        ['h', 'Stressed'],
        ['ul', ['Stress narrows your attention and makes you take chances.', 'Leave ten minutes earlier. That is the whole cure.', 'Someone behaves badly? Let it go. Never answer with your car.']],
        ['h', 'Distracted'],
        ['ul', ['Holding a phone or other device in your hand while driving is banned. Hands-free is allowed only if it doesn’t affect your driving.', 'At 90 km/h, two seconds of looking down is **50 metres** driven blind.', 'Set the route, the music and the seat before you start.', 'Hands-free calls also take attention. Say “I’ll ring you back”.']],
        ['p', 'Passengers can help: ask them to read the map, or to be quiet for a while.']
      ],
      words: [['trötthet', 'tiredness'], ['distraktion', 'distraction'], ['stress', 'stress'], ['handhållen', 'hand-held'], ['sova', 'to sleep'], ['ouppmärksam', 'inattentive']] },

    { id: 'y-senses', area: 'you', en: 'How your eyes and brain fool you', sv: 'Syn, reaktion och perception',
      core: 'You see what you look for. So decide to look for the bike.',
      body: [
        ['ul', ['You see sharply only in a tiny spot in the middle. The rest notices movement. **So keep your eyes moving.**', 'The faster you drive, the narrower your useful view gets (*tunnelseende*).', 'You see what you expect to see. Many who drive out in front of a motorcycle did look, but only for cars.', 'You steer where you look. In a skid: look at the way out, not at the tree.']],
        ['h', 'Wrong speed, wrong distance'],
        ['ul', ['After a long drive at high speed, 50 feels like standing still. **Trust the speedometer, not the feeling.**', 'Small, dark or single-lit vehicles look further away than they are.', 'In fog and darkness everything seems slower and more distant.']],
        ['h', 'Reaction time'],
        ['table', { head: ['You are', 'Reaction time, roughly'], rows: [['Alert and prepared', 'About 1 second'], ['Surprised, tired or on the phone', '2 seconds or more']] }],
        ['why', 'That is why you cover the brake when you pass a school. You turn a surprise into something you were waiting for, and save a whole second.'],
        ['h', 'Things that hide others'],
        ['ul', ['The pillars beside the windscreen can hide a whole car or a cyclist. Move your head.', 'Eyes need several minutes to get used to the dark, longer with age.', 'Need glasses to drive? Then you must wear them.']]
      ],
      words: [['syn', 'eyesight'], ['synfält', 'field of view'], ['tunnelseende', 'tunnel vision'], ['uppmärksamhet', 'attention'], ['bedöma', 'to judge'], ['förväntan', 'expectation']] },

    { id: 'y-attitude', area: 'you', en: 'Attitude, friends and being new', sv: 'Attityd, grupptryck och oerfarenhet',
      core: 'New drivers don’t crash because they can’t handle the car. They crash because they misjudge the risk.',
      body: [
        ['ul', ['In the first years after the test the crash risk is several times higher than for experienced drivers.', 'Most of us think we drive better than average. That can’t be true.', 'Late nights, weekends and friends in the car raise the risk further.', 'Skill with the car can make things worse, if it makes you braver.']],
        ['h', 'Peer pressure (*grupptryck*)'],
        ['p', 'It is rarely someone shouting “faster!”. More often it is you wanting to impress. Decide now what you will say:'],
        ['ul', ['As a driver: “I drive, I choose the speed.”', 'As a passenger: “Slow down, or let me out here.” A clear word works more often than you think.']],
        ['h', 'Know yourself'],
        ['p', 'The test asks about this, and your examiner notices it. Finish these sentences honestly:'],
        ['ul', ['I get irritated in traffic when …', 'I tend to drive too fast when …', 'The kind of driving I have practised least is …', 'If I am late, I will …']],
        ['key', 'Practice is the best protection. Those who start at 16 and drive a lot before the test have fewer accidents per kilometre afterwards.'],
        ['why', 'Experience makes the basics automatic. Then your head is free to look for danger.']
      ],
      words: [['attityd', 'attitude'], ['grupptryck', 'peer pressure'], ['riskmedvetenhet', 'risk awareness'], ['självkännedom', 'self-knowledge'], ['erfarenhet', 'experience'], ['beteende', 'behaviour']] },

    { id: 'y-law', area: 'you', en: 'If you break the rules', sv: 'Påföljder och prövotid',
      core: 'The first two years are a trial period. Lose the licence then, and you start again from the beginning.',
      body: [
        ['key', 'Trial period (*prövotid*): **2 years** from when you get the licence. If it is revoked in that time you need a new permit, new risk training and new tests.'],
        ['h', 'What can cost you the licence (*återkallelse*)'],
        ['ul', ['Drink-driving or drugs.', 'Reckless driving, or leaving the scene of an accident.', 'Speeding. As a rule: more than **30 km/h** too fast, or more than **20** too fast where the limit is 30 or lower.', 'Red lights, stop signs, pedestrian crossings, illegal overtaking.', 'Several small offences in a short time.']],
        ['ul', ['The block period (*spärrtid*) is between **1 month and 3 years**. For aggravated drink-driving it is at least 1 year.', 'Longer than 1 year: you must take the tests again, also after the trial period.', 'In milder cases you get a warning. It stays on record.', 'After drink-driving you can apply to drive with an alcohol lock (*alkolås*) instead.']],
        ['h', 'Other consequences'],
        ['ul', ['Fines or prison.', 'The insurance company can want its money back from you.', 'Driving without a licence (*olovlig körning*) is a crime. So is lending the car to someone who has none.']],
        ['p', 'The police can take your licence on the spot.']
      ],
      words: [['prövotid', 'trial period'], ['återkallelse', 'revocation'], ['spärrtid', 'block period'], ['varning', 'warning'], ['olovlig körning', 'driving without a licence'], ['vårdslöshet i trafik', 'careless driving'], ['fängelse', 'prison']] }
  ];

  /* ---------- Numbers to know: also used as flashcards ---------- */
  const NUMBERS = [
    { en: 'Stopping and parking', sv: 'Stanna och parkera', tip: '10–20–30: crossings and junctions, bus stop, railway.', items: [
      ['n-cross', '10 m', 'No stopping this close before a pedestrian or cycle crossing', 'And never on it.'],
      ['n-junction', '10 m', 'No stopping this close to a junction', 'Counted from the nearest edge of the crossing road.'],
      ['n-bus', '20 + 5 m', 'No stopping before and after a bus stop sign', '20 m before, 5 m after, unless markings show something else.'],
      ['n-rail', '30 m', 'No parking this close to a level crossing', 'Stopping on it is never allowed.'],
      ['n-solid', '3 m', 'Smallest gap between a stopped car and a solid line', 'Otherwise others would have to cross the line.'],
      ['n-24h', '24 h', 'Longest parking on weekdays if nothing else is signed', '']] },
    { en: 'Speed', sv: 'Hastighet', tip: '50 in town, 70 outside, 110 on the motorway.', items: [
      ['n-50', '50', 'Limit in built-up areas without other signs (km/h)', 'The municipality can set 30 or 40.'],
      ['n-70', '70', 'Limit outside built-up areas without other signs (km/h)', 'Called bashastighet.'],
      ['n-110', '110', 'Limit on a motorway without other signs (km/h)', 'Up to 120 where it is signed.'],
      ['n-30', '30', 'Highest speed on a cycle street (km/h)', 'And you adapt to the cyclists.'],
      ['n-trailer', '80', 'Highest speed with a trailer (km/h)', ''],
      ['n-buslimit', '50', 'Up to this limit you must let a bus leave its stop (km/h)', ''],
      ['n-lane', '70', 'Up to this limit you may choose lane freely (km/h)', 'With at least two marked lanes in your direction.'],
      ['n-moped', '45 / 25', 'Top speed of moped class I and class II (km/h)', 'Class I on the road, class II mostly on cycle paths.'],
      ['n-tow', '30', 'Highest speed when a car tows another car (km/h)', '']] },
    { en: 'Distance and stopping', sv: 'Avstånd och stoppsträcka', tip: 'Twice the speed, four times the braking distance.', items: [
      ['n-3s', '3 s', 'Smallest gap to the car ahead in good conditions', 'More when it is wet, dark or slippery.'],
      ['n-reaction', '÷ 10 × 3', 'Rule of thumb for reaction distance in metres', '50 km/h: 5 × 3 = 15 m, for one second.'],
      ['n-brake', '(÷ 10)² × 0.4', 'Rule of thumb for braking distance on a dry road', '50 km/h: 25 × 0.4 = 10 m.'],
      ['n-x4', '× 4', 'How much longer you brake at twice the speed', ''],
      ['n-triangle', '100 m', 'How far back to put the warning triangle, at least', 'Required where the limit is above 50 and stopping is not allowed.'],
      ['n-dark', '20–30 m', 'Where you see a person in dark clothes in dipped beam', 'With a reflector: about 125 m.'],
      ['n-wild', '200 m', 'How far to drive on after hitting a wild boar, bear, lynx or wolf', 'Then stop, mark the place and call 112.']] },
    { en: 'Tyres', sv: 'Däck', tip: 'Winter needs 3, summer needs 1.6.', items: [
      ['n-summer', '1.6 mm', 'Least tread on summer tyres', 'At least 3 mm is advised.'],
      ['n-winter', '3 mm', 'Least tread on winter tyres when they are required', 'At least 5 mm is advised.'],
      ['n-wdates', '1 Dec–31 Mar', 'When winter tyres are required, if there are winter conditions', ''],
      ['n-studs', '1 Oct–15 Apr', 'When studded tyres are allowed', 'Also at other times if there are winter conditions.']] },
    { en: 'People in the car', sv: 'Personer i bilen', tip: '', items: [
      ['n-135', '135 cm', 'Shorter children must use a child seat or booster', ''],
      ['n-140', '140 cm', 'Shorter people should not sit in front of an active airbag', 'Trafikverket’s advice.'],
      ['n-15', '15 years', 'You are responsible for the belts of passengers under this age', ''],
      ['n-rear', '4–5 years', 'Children should sit rear-facing at least until this age', 'Longer if possible.']] },
    { en: 'Alcohol and the law', sv: 'Alkohol och påföljder', tip: '', items: [
      ['n-02', '0.2 ‰', 'Limit for drink-driving (rattfylleri)', ''],
      ['n-10', '1.0 ‰', 'Limit for aggravated drink-driving (grovt rattfylleri)', 'Lower if you were badly affected.'],
      ['n-trial', '2 years', 'Length of the trial period (prövotid)', ''],
      ['n-block', '1 month–3 years', 'How long the licence can be blocked (spärrtid)', '']] },
    { en: 'Weights and loads', sv: 'Vikt och last', tip: '', items: [
      ['n-750', '750 kg', 'Highest total weight of a light trailer', 'You may always tow one with a B licence.'],
      ['n-3500', '3,500 kg', 'Highest total weight of car and heavier trailer together with a B licence', 'Also the highest total weight of the car itself.'],
      ['n-4250', '4,250 kg', 'Highest total weight together with extended B (B96)', ''],
      ['n-1m', '1 m', 'Load that sticks out more than this behind must be marked', ''],
      ['n-20cm', '20 cm', 'How far a load may stick out on each side', 'And at most 260 cm in all.']] },
    { en: 'Inspection', sv: 'Besiktning', tip: '36–24–14.', items: [
      ['n-insp1', '36 months', 'When a new car must be inspected the first time, at the latest', ''],
      ['n-insp2', '24 months', 'Longest time from the first to the second inspection', ''],
      ['n-insp3', '14 months', 'Longest time between inspections after that', '']] },
    { en: 'First aid', sv: 'Första hjälpen', tip: '', items: [
      ['n-cpr', '30 : 2', 'Compressions and breaths in CPR', 'Press 5–6 cm deep, 100–120 times a minute.'],
      ['n-112', '112', 'Emergency number, also when you have hit wildlife', '']] },
    { en: 'The licence', sv: 'Körkortet', tip: '', items: [
      ['n-16', '16 years', 'Youngest age to practise driving a car', ''],
      ['n-24', '24 years', 'Youngest age for a private supervisor (handledare)', 'With a licence for at least 5 of the last 10 years.'],
      ['n-5y', '5 years', 'How long the learner’s permit and the risk training are valid', ''],
      ['n-52', '52 of 65', 'What you need to pass the theory test', '70 questions, 5 of them do not count. 50 minutes.'],
      ['n-1y', '1 year', 'How long a passed theory test is valid', 'You must pass the driving test within that time.']] }
  ];

  window.KK = window.KK || {};
  Object.assign(window.KK, { AREAS, LESSONS, NUMBERS });
})();
