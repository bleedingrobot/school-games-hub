import type { BankSkill } from './bank';

/** NZC English 2026 p. 71: Strongest reason first */
export const STRONGEST_REASON: BankSkill = {
  id: 'strongest-reason',
  help: { title: 'Which reason would change a mind?', steps: ['Safety, health and clear facts are usually strongest.', 'Put the strongest first and the weakest last.'] },
  types: [
    { id: 'strongest', ask: 'Which reason is the strongest?', tip: 'Ask which one matters most and is backed by something real.', lines: [
      '“We need a road crossing.”|Two children were nearly hit.|It would look nice.|Other streets have one.',
      '“We need shade over the sandpit.”|Children got sunburnt there.|Shade sails come in colours.|I like sitting in shade.',
      '“We should wash hands before lunch.”|It stops germs spreading.|The soap smells like lemon.|The sink is quite new.',
      '“The bridge rail must be fixed.”|Someone could fall in.|The paint has faded a bit.|It was built long ago.',
      '“Our class needs a water filter.”|Tests show our tap is unsafe.|A filter would look modern.|My cousin has one at home.',
    ], whys: [
      'Children nearly being hit is a real safety danger.',
      'Sunburn is real harm to children’s health.',
      'Stopping germs keeps people healthy.',
      'Someone falling in is a serious danger.',
      'Tests are clear proof, and unsafe water can make people sick.',
    ] },
    { id: 'feelings', ask: 'Which one stirs the reader’s feelings most?', tip: 'Look for the words that make you picture it and care.', lines: [
      'You want help for a lost pup.|The pup shivered, all alone.|The dog was small.|The dog was in the yard.',
      'You want people to stop littering.|A gull limps, stuck in litter.|Litter is often seen about.|Bins are usually green.',
      'You want a ramp for a classmate.|Ari waits at the steps alone.|The steps are made of wood.|A ramp has a slope.',
      'You want people to plant trees.|Lambs huddle in the hot sun.|Trees have trunks and leaves.|A nursery sells young trees.',
      'You want visitors for a quiet rest home.|Nan gazes at the door all day.|The home is on Hill Road.|Visiting starts at two.',
    ], whys: [
      '“shivered” and “all alone” make you picture the pup and feel sorry.',
      'A limping gull stuck in litter is a sad sight that makes you care.',
      'Picturing Ari waiting alone makes the reader feel for them.',
      'Lambs huddling in the heat make you picture them needing shade.',
      'Nan watching the door all day shows how lonely Nan feels.',
    ] },
    { id: 'weakest', ask: 'Which reason is the weakest?', tip: 'Ask of each one: does it help keep people or animals safe, well or learning?', lines: [
      '“We should have a school garden.”|Gnomes look funny in one.|We would learn to grow food.|Fresh vegetables are healthy.',
      '“Helmets should be worn on bikes.”|Some have cool stickers.|They protect your head.|Crashes would hurt less.',
      '“The library should open at lunch.”|The door is a nice blue.|Pupils could do homework.|More children could read.',
      '“We need more bins at the park.”|Bins are a handy round shape.|Litter is hurting birds.|Rubbish blows into the stream.',
      '“Our hall needs a new heater.”|The new one has a shiny knob.|Pupils shiver at assembly.|The old one often breaks down.',
    ], whys: [
      'Funny gnomes do not help anyone learn or stay healthy.',
      'Stickers only change how a helmet looks, not how safe you are.',
      'The colour of the door has nothing to do with opening at lunch.',
      'The shape of a bin does little to show why more are needed.',
      'A shiny knob does not make the hall any warmer.',
    ] },
    { id: 'fact', ask: 'Which reason uses a fact or detail?', tip: 'Look for numbers, counts or something that was seen and checked.', lines: [
      '“The crossing is busy.”|We counted 90 cars in an hour.|It feels really, really busy.|I think cars are everywhere.',
      '“Lunch waste is a problem.”|The bins held 12 kg on Monday.|Waste is just so yucky.|Everyone knows it is bad.',
      '“Our roof leaks.”|Three rooms dripped today.|It is a totally awful roof.|Nobody likes a leaky roof.',
      '“We read more now.”|Loans went from 40 to 75.|Books are super amazing.|I reckon we love books.',
      '“The pool is popular.”|Sixty swimmers came on Sunday.|It is the coolest place ever.|People sort of like it.',
    ], whys: [
      '“90 cars in an hour” was counted, so it can be checked.',
      '“12 kg on Monday” was weighed, so it is a fact.',
      '“Three rooms” is a count of what was seen today.',
      '“from 40 to 75” gives numbers that show the change.',
      '“Sixty swimmers” is a count from a real day.',
    ] },
    { id: 'first', ask: 'Which reason should go first?', tip: 'Start with the reason that matters most. Think about safety and health.', lines: [
      'An essay on why we need smoke alarms.|They can save lives.|They are fairly small.|Shops have many kinds.',
      'An essay on why to drink water.|Our bodies need it to work.|Bottles can be any colour.|It is handy at picnics.',
      'An essay on why to fix the broken step.|A child has already tripped.|It looks a little untidy.|The mat no longer sits flat.',
      'An essay on why to protect kiwi.|They could die out here.|They make good poster art.|Visitors like to see them.',
      'An essay on why to get more sleep.|Our brains and bodies need it.|Pyjamas are comfortable.|Some beds are very soft.',
    ], whys: [
      'Saving lives matters far more than size or shop choice.',
      'Our health depends on water, so this matters most.',
      'Someone has already been hurt, so safety comes first.',
      'Losing kiwi for good is the biggest harm on the list.',
      'Sleep is about health, which matters more than comfort.',
    ] },
    { id: 'rank', ask: 'Which order goes from strongest to weakest?', tip: 'Judge each reason first. Then line them up, biggest to smallest.', lines: [
      'A: saves lives. B: looks smart. C: saves a little time.|A, C, B|B, C, A|B, A, C',
      'A: nice colour. B: stops injuries. C: saves some money.|B, C, A|A, C, B|C, A, B',
      'A: saves a bit of paper. B: fun logo. C: stops floods.|C, A, B|B, A, C|A, B, C',
      'A: cuts germs. B: tidier shelf. C: has a cute shape.|A, B, C|C, B, A|B, C, A',
      'A: has a fun name. B: helps us get fit. C: prevents illness.|C, B, A|A, B, C|B, A, C',
    ], whys: [
      'Saving lives comes first, saving time next, and looking smart last.',
      'Stopping injuries comes first, saving money next, and colour last.',
      'Stopping floods comes first, saving paper next, and a logo last.',
      'Cutting germs is about health, then a tidy shelf, then a cute shape.',
      'Preventing illness comes first, then fitness, and a fun name last.',
    ] },
    { id: 'support', ask: 'Which detail best backs up the reason?', tip: 'The best detail proves the very thing the reason claims.', lines: [
      'Reason: “The path is dangerous.”|Five people slipped in May.|The path leads to the field.|The path is made of stone.',
      'Reason: “Bikes are good for health.”|Pedalling works your heart.|Bikes have been around ages.|Many bikes have a bell.',
      'Reason: “Our dog park is too small.”|Twenty dogs share a tiny lawn.|The gate has a silver latch.|Dogs like to chase sticks.',
      'Reason: “Bees help our food grow.”|They carry pollen to flowers.|They have yellow stripes.|A hive can hum loudly.',
      'Reason: “The stream is polluted.”|Tests found oil in the water.|The stream passes our school.|Eels once lived in a stream.',
    ], whys: [
      'People slipping shows that the path really is dangerous.',
      'Pedalling makes your heart work, and that is about health, just as the reason claims.',
      'Twenty dogs on a tiny lawn shows there is not enough room.',
      'Carrying pollen is how bees help plants make food.',
      'Oil found by tests shows the stream is polluted.',
    ] },
    { id: 'off-topic', ask: 'Which reason does not support the opinion at all?', tip: 'Check each reason against the opinion. One has wandered off.', lines: [
      '“Every class should have plants.”|Our flag has four stars.|Plants make rooms calmer.|Caring for them teaches us.',
      '“Children should walk to school.”|Cars come in many colours.|Walking builds fitness.|Fewer cars crowd the gate.',
      '“We should save water.”|Ducks can quack loudly.|Dry summers empty the tanks.|Water bills would be lower.',
      '“Camp should go ahead.”|The office has a new desk.|We learn to work as a team.|It builds our confidence.',
      '“The town needs a skate ramp.”|The bakery sells rye bread.|Skaters would be off the road.|Teens could meet there.',
    ], whys: [
      'Stars on a flag have nothing to do with plants in class.',
      'The colours of cars say nothing about why children should walk.',
      'Quacking ducks have nothing to do with saving water.',
      'A new office desk has nothing to do with going to camp.',
      'Bakery bread has nothing to do with a skate ramp.',
    ] },
  ],
};
