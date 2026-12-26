import type { BankSkill } from './bank';

/** NZC English 2026 p. 82: Answer the other side */
export const OTHER_SIDE: BankSkill = {
  id: 'other-side',
  help: { title: 'Meet the other view, then answer it', steps: ['Say fairly what others might think.', 'Reply to that exact point, with a reason or evidence.'] },
  types: [
    { id: 'best-reply', ask: 'Which reply answers this best?', tip: 'A strong reply deals with the same worry.', lines: [
      '“Uniforms cost too much.”|Shared sets cut the cost.|I have a uniform.|Blue is a nice colour.',
      '“A school garden takes too much time.”|A roster shares the jobs.|Gardens give us fresh food.|Lots of schools have one.',
      '“Bikes are not safe on our road.”|A marked lane would help.|My bike is bright red.|This road goes to school.',
      '“Homework leaves no time to play.”|Short tasks leave time free.|Homework helps us learn.|Everyone has to do it.',
      '“A class pet is too noisy.”|Stick insects make no noise.|Pets teach us to care.|Most pupils want a pet.',
    ], whys: [
      'The worry is cost, and sharing sets brings the cost down.',
      'The worry is time, and a roster means each person does less.',
      'The worry is safety, and a marked lane makes riding safer.',
      'The worry is time to play, and short tasks leave some free.',
      'The worry is noise, and stick insects are quiet.',
    ] },
    { id: 'what-does', ask: 'What does this sentence do?', tip: 'Is it sharing another view, replying to it, or ending?', lines: [
      '“Some say phones help us learn.”|gives the other side|tells a story|ends the argument',
      '“However, games on phones can distract us.”|answers the other side|gives the other side|names the topic',
      '“Others think longer lunches waste time.”|gives the other side|answers the other side|ends the argument',
      '“That is why our school should plant trees.”|ends the argument|gives the other side|tells a story',
      '“Yet a short break helps us focus again.”|answers the other side|starts a story|names the topic',
    ], whys: [
      '“Some say” brings in what other people think.',
      '“However” pushes back against the idea that phones help.',
      '“Others think” brings in what other people think.',
      '“That is why” wraps up with what the writer wants.',
      '“Yet” pushes back with a reason of its own.',
    ] },
    { id: 'evidence', ask: 'Which reply uses evidence?', tip: 'Evidence is something you can count, check or observe.', lines: [
      '“Nobody would use a water fountain.”|In a survey, 40 said yes.|I just know they would.|Fountains are very cool.',
      '“Litter is not a problem here.”|We got 60 wrappers today.|I really dislike litter.|Everyone knows it is bad.',
      '“Pupils do not want a book club.”|Twenty pupils have signed up.|Book clubs are the best.|I think they are wrong.',
      '“The crossing is safe enough.”|We counted 90 cars in an hour.|It feels scary to me.|Cars are far too big.',
      '“Composting makes no difference.”|Our bin waste fell by half.|Compost is good, so there.|My uncle likes worms.',
    ], whys: [
      'A survey result of 40 is something you can check.',
      'Counting 60 wrappers is something you can observe.',
      'Twenty sign-ups can be counted.',
      'A count of 90 cars in an hour can be checked.',
      'Waste falling by half is something you can measure.',
    ] },
    { id: 'other-view', ask: 'Which is the other side of this view?', tip: 'Find the choice that disagrees about the same thing.', lines: [
      'We should have a longer lunch.|Lunch is long enough now.|Lunch should be longer.|Our lunches are tasty.',
      'Our town needs a skate park.|The money is needed elsewhere.|Skating is a fun sport.|A skate park would be great.',
      'Pupils should learn to cook.|There is no time to fit it in.|Cooking is a useful skill.|Many foods can be cooked.',
      'Cats should be kept inside at night.|Cats need to roam freely.|Night cats may catch birds.|Some cats are black.',
      'The library should open on Saturdays.|Few people would come then.|Saturday is a good day.|Libraries lend books.',
    ], whys: [
      'It says there is no need to make lunch any longer.',
      'It argues against spending money on a skate park.',
      'It says cooking lessons will not fit, so it disagrees.',
      'It says cats should not be kept in.',
      'It says opening on Saturdays is not worth it.',
    ] },
    { id: 'concede', ask: 'Which reply is fair and still argues back?', tip: 'A fair reply admits a point, then shows why your view is stronger.', lines: [
      '“A school trip costs a lot.”|True, but a cake stall helps.|No, you are just being silly.|True, so let us give up.',
      '“Trees drop messy leaves.”|Yes, but they give us shade.|Leaves? Who cares about that!|Yes, so cut them all down.',
      '“Walking to school is slow.”|It is, but it wakes us up.|You are lazy to say that.|It is, so never walk.',
      '“Recycling takes effort.”|A little, but it cuts waste.|Only a grump would say so.|A lot, so do not bother.',
      '“Board games can be lost.”|Some are, but a box helps.|You lose everything anyway.|Yes, so ban every game.',
    ], whys: [
      '“True” admits the cost, then a cake stall answers it.',
      '“Yes” admits the mess, then shade is given as a reason.',
      'It agrees walking is slow, then gives a good side.',
      'It admits some effort, then shows why it is worth it.',
      'It admits games get lost, then offers a fix.',
    ] },
    { id: 'signal', ask: 'Which words best begin your reply?', tip: 'Your reply turns against the point just made.', lines: [
      'Some say art is not useful. __, it teaches planning.|However|Similarly|For example',
      'Others say rain ruins sports day. __, we have a hall.|Even so|In the same way|As a result',
      'Some think reading is dull. __, the right book grips you.|Yet|So|Also',
      'People say gardens are costly. __, seeds are cheap.|In fact|Likewise|Therefore',
      'Some argue mornings are too early. __, we feel fresh.|On the contrary|In addition|For instance',
    ], whys: [
      '“However” turns from their view to yours.',
      '“Even so” grants the point and then pushes back.',
      '“Yet” means but, so it turns against the point.',
      '“In fact” corrects the claim with something true.',
      '“On the contrary” says that the opposite is true.',
    ] },
    { id: 'stronger', ask: 'Why is the writer’s side stronger?', tip: 'Find the reason the reply gives, not the one you might give.', lines: [
      'Some say bikes rust. Ours would be kept under cover.|they would stay dry|they are fast|they cost little',
      'Some say hens smell. A weekly clean stops that.|cleaning fixes it|hens lay eggs|hens are friendly',
      'Some say we are too young to run a stall. Year 8s already run the library desk.|pupils do a job like it now|desks are tidy|Year 8 is fun',
      'Some say it costs too much. Parents have offered timber.|some of it is free|timber is strong|parents are busy',
      'Some say nobody will help. Ten people signed up today.|helpers already exist|today was sunny|ten is a round number',
    ], whys: [
      'Bikes kept under cover stay dry, so they will not rust.',
      '“A weekly clean stops that” says cleaning fixes the smell.',
      'Year 8s already run a desk, so pupils can do this kind of job.',
      'Timber that parents have offered will not need to be bought.',
      'Ten sign-ups show that helpers are there already.',
    ] },
    { id: 'whole', ask: 'Which one gives the other side and answers it?', tip: 'Look for another view followed by a reply to that very view.', lines: [
      'Pick the best.|Some fear noise. Mats stop it.|Drums are great. I love them.|Many people really fear noise.',
      'Choose one.|It seems dear, but it lasts.|It is dear and also blue.|It lasts and I like it.',
      'Select one.|Some doubt us. Our plan works.|We have a plan. We are keen.|Some doubt us and always will.',
      'Which works?|Rain? Yes, but we have tents.|Rain is wet. Tents are green.|Camping is fun, so let us go.',
      'Find it.|Hens need work. We can share.|Hens are sweet and lay eggs.|Hens need care every day.',
    ], whys: [
      '“Some fear noise” is their view, and “Mats stop it” answers it.',
      '“It seems dear” is the other view, and “it lasts” answers it.',
      '“Some doubt us” is answered by saying the plan works.',
      '“Rain?” raises the worry, and the tents answer it.',
      '“Hens need work” is the worry, and sharing answers it.',
    ] },
  ],
};
