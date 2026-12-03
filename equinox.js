/* Equinox & Streams — Great Year explorer: eastern horizon, meteor-stream paths, monument map. */
(function () {
  "use strict";
  const SNS = window.SNS, D = SNS.D, P = SNS.P;

  function fy(y) {
    const n = Math.abs(Math.round(y));
    const body = n >= 1000 ? n.toLocaleString("en-US") : String(n);
    return y < 0 ? body + " BCE" : (n === 0 ? "1" : body) + " CE";
  }
  function lonAt(year) { return (((-(year - 2000) * 360 / P) % 360) + 360) % 360; }

  /* IAU ecliptic-start longitudes (same set as the Precession Clock). */
  const IAU = { pisces: 351.6, aries: 29.1, taurus: 53.5, gemini: 90.4, cancer: 118, leo: 138, virgo: 174, libra: 218, scorpius: 241, ophiuchus: 248, sagittarius: 266.6, capricornus: 299.7, aquarius: 327.5 };

  const AGES = [
    { id: "leo", name: "Leo", glyph: "♌", color: "#e8d5a3",
      iau: { start: -10456, end: -7879, deg: 36.0 }, eq: { start: -10822, end: -8674 },
      stream: { name: "Leonids", parent: "Comet 55P/Tempel–Tuttle", peak: "about November 17", doy: 321, speed: "71 km/s", activity: "Usually modest; historic storms near the comet’s 33-year returns (1833, 1966).", known: true,
        el: { a: 10.3, e: 0.906, i: 162.0, om: 235.0, w: 173.0, q: 0.98, Q: 19.7 }, period: "about 33 years" },
      streamNote: "A zodiac-radiant pairing: the Leonids arrive from Leo in mid-November, not at the March equinox. They are among the fastest annual meteors, nearly head-on at about 71 km/s.",
      nodal: "Tempel–Tuttle’s debris is a young, tightly bunched stream compared with the Taurid complex. Storms happen when Earth rakes a fresh trail, on a decades-long clock, not on the 25,772-year equinox clock. There is no solid evidence that Leonid storms lit the Age of Leo sky around 10,500 BCE. The era’s serious deep-time debris candidate is the Taurid complex, discussed under Taurus and in the two-clocks entry below.",
      solid: "Under IAU boundaries the vernal equinox stood in Leo from about 10,456 to 7,879 BCE. Göbekli Tepe’s earliest enclosures (c. 9600–8200 BCE) were built in that window. The Giza pyramids and the Great Sphinx, as dated by Egyptology, were not: they belong to the Fourth Dynasty, around 2500 BCE, in the Age of Taurus.",
      leap: "The best-known leap of this age is that the Sphinx was first carved as a lion, facing a vernal-equinox sunrise in Leo around 10,500 BCE, and that Giza encodes that older sky. It is a story about memory and recarving, not a construction date Egyptology accepts. A second leap braids the same era to a Taurid bombardment at the Younger Dryas.",
      monuments: [
        { id: "sphinx", name: "Great Sphinx & Giza Plateau", place: "Egypt", lon: 31.13, lat: 29.98, kind: "leap",
          note: "Egyptology dates the Sphinx and the Khafre pyramid to the Fourth Dynasty, c. 2500 BCE. The leap is a recarved lion and a Leo-gaze at 10,500 BCE." },
        { id: "gobekli", name: "Göbekli Tepe", place: "Southeastern Anatolia", lon: 38.92, lat: 37.22, kind: "solid",
          note: "Enclosure dates of about 9600–8200 BCE fall inside the IAU Age of Leo. Pillar 43 (the Vulture Stone) is a real carved pillar; reading it as a dated sky chart, or as a Younger Dryas memorial, is a leap." }
      ]
    },
    { id: "cancer", name: "Cancer", glyph: "♋", color: "#8fc9bc",
      iau: { start: -7879, end: -6447, deg: 20.0 }, eq: { start: -8674, end: -6526 },
      stream: { name: "Delta Cancrids", parent: "No single confirmed parent", peak: "about January 17", doy: 17, speed: "about 28 km/s", activity: "A weak, minor shower. Easy to miss even under a dark sky.", known: false,
        el: { a: 2.3, e: 0.62, i: 12, om: 297, w: 200, q: 0.87, Q: 3.7 }, schematic: true, period: "schematic short-period arc" },
      streamNote: "The Delta Cancrids are a faint January shower radiating from Cancer. Their parent body is not well established; the orbit drawn here is a representative Earth-crossing arc, not a measured comet path.",
      nodal: "No robust, published nodal-precession history ties a major debris stream to this age. Karahan Tepe and other late Pre-Pottery Neolithic sites in the Levant and Anatolia were active as the Leo–Cancer transition closed and the early Holocene warmed. That is a coincidence of dates, not a demonstrated meteor-stream epoch.",
      solid: "IAU Cancer is a short age, about 20° and some 1,430 years (7,879–6,447 BCE). It falls after the main Göbekli Tepe floruit and before the later ceramic Neolithic. No monument has a verified, Cancer-specific equinox alignment.",
      leap: "It is tempting to treat every early Holocene sacred site as a precessional marker for whatever constellation then owned the March dawn. Without a measured alignment or a contemporary text, that remains a wish, not a reading of the stones.",
      monuments: [
        { id: "karahan", name: "Karahan Tepe & related Taş Tepeler sites", place: "Southeastern Anatolia", lon: 39.10, lat: 37.49, kind: "solid",
          note: "Part of the same Pre-Pottery Neolithic world as Göbekli Tepe, continuing into this era. Solid as archaeology; not established as a Cancer-aligned observatory." }
      ]
    },
    { id: "gemini", name: "Gemini", glyph: "♊", color: "#c6d4c8",
      iau: { start: -6447, end: -4472, deg: 27.6 }, eq: { start: -6526, end: -4379 },
      stream: { name: "Geminids", parent: "Asteroid 3200 Phaethon", peak: "about December 14", doy: 348, speed: "35 km/s", activity: "Now the strongest annual night shower, rich in bright, medium-speed meteors.", known: true,
        el: { a: 1.27, e: 0.89, i: 22.3, om: 265.0, w: 322.0, q: 0.14, Q: 2.4 }, period: "about 1.4 years" },
      streamNote: "The Geminids radiate from Gemini in mid-December and are, today, the year’s most reliable rich shower. Their parent is the unusual “rock comet” 3200 Phaethon, an asteroid-like body on a comet-like orbit that dives to 0.14 AU from the Sun.",
      nodal: "Here the two clocks really do come apart. Dynamical work suggests the present Geminid stream is only about 1,000–2,000 years old—long after the IAU Age of Gemini ended, around 4,472 BCE. People in that age were not watching the Geminids we know. The pairing on this page is a map of radiant direction, not a claim that Phaethon’s debris was already crossing Earth’s path in the late Neolithic.",
      solid: "The IAU Age of Gemini runs from about 6,447 to 4,472 BCE. Çatalhöyük flourished in roughly this world, and the early calendar circle at Nabta Playa is often placed in the later fifth millennium BCE, toward the Gemini–Taurus cusp. The Geminids themselves are a much younger stream.",
      leap: "Twin figures and bull shrines at Çatalhöyük, or a desert stone circle, can be asked to remember Gemini or the turning of the year. They can also be what they more plainly are: a town’s ritual life, and a cattle-herder’s sky calendar, without a precessional program.",
      monuments: [
        { id: "catalhoyuk", name: "Çatalhöyük", place: "Central Anatolia", lon: 32.83, lat: 37.67, kind: "solid",
          note: "A dense Neolithic town, c. 7500–5700 BCE, famous for bull installations and paired figures. Dated to this broader era; not a demonstrated Gemini temple." },
        { id: "nabta-early", name: "Nabta Playa (early calendar circle)", place: "Southern Egypt", lon: 30.73, lat: 22.51, kind: "solid",
          note: "A cattle-herder ceremonial center with a stone circle often discussed as a solstice marker in the later fifth millennium BCE, near the Gemini–Taurus changeover." }
      ]
    },
    { id: "taurus", name: "Taurus", glyph: "♉", color: "#e0a56a",
      iau: { start: -4472, end: -1830, deg: 36.9 }, eq: { start: -4379, end: -2231 },
      stream: { name: "Northern & Southern Taurids", parent: "Comet 2P/Encke (Taurid complex)", peak: "early November (night); late June (daytime Beta Taurids)", doy: 309, speed: "27–29 km/s", activity: "A long, broad, moderate shower, noted for occasional fireballs. The same complex returns in daytime as the Beta Taurids.", known: true,
        el: { a: 2.22, e: 0.847, i: 11.3, om: 334.0, w: 187.0, q: 0.34, Q: 4.1 }, period: "about 3.3 years" },
      streamNote: "The Taurids are the signature zodiac-radiant stream of Taurus: a wide, long-lasting autumn shower (and a June daytime twin) fed by comet 2P/Encke and a family of related bodies. They are the main modern suspect for meteoroids coarser than dust. See also the orbit map on Fire from Above.",
      nodal: "Unlike the young Geminids, the Taurid complex has a serious published deep-time literature. Jupiter turns its nodes on a few-thousand-year clock. Researchers have discussed resonant episodes around the Younger Dryas (in the Age of Leo, not Taurus), again in the later Neolithic and early Bronze Age—inside this age, often quoted around 3200–2500 BCE—and in the present era, including predicted denser swarms in 2032 and 2036. Those windows are enhanced-activity forecasts, not impact predictions. Tying any one of them to a collapse or a myth is the leap.",
      solid: "IAU Taurus runs from about 4,472 to 1,830 BCE. That is the sky behind the March sunrise when the Giza pyramids were built (c. 2560 BCE), when Newgrange’s roof-box was aimed at midwinter sunrise (c. 3200 BCE), and when Stonehenge took its classic form (from c. 2500 BCE). Minoan Crete later made the bull a central image. These dates and buildings are real; they do not, by themselves, prove that anyone was targeting the constellation Taurus.",
      leap: "A bull on a wall, a lion-bodied Sphinx, and a Taurid resonance in the same centuries can be braided into one Age-of-Taurus story: builders encoding the equinox bull while the sky occasionally caught fire. The join is the leap. Each piece has a more local explanation.",
      monuments: [
        { id: "giza-taurus", name: "Giza pyramids", place: "Egypt", lon: 31.13, lat: 29.98, kind: "solid",
          note: "Built around 2560 BCE, firmly inside the IAU Age of Taurus. Aligned to true north with remarkable care. That is a fact of survey, not a Taurus dedication." },
        { id: "stonehenge", name: "Stonehenge", place: "Wiltshire, England", lon: -1.83, lat: 51.18, kind: "solid",
          note: "The sarsen monument of c. 2500 BCE faces midsummer sunrise and midwinter sunset. A solar lock from the Age of Taurus; not a demonstrated stellar Taurus alignment." },
        { id: "newgrange", name: "Newgrange", place: "County Meath, Ireland", lon: -6.48, lat: 53.69, kind: "solid",
          note: "A passage tomb, c. 3200 BCE, whose roof-box admits the midwinter sunrise. Solid solar architecture in this age." },
        { id: "knossos", name: "Knossos and Minoan bull imagery", place: "Crete", lon: 25.16, lat: 35.30, kind: "leap",
          note: "The palace flourishes later, in the second millennium BCE, still near or just after IAU Taurus. Bull-leaping frescoes are real; reading them as a precessional Taurus cult is a leap." },
        { id: "nabta", name: "Nabta Playa", place: "Southern Egypt", lon: 30.73, lat: 22.51, kind: "solid",
          note: "Late Neolithic ceremonial center in the Nubian desert, often discussed as an early solstice marker at the dawn of this age." }
      ]
    },
    { id: "aries", name: "Aries", glyph: "♈", color: "#d4b46a",
      iau: { start: -1830, end: -83, deg: 24.4 }, eq: { start: -2231, end: -83 },
      stream: { name: "Daytime Arietids", parent: "96P/Machholz / Marsden-group comets", peak: "about June 7", doy: 158, speed: "37–39 km/s", activity: "The strongest of the daytime showers, usually observed by radio or radar rather than by eye.", known: true,
        el: { a: 3.01, e: 0.959, i: 58.1, om: 94.5, w: 14.6, q: 0.12, Q: 5.9 }, period: "about 5.2 years" },
      streamNote: "The Daytime Arietids peak in early June, so they are mainly a radio-and-radar shower: the radiant stands near the Sun. They belong to the Machholz complex, a family that also feeds the Delta Aquariids.",
      nodal: "The Machholz group is dynamically rich—high inclination, close solar approaches, and several related streams. Its nodal history is a few-thousand-year story of its own, not a straightforward accompaniment to the Age of Aries. The night-time Arietids are much weaker and should not be confused with this daytime torrent.",
      solid: "IAU Aries runs from about 1,830 to 83 BCE. In Egypt the ram became a powerful royal and divine image; the Avenue of Ram-Headed Sphinxes at Karnak and Luxor is a real processional walk of that world. Hipparchus, working in the second century BCE, still used Aries as the natural home of the equinox, even as the point itself was sliding toward Pisces. The Dendera zodiac, carved later, catches that transition in stone.",
      leap: "A ram-headed avenue plus an equinox in Aries can be read as a civilization saluting its age. It can also be read as Egyptian theology going about its business, with Amun’s ram quite busy enough without precession.",
      monuments: [
        { id: "karnak", name: "Karnak & Luxor, Avenue of Ram-Headed Sphinxes", place: "Egypt", lon: 32.66, lat: 25.72, kind: "solid",
          note: "A real processional avenue of ram-headed sphinxes, built and rebuilt through the New Kingdom and later. Solid as architecture and cult; not a measured equinox-Aries instrument." },
        { id: "dendera-aries", name: "Dendera Zodiac", place: "Temple of Hathor, Dendera, Egypt", lon: 32.67, lat: 26.14, kind: "solid",
          note: "A late Ptolemaic / early Roman ceiling planisphere, from the very end of IAU Aries or the first years of Pisces. A genuine zodiac in stone, much argued-over as a date and as a sky." }
      ]
    },
    { id: "pisces", name: "Pisces", glyph: "♓", color: "#8fb7d4",
      iau: { start: -83, end: 2601, deg: 37.5 }, eq: { start: -83, end: 2064 },
      stream: { name: "Piscids", parent: "No single confirmed parent", peak: "several weak branches; often cited in September", doy: 263, speed: "about 26–29 km/s", activity: "A diffuse, minor complex rather than a single rich shower.", known: false,
        el: { a: 2.5, e: 0.68, i: 10, om: 170, w: 120, q: 0.80, Q: 4.2 }, schematic: true, period: "schematic short-period arc" },
      streamNote: "Several weak Piscid branches have been catalogued, none of them a major annual spectacle, and none with a single firmly agreed parent. The path shown is a representative Earth-crossing arc.",
      nodal: "We are living in the IAU Age of Pisces (about 83 BCE to 2,601 CE). The streams that actually matter in our sky—Geminids, Perseids, Taurids, Leonids, the Aquariids—do not, for the most part, radiate from Pisces. That is the two-clock lesson in the present tense: the equinox constellation and the year’s best showers need not be the same.",
      solid: "Under the IAU boundaries used on this site, the March equinox has stood in Pisces since about 83 BCE and will until about 2,601 CE. Other published roundings of the same boundaries give nearby figures, such as 68 BCE to 2,597 CE. Angkor Wat (early twelfth century) frames the equinox sunrise from its western causeway. El Castillo at Chichén Itzá throws a well-known serpent shadow near the equinoxes. The Dendera zodiac was carved at the Aries–Pisces changeover. These are dated buildings with real solar or sky programs.",
      leap: "Two fish, two millennia of Christian history, and a sliding equinox have been written into one Age-of-Pisces destiny. It is a powerful cultural reading. It is not a property the constellation enforces. Angkor and Chichén Itzá are sometimes asked to do further symbolic work in that story; their equinox effects do not require it.",
      monuments: [
        { id: "dendera", name: "Dendera Temple of Hathor", place: "Egypt", lon: 32.67, lat: 26.14, kind: "solid",
          note: "The famous circular zodiac dates from the late Ptolemaic or early Roman period, at the Aries-to-Pisces cusp." },
        { id: "angkor", name: "Angkor Wat", place: "Cambodia", lon: 103.87, lat: 13.41, kind: "solid",
          note: "Begun in the early twelfth century CE. From the western causeway, the equinox sun rises over the central tower—a well-observed solar alignment in the Age of Pisces." },
        { id: "chichen", name: "El Castillo, Chichén Itzá", place: "Yucatán, Mexico", lon: -88.57, lat: 20.68, kind: "solid",
          note: "Near the equinoxes, late-afternoon light throws a serrated shadow down the northern stair, read as a descending serpent. A real seasonal effect, much visited, and much discussed." }
      ]
    },
    { id: "aquarius", name: "Aquarius", glyph: "♒", color: "#9bb8c9",
      iau: { start: 2601, end: 4327, deg: 24.1 }, eq: { start: 2064, end: 4212 },
      stream: { name: "Eta Aquariids & Delta Aquariids", parent: "1P/Halley (Eta); 96P/Machholz (Delta)", peak: "Eta about May 6; Delta about July 30", doy: 126, speed: "Eta ~66 km/s; Delta ~41 km/s", activity: "Eta Aquariids are a strong pre-dawn shower, especially in the southern tropics. Delta Aquariids are a reliable, longer July–August stream.", known: true,
        el: { a: 17.83, e: 0.967, i: 162.3, om: 58.4, w: 111.3, q: 0.59, Q: 35.1 }, period: "Halley: about 75–76 years",
        el2: { a: 3.01, e: 0.959, i: 58.1, om: 94.5, w: 14.6, q: 0.12, Q: 5.9 }, parent2: "96P/Machholz" },
      streamNote: "Aquarius hosts two important streams. The Eta Aquariids, in early May, are one node of Halley’s comet (the Orionids, in October, are the other). The Southern Delta Aquariids, in late July, belong to the Machholz family, cousin to the Daytime Arietids.",
      nodal: "Halley’s nodes have been Earth-crossing for a long time, which is why we already have two Halley showers in the Age of Pisces. Whether those encounters will be richer or poorer by the time the IAU equinox enters Aquarius, around 2,601 CE, is a nodal question, not an equinox one. In the equal-30° system, Aquarius begins much sooner, around 2,064 CE—the clearest illustration on this page of why popular dates differ by centuries.",
      solid: "The IAU Age of Aquarius has not begun. No ancient monument can have been dedicated to a future equinox age. What we have are present-day observatories, the water-bearer already drawn in Babylonian and later sky-lore, and a set of well-measured shower orbits that happen to radiate from Aquarius today.",
      leap: "The coming Age of Aquarius has been imagined as a change of spirit—air, water, a new fellow-feeling—sometimes dated to the 1960s, sometimes to the mid-twenty-first century, sometimes to 2600. Those are hopes projected onto a boundary. Flood and water-bearer myths from much older ages are sometimes recruited as advance publicity. They do not have to be.",
      monuments: [
        { id: "greenwich", name: "Royal Observatory, Greenwich", place: "London", lon: -0.00, lat: 51.48, kind: "solid",
          note: "A historical meridian observatory, standing for the modern habit of measuring the sky rather than for any Aquarius alignment. The IAU age itself is still centuries off." },
        { id: "flood-lore", name: "Older water-bearer and flood traditions", place: "Cross-cultural (see Ancient Echoes)", lon: 44.42, lat: 32.54, kind: "leap",
          note: "Babylonian, biblical, and other flood and water-pouring images are real texts and motifs. Projecting them forward as a prophecy of the Age of Aquarius is a leap. The pin marks Babylon, one early home of the written water-bearer." }
      ]
    },
    { id: "capricornus", name: "Capricornus", glyph: "♑", color: "#c4b39a",
      iau: { start: 4327, end: 6317, deg: 27.8 }, eq: { start: 4212, end: 6360 },
      stream: { name: "Alpha Capricornids", parent: "Comet 169P/NEAT", peak: "about July 30", doy: 211, speed: "about 23 km/s", activity: "A modest July shower, often producing slow, sometimes bright yellowish fireballs.", known: true,
        el: { a: 2.60, e: 0.767, i: 11.3, om: 176.2, w: 218.0, q: 0.61, Q: 4.6 }, period: "about 4.2 years" },
      streamNote: "The Alpha Capricornids are a gentle, fireball-prone July stream whose parent is the faint comet 169P/NEAT. They peak near the Delta Aquariids and are easy to confuse with them at a glance, but they are slower and often prettier.",
      nodal: "169P’s stream is not a famous deep-time disaster candidate. The IAU Age of Capricornus, beginning around 4,327 CE, is a future sky. For the last time this constellation owned the March dawn, we have to look back more than 21,000 years, into the Upper Paleolithic—rich in sites, poor in proven Capricornus alignments.",
      solid: "No ancient monument has a verified dedication to a Capricornus equinox age, past or future. What we do have, on solid ground, are Babylonian star catalogues such as MUL.APIN, which already name the goat-fish among the later-winter stars, and a well-determined modern parent for the Alpha Capricornids.",
      leap: "The sea-goat is an old, strange image, and Ice Age caves have been asked to hold all kinds of star memory. Without a dated alignment or a contemporary label, a carved horn or a fish-tail remains a carved horn or a fish-tail.",
      monuments: [
        { id: "mulapin-cap", name: "MUL.APIN star lists", place: "Babylonia", lon: 44.42, lat: 32.54, kind: "solid",
          note: "First-millennium BCE (with older roots) astronomical compilations that include the goat-fish. A written sky, not a Capricornus-equinox temple." }
      ]
    },
    { id: "sagittarius", name: "Sagittarius", glyph: "♐", color: "#d4c08a",
      iau: { start: 6317, end: 8686, deg: 33.1 }, eq: { start: 6360, end: 8507 },
      stream: { name: "Sagittariids (daytime complex)", parent: "No single confirmed parent", peak: "several daytime branches in May–June", doy: 140, speed: "typically 25–30 km/s", activity: "A minor, mostly daytime complex, known chiefly from radar surveys.", known: false,
        el: { a: 2.4, e: 0.70, i: 18, om: 240, w: 200, q: 0.72, Q: 4.1 }, schematic: true, period: "schematic short-period arc" },
      streamNote: "Several weak Sagittariid branches, many of them daytime showers, have been listed over the years. There is no single, well-agreed parent and no rich night-time display. The path here is a representative arc.",
      nodal: "The next IAU Age of Sagittarius begins around 6,317 CE, after Capricornus and before a spell of Ophiuchus. The previous one ended around 17,086 BCE. That earlier window sits in the late Upper Paleolithic, a time of remarkable caves and of much later speculation about star-lore, not of a demonstrated archer-age monument.",
      solid: "MUL.APIN and later Greek tradition already know the archer as a southern, summer-milky-way figure—the teapot we still use as a landmark toward the Galaxy’s center. That is sky geography. It is not an equinox-age alignment.",
      leap: "Because Sagittarius marks the heart of the Milky Way, it attracts more than its share of cosmic significance. The leap is to treat that geography as a calendar of ages, or to read every painted arrow as a memory of a Sagittarius dawn.",
      monuments: [
        { id: "mulapin-sgr", name: "MUL.APIN and the southern archer", place: "Babylonia", lon: 44.42, lat: 32.54, kind: "solid",
          note: "The archer is a documented ancient constellation in the written Mesopotamian sky, not a proven monument to a Sagittarius equinox." }
      ]
    },
    { id: "scorpius", name: "Scorpius", glyph: "♏", color: "#c9896a",
      iau: { start: 10018, end: 10519, deg: 7.0 }, eq: { start: 8507, end: 10655 },
      prevIau: { start: -15754, end: -15253 },
      stream: { name: "Scorpiids (minor complex)", parent: "No single confirmed parent", peak: "several weak May–June branches", doy: 155, speed: "typically 20–30 km/s", activity: "Minor streams (including ω and χ Scorpiid listings), not a major annual shower.", known: false,
        el: { a: 2.6, e: 0.66, i: 16, om: 250, w: 210, q: 0.88, Q: 4.3 }, schematic: true, period: "schematic short-period arc" },
      streamNote: "Catalogues list several weak Scorpiid showers in late spring. None is a major display, and no single parent is firmly established. The orbit is a representative arc.",
      nodal: "IAU Scorpius is the shortest classical age on the ecliptic, only about 7°—some 500 years. In the next cycle it arrives around 10,018–10,519 CE, just after Ophiuchus. The last time, around 15,754–15,253 BCE, falls in the late Upper Paleolithic. There is no demonstrated Scorpiid disaster epoch in that window.",
      solid: "The scorpion is one of the most recognizable ancient constellations, already named in Mesopotamian lists. Göbekli Tepe’s Pillar 43 includes a scorpion among its carved animals. That carving is real; a direct identification with the constellation Scorpius, let alone with an equinox age, is not established.",
      leap: "A scorpion on a 10th-millennium-BCE pillar, plus a later zodiacal scorpion, is a short, tempting step. It may be the same animal in the mind, or two uses of a dangerous creature. The leap is to treat Pillar 43 as a dated Scorpius horoscope, or as proof that the builders already thought in our zodiac.",
      monuments: [
        { id: "pillar43", name: "Göbekli Tepe, Pillar 43", place: "Southeastern Anatolia", lon: 38.92, lat: 37.22, kind: "leap",
          note: "A real carved scorpion, vulture, and surrounding animals on a 10th-millennium-BCE pillar—in the Age of Leo, not Scorpius. Identifying the scorpion as zodiacal Scorpius is the leap." },
        { id: "mulapin-sco", name: "MUL.APIN scorpion", place: "Babylonia", lon: 44.42, lat: 32.54, kind: "solid",
          note: "The scorpion is securely present in first-millennium BCE (and older) Mesopotamian star lists." }
      ]
    },
    { id: "libra", name: "Libra", glyph: "♎", color: "#c6beab",
      iau: { start: 10519, end: 12166, deg: 23.0 }, eq: { start: 10655, end: 12803 },
      prevIau: { start: -15253, end: -13606 },
      stream: { name: "Librids (minor complex)", parent: "No single confirmed parent", peak: "weak June branches", doy: 161, speed: "typically 20–30 km/s", activity: "A faint, poorly constrained complex.", known: false,
        el: { a: 2.5, e: 0.64, i: 14, om: 260, w: 205, q: 0.90, Q: 4.1 }, schematic: true, period: "schematic short-period arc" },
      streamNote: "The Librids are a minor, sparsely observed complex. The path is a representative Earth-crossing arc, not a measured parent orbit.",
      nodal: "The next IAU Age of Libra is a far-future sky, around 10,519–12,166 CE. The previous one, about 15,253–13,606 BCE, overlaps the broad era of the great Franco-Cantabrian painted caves (Lascaux is often dated around 17,000–15,000 years ago). That is a coincidence of deep time worth noticing, not a demonstrated Librid epoch or a proven cave-zodiac.",
      solid: "Libra is a latecomer as a separate constellation: the scorpion’s claws were later recast as the scales. MUL.APIN and later classical lists let us watch that idea take shape in writing. No monument has a verified Libra-equinox alignment.",
      leap: "To find the scales in a painted ceiling, or to treat a Paleolithic cave as a prelude to a zodiac that would be named many thousands of years later, is a long reach. It can be suggested. It cannot yet be measured.",
      monuments: [
        { id: "lascaux-lib", name: "Lascaux and related painted caves", place: "Dordogne, France", lon: 1.17, lat: 45.05, kind: "leap",
          note: "Extraordinary Upper Paleolithic art, broadly of the last Libra–Virgo equinox window if the earliest dates are used. Claims that particular animals are zodiacal constellations remain debated and unproven." },
        { id: "mulapin-lib", name: "MUL.APIN and the scales", place: "Babylonia", lon: 44.42, lat: 32.54, kind: "solid",
          note: "Written evidence for the later zodiacal scales, and for the older idea of the scorpion’s claws, in Mesopotamian astronomy." }
      ]
    },
    { id: "virgo", name: "Virgo", glyph: "♍", color: "#d5c9a0",
      iau: { start: 12166, end: 15316, deg: 44.0 }, eq: { start: 12803, end: 14950 },
      prevIau: { start: -13606, end: -10456 },
      stream: { name: "Virginids (complex)", parent: "No single confirmed parent", peak: "several branches, March–April; often cited around April 10", doy: 100, speed: "typically 25–35 km/s", activity: "A long, loose spring complex with modest rates, not one sharp shower.", known: false,
        el: { a: 2.6, e: 0.72, i: 12, om: 30, w: 230, q: 0.73, Q: 4.5 }, schematic: true, period: "schematic short-period arc" },
      streamNote: "The Virginids are a season more than a single stream: several modest March–April radiants in Virgo, without one agreed parent. The path is a representative arc. Some proposed links to the broader Taurid complex remain unproven.",
      nodal: "Virgo is the largest IAU zodiacal slice on the ecliptic, about 44°, or some 3,150 years. The next age begins around 12,166 CE. The last one, about 13,606–10,456 BCE, runs up to the Age of Leo and overlaps late Upper Paleolithic and early post-glacial time, including debates about star-lore at Lascaux and, more loosely, at still older caves such as Chauvet (much earlier, in a previous cycle).",
      solid: "Spica has been a harvest star for a very long time, and Virgo is well attested in Mesopotamian and later lists. That is a constellation with a stable identity. It is not the same thing as a measured Virgo-equinox temple. No such alignment is established for the last age, and the next one has not begun.",
      leap: "A grain goddess, a harvest star, and a 3,000-year equinox age can be folded into a single story of earth and sky. Ice Age paintings can be asked to remember her in advance. The paintings are real. The advance memory is the leap.",
      monuments: [
        { id: "lascaux-vir", name: "Lascaux / Chauvet star-lore debates", place: "Southern France", lon: 1.17, lat: 45.05, kind: "leap",
          note: "Lascaux belongs broadly to the last Virgo/Libra window; Chauvet is much older (a previous precession cycle). Both are real masterworks. Zodiacal identifications are a debated leap." },
        { id: "mulapin-vir", name: "MUL.APIN and the grain-goddess figure", place: "Babylonia", lon: 44.42, lat: 32.54, kind: "solid",
          note: "Written constellation identity for the later Virgo / “furrow” tradition, solid as text, not as an equinox-age monument." }
      ]
    }
  ];

  const OPH = {
    id: "ophiuchus", name: "Ophiuchus", glyph: "⛎", color: "#a39278",
    iau: { start: 8686, end: 10018, deg: 18.6 }, prevIau: { start: -17086, end: -15754 },
    note: "Ophiuchus is not one of the twelve classical ages, but the IAU ecliptic does cross it for about 19°—some 1,330 years—between Sagittarius and Scorpius. Next time: about 8,686–10,018 CE. Last time: about 17,086–15,754 BCE."
  };

  const FIGS = {
    leo: { stars: [[40, 18], [48, 28], [58, 36], [70, 40], [80, 38], [62, 50], [74, 62], [86, 70], [52, 58]], lines: [[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[6,7],[5,8]] },
    cancer: { stars: [[40, 30], [55, 42], [70, 30], [55, 58], [42, 72], [68, 72]], lines: [[0,1],[1,2],[1,3],[3,4],[3,5]] },
    gemini: { stars: [[38, 18], [38, 42], [36, 68], [62, 16], [62, 42], [64, 68], [50, 40]], lines: [[0,1],[1,2],[3,4],[4,5],[1,6],[4,6]] },
    taurus: { stars: [[20, 20], [38, 42], [52, 50], [66, 42], [84, 18], [58, 62], [48, 70]], lines: [[0,1],[1,2],[2,3],[3,4],[2,5],[5,6]] },
    aries: { stars: [[30, 48], [48, 36], [64, 28], [78, 22], [70, 48]], lines: [[0,1],[1,2],[2,3],[1,4]] },
    pisces: { stars: [[18, 28], [28, 40], [22, 52], [40, 48], [58, 50], [78, 38], [86, 28], [80, 52]], lines: [[0,1],[1,2],[1,3],[3,4],[4,5],[5,6],[5,7]] },
    aquarius: { stars: [[30, 22], [44, 18], [58, 24], [48, 36], [36, 52], [50, 58], [64, 50], [76, 60]], lines: [[0,1],[1,2],[1,3],[3,4],[4,5],[5,6],[6,7]] },
    capricornus: { stars: [[22, 40], [40, 28], [62, 26], [82, 36], [70, 58], [48, 62]], lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]] },
    sagittarius: { stars: [[30, 30], [48, 28], [62, 36], [58, 52], [40, 54], [70, 22], [82, 40], [48, 68]], lines: [[0,1],[1,2],[2,3],[3,4],[4,0],[1,5],[2,6],[4,7]] },
    scorpius: { stars: [[22, 22], [34, 30], [46, 40], [54, 52], [50, 66], [62, 74], [76, 70], [84, 58], [36, 48]], lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[2,8]] },
    libra: { stars: [[50, 18], [50, 36], [28, 58], [28, 70], [72, 58], [72, 70], [40, 36], [60, 36]], lines: [[0,1],[1,6],[6,2],[2,3],[1,7],[7,4],[4,5]] },
    virgo: { stars: [[40, 16], [46, 32], [50, 50], [48, 68], [64, 40], [78, 52], [70, 66], [30, 44]], lines: [[0,1],[1,2],[2,3],[1,4],[4,5],[5,6],[2,7]] },
    ophiuchus: { stars: [[50, 16], [40, 32], [60, 32], [34, 52], [66, 52], [42, 72], [58, 72]], lines: [[0,1],[0,2],[1,3],[2,4],[3,5],[4,6],[3,4],[5,6]] }
  };

  let mode = "iau";          // iau | equal
  let earthMode = "equinox"; // equinox | peak
  let currentId = "pisces";
  let focusYear = 2026;
  let playing = false, playRaf = 0, playStart = 0, playFrom = 0;
  const PLAY_FROM = -10456, PLAY_TO = 15316, PLAY_MS = 20000;

  function spanOf(age) { return mode === "iau" ? age.iau : age.eq; }
  function ageById(id) { return AGES.filter(function (a) { return a.id === id; })[0]; }
  function ageForYear(year) {
    if (mode === "iau") {
      if (year >= OPH.iau.start && year < OPH.iau.end) return OPH;
      if (year >= OPH.prevIau.start && year < OPH.prevIau.end) return OPH;
    }
    for (let i = 0; i < AGES.length; i++) {
      const s = spanOf(AGES[i]);
      if (year >= s.start && year < s.end) return AGES[i];
      if (AGES[i].prevIau && mode === "iau" && year >= AGES[i].prevIau.start && year < AGES[i].prevIau.end) return AGES[i];
    }
    // wrap / outside the display cycle: use longitude
    const lon = lonAt(year);
    const order = ["pisces","aries","taurus","gemini","cancer","leo","virgo","libra","scorpius","ophiuchus","sagittarius","capricornus","aquarius"];
    const starts = order.map(function (id) { return IAU[id]; });
    let best = "pisces", bd = 1e9;
    for (let i = 0; i < order.length; i++) {
      const d = (lon - starts[i] + 360) % 360;
      if (d < bd) { bd = d; best = order[i]; }
    }
    return best === "ophiuchus" ? OPH : ageById(best);
  }

  function parseYear(raw) {
    let s = String(raw || "").trim().replace(/,/g, "").replace(/[−–—]/g, "-").replace(/\s+/g, " ");
    if (!s) return { err: "Enter a year, such as 2026, −9600, or 9600 BCE." };
    let m = s.match(/^(-?\d+)\s*(bce|bc|b\.c\.e\.|b\.c\.)\s*$/i);
    if (m) return { year: -Math.abs(parseInt(m[1], 10)) };
    m = s.match(/^(-?\d+)\s*(ce|ad|c\.e\.|a\.d\.)\s*$/i);
    if (m) return { year: parseInt(m[1], 10) };
    m = s.match(/^(-?\d+)\s*$/);
    if (m) return { year: parseInt(m[1], 10) };
    return { err: "Try a year like 2026, 1975, −9600, or 9600 BCE." };
  }

  function yearsLine(age) {
    if (age.id === "ophiuchus") {
      return "IAU only: " + fy(age.iau.start) + " – " + fy(age.iau.end) + " (next) · last: " + fy(age.prevIau.start) + " – " + fy(age.prevIau.end) + ". About " + age.iau.deg + "°, some 1,330 years. Not a classical sign.";
    }
    const ia = fy(age.iau.start) + " – " + fy(age.iau.end);
    const eq = fy(age.eq.start) + " – " + fy(age.eq.end);
    let extra = "";
    if (age.prevIau) extra = " Last IAU crossing: " + fy(age.prevIau.start) + " – " + fy(age.prevIau.end) + ".";
    return "IAU: " + ia + " (" + age.iau.deg.toFixed(1) + "°) · Equal 30°: " + eq + "." + extra;
  }

  /* ---------- Side panel ---------- */
  function renderSide(age, year) {
    const side = SNS.$("#eq-side");
    if (!side) return;
    const s = age.id === "ophiuchus" ? age.iau : spanOf(age);
    const inSpan = year >= s.start && year < s.end;
    const st = age.stream;
    let html = '<p class="eq-kicker">Age of ' + age.name + "</p>";
    html += "<h2>" + age.glyph + " " + age.name + "</h2>";
    html += '<p class="eq-years">' + yearsLine(age) + "</p>";
    html += '<p class="eq-focus">In <strong>' + fy(year) + "</strong>, the vernal equinox stands in <strong>" + age.name + "</strong>";
    if (mode === "iau") html += " on the IAU boundaries";
    else html += " in the equal 30° system";
    if (!inSpan && age.id !== "ophiuchus") html += " for this longer cycle (the display years above are the occurrence in the Great Year starting at Leo)";
    html += ". The stars drawn on the dawn horizon would be hidden in the Sun’s glare.</p>";

    if (age.id === "ophiuchus") {
      html += '<div class="eq-stream"><h3>The thirteenth slice</h3><p>' + age.note + " Click a neighbouring classical sign, or stay here to remember that the IAU sky is not a neat twelve.</p></div>";
      side.innerHTML = html;
      return;
    }

    html += '<div class="eq-stream"><h3>Zodiac-radiant stream</h3><dl class="facts">';
    html += "<div><dt>Stream</dt><dd>" + st.name + "</dd></div>";
    html += "<div><dt>Parent</dt><dd>" + st.parent + (st.schematic ? " · representative arc" : "") + "</dd></div>";
    html += "<div><dt>Peak</dt><dd>" + st.peak + "</dd></div>";
    html += "<div><dt>Speed</dt><dd>" + st.speed + "</dd></div>";
    html += "<div><dt>Activity</dt><dd>" + st.activity + "</dd></div>";
    html += "</dl><p>" + age.streamNote + "</p></div>";

    html += '<div class="eq-nodal"><h3>What actually crossed Earth’s sky</h3><p>' + age.nodal + "</p></div>";

    html += '<div class="eq-mons"><h3>Monuments &amp; anchors</h3><ul class="eq-mon-list">';
    (age.monuments || []).forEach(function (m) {
      html += '<li data-mon="' + m.id + '"><strong>' + m.name + '</strong> <span class="chip ' + (m.kind === "leap" ? "chip-leap" : "chip-documented") + '">' + (m.kind === "leap" ? "The Leap" : "Solid Ground") + "</span>";
      html += '<span class="eq-mon-place">' + m.place + "</span>";
      html += "<p>" + m.note + "</p></li>";
    });
    html += "</ul></div>";

    html += '<div class="split eq-callout"><section class="panel solid"><h3>Solid Ground</h3><p>' + age.solid + '</p></section><section class="panel leap"><h3>The Leap</h3><p>' + age.leap + "</p></section></div>";
    side.innerHTML = html;
    SNS.$$("[data-mon]", side).forEach(function (li) {
      li.addEventListener("click", function () { highlightMon(li.getAttribute("data-mon")); });
      li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); highlightMon(li.getAttribute("data-mon")); } });
      li.setAttribute("tabindex", "0");
    });
  }

  function highlightMon(id) {
    SNS.$$("#eq-side [data-mon]").forEach(function (el) { el.classList.toggle("is-on", el.getAttribute("data-mon") === id); });
    SNS.$$("#eq-map .eq-pin").forEach(function (el) { el.classList.toggle("is-on", el.getAttribute("data-mon") === id); });
  }

  /* ---------- Horizon ---------- */
  function drawHorizon(age) {
    const svg = SNS.$("#eq-horizon");
    if (!svg) return;
    svg.innerHTML = "";
    const defs = SNS.svgEl("defs");
    defs.innerHTML = '<linearGradient id="eqDawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b14"/><stop offset=".55" stop-color="#152033"/><stop offset=".82" stop-color="#3a2e22"/><stop offset="1" stop-color="#c6a35a"/></linearGradient><radialGradient id="eqGlow" cx="50%" cy="78%" r="46%"><stop offset="0" stop-color="#e8d5a3" stop-opacity=".55"/><stop offset=".45" stop-color="#d4b46a" stop-opacity=".18"/><stop offset="1" stop-color="#d4b46a" stop-opacity="0"/></radialGradient>';
    svg.appendChild(defs);
    svg.appendChild(SNS.svgEl("rect", { x: 0, y: 0, width: 800, height: 340, fill: "url(#eqDawn)" }));
    svg.appendChild(SNS.svgEl("ellipse", { cx: 400, cy: 250, rx: 280, ry: 90, fill: "url(#eqGlow)" }));
    // faint pre-dawn stars
    const seed = age.name.length * 17;
    function rnd(i) { const x = Math.sin(seed + i * 12.9898) * 43758.5453; return x - Math.floor(x); }
    for (let i = 0; i < 40; i++) {
      const x = 20 + rnd(i) * 760, y = 16 + rnd(i + 40) * 200, r = 0.5 + rnd(i + 80) * 1.2;
      svg.appendChild(SNS.svgEl("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(2), fill: "#e8d5a3", opacity: (0.15 + rnd(i + 3) * 0.35).toFixed(2) }));
    }
    const fig = FIGS[age.id] || FIGS.leo;
    const ox = 250, oy = 70, sx = 3.0, sy = 2.2;
    function pt(s) { return [ox + s[0] * sx, oy + s[1] * sy]; }
    const pts = fig.stars.map(pt);
    fig.lines.forEach(function (ln) {
      const a = pts[ln[0]], b = pts[ln[1]];
      if (!a || !b) return;
      svg.appendChild(SNS.svgEl("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: age.color || "#e8d5a3", "stroke-width": 1.4, "stroke-opacity": 0.75 }));
    });
    pts.forEach(function (p, i) {
      const r = i === 0 ? 3.2 : 2.3;
      svg.appendChild(SNS.svgEl("circle", { cx: p[0], cy: p[1], r: r, fill: age.color || "#e8d5a3", "fill-opacity": 0.95 }));
    });
    const label = SNS.svgEl("text", { x: 400, y: 58, class: "eq-hz-name", "text-anchor": "middle" });
    label.textContent = age.glyph + "  " + age.name;
    svg.appendChild(label);
    const sub = SNS.svgEl("text", { x: 400, y: 78, class: "eq-hz-sub", "text-anchor": "middle" });
    sub.textContent = "rising due east, behind the equinox glare";
    svg.appendChild(sub);

    // ground
    svg.appendChild(SNS.svgEl("path", { d: "M0 250 C 80 246, 140 252, 220 248 C 300 243, 340 252, 400 250 C 470 247, 540 254, 640 249 C 720 246, 760 252, 800 250 L800 340 L0 340 Z", fill: "#0a0e16" }));
    svg.appendChild(SNS.svgEl("path", { d: "M0 250 C 80 246, 140 252, 220 248 C 300 243, 340 252, 400 250 C 470 247, 540 254, 640 249 C 720 246, 760 252, 800 250", fill: "none", stroke: "#d4b46a", "stroke-width": 1.4, "stroke-opacity": 0.85 }));
    // sun just below the horizon
    svg.appendChild(SNS.svgEl("circle", { cx: 400, cy: 262, r: 16, fill: "#e8d5a3", "fill-opacity": 0.95 }));
    svg.appendChild(SNS.svgEl("circle", { cx: 400, cy: 262, r: 28, fill: "none", stroke: "#e8d5a3", "stroke-opacity": 0.25, "stroke-width": 2 }));
    const east = SNS.svgEl("text", { x: 400, y: 292, class: "eq-hz-east", "text-anchor": "middle" });
    east.textContent = "due east  ·  vernal-equinox dawn";
    svg.appendChild(east);
    const n = SNS.svgEl("text", { x: 24, y: 244, class: "eq-hz-dir" }); n.textContent = "N";
    const s = SNS.svgEl("text", { x: 776, y: 244, class: "eq-hz-dir", "text-anchor": "end" }); s.textContent = "S";
    svg.appendChild(n); svg.appendChild(s);
    const cap = SNS.svgEl("text", { x: 400, y: 324, class: "eq-hz-foot", "text-anchor": "middle" });
    cap.textContent = "You would not see these stars at sunrise; the figure shows where they stand.";
    svg.appendChild(cap);
  }

  /* ---------- Orbit map ---------- */
  function ecl(el, E) {
    const b = el.a * Math.sqrt(Math.max(0, 1 - el.e * el.e)), xp = el.a * (Math.cos(E) - el.e), yp = b * Math.sin(E);
    const w = el.w * D, O = el.om * D, i = el.i * D;
    const X = xp * Math.cos(w) - yp * Math.sin(w), Y = xp * Math.sin(w) + yp * Math.cos(w);
    return [X * Math.cos(O) - Y * Math.cos(i) * Math.sin(O), X * Math.sin(O) + Y * Math.cos(i) * Math.cos(O), Y * Math.sin(i)];
  }
  function earthL(doy) { return (((doy - 79.5) * 0.9856 + 180) % 360 + 360) % 360; }
  function orbitPath(el, sx, sy, cx, cy, n) {
    n = n || 180;
    let d = "", first = null, last = null;
    for (let i = 0; i <= n; i++) {
      const p = ecl(el, (i / n) * Math.PI * 2);
      const x = cx + p[0] * sx, y = cy - p[1] * sy;
      // skip far points so the inner map stays readable
      const on = Math.hypot(p[0], p[1]) < 4.6;
      if (on) {
        if (!first) { d += "M" + x.toFixed(1) + " " + y.toFixed(1); first = 1; }
        else d += "L" + x.toFixed(1) + " " + y.toFixed(1);
        last = 1;
      } else if (last) { d += ""; last = null; first = null; }
    }
    return d;
  }
  function nodePoints(el) {
    // true anomaly at nodes: f = -ω, 180-ω; r = a(1-e^2)/(1+e cos f)
    const nodes = [];
    [0, 180].forEach(function (arg) {
      const f = (arg - el.w) * D;
      const r = el.a * (1 - el.e * el.e) / (1 + el.e * Math.cos(f));
      const om = el.om * D, sign = arg === 0 ? 1 : -1;
      // ascending node along Ω, descending opposite
      const ang = arg === 0 ? om : om + Math.PI;
      nodes.push({ kind: arg === 0 ? "asc" : "desc", r: r, p: [r * Math.cos(ang), r * Math.sin(ang)] });
    });
    return nodes;
  }

  function drawOrbit(age) {
    const svg = SNS.$("#eq-orbit");
    if (!svg) return;
    svg.innerHTML = "";
    const CX = 320, CY = 320, FR = 292;
    const st = age.stream || {};
    const el = st.el;
    const maxR = el ? Math.min(4.2, Math.max(1.6, (el.q < 1 ? 1.35 : 1.2))) : 1.6;
    // prefer showing Earth's orbit large; include perihelion if close
    let auShow = 2.6;
    if (el) auShow = Math.max(1.55, Math.min(3.4, (el.Q < 3.6 ? el.Q * 1.12 : 3.1)));
    const S = FR / auShow;
    const defs = SNS.svgEl("defs");
    defs.innerHTML = '<radialGradient id="eqSun" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#fff6d4"/><stop offset=".35" stop-color="#e8d5a3"/><stop offset="1" stop-color="#8a6f35"/></radialGradient><clipPath id="eqOrbClip"><circle cx="320" cy="320" r="292"/></clipPath>';
    svg.appendChild(defs);
    svg.appendChild(SNS.svgEl("circle", { cx: CX, cy: CY, r: 318, fill: "#080e18", stroke: "rgba(212,180,106,0.22)", "stroke-width": 1 }));
    const g = SNS.svgEl("g", { "clip-path": "url(#eqOrbClip)" });
    svg.appendChild(g);
    // AU rings
    [0.5, 1, 2, 3].forEach(function (au) {
      if (au * S > FR + 4) return;
      g.appendChild(SNS.svgEl("circle", { cx: CX, cy: CY, r: (au * S).toFixed(1), fill: "none", stroke: "rgba(212,180,106," + (au === 1 ? 0.45 : 0.14) + ")", "stroke-width": au === 1 ? 1.4 : 0.8 }));
    });
    const ax = SNS.svgEl("text", { x: CX + S + 6, y: CY - 8, class: "eq-orb-tick" });
    ax.textContent = "1 AU · Earth";
    g.appendChild(ax);
    const eqL = SNS.svgEl("text", { x: CX + FR - 8, y: CY + 16, class: "eq-orb-tick", "text-anchor": "end" });
    eqL.textContent = "March-equinox direction →";
    g.appendChild(eqL);
    g.appendChild(SNS.svgEl("line", { x1: CX, y1: CY, x2: CX + FR, y2: CY, stroke: "rgba(212,180,106,0.2)", "stroke-width": 0.8, "stroke-dasharray": "3 5" }));

    if (el) {
      const col = age.color || "#e8d5a3";
      const d = orbitPath(el, S, S, CX, CY, 220);
      g.appendChild(SNS.svgEl("path", { d: d, fill: "none", stroke: col, "stroke-width": 1.8, "stroke-opacity": st.schematic ? 0.55 : 0.9, "stroke-dasharray": st.schematic ? "6 5" : "none" }));
      if (st.el2) {
        const d2 = orbitPath(st.el2, S, S, CX, CY, 220);
        g.appendChild(SNS.svgEl("path", { d: d2, fill: "none", stroke: "#8fc9bc", "stroke-width": 1.5, "stroke-opacity": 0.8 }));
      }
      nodePoints(el).forEach(function (nd) {
        const x = CX + nd.p[0] * S, y = CY - nd.p[1] * S;
        if (Math.hypot(nd.p[0], nd.p[1]) > auShow * 1.05) return;
        g.appendChild(SNS.svgEl("circle", { cx: x, cy: y, r: 5, fill: "none", stroke: col, "stroke-width": 1.4 }));
        const t = SNS.svgEl("text", { x: x + 8, y: y - 8, class: "eq-orb-tick" });
        t.textContent = (nd.kind === "asc" ? "ascending node" : "descending node") + (Math.abs(nd.r - 1) < 0.18 ? " · near 1 AU" : " · " + nd.r.toFixed(2) + " AU");
        g.appendChild(t);
      });
    }
    // Sun
    g.appendChild(SNS.svgEl("circle", { cx: CX, cy: CY, r: 8, fill: "url(#eqSun)" }));
    // Earth
    const doy = earthMode === "peak" && st && st.doy ? st.doy : 79;
    const L = earthL(doy) * D;
    const ex = CX + Math.cos(L) * S, ey = CY - Math.sin(L) * S;
    g.appendChild(SNS.svgEl("circle", { cx: ex, cy: ey, r: 6, fill: "#8fc9bc", stroke: "#c6e4dc", "stroke-width": 1.2 }));
    const et = SNS.svgEl("text", { x: ex + 10, y: ey - 10, class: "eq-orb-earth" });
    et.textContent = earthMode === "peak" ? "Earth at peak" : "Earth on March 20";
    g.appendChild(et);
    // radiant arrow — pedagogical: from Earth outward along a direction roughly away from the Sun-to-peak relative path; use a short tick labeled "radiant"
    if (st) {
      const ang = (earthL(st.doy) + 70) * D;
      const rx2 = ex + Math.cos(ang) * 46, ry2 = ey - Math.sin(ang) * 46;
      g.appendChild(SNS.svgEl("line", { x1: ex, y1: ey, x2: rx2, y2: ry2, stroke: "#e8d5a3", "stroke-width": 1.2, "marker-end": "" }));
      g.appendChild(SNS.svgEl("circle", { cx: rx2, cy: ry2, r: 2.4, fill: "#e8d5a3" }));
      const rt = SNS.svgEl("text", { x: rx2 + 6, y: ry2 - 6, class: "eq-orb-tick" });
      rt.textContent = "radiant in " + age.name;
      g.appendChild(rt);
    }
    const foot = SNS.svgEl("text", { x: CX, y: 624, class: "eq-orb-foot", "text-anchor": "middle" });
    if (!el) foot.textContent = "No orbit drawn.";
    else if (st.schematic) foot.textContent = "Dashed path: a representative Earth-crossing arc — no single well-determined parent.";
    else if (el.Q > auShow) foot.textContent = st.parent + " · rounded JPL elements. The orbit continues off this inner map (Q ≈ " + el.Q + " AU).";
    else foot.textContent = st.parent + " · rounded NASA/JPL elements. Nodes marked where the path crosses the ecliptic.";
    svg.appendChild(foot);
  }

  /* ---------- Monument map ---------- */
  function proj(lon, lat) { return [50 + (lon + 180) / 360 * 800, 28 + (90 - lat) / 180 * 400]; }

  const LAND = [
    // stylized, recognizable land blobs in lon/lat rings
    { name: "N America", pts: [[-168,71],[-140,70],[-126,70],[-105,73],[-88,73],[-80,62],[-66,60],[-60,47],[-76,35],[-97,18],[-110,23],[-124,38],[-124,48],[-135,58],[-166,63]] },
    { name: "Greenland", pts: [[-72,78],[-60,82],[-40,83],[-22,73],[-44,60],[-70,68]] },
    { name: "S America", pts: [[-81,12],[-68,12],[-50,0],[-35,-8],[-38,-30],[-62,-56],[-74,-50],[-72,-18],[-81,-5]] },
    { name: "Europe", pts: [[-10,36],[-9,43],[-1,51],[5,58],[12,59],[24,70],[28,70],[30,60],[28,45],[20,36],[10,38]] },
    { name: "W Europe isles", pts: [[-10,50],[-6,58],[-5,50],[-1,50],[-5,47]] },
    { name: "Africa", pts: [[-18,20],[-14,28],[-6,35],[10,37],[32,31],[43,11],[51,11],[40,-15],[32,-34],[18,-34],[12,-17],[-5,5],[-17,12]] },
    { name: "Asia", pts: [[28,45],[30,60],[40,68],[60,70],[80,72],[100,75],[140,73],[160,66],[180,66],[170,50],[145,42],[128,38],[122,30],[108,20],[100,8],[80,8],[60,25],[48,36],[42,36],[36,36]] },
    { name: "India", pts: [[68,24],[80,22],[88,22],[80,8],[73,18]] },
    { name: "Arabia", pts: [[34,30],[44,30],[50,26],[48,14],[38,14]] },
    { name: "SE Asia", pts: [[96,20],[108,20],[109,1],[101,2]] },
    { name: "Australia", pts: [[114,-20],[128,-12],[142,-10],[153,-28],[146,-38],[115,-34]] },
    { name: "Borneo-NG", pts: [[109,6],[118,6],[150,-2],[145,-10],[130,-8],[110,-1]] },
    { name: "Antarctic", pts: [[-180,-72],[-90,-68],[0,-72],[90,-68],[180,-72],[180,-85],[-180,-85]] }
  ];

  function polyPath(pts) {
    return pts.map(function (p, i) { const q = proj(p[0], p[1]); return (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1); }).join(" ") + "Z";
  }

  function drawMap(age) {
    const svg = SNS.$("#eq-map");
    if (!svg) return;
    svg.innerHTML = "";
    const defs = SNS.svgEl("defs");
    defs.innerHTML = '<radialGradient id="eqSea" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#121a28"/><stop offset="1" stop-color="#0a1018"/></radialGradient>';
    svg.appendChild(defs);
    svg.appendChild(SNS.svgEl("rect", { x: 0, y: 0, width: 900, height: 460, fill: "url(#eqSea)", rx: 8 }));
    // graticule
    for (let lon = -180; lon <= 180; lon += 30) {
      const a = proj(lon, 80), b = proj(lon, -80);
      svg.appendChild(SNS.svgEl("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "rgba(212,180,106,0.08)", "stroke-width": 0.7 }));
    }
    for (let lat = -60; lat <= 75; lat += 30) {
      const a = proj(-180, lat), b = proj(180, lat);
      svg.appendChild(SNS.svgEl("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "rgba(212,180,106,0.08)", "stroke-width": 0.7 }));
    }
    LAND.forEach(function (land) {
      svg.appendChild(SNS.svgEl("path", { d: polyPath(land.pts), fill: "rgba(212,180,106,0.13)", stroke: "rgba(212,180,106,0.32)", "stroke-width": 0.8 }));
    });
    const mons = age.monuments || [];
    if (!mons.length) {
      const t = SNS.svgEl("text", { x: 450, y: 230, class: "eq-map-empty", "text-anchor": "middle" });
      t.textContent = "No monument pins for this age.";
      svg.appendChild(t);
    }
    mons.forEach(function (m, i) {
      const p = proj(m.lon, m.lat);
      const g = SNS.svgEl("g", { class: "eq-pin", "data-mon": m.id, tabindex: "0", role: "button", "aria-label": m.name + ", " + m.place });
      g.appendChild(SNS.svgEl("circle", { cx: p[0], cy: p[1], r: 11, fill: "rgba(8,12,20,0.0)", stroke: "none" }));
      g.appendChild(SNS.svgEl("circle", { cx: p[0], cy: p[1], r: 5.5, fill: m.kind === "leap" ? "#e0a56a" : "#8fc9bc", stroke: "#e8d5a3", "stroke-width": 1.2 }));
      const lx = p[0] + (p[0] > 700 ? -10 : 10);
      const anchor = p[0] > 700 ? "end" : "start";
      const lab = SNS.svgEl("text", { x: lx, y: p[1] - 10, class: "eq-map-lab", "text-anchor": anchor });
      lab.textContent = m.name;
      g.appendChild(lab);
      const pl = SNS.svgEl("text", { x: lx, y: p[1] + 4, class: "eq-map-sub", "text-anchor": anchor });
      pl.textContent = m.place;
      g.appendChild(pl);
      g.addEventListener("click", function () { highlightMon(m.id); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); highlightMon(m.id); } });
      svg.appendChild(g);
    });
    const key = SNS.svgEl("text", { x: 16, y: 446, class: "eq-map-key" });
    key.textContent = "Teal pins: Solid Ground anchors   ·   Copper pins: The Leap   ·   Click a pin or a card";
    svg.appendChild(key);
  }

  /* ---------- Wheel ---------- */
  function drawWheel(age, year) {
    const svg = SNS.$("#eq-wheel");
    if (!svg) return;
    svg.innerHTML = "";
    const C = 210, R = 150, R0 = 78;
    const defs = SNS.svgEl("defs");
    defs.innerHTML = '<radialGradient id="eqWhG" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#d4b46a" stop-opacity=".08"/><stop offset="1" stop-color="#d4b46a" stop-opacity="0"/></radialGradient>';
    svg.appendChild(defs);
    svg.appendChild(SNS.svgEl("circle", { cx: C, cy: C, r: 200, fill: "url(#eqWhG)" }));
    // sectors in precession order; IAU mode inserts Ophiuchus between Sgr and Sco
    const items = [];
    AGES.forEach(function (a) {
      if (mode === "iau" && a.id === "scorpius") items.push(OPH);
      items.push(a);
    });
    const spans = items.map(function (a) {
      if (mode === "equal") return a.id === "ophiuchus" ? 0 : 30;
      return a.iau.deg;
    });
    const total = spans.reduce(function (s, v) { return s + v; }, 0);
    let acc = -90; // start Leo at the top
    items.forEach(function (a, i) {
      const deg = spans[i] / total * 360;
      if (deg <= 0) return;
      const a0 = acc * D, a1 = (acc + deg) * D;
      acc += deg;
      const p0 = [C + R * Math.cos(a0), C + R * Math.sin(a0)];
      const p1 = [C + R * Math.cos(a1), C + R * Math.sin(a1)];
      const i0 = [C + R0 * Math.cos(a0), C + R0 * Math.sin(a0)];
      const i1 = [C + R0 * Math.cos(a1), C + R0 * Math.sin(a1)];
      const large = deg > 180 ? 1 : 0;
      const d = "M" + i0[0].toFixed(1) + " " + i0[1].toFixed(1) + " L" + p0[0].toFixed(1) + " " + p0[1].toFixed(1) + " A" + R + " " + R + " 0 " + large + " 1 " + p1[0].toFixed(1) + " " + p1[1].toFixed(1) + " L" + i1[0].toFixed(1) + " " + i1[1].toFixed(1) + " A" + R0 + " " + R0 + " 0 " + large + " 0 " + i0[0].toFixed(1) + " " + i0[1].toFixed(1) + "Z";
      const on = a.id === age.id;
      const path = SNS.svgEl("path", { d: d, class: "eq-sec" + (on ? " is-on" : ""), fill: a.color || "#d4b46a", "fill-opacity": on ? 0.42 : 0.12, stroke: a.color || "#d4b46a", "stroke-opacity": on ? 0.95 : 0.35, "stroke-width": on ? 1.8 : 1, "data-id": a.id, tabindex: "0", role: "button", "aria-label": a.name, "aria-pressed": on ? "true" : "false" });
      path.addEventListener("click", function () { select(a.id); });
      path.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(a.id); } });
      svg.appendChild(path);
      const mid = (acc - deg / 2) * D, lr = (R + R0) / 2;
      const tx = C + lr * Math.cos(mid), ty = C + lr * Math.sin(mid);
      const t = SNS.svgEl("text", { x: tx, y: ty + 4, class: "eq-w-lab", "text-anchor": "middle", "pointer-events": "none" });
      t.textContent = a.glyph;
      svg.appendChild(t);
    });
    svg.appendChild(SNS.svgEl("circle", { cx: C, cy: C, r: R0 - 2, fill: "#0a1018", stroke: "rgba(212,180,106,0.3)", "stroke-width": 1 }));
    const hub = SNS.svgEl("text", { x: C, y: C - 4, class: "eq-w-hub", "text-anchor": "middle" });
    hub.textContent = age.glyph + " " + age.name;
    svg.appendChild(hub);
    const hub2 = SNS.svgEl("text", { x: C, y: C + 16, class: "eq-w-sub", "text-anchor": "middle" });
    hub2.textContent = fy(year);
    svg.appendChild(hub2);
    // now tick
    const nowAng = (function () {
      // place 2026 along the cycle Leo start → Virgo end
      const t = (2026 - PLAY_FROM) / (PLAY_TO - PLAY_FROM);
      return (-90 + t * 360) * D;
    })();
    const nx = C + (R + 12) * Math.cos(nowAng), ny = C + (R + 12) * Math.sin(nowAng);
    const nt = SNS.svgEl("text", { x: nx, y: ny + 3, class: "eq-w-now", "text-anchor": "middle" });
    nt.textContent = "now";
    svg.appendChild(nt);
  }

  /* ---------- Table ---------- */
  function fillTable() {
    const tb = SNS.$("#eq-table tbody");
    const note = SNS.$("#eq-table-note");
    if (!tb) return;
    tb.innerHTML = AGES.map(function (a) {
      const on = a.id === currentId ? ' class="is-on"' : "";
      return "<tr data-id=\"" + a.id + "\"" + on + " tabindex=\"0\"><th scope=\"row\">" + a.glyph + " " + a.name + "</th><td>" + fy(a.iau.start) + " – " + fy(a.iau.end) + (a.prevIau ? "<br><span class=\"eq-prev\">last: " + fy(a.prevIau.start) + " – " + fy(a.prevIau.end) + "</span>" : "") + "</td><td>" + a.iau.deg.toFixed(1) + "°</td><td>" + fy(a.eq.start) + " – " + fy(a.eq.end) + "</td><td>" + a.stream.name + "</td><td>" + a.stream.parent + "</td><td>" + a.stream.peak + "</td></tr>";
    }).join("");
    SNS.$$("tr[data-id]", tb).forEach(function (tr) {
      tr.addEventListener("click", function () { select(tr.getAttribute("data-id")); });
      tr.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(tr.getAttribute("data-id")); } });
    });
    if (note) note.innerHTML = "IAU Ophiuchus sits between Sagittarius and Scorpius, about " + fy(OPH.iau.start) + " – " + fy(OPH.iau.end) + " in the next cycle (last: " + fy(OPH.prevIau.start) + " – " + fy(OPH.prevIau.end) + "). Equal 30° ages are 2,148 years each (25,772 / 12), sharing the IAU Aries–Pisces cusp so both systems begin the Age of Pisces around 83 BCE. Published IAU roundings such as 68 BCE – 2,597 CE differ by a few decades, not by a change in the physics. Meteor-stream dates are civil-calendar peaks, not equinox dates.";
  }

  /* ---------- Glyphs ---------- */
  function fillGlyphs() {
    const root = SNS.$("#eq-glyphs");
    if (!root) return;
    root.innerHTML = AGES.map(function (a) {
      return '<button type="button" class="eq-glyph" data-id="' + a.id + '" aria-pressed="false" style="--c:' + a.color + '"><span class="eq-gly" aria-hidden="true">' + a.glyph + '</span><span class="eq-gly-name">' + a.name + "</span></button>";
    }).join("");
    SNS.$$(".eq-glyph", root).forEach(function (b) {
      b.addEventListener("click", function () { select(b.getAttribute("data-id")); });
    });
  }

  function syncChrome(age) {
    SNS.$$("#eq-glyphs .eq-glyph").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-id") === age.id ? "true" : "false"); });
    SNS.$$("#eq-table tbody tr").forEach(function (tr) { tr.classList.toggle("is-on", tr.getAttribute("data-id") === age.id); });
    SNS.$$("#eq-mode button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-mode") === mode ? "true" : "false"); });
    SNS.$$("#eq-earth-mode button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-earth") === earthMode ? "true" : "false"); });
    const slider = SNS.$("#eq-year");
    if (slider && document.activeElement !== slider) slider.value = String(Math.round(focusYear));
  }

  function midOf(age) {
    if (age.id === "ophiuchus") return Math.round((age.iau.start + age.iau.end) / 2);
    const s = spanOf(age);
    if (age.id === "pisces" && 2026 >= s.start && 2026 < s.end) return 2026;
    return Math.round((s.start + s.end) / 2);
  }

  function select(id, year, fromSlider) {
    const age = id === "ophiuchus" ? OPH : ageById(id);
    if (!age) return;
    currentId = age.id;
    if (year !== undefined && year !== null) focusYear = year;
    else if (!fromSlider) focusYear = midOf(age);
    renderSide(age, focusYear);
    drawHorizon(age);
    drawOrbit(age);
    drawMap(age);
    drawWheel(age, focusYear);
    syncChrome(age);
    if (!fromSlider && history.replaceState) {
      try { history.replaceState(null, "", "#" + age.id); } catch (e) { /* ignore */ }
    }
  }

  function stopPlay() {
    playing = false;
    if (playRaf) cancelAnimationFrame(playRaf);
    playRaf = 0;
    const b = SNS.$("#eq-play");
    if (b) b.textContent = "Sweep the Great Year";
  }

  function startPlay() {
    if (SNS.reduced) {
      // step age-to-age rather than interpolating
      const ids = AGES.map(function (a) { return a.id; });
      let i = ids.indexOf(currentId);
      i = (i + 1) % ids.length;
      select(ids[i]);
      return;
    }
    if (playing) { stopPlay(); return; }
    playing = true;
    SNS.$("#eq-play").textContent = "Pause the sweep";
    playFrom = Math.max(PLAY_FROM, Math.min(PLAY_TO, focusYear));
    if (playFrom >= PLAY_TO - 20) playFrom = PLAY_FROM;
    playStart = performance.now();
    const span = PLAY_TO - playFrom;
    const ms = PLAY_MS * (span / (PLAY_TO - PLAY_FROM));
    function tick(now) {
      if (!playing) return;
      const t = Math.min(1, (now - playStart) / ms);
      const y = Math.round(playFrom + t * span);
      const age = ageForYear(y);
      focusYear = y;
      currentId = age.id;
      renderSide(age, y);
      drawHorizon(age);
      drawOrbit(age);
      drawMap(age);
      drawWheel(age, y);
      syncChrome(age);
      const slider = SNS.$("#eq-year");
      if (slider) slider.value = String(y);
      if (t < 1) playRaf = requestAnimationFrame(tick);
      else stopPlay();
    }
    playRaf = requestAnimationFrame(tick);
  }

  function init() {
    if (!SNS.$("#eq-explorer")) return;
    fillGlyphs();
    fillTable();

    SNS.$$("#eq-mode button").forEach(function (b) {
      b.addEventListener("click", function () {
        mode = b.getAttribute("data-mode");
        const age = currentId === "ophiuchus" && mode === "equal" ? ageById("sagittarius") : (ageById(currentId) || OPH);
        select(age.id, focusYear, true);
      });
    });
    SNS.$$("#eq-earth-mode button").forEach(function (b) {
      b.addEventListener("click", function () {
        earthMode = b.getAttribute("data-earth");
        const age = currentId === "ophiuchus" ? OPH : ageById(currentId);
        drawOrbit(age);
        syncChrome(age);
      });
    });
    const slider = SNS.$("#eq-year");
    if (slider) {
      slider.addEventListener("input", function () {
        stopPlay();
        const y = parseInt(slider.value, 10);
        const age = ageForYear(y);
        select(age.id, y, true);
      });
    }
    const form = SNS.$("#eq-jump");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        stopPlay();
        const out = parseYear(SNS.$("#eq-year-input").value);
        const st = SNS.$("#eq-jump-status");
        if (out.err) { st.textContent = out.err; st.classList.add("is-err"); return; }
        if (out.year < -50000 || out.year > 50000) { st.textContent = "Try a year between 50,000 BCE and 50,000 CE."; st.classList.add("is-err"); return; }
        const age = ageForYear(out.year);
        st.classList.remove("is-err");
        st.textContent = "In " + fy(out.year) + ", the vernal-equinox dawn stands in " + age.name + (mode === "iau" ? " (IAU boundaries)." : " (equal 30° ages).");
        select(age.id, out.year);
        SNS.$("#explorer").scrollIntoView({ behavior: SNS.reduced ? "auto" : "smooth", block: "start" });
      });
    }
    const play = SNS.$("#eq-play");
    if (play) play.addEventListener("click", function () { if (playing) stopPlay(); else startPlay(); });

    let startId = "pisces", startYear = 2026;
    const hash = (location.hash || "").replace("#", "").toLowerCase();
    if (hash && (ageById(hash) || hash === "ophiuchus")) { startId = hash; startYear = midOf(hash === "ophiuchus" ? OPH : ageById(hash)); }
    else if (hash === "table" || hash === "two-precessions" || hash === "dates-disagree" || hash === "explorer") { startId = "pisces"; startYear = 2026; }
    select(startId, startYear);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
