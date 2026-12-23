export interface MysterySuspect {
  id: string
  name: string
  role: string
  background: string
  motive: string
  relationship: string
}

export interface MysteryClue {
  id: string
  label: string
  text: string
}

export interface MonthlyMystery {
  title: string
  setting: string
  victim: string
  opening: string
  timeline: string[]
  suspects: MysterySuspect[]
  clues: MysteryClue[]
  solution: string
  answerId: string
}

const makeSuspect = (
  id: string,
  name: string,
  role: string,
  background: string,
  motive: string,
  relationship: string,
): MysterySuspect => ({ id, name, role, background, motive, relationship })

const makeClue = (id: string, label: string, text: string): MysteryClue => ({ id, label, text })

export const monthlyMysteries: MonthlyMystery[] = [
  {
    title: 'The Last Chime of Wycliffe House',
    setting: 'A snowbound music room, January',
    victim: 'Celia Wycliffe, a celebrated clock restorer',
    opening:
      'Celia is found dead beside a stopped music box on the night she planned to announce a new heir. The winter storm sealed the house, and only four guests had access to the west wing.',
    timeline: [
      '7:10 pm — Celia announces a private family statement.',
      '8:00 pm — The quartet begins in the blue salon.',
      '8:24 pm — The west-wing music box plays its final tune.',
      '8:40 pm — The housekeeper discovers Celia in the music room.',
    ],
    suspects: [
      makeSuspect('mara', 'Mara Vane', 'The conservator', 'Celia’s former apprentice; meticulous with mechanisms.', 'A disputed restoration credit could end her career.', 'Worked beside Celia for seven years.'),
      makeSuspect('alden', 'Alden Wycliffe', 'The nephew', 'A charming spendthrift with a key to every family room.', 'The inheritance would clear his debts.', 'Celia raised him after his parents died.'),
      makeSuspect('ives', 'Dr. Rowan Ives', 'The physician', 'A discreet doctor who arrived with a leather case.', 'Celia held letters that could expose his forged credentials.', 'Treated Celia for years.'),
      makeSuspect('estelle', 'Estelle March', 'The accompanist', 'A touring pianist who knows the house’s old passages.', 'Celia had cancelled her upcoming concert contract.', 'Once engaged to Alden.'),
    ],
    clues: [
      makeClue('wax', 'A seal without a letter', 'A red wax fleck is caught inside the music box, though its case has no letter compartment.'),
      makeClue('clock', 'The wrong minute', 'The hall clock was reset to 8:24, but its pendulum stopped nearly ten minutes later.'),
      makeClue('glove', 'A borrowed glove', 'One white glove in the quartet’s dressing room is dusted with brass filings.'),
      makeClue('score', 'The marked score', 'A pencil mark in the score points to the exact bar when the west passage door was opened.'),
      makeClue('ledger', 'The repair ledger', 'The ledger shows Mara replaced the music box spring that morning, not the week before.'),
      makeClue('key', 'A key made of wax', 'A wax impression of the west-wing key is hidden inside Mara’s work case.'),
    ],
    solution:
      'Mara sabotaged the music box and used the quartet’s timed passage to enter the west wing unseen. The repair ledger, brass filings, and wax key impression connect her to the altered mechanism and the locked room.',
    answerId: 'mara',
  },
  {
    title: 'A Death Beneath the Glass Moon',
    setting: 'The Ashcombe Conservatory, February',
    victim: 'Professor Inez Bell, a botanist',
    opening:
      'Inez is discovered in the conservatory after a private moon-garden unveiling. The glass doors were bolted from within, and a rare white orchid has vanished from its display.',
    timeline: [
      '6:30 pm — The guests tour the moon garden.',
      '7:05 pm — The conservatory lamps are dimmed for the unveiling.',
      '7:19 pm — A glass chime rings from the orchid gallery.',
      '7:35 pm — The gardener finds the inner bolt set.',
    ],
    suspects: [
      makeSuspect('etta', 'Etta Bloom', 'Head gardener', 'Raised the missing orchid from seed and keeps the greenhouse keys.', 'Inez planned to publish the plant under her own name.', 'Former collaborators turned rivals.'),
      makeSuspect('felix', 'Felix Ward', 'Estate steward', 'Maintains the glasshouse schedules and lamp controls.', 'A sale of the orchid would cover his gambling debt.', 'Inez discovered missing estate funds.'),
      makeSuspect('nora', 'Nora Quill', 'Botanical illustrator', 'Sketched the garden’s hidden ventilation tunnels.', 'Inez rejected her illustrated field guide.', 'Nora was Inez’s closest friend.'),
      makeSuspect('basil', 'Dr. Basil Crow', 'Visiting physician', 'Collects medicinal plants and avoids the public rooms.', 'Inez threatened to report his unlicensed experiments.', 'Advised Inez on a research grant.'),
    ],
    clues: [
      makeClue('pane', 'The clouded pane', 'Only the north pane is fogged on the outside, although the room was warm and dry.'),
      makeClue('pot', 'The lighter pot', 'The orchid’s display pot is lighter than the empty soil pots beside it.'),
      makeClue('soil', 'A trail of pale soil', 'Fine white soil leads to the ventilation grille, not to the garden doors.'),
      makeClue('lamp', 'The lamp schedule', 'The lamps were dimmed seven minutes before Felix’s written schedule says they were.'),
      makeClue('sketch', 'A folded sketch', 'Nora’s sketch marks a concealed service hatch behind the moon-vine trellis.'),
      makeClue('key', 'The copied greenhouse key', 'A key blank in Etta’s apron has fresh impressions matching the inner bolt.'),
    ],
    solution:
      'Etta used the concealed hatch to move the orchid and create the locked-room illusion. Her access to the bolt and the forged key impression reveal how she entered and left unseen.',
    answerId: 'etta',
  },
  {
    title: 'The Velvet Room at No. 9',
    setting: 'A private club in the old quarter, March',
    victim: 'Silas Rook, a celebrated illusionist',
    opening:
      'Silas is found dead after the club’s midnight performance. The velvet room was locked, the stage mirror faces the wall, and the final trick was never explained.',
    timeline: [
      '9:00 pm — Silas performs the first act.',
      '10:12 pm — The stage lights fail for eleven seconds.',
      '10:30 pm — A bell rings from behind the velvet room door.',
      '10:46 pm — The club manager opens the room with a spare key.',
    ],
    suspects: [
      makeSuspect('lena', 'Lena Vale', 'Stage partner', 'Designed Silas’s escapes and knows every stage rig.', 'Silas planned to replace her in the touring act.', 'Shared the stage for a decade.'),
      makeSuspect('osric', 'Osric Bell', 'Club manager', 'Keeps the room keys and records every guest.', 'Silas held the lease to the club’s most profitable room.', 'Business partners in the club.'),
      makeSuspect('pavel', 'Pavel Sorn', 'Prop maker', 'Built the mirror cabinet and the final illusion.', 'Silas refused to pay for a costly set of props.', 'Worked for Silas since his first show.'),
      makeSuspect('mira', 'Mira Thorne', 'Music critic', 'Writes under a false name and attends every performance.', 'Silas once exposed her fabricated review.', 'A longtime public adversary.'),
    ],
    clues: [
      makeClue('mirror', 'The turned mirror', 'Dust outlines a second mirror position; it was turned after the room was locked.'),
      makeClue('bell', 'The bell’s short pull', 'The bell cord was cut and re-tied with a stagehand’s knot.'),
      makeClue('ticket', 'A seat never sold', 'The house ledger lists an empty seat that was occupied during the blackout.'),
      makeClue('velvet', 'Velvet pile', 'The nap of the curtain is brushed upward in a narrow strip behind the cabinet.'),
      makeClue('invoice', 'The unpaid invoice', 'Pavel’s invoice is stamped paid in Osric’s handwriting, but the club ledger shows no payment.'),
      makeClue('key', 'The duplicate key', 'A fresh key blank bears the distinctive square tooth used by Lena’s prop kit.'),
    ],
    solution:
      'Lena used the mirror cabinet’s hidden passage during the blackout, then staged the bell as a false time marker. The duplicate key and curtain trail link her stagecraft to the locked room.',
    answerId: 'lena',
  },
  {
    title: 'The Sable Letter',
    setting: 'A rain-lashed newspaper office, April',
    victim: 'Editor Tomas Grey, found in his locked office',
    opening:
      'Tomas was preparing to print a letter that could change the city’s election. By morning, the editor is dead and the letter is missing, but the office window is still sealed with rain.',
    timeline: [
      '5:40 pm — Tomas asks for the evening edition to be held.',
      '6:15 pm — The press begins a test run.',
      '6:28 pm — A courier leaves with an empty dispatch case.',
      '6:50 pm — The printer reports the office door locked.',
    ],
    suspects: [
      makeSuspect('clara', 'Clara Wren', 'Night editor', 'Knows the press schedule and Tomas’s shorthand.', 'The letter could reveal she fabricated a major story.', 'Tomas mentored her.'),
      makeSuspect('marlow', 'Marlow Finch', 'Publisher', 'Controls the paper’s accounts and the building keys.', 'The letter would ruin his largest investor.', 'Tomas was about to resign.'),
      makeSuspect('tomasin', 'Tomasin Reed', 'Courier', 'Delivers proofs by bicycle and knows the back stair.', 'Tomas withheld wages for three months.', 'A distant cousin of the victim.'),
      makeSuspect('gideon', 'Gideon Ash', 'Typesetter', 'Can identify any line of type by touch.', 'Tomas accused him of selling proofs.', 'Worked together since apprenticeship.'),
    ],
    clues: [
      makeClue('type', 'A reversed letter', 'One reversed “R” is missing from the type tray, though no such letter appears in the printed edition.'),
      makeClue('ink', 'Ink on the cuff', 'Clara’s cuff carries fresh printer’s ink beneath an old rain stain.'),
      makeClue('dispatch', 'The empty case', 'The courier’s case is dry inside, although it crossed the flooded courtyard.'),
      makeClue('clock', 'The press clock', 'The press clock was advanced by twelve minutes using a hand-wound key.'),
      makeClue('shorthand', 'A false shorthand mark', 'Tomas’s notebook records a word Clara always abbreviates differently.'),
      makeClue('drawer', 'The locked drawer', 'The office drawer was opened with its own spare key, hidden in the proof cabinet.'),
    ],
    solution:
      'Clara removed the letter before the press run and used a false timestamp to create an alibi. The absent type, her ink-stained cuff, and the deliberate shorthand error place her in Tomas’s office.',
    answerId: 'clara',
  },
  {
    title: 'The Clock Without Hands',
    setting: 'A clockmaker’s lane, May',
    victim: 'Isolde Gray, master clockmaker',
    opening:
      'Isolde is found dead in her workshop. Every clock on the lane has stopped at a different hour, and the one clock without hands appears to have been running.',
    timeline: [
      '7:00 pm — Isolde closes the shop to visitors.',
      '7:42 pm — The tower bell sounds twice.',
      '8:10 pm — A neighbor sees light under the workshop door.',
      '8:55 pm — The apprentice raises the alarm.',
    ],
    suspects: [
      makeSuspect('amos', 'Amos Bell', 'Apprentice', 'Winds the street clocks and keeps the workshop accounts.', 'Isolde refused him a share in the business.', 'Isolde trained him from childhood.'),
      makeSuspect('sabine', 'Lady Sabine Vale', 'Collector', 'Owns the rare clock Isolde recently repaired.', 'The repair exposed a stolen mechanism in her collection.', 'A loyal client for twenty years.'),
      makeSuspect('rafe', 'Rafe Mercer', 'Night watchman', 'Keeps the tower bell and patrol log.', 'Isolde identified him as a former burglar.', 'A neighbor of the workshop.'),
      makeSuspect('june', 'June Marrow', 'Rival clockmaker', 'Invented a silent escapement that Isolde publicly criticized.', 'She wanted Isolde’s patent for herself.', 'Professional rivals, once friends.'),
    ],
    clues: [
      makeClue('bell', 'The double bell', 'The tower’s second strike was recorded, but the bell rope has no wear mark from a second pull.'),
      makeClue('hands', 'The handless clock', 'The clock without hands is warm at the back and carries a fresh winding scratch.'),
      makeClue('brass', 'Brass dust', 'Fine brass dust sits on Amos’s ledger, not on the bench where the clocks were repaired.'),
      makeClue('log', 'The watchman’s log', 'Rafe wrote the patrol time before the tower bell actually rang.'),
      makeClue('invoice', 'The missing invoice', 'A replacement escapement was ordered under June’s shop name but delivered to Isolde’s lane.'),
      makeClue('key', 'The winding key', 'A tiny new key fits the handless clock and bears the same file marks as Amos’s tools.'),
    ],
    solution:
      'Amos altered the clocks to create a false timeline, then hid the true time inside the handless clock. The winding key and brass-dusted ledger expose his control over both the records and the mechanism.',
    answerId: 'amos',
  },
  {
    title: 'The Orchard at Dusk',
    setting: 'The walled orchard of Bellmere, June',
    victim: 'Elian Frost, keeper of the royal fruit trees',
    opening:
      'Elian is found beneath the silver pear trees on the night the orchard’s oldest tree is due to be cut down. Four people had reasons to keep his final report from reaching the estate.',
    timeline: [
      '6:00 pm — Elian submits a sealed report to the steward.',
      '7:20 pm — The gardeners leave through the east gate.',
      '8:05 pm — A lantern moves between the pear rows.',
      '8:30 pm — The stable boy finds Elian near the old wall.',
    ],
    suspects: [
      makeSuspect('ruth', 'Ruth Calder', 'Cider maker', 'Keeps the cellar ledger and knows the orchard’s grafts.', 'Elian found that her prized pear was mislabeled.', 'Worked the harvest with Elian for years.'),
      makeSuspect('sol', 'Solomon Pike', 'Estate owner', 'Inherited Bellmere and has ordered the old tree removed.', 'Elian’s report could block a lucrative land sale.', 'Employer and employee.'),
      makeSuspect('tamsin', 'Tamsin Bell', 'Botanist', 'Collects rare seeds and studies the orchard’s soil.', 'Elian rejected her claim to a new variety.', 'Former university colleagues.'),
      makeSuspect('pavel', 'Pavel Wren', 'Stable keeper', 'Moves between the house and orchard after dark.', 'Elian knew he had been selling estate horses.', 'Elian once covered for him.'),
    ],
    clues: [
      makeClue('fruit', 'The split pear', 'A silver pear has been cut open, but its seeds are missing.'),
      makeClue('soil', 'Soil on the stairs', 'Pale orchard soil appears on the cellar steps, though the cellar door stayed locked.'),
      makeClue('ledger', 'The cider ledger', 'Ruth’s harvest tally records one more crate than the press could hold.'),
      makeClue('lantern', 'The cold lantern', 'The lantern’s glass is cold, yet its wick is freshly trimmed.'),
      makeClue('report', 'A torn report corner', 'The missing report corner bears a note about the south-wall graft.'),
      makeClue('graft', 'The false graft', 'A new graft is tied with the same blue thread Ruth uses on cider labels.'),
    ],
    solution:
      'Ruth altered the orchard records and confronted Elian to protect her misidentified pear variety. The extra crate and matching thread connect her harvest ledger to the scene and the missing report.',
    answerId: 'ruth',
  },
  {
    title: 'The Portrait Beyond the Frame',
    setting: 'The Vale family gallery, July',
    victim: 'Dorian Vale, heir to the estate',
    opening:
      'Dorian is found dead beneath a portrait that had been blank for a century. The gallery was locked from within, and a signet ring is missing from the frame.',
    timeline: [
      '7:15 pm — The family gathers for the portrait unveiling.',
      '7:50 pm — The gallery lights flicker.',
      '8:03 pm — A footstep is heard above the west wall.',
      '8:25 pm — The gallery door is opened with the steward’s key.',
    ],
    suspects: [
      makeSuspect('maeve', 'Maeve Rowan', 'Portrait restorer', 'Mixed the pigments and rebuilt the frame.', 'Dorian refused to pay for a costly restoration.', 'Hired by the family last winter.'),
      makeSuspect('vera', 'Vera Vale', 'Cousin', 'Knows the family history and inherits if Dorian has no heir.', 'The estate would become hers.', 'Dorian’s closest living relative.'),
      makeSuspect('kit', 'Kit Sol', 'Page', 'Carries messages between the gallery and the kitchens.', 'Dorian planned to dismiss him.', 'A childhood companion of Dorian.'),
      makeSuspect('lark', 'Professor Lark', 'Art historian', 'Authenticated the hidden portrait years earlier.', 'Dorian had found a flaw in his attribution.', 'A trusted academic advisor.'),
    ],
    clues: [
      makeClue('varnish', 'The tacky varnish', 'The portrait’s moon is tacky, though the rest of the varnish dried overnight.'),
      makeClue('lamp', 'The west lamp', 'The lamp mirror is angled toward a narrow seam in the frame.'),
      makeClue('shadow', 'A shadow out of place', 'The portrait’s shadow falls opposite the gallery’s other paintings.'),
      makeClue('backing', 'A second backing', 'A delivery docket lists a canvas backing delivered to Maeve’s studio.'),
      makeClue('ring', 'The clean circle', 'A clean circle in Maeve’s pigment tin matches the missing signet ring.'),
      makeClue('stair', 'The hidden stair', 'A fresh smear of gold paint marks the concealed stair behind the frame.'),
    ],
    solution:
      'Maeve used a prepared backing and the mirror lamp to create the illusion of a living portrait, then entered the gallery through its concealed stair. The ring and paint trace her route.',
    answerId: 'maeve',
  },
  {
    title: 'A Mask for the Moon',
    setting: 'The Saint Orra Opera House, August',
    victim: 'Sabine Linn, the opera’s stage director',
    opening:
      'Sabine is found after the final curtain of a masked performance. The stage props are perfectly arranged, except for one paper moon that appears in two different places.',
    timeline: [
      '8:00 pm — The opera begins before a full house.',
      '9:17 pm — A stage cue is called early.',
      '9:20 pm — The paper moon drops behind the orchestra.',
      '9:45 pm — The stage manager’s office is found locked.',
    ],
    suspects: [
      makeSuspect('lucien', 'Lucien Hart', 'Tenor', 'Had the lead role and the director’s dressing-room key.', 'Sabine planned to replace him after the premiere.', 'Formerly close collaborators.'),
      makeSuspect('pip', 'Pip Voss', 'Scenic painter', 'Painted the moon backdrop and maintains the fly system.', 'Sabine rejected his new set design.', 'A longtime employee.'),
      makeSuspect('anya', 'Anya Bell', 'Understudy', 'Knows every entrance and keeps a private copy of the call sheet.', 'She wanted the lead role for herself.', 'Sabine discovered she had altered the program.'),
      makeSuspect('marin', 'Marin Quill', 'Costume keeper', 'Repairs masks and stores the house’s old costumes.', 'Sabine planned to close the costume workshop.', 'A distant cousin of Sabine.'),
    ],
    clues: [
      makeClue('moon', 'The paper moon', 'The moon in the orchestra pit is rehearsal paper, not the painted stage prop.'),
      makeClue('cue', 'The early cue', 'One cue is moved forward by exactly the length of the office corridor.'),
      makeClue('paint', 'Silver on the glove', 'Silver paint is inside a glove that was reported untouched.'),
      makeClue('counterweight', 'The missing weight', 'The prop lift is short one counterweight, though the inspection sheet says complete.'),
      makeClue('program', 'The altered program', 'Anya’s program contains a cue number erased from the official call sheet.'),
      makeClue('thread', 'A costume thread', 'A gold thread from the moon costume is caught in the stage office latch.'),
    ],
    solution:
      'Anya moved the cue and used the prop lift to reach Sabine’s office unseen. Her altered program and the matching thread reveal that she had planned the hidden entrance.',
    answerId: 'anya',
  },
  {
    title: 'The Glasshouse at Blackwater',
    setting: 'A lakeside glasshouse, September',
    victim: 'Dr. Rowan Ash, a mineralogist',
    opening:
      'Rowan is discovered in the glasshouse beside a shattered specimen case. The lake is still, the door is locked, and a newly catalogued stone has vanished.',
    timeline: [
      '5:55 pm — Rowan seals the specimen case.',
      '6:40 pm — The lake bell sounds once.',
      '7:05 pm — The glasshouse lamps go dark.',
      '7:32 pm — The caretaker finds the door bolted.',
    ],
    suspects: [
      makeSuspect('celeste', 'Celeste Mar', 'Glass artist', 'Repaired the specimen case and knows its hidden latch.', 'Rowan rejected her claim that the stone was forged.', 'A former research partner.'),
      makeSuspect('benedict', 'Benedict Shaw', 'Benefactor', 'Funded Rowan’s expedition and owns the estate.', 'The stone would expose his illegal excavation.', 'Sponsor and former friend.'),
      makeSuspect('iris', 'Iris Fen', 'Housekeeper', 'Keeps the lake keys and knows the old service path.', 'Rowan planned to sell the house and dismiss the staff.', 'Worked there since childhood.'),
      makeSuspect('rowanJr', 'Rowan’s assistant, Emmett Vale', 'Research assistant', 'Catalogued every specimen and copied Rowan’s notebooks.', 'He wanted his name on the discovery.', 'A junior colleague who trusted Rowan.'),
    ],
    clues: [
      makeClue('case', 'The unbroken seal', 'The display case seal is intact, but the stone is missing from its velvet bed.'),
      makeClue('glass', 'A clean fracture', 'One shard has no dust on its inner edge, suggesting it was replaced after the break.'),
      makeClue('bell', 'The lake bell', 'The bell was rung from the shore, not from its mooring as the caretaker reported.'),
      makeClue('catalogue', 'A copied catalogue', 'The specimen numbers in Emmett’s notebook are written in reverse order.'),
      makeClue('key', 'The glass key', 'A glass key blank was made from Celeste’s repair mold, but it does not fit the case.'),
      makeClue('shore', 'A mineral trace', 'A line of mineral dust leads from the specimen case to Emmett’s wet boots.'),
    ],
    solution:
      'Emmett removed the stone before sealing the case, then staged a break-in after ringing the shore bell. The reversed catalogue and mineral trace show he had access and a prepared route.',
    answerId: 'rowanJr',
  },
  {
    title: 'The Midnight Dispatch',
    setting: 'A night train crossing the moors, October',
    victim: 'Conductor Ada Wren',
    opening:
      'Ada is found in the mail carriage between stations. The train never stopped, yet the sealed dispatch she guarded has disappeared from a locked compartment.',
    timeline: [
      '10:10 pm — The train leaves Hollowmere.',
      '10:44 pm — The corridor clock loses seven minutes.',
      '11:02 pm — The dining car lights dim.',
      '11:30 pm — The mail carriage is opened at Vesper Junction.',
    ],
    suspects: [
      makeSuspect('silas', 'Silas Crowe', 'Stage illusionist', 'Travels with a locked case and performs card tricks in the dining car.', 'The dispatch names him in a forgery scandal.', 'A passenger Ada once helped.'),
      makeSuspect('ives', 'Professor Ives', 'Rail historian', 'Studies the line’s forgotten service tunnels.', 'The dispatch contains a map of a tunnel he wants to claim.', 'A colleague of Ada’s brother.'),
      makeSuspect('nell', 'Nell Hart', 'Pianist', 'Played throughout the journey and knows the carriage layout.', 'Ada refused to carry a package for her.', 'A passenger, not a regular traveler.'),
      makeSuspect('pike', 'Oren Pike', 'Dining steward', 'Controls the lamps, meal bell, and service passage.', 'Ada discovered he was stealing passenger silver.', 'Worked with Ada on the route for years.'),
    ],
    clues: [
      makeClue('ticket', 'The erased station', 'A ticket stub names a station removed from the public timetable.'),
      makeClue('clock', 'Seven minutes behind', 'The corridor clock is slow by exactly the length of the dining-car blackout.'),
      makeClue('ink', 'Violet ink', 'Violet ink on the dispatch ribbon matches the steward’s service ledger.'),
      makeClue('case', 'An unclaimed case', 'The luggage register contains a case with no passenger name or destination.'),
      makeClue('score', 'The piano score', 'A pencilled route appears beneath the final page of Nell’s score.'),
      makeClue('passage', 'A service hatch', 'Fresh grease on the hatch comes from the dining-car lamp mechanism.'),
    ],
    solution:
      'Oren used the lamp blackout and service hatch to enter the mail carriage, then hid the dispatch in an unclaimed case. The violet ink and greasy hatch connect him to both the ledger and the route.',
    answerId: 'pike',
  },
  {
    title: 'The Blue Room Alibi',
    setting: 'A seaside hotel in November',
    victim: 'Mina Vale, a visiting astronomer',
    opening:
      'Mina is found in the hotel’s blue room after a storm cuts the telegraph lines. Four guests insist they never left the dining salon, but the tide clock tells another story.',
    timeline: [
      '6:20 pm — Mina requests the observatory key.',
      '7:00 pm — Dinner is served in the dining salon.',
      '7:48 pm — The tide clock stops during a power flicker.',
      '8:15 pm — A bell rings from the empty blue room.',
    ],
    suspects: [
      makeSuspect('perrin', 'Perrin Holt', 'Lighthouse keeper', 'Keeps the tide charts and knows the cliff paths.', 'Mina found his duplicate lighthouse log.', 'A friend from the coast guard.'),
      makeSuspect('sable', 'Dr. Sable Finch', 'Naturalist', 'Collects shoreline samples and stays in the blue room.', 'Mina intended to publish their shared discovery alone.', 'Former field partners.'),
      makeSuspect('mira', 'Mira Bell', 'Hotel archivist', 'Catalogues guests’ letters and maintains the room keys.', 'Mina had a letter proving Mira sold hotel records.', 'A childhood friend.'),
      makeSuspect('oren', 'Oren Pike', 'Ferry pilot', 'Knows when the tide makes the cliff path passable.', 'Mina’s map could end his ferry contract.', 'A local acquaintance.'),
    ],
    clues: [
      makeClue('chart', 'The tide correction', 'A correction in green ink changes the safe crossing time by thirteen minutes.'),
      makeClue('bell', 'A bell without a cord', 'The blue room bell rang, but its pull cord is disconnected.'),
      makeClue('boots', 'Dry boots in a storm', 'A pair of dry boots is hidden above the laundry stair.'),
      makeClue('clock', 'The false tide clock', 'The tide clock was stopped by hand, not by the power flicker.'),
      makeClue('letter', 'The unsent letter', 'Mina’s draft letter refers to a “second chart” kept at the lighthouse.'),
      makeClue('ink', 'Green ink on the key', 'Green ink on the observatory key matches Sable’s tide correction pen.'),
    ],
    solution:
      'Sable changed the tide chart and staged the bell to create a false timeline. The green ink on the key and the unsent letter reveal that she used Mina’s own research to guide the meeting.',
    answerId: 'sable',
  },
  {
    title: 'The Winter Garden Witness',
    setting: 'A manor conservatory, December',
    victim: 'Lord Cassian Vale, a rare-book collector',
    opening:
      'Cassian is found dead beside a frost-covered rose in the winter garden. A page is missing from his catalogue, and each suspect claims to have been reading in a different room.',
    timeline: [
      '6:00 pm — Cassian displays a newly acquired atlas.',
      '6:45 pm — The household gathers for tea.',
      '7:12 pm — The conservatory door is heard closing.',
      '7:50 pm — The missing catalogue page is reported.',
    ],
    suspects: [
      makeSuspect('vivienne', 'Vivienne Rook', 'Estate archivist', 'Can identify every book in Cassian’s collection.', 'Cassian planned to sell the family archive.', 'His goddaughter and trusted reader.'),
      makeSuspect('edmund', 'Edmund Rook', 'Solicitor', 'Prepared the estate papers and holds the library keys.', 'The missing page would expose a false codicil.', 'A distant cousin.'),
      makeSuspect('thomas', 'Thomas Grey', 'Gardener', 'Maintains the winter garden and its heating vents.', 'Cassian refused to preserve the old rose beds.', 'An employee for thirty years.'),
      makeSuspect('june', 'June Bell', 'Singer', 'Was invited to perform at the house and knows its acoustics.', 'Cassian cancelled her performance after an argument.', 'A former family guest.'),
    ],
    clues: [
      makeClue('dust', 'The clean portrait', 'Dust is undisturbed except beneath one portrait above the garden passage.'),
      makeClue('heel', 'A dry heel', 'A footprint has a dry heel although the path is covered in frost.'),
      makeClue('hinge', 'A polished hinge', 'One portrait hinge is freshly polished and turns without a sound.'),
      makeClue('receipt', 'The duplicate key', 'A receipt records a second library key made last spring.'),
      makeClue('violet', 'A pressed violet', 'A violet marks the catalogue page describing the hidden family vault.'),
      makeClue('thread', 'A thread in the frame', 'Blue silk caught in the portrait hinge matches Vivienne’s bookmark ribbon.'),
    ],
    solution:
      'Vivienne used the hidden portrait passage to remove the catalogue page and confront Cassian privately. The ribbon, pressed violet, and polished hinge trace her route through the archive.',
    answerId: 'vivienne',
  },
]
