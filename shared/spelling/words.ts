/**
 * Every word in the school's lists (weeks.ts): its spelling in sound parts, and the sentence Bella reads with it.
 * One word a line: word | its/p/ar/t/s | sentence. A word has to be in its sentence exactly once, and the sentence has to fit
 * only that spelling ("their", never "there"). Anything added here needs Bella's clips before it can go in a test
 * (docs/plans/spelling-tests/PLAN.md, "Recording a new word"); words.test.ts checks all of this.
 */
export interface BankWord {
  word: string;
  parts: string[];
  sentence: string;
}

const LINES = `
am|a/m|Today I am going to the beach.
as|a/s|We sang loudly as the bus drove along.
an|a/n|My sister ate an apple after lunch.
at|a/t|We will meet you at the park.
bad|b/a/d|The bad weather kept our boat on shore.
bed|b/e/d|Our cat likes to sleep on my bed.
big|b/i/g|A big wave splashed over the sand.
but|b/u/t|I wanted to swim, but it was cold.
bus|b/u/s|We caught the bus into town this morning.
bit|b/i/t|Could I please have a bit of cheese?
pin|p/i/n|Use a pin to hold the poster up.
run|r/u/n|Our team likes to run around the field.
jet|j/e/t|A silver jet flew high above the clouds.
yes|y/e/s|Our teacher said yes to a class picnic.
dad|d/a/d|My dad grows tomatoes in the garden.
hot|h/o/t|The sand felt very hot under our towels.
wet|w/e/t|Hang your wet togs on the line.
sit|s/i/t|Please sit on the mat for story time.
box|b/o/x|We packed our old toys into a box.
hum|h/u/m|You can hear the bees hum near the flowers.
button|b/u/tt/o/n|Press the green button to start the computer.
puppy|p/u/pp/y|The new puppy chased a leaf across the lawn.
rabbit|r/a/bb/i/t|A rabbit hopped across our lawn.
carrot|c/a/rr/o/t|The horse crunched a fresh orange carrot.
sunhat|s/u/n/h/a/t|Remember to wear your sunhat outside today.
magnet|m/a/g/n/e/t|The magnet stuck firmly to the fridge door.
the|th/e|A ruru sat in the old tree.
he|h/e|My brother said he would feed the fish.
she|sh/e|Our teacher said she loves native birds.
me|m/e|Please pass the red paint to me.
go|g/o|We can go swimming after school.
hi|h/i|Remember to say hi to your new neighbour.
be|b/e|It will be sunny at the weekend.
no|n/o|There is no milk left in the fridge.
so|s/o|It was raining, so we played indoors.
we|w/e|On Saturday we planted beans in the garden.
fly|f/l/y|We watched the tūī fly to the flax bush.
sky|s/k/y|A bright rainbow stretched across the sky.
try|t/r/y|I will try to kick a goal.
why|wh/y|Do you know why leaves change colour?
my|m/y|I left my lunch box on the bench.
cry|c/r/y|The baby began to cry when she woke.
dry|d/r/y|Use the towel to dry your hair.
yo-yo|y/o/-/y/o|My cousin can do tricks with a yo-yo.
silent|s/i/l/e/n/t|The library was silent while everyone was reading.
recess|r/e/c/e/ss|We played four square during morning recess.
dynamic|d/y/n/a/m/i/c|Our dynamic coach makes every practice lots of fun.
zero|z/e/r/o|It was nearly zero degrees this frosty morning.
human|h/u/m/a/n|A blue whale is much bigger than a human.
to|t/o|We walk to school along the river path.
you|y/ou|I saved the last strawberry for you.
lake|l/a/k/e|Two black swans glided across the lake.
fade|f/a/d/e|Bright curtains can fade in strong sunlight.
lame|l/a/m/e|The farmer rested the lame sheep in the shed.
cave|c/a/v/e|We saw glowworms shining inside the dark cave.
hate|h/a/t/e|I hate it when my socks get soggy.
shake|sh/a/k/e|Give the juice a good shake before pouring.
grade|g/r/a/d/e|My cousin passed her first piano grade exam.
brave|b/r/a/v/e|The brave girl sang alone on the stage.
hope|h/o/p/e|I hope it is sunny for sports day.
pine|p/i/n/e|A tall pine tree grows beside our gate.
tube|t/u/b/e|Squeeze the tube gently to get some paint.
safe|s/a/f/e|It is safe to swim between the flags.
slide|s/l/i/d/e|The little boy zoomed down the slide.
time|t/i/m/e|What time does the swimming lesson start?
rope|r/o/p/e|We tied the swing up with a strong rope.
cake|c/a/k/e|Grandma baked a chocolate cake for the fair.
escape|e/s/c/a/p/e|Shut the gate so the hens cannot escape.
update|u/p/d/a/t/e|The radio gave an update about the storm.
complete|c/o/m/p/l/e/t/e|We need one more piece to complete the puzzle.
reptile|r/e/p/t/i/l/e|A tuatara is a very special reptile.
pancake|p/a/n/c/a/k/e|I spread jam on my warm pancake.
inside|i/n/s/i/d/e|We stayed inside while the rain poured down.
are|are|The ducks are swimming on the pond.
they|th/ey|Ask the twins if they want to play.
miss|m/i/ss|We will miss our friend when she moves.
kiss|k/i/ss|Mum gave the baby a kiss goodnight.
toss|t/o/ss|The captains toss a coin before the game.
buzz|b/u/zz|We heard the buzz of a busy bee.
fizz|f/i/zz|The lemonade began to fizz in my glass.
off|o/ff|Please turn off the tap after washing.
puff|p/u/ff|A puff of wind lifted my paper kite.
huff|h/u/ff|My sister left in a huff after losing.
will|w/i/ll|The garden will look lovely in spring.
tell|t/e/ll|Can you tell us about your holiday?
still|s/t/i/ll|Please stand very still for the class photo.
fell|f/e/ll|A ripe feijoa fell from the tree.
all|a/ll|We ate all the grapes at lunch.
ball|b/a/ll|Kick the ball to your partner.
mill|m/i/ll|The old mill ground wheat into flour.
pill|p/i/ll|The vet hid a pill in the dog's food.
baggy|b/a/gg/y|I wore a baggy jersey to keep warm.
daddy|d/a/dd/y|The little girl asked her daddy for a story.
grubby|g/r/u/bb/y|My hands were grubby after digging the garden.
tummy|t/u/mm/y|The puppy rolled over for a tummy rub.
some|s/o/m/e|Would you like some bread with your soup?
come|c/o/m/e|Can your friend come over after school?
steak|s/t/ea/k|Dad cooked a juicy steak on the barbecue.
great|g/r/ea/t|We had a great day at the zoo.
break|b/r/ea/k|Be careful not to break the glass jar.
heartbreak|h/ear/t/b/r/ea/k|Losing the final was a real heartbreak for us.
daybreak|d/ay/b/r/ea/k|The birds began singing loudly at daybreak.
outbreak|ou/t/b/r/ea/k|An outbreak of colds kept many children home.
breaking|b/r/ea/k/ing|We are breaking the chocolate into small squares.
greatly|g/r/ea/t/ly|Our class greatly enjoyed the trip to the museum.
heartbreaking|h/ear/t/b/r/ea/k/ing|It was heartbreaking to lose our favourite library book.
breakthrough|b/r/ea/k/th/r/ough|The scientist made a breakthrough in her experiment.
unbreakable|un/b/r/ea/k/able|This strong plastic cup is almost unbreakable.
greatness|g/r/ea/t/ness|With lots of practice, our team could reach greatness.
said|s/ai/d|Our teacher said it was time for lunch.
here|h/ere|Put your school bag down here, please.
grey|g/r/ey|Dark grey clouds rolled in over the hills.
obey|o/b/ey|Good sheepdogs obey the farmer's whistle.
prey|p/r/ey|The hawk circled the paddock looking for prey.
convey|c/o/n/v/ey|Bright colours can convey a happy mood in paintings.
survey|s/ur/v/ey|We did a survey about favourite fruit.
disobey|dis/o/b/ey|The puppy did not mean to disobey us.
purvey|p/ur/v/ey|These shops purvey fresh bread to the whole town.
conveyor|c/o/n/v/ey/or|The apples rolled along a conveyor belt.
surveying|s/ur/v/ey/ing|The builders are surveying the land for our hall.
greyish|g/r/ey/i/sh|The old fence had turned a greyish colour.
obeying|o/b/ey/ing|Everyone was obeying the pool rules today.
there|th/ere|Please put the books over there on the shelf.
where|wh/ere|Do you know where the kiwi lives?
baby|b/a/b/y|The baby lamb stayed close to its mother.
happy|h/a/pp/y|The happy dog wagged its tail.
easy|ea/s/y|This maths puzzle looks easy to solve.
city|c/i/t/y|We took the train into the city.
body|b/o/d/y|A lake is a large body of water.
army|ar/m/y|An army of ants marched towards our picnic.
angry|a/ng/r/y|The angry goose hissed at us by the pond.
hungry|h/u/ng/r/y|The hungry calf drank all its milk.
heavy|h/ea/v/y|This bag of potatoes is too heavy for me.
study|s/t/u/d/y|We will study insects in science this term.
copy|c/o/p/y|Please copy these spelling words into your book.
dirty|d/ir/t/y|Put your dirty socks in the washing basket.
windy|w/i/n/d/y|It was too windy to put up the tent.
happiest|h/a/pp/i/e/s/t|Our dog is happiest when running on the beach.
windiest|w/i/n/d/i/e/s/t|Yesterday was the windiest day of the month.
heavily|h/ea/v/i/ly|Rain fell heavily on the tin roof.
dirtiness|d/ir/t/i/ness|The dirtiness of the stream worried our class.
angrily|a/ng/r/i/ly|The magpie squawked angrily from the fence post.
were|w/ere|We were building sandcastles all afternoon.
one|o/n/e|Only one biscuit was left in the tin.
key|k/ey|Mum used her key to open the door.
donkey|d/o/n/k/ey|The donkey munched hay beside the gate.
monkey|m/o/n/k/ey|A cheeky monkey swung from branch to branch.
valley|v/a/ll/ey|A small river winds through the green valley.
chimney|ch/i/m/n/ey|Smoke curled up from the farmhouse chimney.
honey|h/o/n/ey|I like mānuka honey on my toast.
trolley|t/r/o/ll/ey|We filled the supermarket trolley with fruit.
pulley|p/u/ll/ey|We used a pulley to lift the flag.
alley|a/ll/ey|A skinny cat trotted down the narrow alley.
jockey|j/o/ck/ey|The jockey gave her horse a gentle pat.
keys|k/ey/s|Dad found the car keys under a cushion.
donkeys|d/o/n/k/ey/s|Two donkeys stood quietly in the paddock.
monkeys|m/o/n/k/ey/s|The monkeys at the zoo were eating bananas.
valleys|v/a/ll/ey/s|Fog often fills the valleys on winter mornings.
chimneys|ch/i/m/n/ey/s|Both old chimneys on the roof need cleaning.
once|o/n/c/e|I have been to Rotorua only once.
our|our|We planted a lemon tree in our garden.
hill|h/i/ll|The sheep grazed on the steep hill.
hour|h/our|The bike ride took us about an hour.
house|h/ou/s/e|Our neighbour painted his house bright yellow.
high|h/igh|The kite soared high above the beach.
sigh|s/igh|My sister gave a long sigh of relief.
thigh|th/igh|The water came up to my thigh.
night|n/igh/t|We heard a morepork calling late at night.
bright|b/r/igh/t|The bright sun warmed the classroom.
light|l/igh/t|Please switch on the light in the hall.
fight|f/igh/t|Firefighters work hard to fight bush fires.
tight|t/igh/t|Tie your laces tight before the race.
flight|f/l/igh/t|Our flight to Dunedin left on time.
flighty|f/l/igh/t/y|The flighty young horse jumped at every noise.
frightened|f/r/igh/t/e/n/ed|The frightened kitten hid under the couch.
lightning|l/igh/t/n/ing|A flash of lightning lit up the sky.
delight|d/e/l/igh/t|The children clapped with delight at the puppets.
highlight|h/igh/l/igh/t|Seeing the dolphins was the highlight of our trip.
twilight|t/w/i/l/igh/t|Little blue penguins come ashore at twilight.
again|a/g/ai/n|Could you please sing that song again?
because|b/e/c/au/s/e|I wore gumboots because the ground was muddy.
by|b/y|We had a picnic by the river.
spy|s/p/y|Through the telescope we can spy a ship.
reply|re/p/l/y|I will write a reply to your letter.
deny|d/e/n/y|He could not deny that the soup was tasty.
satisfy|s/a/t/i/s/f/y|A big sandwich should satisfy your hunger.
multiply|multi/p/l/y|We learned to multiply numbers by ten.
rely|r/e/l/y|Farmers rely on rain to grow their crops.
spying|s/p/y/ing|The cat was spying on birds from the window.
replying|re/p/l/y/ing|Our teacher is replying to the email now.
multiplied|multi/p/l/i/ed|Four multiplied by five makes twenty.
drying|d/r/y/ing|The towels are drying in the warm sun.
satisfying|s/a/t/i/s/f/y/ing|Finishing the big jigsaw was very satisfying.
saw|s/aw|We saw a seal resting on the rocks.
would|w/oul/d|I knew you would enjoy the nature walk.
tie|t/ie|Can you help me tie my shoelaces?
pie|p/ie|We shared an apple pie after dinner.
lie|l/ie|Let's lie on the grass and watch clouds.
die|d/ie|The seedlings will die if nobody waters them.
flies|f/l/ie/s|The kererū flies from tree to tree.
cries|c/r/ie/s|Our baby often cries when he is hungry.
tries|t/r/ie/s|My brother always tries his best at netball.
untie|un/t/ie|Please untie the knot in this string.
necktie|n/e/ck/t/ie|Grandad wore a striped necktie to the concert.
magpie|m/a/g/p/ie|A noisy magpie sat on the fence.
relies|r/e/l/ie/s|A guide dog's owner relies on it every day.
satisfied|s/a/t/i/s/f/ie/d|After two helpings of soup, I felt satisfied.
neckties|n/e/ck/t/ie/s|The shop had a rack of colourful neckties.
applied|a/pp/l/ie/d|We applied sunscreen before going to the beach.
could|c/oul/d|I wish I could swim like a dolphin.
people|p/eo/p/le|Many people came to the school gala.
toe|t/oe|My sock has a hole near the big toe.
hoe|h/oe|The gardener used a hoe to clear the weeds.
foe|f/oe|In the story, the dragon became friend, not foe.
goes|g/oe/s|Our dog goes wherever my sister walks.
toes|t/oe/s|The waves tickled my toes at the beach.
hoes|h/oe/s|We leaned the garden hoes against the shed.
foes|f/oe/s|In the game, the two teams were friendly foes.
tiptoe|t/i/p/t/oe|Please tiptoe past so the baby stays asleep.
tiptoeing|t/i/p/t/oe/ing|I saw the cat tiptoeing along the fence.
dominoes|d/o/m/i/n/oe/s|We played dominoes at the kitchen table.
potatoes|p/o/t/a/t/oe/s|We dug up potatoes from the school garden.
tomatoes|t/o/m/a/t/oe/s|Ripe red tomatoes hung on the vine.
through|th/r/ough|The train went through a long tunnel.
heard|h/ear/d|We heard a tūī singing in the tree.
few|f/ew|Only a few shells were left on the sand.
new|n/ew|I got a new pair of shoes for school.
dew|d/ew|The morning grass was sparkling with dew.
mew|m/ew|The tiny kitten gave a soft mew.
flew|f/l/ew|A gull flew over the fishing boat.
grew|g/r/ew|Our sunflower grew taller than the fence.
blew|b/l/ew|The wind blew my hat into the puddle.
drew|d/r/ew|My friend drew a picture of a whale.
threw|th/r/ew|She threw the ball across the field.
crew|c/r/ew|The crew of the ferry waved to us.
knew|kn/ew|I knew the answer to the science question.
newborn|n/ew/b/or/n|The newborn lamb wobbled on its thin legs.
chewing|ch/ew/ing|The puppy was chewing an old slipper.
withdrew|w/i/th/d/r/ew|The turtle slowly withdrew its head into its shell.
preview|pre/v/iew|We watched a short preview of the nature film.
renewed|re/n/ew/ed|Mum renewed our books at the library.
school|s/ch/oo/l|Our school has a large vegetable garden.
their|th/eir|The players put their boots in the bag.
blue|b/l/ue|The sea looked bright blue this morning.
true|t/r/ue|Is it true that penguins cannot fly?
glue|g/l/ue|Use some glue to stick the picture down.
clue|c/l/ue|The first clue was hidden under a rock.
rescue|r/e/s/c/ue|The team went to rescue a stranded whale.
argue|ar/g/ue|Let's not argue about who goes first.
statue|s/t/a/t/ue|A bronze statue of a dog stands in Tekapo.
tissue|t/i/ss/ue|Please use a tissue when you sneeze.
due|d/ue|Our library books are due back on Friday.
value|v/a/l/ue|We learned the value of each coin.
arguing|ar/g/u/ing|The ducks were arguing loudly over the bread.
rescued|r/e/s/c/ue/d|We rescued a hedgehog from the deep drain.
valuable|v/a/l/u/able|Clean water is very valuable to every farm.
statues|s/t/a/t/ue/s|Two stone statues stand beside the garden path.
untrue|un/t/r/ue|The rumour about no holidays was untrue.
mother|m/o/th/er|The mother duck led her ducklings to water.
other|o/th/er|I found one glove but not the other.
cell|c/e/ll|We looked at a plant cell under the microscope.
cent|c/e/n/t|We did not spend a single cent today.
ice|i/c/e|The puddle had turned to ice overnight.
nice|n/i/c/e|It was nice of you to share.
face|f/a/c/e|Turn to face the front of the class.
space|s/p/a/c/e|Astronauts float around when they are in space.
circle|c/ir/c/le|We sat in a circle to share news.
central|c/e/n/t/r/a/l|The library is in a central part of town.
decide|d/e/c/i/d/e|We need to decide which game to play.
pencil|p/e/n/c/i/l|I need to sharpen my pencil before writing.
circus|c/ir/c/u/s|The clown at the circus juggled five hoops.
electricity|e/l/e/c/t/r/i/c/ity|Wind turbines help to make electricity for our homes.
circular|c/ir/c/u/l/ar|Our new trampoline has a circular shape.
cellist|c/e/ll/i/s/t|The cellist played a gentle tune at assembly.
spacing|s/p/a/c/ing|Leave even spacing between the seedlings you plant.
brother|b/r/o/th/er|My little brother loves building with blocks.
money|m/o/n/ey|We raised money for new sports gear.
another|a/n/o/th/er|May I have another slice of watermelon?
put|p/u/t|Please put your lunch box in your bag.
gem|g/e/m|The green gem sparkled in the museum case.
age|a/g/e|My cousin and I are the same age.
page|p/a/g/e|Turn to the next page of your book.
cage|c/a/g/e|The bird flew out when the cage opened.
gym|g/y/m|We practise our handstands in the gym.
huge|h/u/g/e|A huge whale surfaced near our boat.
giant|g/i/a/n/t|The giant kauri tree is very old.
gentle|g/e/n/t/le|Be gentle when you pat the guinea pig.
giraffe|g/i/r/a/ff/e|The giraffe stretched up to reach the leaves.
margin|m/ar/g/i/n|Write the date in the margin of your page.
energy|e/n/er/g/y|A good breakfast gives you energy for sport.
ginger|g/i/n/g/er|We added fresh ginger to the soup.
energetic|e/n/er/g/e/t/i/c|The energetic puppy ran around the yard all afternoon.
gently|g/e/n/t/ly|Place the eggs gently into the bowl.
packaging|p/a/ck/a/g/ing|We recycled the cardboard packaging from the parcel.
giant-sized|g/i/a/n/t/-/s/i/z/ed|We made a giant-sized poster for the school fair.
gingerly|g/i/n/g/er/ly|I gingerly stepped across the slippery rocks.
before|b/e/f/ore|Wash your hands before you eat lunch.
more|m/ore|Would you like some more salad?
hop|h/o/p|Can you hop on one foot?
dig|d/i/g|We will dig a hole for the tree.
fit|f/i/t|These gumboots no longer fit my feet.
get|g/e/t|Can you get the bread from the pantry?
slip|s/l/i/p|Walk slowly so you do not slip over.
running|r/u/nn/ing|The children are running laps around the field.
hopping|h/o/pp/ing|A frog was hopping beside the pond.
digging|d/i/gg/ing|Our dog keeps digging in the vegetable patch.
fitted|f/i/tt/ed|The new shelf fitted neatly in the corner.
getting|g/e/tt/ing|The days are getting longer now it's spring.
slipped|s/l/i/pp/ed|I slipped on the wet grass at football.
unzipped|un/z/i/pp/ed|She unzipped her bag and took out lunch.
mapping|m/a/pp/ing|Our class is mapping the trees around school.
flatly|f/l/a/t/ly|My sister flatly refused to wear odd socks.
slimmest|s/l/i/mm/e/s/t|We chose the slimmest book on the shelf.
shopper|sh/o/pp/er|The shopper filled a basket with fresh fruit.
door|d/oor|Please close the door to keep the warmth in.
friend|f/r/ie/n/d|My best friend sits next to me.
make|m/a/k/e|Let's make a fruit salad for lunch.
like|l/i/k/e|I like to collect shells at the beach.
take|t/a/k/e|Remember to take your raincoat with you.
ride|r/i/d/e|We ride our bikes along the cycle trail.
name|n/a/m/e|Write your name at the top of the page.
making|m/a/k/ing|Grandma is making jam from our plums.
liking|l/i/k/ing|Our kitten is liking her new warm basket.
taking|t/a/k/ing|We are taking the ferry to Waiheke.
rider|r/i/d/er|The rider led her pony back to the stable.
naming|n/a/m/ing|We had fun naming the new class goldfish.
safety|s/a/f/e/ty|We wear helmets for safety when we cycle.
decided|d/e/c/i/d/ed|We decided to plant native trees by the stream.
exciting|e/x/c/i/t/ing|The last minute of the game was exciting.
shiny|sh/i/n/y|I found a shiny shell on the sand.
safety net|s/a/f/e/ty/ /n/e/t|A safety net was stretched under the climbing wall.
really|r/ea/ll/y|I really enjoyed our trip to the farm.
ready|r/ea/d/y|Are you ready for the swimming race?
drier|d/r/i/er|The hills look much drier than last month.
spies|s/p/ie/s|My cat spies a sparrow on the lawn.
copied|c/o/p/ie/d|I carefully copied the poem into my book.
happier|h/a/pp/i/er|The dog seemed happier after a long walk.
crying|c/r/y/ing|The crying baby soon fell asleep.
flying|f/l/y/ing|A flock of geese was flying south.
copying|c/o/p/y/ing|The little boy was copying his big sister.
thought|th/ough/t|I thought the movie about whales was great.
bought|b/ough/t|Mum bought some apples at the market.
rip|r/i/p|Be careful not to rip the paper.
bottle|b/o/tt/le|Fill your drink bottle before the walk.
bubble|b/u/bb/le|I blew a big soapy bubble.
gig|g/i/g|The school band played its first gig on Friday.
puddle|p/u/dd/le|The ducklings splashed in a muddy puddle.
ripple|r/i/pp/le|The pebble made a ripple across the pond.
giggle|g/i/gg/le|The funny story made us all giggle.
little|l/i/tt/le|A little fantail followed us along the track.
bottled|b/o/tt/le/d|Our family bottled peaches from the orchard.
giggling|g/i/gg/l/ing|The girls could not stop giggling at the joke.
bubbles|b/u/bb/le/s|The fish blew tiny bubbles in the tank.
ripples|r/i/pp/le/s|Gentle ripples spread across the lake.
littlest|l/i/tt/l/e/s/t|The littlest piglet snuggled up to its mother.
eyes|eye/s|Close your eyes and listen to the birds.
water|w/a/t/er|The tomato plants need water every day.
table|t/a/b/le|Please set the table for dinner.
cable|c/a/b/le|Plug the charging cable into the tablet.
stable|s/t/a/b/le|The horse slept in a warm stable.
cradle|c/r/a/d/le|The baby slept soundly in the wooden cradle.
maple|m/a/p/le|The maple leaves turned red in autumn.
idle|i/d/le|The tractor sat idle in the shed all winter.
able|a/b/le|Soon you will be able to swim a length.
stabled|s/t/a/b/le/d|The ponies are stabled when the nights are frosty.
cradles|c/r/a/d/le/s|The museum has two old wooden cradles.
ablest|a/b/l/e/s/t|The ablest swimmers helped to set out the floats.
cables|c/a/b/le/s|Thick cables hold up the swing bridge.
tables|t/a/b/le/s|We wiped the tables after our shared lunch.
year|y/ear|Our class will go on camp this year.
world|w/or/l/d|The blue whale is the biggest animal in the world.
know|kn/ow|Do you know the words to this waiata?
unhappy|un/h/a/pp/y|The puppy looked unhappy when we left.
unroll|un/r/o/ll|Help me unroll the sleeping bag.
remake|re/m/a/k/e|The tower fell, so we had to remake it.
redo|re/d/o|I had to redo my messy drawing.
dislike|dis/l/i/k/e|Many cats dislike getting wet.
disagree|dis/a/g/r/ee|It is fine to disagree in a polite way.
disappear|dis/a/pp/ear|We watched the sun disappear behind the hills.
rewrite|re/wr/i/t/e|Please rewrite this sentence more neatly.
replay|re/p/l/ay|We watched a replay of the winning goal.
rebuild|re/b/ui/l/d|We will rebuild our sandcastle after the tide goes out.
disobedient|dis/o/b/e/d/i/e/n/t|The disobedient goat jumped the fence again.
international|inter/n/a/tion/a/l|Our city hosted an international netball match.
intercept|inter/c/e/p/t|Try to intercept the pass in netball.
interview|inter/v/iew|We will interview the farmer about her sheep.
interrupt|inter/r/u/p/t|Please do not interrupt while others are speaking.
many|m/a/n/y|There are many stars in the night sky.
any|a/n/y|Do you have any grapes left?
sad|s/a/d|I felt sad when the holidays ended.
glad|g/l/a/d|We are glad you came to visit.
cup|c/u/p|Dad poured warm cocoa into my cup.
help|h/e/l/p|Can you help me carry these books?
care|c/are|We take good care of our guinea pigs.
pain|p/ai/n|The nurse asked if I was in any pain.
saddest|s/a/dd/e/s/t|That was the saddest part of the story.
gladdest|g/l/a/dd/e/s/t|Of everyone, Mum was gladdest to see the sunshine.
cupful|c/u/p/ful|Add one cupful of flour to the mixture.
careful|c/are/ful|Be careful when you carry the hot soup.
helpless|h/e/l/p/less|The helpless chick waited in its nest for food.
painful|p/ai/n/ful|A bee sting can be quite painful.
beautiful|b/eau/t/i/ful|What a beautiful sunset we had tonight!
happily|h/a/pp/i/ly|The lambs skipped happily around the paddock.
merciless|m/er/c/i/less|The merciless summer sun dried out the paddocks.
painlessness|p/ai/n/less/ness|The painlessness of the dental check surprised my brother.
successfully|s/u/cc/e/ss/ful/ly|We successfully grew pumpkins in our garden.
small|s/m/a/ll|A small crab scuttled under the rock.
always|a/l/w/ay/s|I always brush my teeth before bed.
I've|I/'/v/e|Guess what I've found in the rock pool!
he'd|h/e/'/d|My uncle said he'd take us fishing.
she'll|sh/e/'/ll|Our coach says she'll bring the oranges.
we'll|w/e/'/ll|If it stays fine, we'll walk to school.
they'll|th/ey/'/ll|The twins think they'll win the sack race.
we've|w/e/'/v/e|Look at the huge hut we've built!
they'd|th/ey/'/d|Our cousins said they'd love to visit.
you'll|y/ou/'/ll|I think you'll enjoy this book about sharks.
you've|y/ou/'/v/e|What a lovely garden you've grown!
she'd|sh/e/'/d|My aunt said she'd help us bake.
they've|th/ey/'/v/e|The twins say they've finished all of their science homework.
should've|sh/oul/d/'/v/e|You should've worn a warm hat to the park.
would've|w/oul/d/'/v/e|I would've joined the game if I had seen you.
could've|c/oul/d/'/v/e|We could've walked to the beach if it stayed sunny.
wouldn't|w/oul/d/n/'/t|The old gate wouldn't open, so we went around.
shouldn't|sh/oul/d/n/'/t|You shouldn't feed bread to the ducks at the pond.
also|a/l/s/o|My friend plays netball and also enjoys swimming.
find|f/i/n/d|Can you help me find my other sock?
dog|d/o/g|Our dog loves to chase a ball at the beach.
cat|c/a/t|The sleepy cat curled up on the warm mat.
bird|b/ir/d|A little bird sang in the tree outside our class.
boy|b/oy|The new boy joined our team at lunchtime.
girl|g/ir/l|The girl next door showed me how to skip.
man|m/a/n|A friendly man helped us carry the heavy boxes.
dog's bowl|d/o/g/'/s/ /b/ow/l|Please fill the dog's bowl with fresh water.
cat's tail|c/a/t/'/s/ /t/ai/l|The tip of our cat's tail is white.
bird's nest|b/ir/d/'/s/ /n/e/s/t|We saw three eggs in one bird's nest.
boy's coat|b/oy/'/s/ /c/oa/t|One boy's coat was left hanging on the hook.
girl's hat|g/ir/l/'/s/ /h/a/t|The wind blew one girl's hat across the field.
princess's dress|p/r/i/n/c/e/ss/'/s/ /d/r/e/ss|In the story, the princess's dress was bright yellow.
baby's crib|b/a/b/y/'/s/ /c/r/i/b|Dad put a soft blanket in the baby's crib.
lady's purse|l/a/d/y/'/s/ /p/ur/s/e|The coins went back into the lady's purse.
child's toy|ch/i/l/d/'/s/ /t/oy|The little child's toy rolled under the couch.
guard|g/u/ar/d|A guard at the museum showed us the way.
won|w/o/n|Our relay team won a blue ribbon at school.
too|t/oo|My little sister wants to come to the park too.
two|t/wo|We picked two ripe lemons from the tree.
buy|b/uy|We need to buy some milk at the shop.
they're|th/ey/'/r/e|Our cousins say they're coming to stay for the holidays.
your|y/our|Please put your lunch box in the fridge.
you're|y/ou/'/r/e|I think you're doing a great job with your painting.
we're|w/e/'/r/e|After lunch we're going to plant some native trees.
allowed|a/ll/ow/ed|Dogs are not allowed on the school field.
aloud|a/l/ou/d|Our teacher read the funny story aloud to us.
weather|w/ea/th/er|The weather was sunny and warm for sports day.
whether|wh/e/th/er|I don't know whether we will swim or run today.
board|b/oar/d|Our teacher wrote the new words on the board.
bored|b/or/ed|He felt bored waiting for the rain to stop.
main|m/ai/n|The library is just across from the main office.
mane|m/a/n/e|The horse's long mane blew about as it trotted.
work|w/or/k|My aunty rides her bike to work every morning.
parents|p/ar/e/n/t/s|Our parents came to watch the school concert.
presents|p/r/e/s/e/n/t/s|We wrapped the birthday presents in bright paper.
different|d/i/ff/er/e/n/t|Each of the shells was a different shape.
got|g/o/t|My brother got a new puzzle for his birthday.
him|h/i/m|Dad was thirsty, so I took him some water.
his|h/i/s|Sam put his wet boots by the back door.
not|n/o/t|Please do not leave your bag on the path.
bucket|b/u/ck/e/t|We filled the bucket with sand at the beach.
about|a/b/ou/t|This book is about whales that live near New Zealand.
support|s/u/pp/or/t|The whole class came to support our running team.
easily|ea/s/i/ly|The strong swimmer easily reached the other side.
actor|a/c/t/or|The actor wore a funny hat in the play.
balloon|b/a/ll/oo/n|A red balloon floated up towards the ceiling.
bottom|b/o/tt/o/m|The smooth stones sank to the bottom of the pool.
salad|s/a/l/a/d|We picked some lettuce to make a fresh salad.
standard|s/t/a/n/d/ar/d|The work in our class is of a high standard.
lemon|l/e/m/o/n|She squeezed a lemon to make a cool drink.
syllables|s/y/ll/a/b/le/s|We clapped the syllables in each new word.
pronunciation|p/r/o/n/u/n/c/i/a/tion|Our teacher helped us practise the pronunciation of each name.
automaticity|au/t/o/m/a/t/i/c/i/ty|Daily practice helps your reading grow in speed and automaticity.
transcription|trans/c/r/i/p/tion|Neat handwriting and good spelling are parts of transcription.
comprehension|c/o/m/p/r/e/h/e/n/sion|Asking questions about a story can help your comprehension.
stamina|s/t/a/m/i/n/a|Running every week will help you build up your stamina.
connection|c/o/nn/e/c/tion|There is a connection between sunlight and plant growth.
game|g/a/m/e|We played a fun game of tag at lunch.
made|m/a/d/e|My sister made a card for our teacher.
gave|g/a/v/e|The farmer gave the lambs some warm milk.
came|c/a/m/e|Our neighbour came over to see the new puppy.
side|s/i/d/e|We sat on one side of the hall.
life|l/i/f/e|A frog begins its life as a tiny egg.
eight|eigh/t|A spider has eight long legs.
weight|w/eigh/t|The vet checked the weight of our new puppy.
sleigh|s/l/eigh|The dogs pulled the sleigh across the deep snow.
neigh|n/eigh|We heard the horse neigh when it saw the hay.
weightless|w/eigh/t/less|Astronauts feel weightless as they float in space.
freight|f/r/eigh/t|The long freight train carried logs to the port.
eighty|eigh/t/y|Our nana will turn eighty this summer.
eighteen|eigh/t/ee/n|My big cousin is eighteen years old now.
neighbour|n/eigh/b/our|Our neighbour gave us a bag of fresh plums.
neighbourhood|n/eigh/b/our/h/oo/d|There is a lovely playground in our neighbourhood.
heavyweight|h/ea/v/y/w/eigh/t|The boxes were packed in strong, heavyweight cardboard.
lightweight|l/igh/t/w/eigh/t|A lightweight jacket is easy to carry on a tramp.
neighbourly|n/eigh/b/our/ly|It was very neighbourly of them to water our plants.
eighty-eight|eigh/t/y/-/eigh/t|A piano has eighty-eight black and white keys.
eighty-nine|eigh/t/y/-/n/i/n/e|The next number after eighty-eight is eighty-nine.
was|w/a/s|The sea was calm and blue this morning.
want|w/a/n/t|Do you want to help me feed the chickens?
tree|t/r/ee|We had our picnic under a big shady tree.
see|s/ee|From the hill we could see the whole town.
eat|ea/t|The rabbits like to eat fresh green leaves.
been|b/ee/n|Have you ever been to the zoo?
each|ea/ch|Our teacher gave a sticker to each of us.
sleep|s/l/ee/p|Kiwi usually sleep in their burrows during the day.
three|th/r/ee|We saw three seals resting on the rocks.
tea|t/ea|Grandad poured himself a hot cup of tea.
asleep|a/s/l/ee/p|The puppy fell asleep on my lap.
thief|th/ie/f|That cheeky seagull is a chip thief!
chief|ch/ie/f|The fire chief showed our class the big red truck.
field|f/ie/l/d|The sheep are grazing in the back field.
shield|sh/ie/l/d|A hat helps to shield your face from the sun.
piece|p/ie/ce|May I please have a piece of fruit?
brief|b/r/ie/f|We stopped for a brief rest on our walk.
belief|b/e/l/ie/f|It is my belief that everyone can learn to swim.
relief|r/e/l/ie/f|It was a relief to find our lost cat.
diesel|d/ie/s/e/l|The farmer filled the tractor with diesel.
priest|p/r/ie/s/t|The priest waved to our class as we walked past.
mischief|m/i/s/ch/ie/f|Our puppy gets into mischief when we are out.
mischievous|m/i/s/ch/ie/v/ous|The mischievous kitten unrolled all the wool.
battlefield|b/a/tt/le/f/ie/l/d|After the puppy played, our garden looked like a battlefield.
piecework|p/ie/ce/w/or/k|Fruit pickers on piecework are paid for each full bin.
relief worker|r/e/l/ie/f/ /w/or/k/er|A relief worker handed out blankets after the flood.
shield-bearer|sh/ie/l/d/-/b/ear/er|The shield-bearer carried our team's sports trophy in the parade.
road|r/oa/d|Look both ways before you cross the road.
boat|b/oa/t|We rowed the little boat across the calm lake.
toast|t/oa/s/t|I had honey on toast for breakfast.
show|sh/ow|Please show me how to tie that knot.
flow|f/l/ow|We watched the river flow gently under the bridge.
low|l/ow|The swing hangs low enough for my little brother.
snow|s/n/ow|Fresh snow covered the top of the mountain.
grow|g/r/ow|Sunflowers grow very tall in our summer garden.
own|ow/n|Each child has their own hook for a bag.
though|th/ough|We still had fun, even though it rained.
although|a/l/th/ough|We went for a walk, although it was chilly.
dough|d/ough|We rolled the dough flat to make biscuits.
doughnut|d/ough/n/u/t|He chose a cinnamon doughnut at the school fair.
sourdough|s/our/d/ough|Mum baked a crusty loaf of sourdough bread.
doughy|d/ough/y|The middle of the bun was still soft and doughy.
afterthought|a/f/t/er/th/ough/t|We added a cherry on top as an afterthought.
thorough|th/or/ough|Give your hands a thorough wash before baking.
thoroughly|th/or/ough/ly|Stir the mixture thoroughly before you pour it.
cue|c/ue|When you hear your cue, walk onto the stage.
continue|c/o/n/t/i/n/ue|We will continue our science project after lunch.
virtue|v/ir/t/ue|Our teacher says that patience is a great virtue.
venue|v/e/n/ue|The school hall is the venue for our concert.
avenue|a/v/e/n/ue|Tall trees grow along both sides of the avenue.
arguments|ar/g/u/ment/s|The writer gave two good arguments for planting more trees.
continuous|c/o/n/t/i/n/u/ous|We heard the continuous sound of rain on the roof.
rescues|r/e/s/c/ue/s|The clever farm dog often rescues stuck lambs.
statuesque|s/t/a/t/ue/s/que|The statuesque heron stood perfectly still in the pond.
tissue paper|t/i/ss/ue/ /p/a/p/er|We wrapped the gift in soft tissue paper.
car|c/ar|We washed the car on Saturday morning.
dark|d/ar/k|The sky grew dark before the rain began.
far|f/ar|The beach is not far from our house.
born|b/or/n|Three little lambs were born on the farm today.
for|f/or|This carrot is for the hungry rabbit.
or|or|Would you like an apple or a banana?
her|h/er|My sister packed her togs for swimming.
burn|b/ur/n|Wear sunscreen so that you do not burn.
turn|t/ur/n|It is your turn to feed the fish.
draw|d/r/aw|I like to draw pictures of native birds.
claw|c/l/aw|The crab held a shell in its big claw.
raw|r/aw|Carrots are sweet and crunchy when they are raw.
crawl|c/r/aw/l|The baby is learning to crawl across the floor.
dawn|d/aw/n|The birds began to sing at dawn.
yawn|y/aw/n|A big yawn told us the puppy was sleepy.
straw|s/t/r/aw|We put fresh straw in the hen house.
law|l/aw|It is the law to wear a seatbelt.
lawn|l/aw/n|Dad mowed the lawn before our picnic.
withdraw|w/i/th/d/r/aw|You can withdraw money from your savings at the bank.
withdraws|w/i/th/d/r/aw/s|The snail withdraws into its shell when you touch it.
jawbone|j/aw/b/o/n/e|The museum has a huge whale jawbone on display.
jigsaw|j/i/g/s/aw|We finished the big jigsaw on a rainy afternoon.
strawberry|s/t/r/aw/b/e/rr/y|I picked a ripe red strawberry from our garden.
sprawling|s/p/r/aw/l/ing|The sprawling pumpkin vine covered half of the garden.
raw material|r/aw/ /m/a/t/er/i/al|Wool is a raw material used to make jumpers.
fast|f/a/s/t|A cheetah can run very fast.
after|a/f/t/er|We can play outside after we tidy the room.
haul|h/au/l|The fishers began to haul the heavy net aboard.
launch|l/au/n/ch|We went to the river to watch the boat launch.
auction|au/c/tion|The school held an auction to raise money for books.
sauce|s/au/ce|I like tomato sauce on my sausage.
fault|f/au/l/t|It was nobody's fault that the rain came early.
haunt|h/au/n/t|The rocky pools are a favourite haunt of little crabs.
haunted|h/au/n/t/ed|We giggled through the pretend haunted house at the fair.
autumn|au/t/u/mn|Many leaves turn orange and fall in autumn.
August|Au/g/u/s/t|Our school has a science week in August.
author|au/th/or|The author of this book visited our class.
automatic|au/t/o/m/a/t/i/c|The shop has an automatic door that slides open.
autograph|au/t/o/g/r/a/ph|The netball player signed an autograph for my friend.
authentic|au/th/e/n/t/i/c|The museum showed an authentic letter from long ago.
exhaust|e/x/h/au/s/t|Running up the big hill can exhaust even fit people.
exhausting|e/x/h/au/s/t/ing|Digging the new garden was fun but exhausting.
authority|au/th/or/i/ty|The referee has the authority to stop the game.
pre-launch|pre/-/l/au/n/ch|The crew did their pre-launch checks on the rocket.
last|l/a/s/t|We caught the last bus home from town.
asked|a/s/k/ed|Our teacher asked us to line up quietly.
father|f/a/th/er|His father taught us how to fly a kite.
called|c/a/ll/ed|Mum called us inside for dinner.
colour|c/o/l/our|Green is my favourite colour.
use|u/s/e|You can use my ruler if you like.
million|m/i/ll/i/o/n|There are a million tiny grains of sand here.
task|t/a/s/k|Our first task was to water the seedlings.
step|s/t/e/p|Take one big step over the puddle.
level|l/e/v/e/l|Make sure the table is level before you paint.
vitamin|v/i/t/a/m/i/n|Oranges are full of a vitamin that helps keep us well.
multicolour|multi/c/o/l/our|She used a multicolour pen to draw a rainbow.
multimillion|multi/m/i/ll/i/o/n|The city built a multimillion dollar sports centre.
multitask|multi/t/a/s/k|It is hard to multitask when you are learning something new.
multistep|multi/s/t/e/p|We solved a multistep maths problem with a partner.
multilevel|multi/l/e/v/e/l|We parked the car in a multilevel building.
multivitamin|multi/v/i/t/a/m/i/n|The chemist sells a chewy multivitamin for children.
multiuse|multi/u/s/e|Our hall is a multiuse space for sport and music.
multicultural|multi/c/u/l/t/ur/al|We shared many foods at our multicultural festival.
multidimensional|multi/d/i/m/e/n/sion/al|A cube is a simple example of a multidimensional shape.
multi-paragraph|multi/-/p/a/r/a/g/r/a/ph|The seniors are writing a multi-paragraph report about whales.
multiplicity|multi/p/l/i/c/i/ty|The rock pool held a multiplicity of tiny creatures.
multi-layered|multi/-/l/ay/er/ed|Dad made a multi-layered cake for the birthday party.
walked|w/a/l/k/ed|We walked along the bush track to the waterfall.
final|f/i/n/a/l|Our team made it into the final of the tournament.
structured|s/t/r/u/c/ture/d|The teacher planned a structured lesson with clear steps.
marine|m/a/r/i/n/e|Dolphins and seals are marine animals.
merge|m/er/ge|The two small streams merge into one river.
group|g/r/ou/p|Our group made a model volcano.
title|t/i/t/le|Write the title at the top of your page.
urban|ur/b/a/n|Parks give people in urban areas a place to play.
semicircle|semi/c/ir/c/le|We sat in a semicircle around our teacher.
submarine|sub/m/a/r/i/n/e|The yellow submarine dived deep under the sea.
submerge|sub/m/er/ge|You need to submerge the whole sponge in the water.
subgroup|sub/g/r/ou/p|Each team split into a smaller subgroup to practise.
subtitle|sub/t/i/t/le|Under the main heading, she added a subtitle.
suburban|sub/ur/b/a/n|We live on a quiet suburban street.
semi-conscious|semi/-/c/o/n/sci/ous|Still semi-conscious from her nap, Nana blinked at the clock.
sub-zero|sub/-/z/er/o|Penguins in Antarctica can cope with sub-zero temperatures.
sub-element|sub/-/e/l/e/ment|Spelling is a sub-element of the writing lesson plan.
subconscious|sub/c/o/n/sci/ous|Your subconscious mind can keep working on a puzzle.
subcontract|sub/c/o/n/t/r/a/c/t|The builder may subcontract the painting to another company.
subdivided|sub/d/i/v/i/d/ed|The farmer subdivided the big paddock into smaller ones.
behave|b/e/h/a/v/e|Our dog knows how to behave around visitors.
lead|l/ea/d|You can lead the way to the library.
print|p/r/i/n/t|Please print your name neatly at the top.
view|v/iew|We had a lovely view of the harbour.
heat|h/ea/t|The heat from the sun dried our wet towels.
vent|v/e/n/t|Warm air came out of the vent near the floor.
historic|h/i/s/t/or/i/c|We visited a historic lighthouse on our school trip.
caution|c/au/tion|Walk with caution when the floor is wet.
mistake|mis/t/a/k/e|Everyone can learn something from a mistake.
misbehave|mis/b/e/h/a/v/e|Our puppy might misbehave if he gets too excited.
mislead|mis/l/ea/d|A wrong sign could mislead people on the track.
misprint|mis/p/r/i/n/t|We found a funny misprint in the school newsletter.
preheat|pre/h/ea/t|Remember to preheat the oven before you bake.
prevent|p/r/e/v/e/n/t|A good fence will prevent the sheep from escaping.
preschool|pre/s/ch/oo/l|My little brother goes to preschool on Mondays.
prehistoric|pre/h/i/s/t/or/i/c|The tuatara looks like a prehistoric creature.
precaution|pre/c/au/tion|We packed raincoats as a precaution.
misunderstanding|mis/un/d/er/s/t/a/n/d/ing|A quick chat cleared up our little misunderstanding.
misinterpret|mis/inter/p/r/e/t|It is easy to misinterpret a message without any context.
predetermined|pre/d/e/t/er/m/i/n/ed|The runners followed a predetermined route through the park.
unpredictable|un/pre/d/i/c/t/able|Spring weather can be very unpredictable.
pre-reading|pre/-/r/ea/d/ing|We did a pre-reading activity before opening the new book.
act|a/c/t|Our class will act out the story on Friday.
locate|l/o/c/a/t/e|Can you locate New Zealand on the globe?
state|s/t/a/t/e|Please state your idea in one clear sentence.
direct|d/i/r/e/c/t|A sign will direct you to the school office.
create|c/r/ea/t/e|We can create a poster about recycling.
invent|in/v/e/n/t|She wants to invent a robot that waters plants.
construct|c/o/n/s/t/r/u/c/t|We will construct a bridge out of ice block sticks.
collect|c/o/ll/e/c/t|We like to collect shells along the beach.
connect|c/o/nn/e/c/t|You need to connect the hose to the tap.
celebrate|c/e/l/e/b/r/a/t/e|Our family will celebrate Matariki with a shared meal.
action|a/c/tion|Each word in our song has its own action.
location|l/o/c/a/tion|The map shows the location of the library.
station|s/t/a/tion|We waited at the station for the train.
direction|d/i/r/e/c/tion|The ducks swam off in the other direction.
creation|c/r/ea/tion|The clay dragon was my sister's own creation.
invention|in/v/e/n/tion|The wheel was a very useful invention.
construction|c/o/n/s/t/r/u/c/tion|The construction of the new classroom took all winter.
collection|c/o/ll/e/c/tion|He has a large collection of smooth stones.
celebration|c/e/l/e/b/r/a/tion|The whole school joined the celebration on the field.
composition|c/o/m/p/o/s/i/tion|She played her own composition on the piano.
automatically|au/t/o/m/a/t/i/c/al/ly|The outside light comes on automatically at night.
communication|c/o/mm/u/n/i/c/a/tion|Good communication helps a team work well together.
presentation|p/r/e/s/e/n/t/a/tion|Our group gave a presentation about native birds.
divide|d/i/v/i/d/e|We can divide the oranges equally among the team.
explode|e/x/p/l/o/d/e|The popcorn kernels will explode into fluffy shapes when heated.
confuse|c/o/n/f/u/s/e|Two names that sound alike can confuse people.
revise|r/e/v/i/s/e|It helps to revise your writing before you share it.
extend|e/x/t/e/n/d|We will extend the garden to grow more vegetables.
tense|t/e/n/s/e|Change the verb to the past tense.
express|e/x/p/r/e/ss|You can express your feelings by painting a picture.
discuss|dis/c/u/ss|Let's discuss our plans for the class trip.
impress|i/m/p/r/e/ss|The juggler hoped to impress the crowd at the fair.
division|d/i/v/i/sion|We practised division by sharing counters into groups.
explosion|e/x/p/l/o/sion|There was an explosion of colour in the spring garden.
confusion|c/o/n/f/u/sion|There was some confusion about which bus to take.
decision|d/e/c/i/sion|Choosing a class pet was a big decision.
revision|r/e/v/i/sion|My story was much better after some revision.
extension|e/x/t/e/n/sion|The library is getting an extension with more room.
tension|t/e/n/sion|Pull the rope tight to keep the tension even.
expression|e/x/p/r/e/ss/ion|Read the poem aloud with lots of expression.
discussion|dis/c/u/ss/ion|We had a class discussion about caring for rivers.
impression|i/m/p/r/e/ss/ion|Your feet left an impression in the wet sand.
subdivision|sub/d/i/v/i/sion|New houses are going up in the subdivision.
television|t/e/l/e/v/i/sion|We watched the netball final on television.
exclusion|e/x/c/l/u/sion|The fence keeps possums out of the exclusion area.
permission|p/er/m/i/ss/ion|You need permission to go on the school trip.
percussion|p/er/c/u/ss/ion|I play the drums in the percussion group.
coming|c/o/m/ing|Are you coming to the park with us?
something|s/o/m/e/th/ing|There is something shiny under the table.
magic|m/a/g/i/c|The wizard in the story used magic to fly.
music|m/u/s/i/c|We listened to calm music while we painted.
politics|p/o/l/i/t/i/c/s|Grown-ups often talk about politics before an election.
clinic|c/l/i/n/i/c|We took our puppy to the vet clinic.
technical|t/e/ch/n/i/c/al|A technical problem stopped the video from playing.
optic|o/p/t/i/c|Fast internet can travel along a thin optic fibre.
beauty|b/eau/t/y|We stopped to enjoy the beauty of the mountains.
mathematics|m/a/th/e/m/a/t/i/c/s|We use mathematics to measure things and count money.
physics|ph/y/s/i/c/s|In physics, we learn how forces make things move.
magician|m/a/g/i/cian|The magician pulled a soft toy rabbit from a hat.
musician|m/u/s/i/cian|The musician played a cheerful tune on her guitar.
politician|p/o/l/i/t/i/cian|A politician visited our school to talk about her job.
clinician|c/l/i/n/i/cian|The clinician at the health centre checked my hearing.
technician|t/e/ch/n/i/cian|A technician came to fix the school computers.
optician|o/p/t/i/cian|The optician helped Grandma choose new glasses.
beautician|b/eau/t/i/cian|The beautician opened her shop early on Friday.
mathematician|m/a/th/e/m/a/t/i/cian|A mathematician enjoys solving tricky number puzzles.
physicist|ph/y/s/i/c/i/s/t|A physicist studies things like light, sound and energy.
statistical|s/t/a/t/i/s/t/i/c/al|The scientists made a statistical study of the bird counts.
electrical|e/l/e/c/t/r/i/c/al|Keep water away from electrical cords and plugs.
paediatric|p/ae/d/i/a/t/r/i/c|She is a nurse on the paediatric ward.
academician|a/c/a/d/e/m/i/cian|The academician gave a talk about her years of research.
theoretician|th/e/o/r/e/t/i/cian|A theoretician thinks up ideas that others can test.
sometimes|s/o/m/e/t/i/m/e/s|We sometimes have lunch outside under the trees.
didn't|d/i/d/n/'/t|We didn't forget to water the plants.
wasn't|w/a/s/n/'/t|The pool wasn't open early in the morning.
isn't|i/s/n/'/t|This isn't the way to the hall.
haven't|h/a/v/e/n/'/t|I haven't finished my drawing yet.
can't|c/a/n/'/t|We can't play outside until the rain stops.
don't|d/o/n/'/t|Please don't pick the flowers in the park.
I'm|I/'/m|Today I'm helping to feed the class fish.
he'll|h/e/'/ll|My brother says he'll help me build a hut.
couldn't|c/oul/d/n/'/t|We couldn't see the hills through the thick fog.
might've|m/igh/t/'/v/e|I might've left my jumper on the bus.
must've|m/u/s/t/'/v/e|The hens must've laid these eggs this morning.
who've|wh/o/'/v/e|The children who've finished may choose a book.
we'd|w/e/'/d|If it were sunny, we'd go for a swim.
paediatrician|p/ae/d/i/a/t/r/i/cian|The paediatrician checked how well the baby was growing.
woman|w/o/m/a/n|A kind woman showed us the way to the museum.
child|ch/i/l/d|Every child in the class planted a seed.
hero|h/er/o|The firefighter was a hero to our family.
king|k/i/ng|The king in the story lived in a stone castle.
dog's|d/o/g/'/s|My pet dog's blanket is in the washing machine.
boy's|b/oy/'/s|One boy's lunch box was left on the seat.
girl's|g/ir/l/'/s|That girl's painting of a whale won a prize.
man's|m/a/n/'/s|That man's garden is full of roses.
woman's|w/o/m/a/n/'/s|That woman's van is parked outside the shop.
cat's|c/a/t/'/s|Our cat's bed is next to the heater.
bird's|b/ir/d/'/s|A little bird's feather floated down to the path.
child's|ch/i/l/d/'/s|Each child's name is written above a coat hook.
hero's|h/er/o/'/s|In the story, the hero's horse was very fast.
king's|k/i/ng/'/s|The king's crown sparkled with red and green jewels.
princess's|p/r/i/n/c/e/ss/'/s|One princess's pony liked to nibble her ribbons.
boss's|b/o/ss/'/s|Mum parked her bike beside her boss's car.
baby's|b/a/b/y/'/s|The baby's bottle is warming on the bench.
lady's|l/a/d/y/'/s|We picked up the kind lady's scarf for her.
teacher's|t/ea/ch/er/'/s|I put my book on the teacher's desk.
doctor's|d/o/c/t/or/'/s|We read books while we waited at the doctor's office.
country's|c/ou/n/t/r/y/'/s|The kiwi is one of our country's special birds.
family's|f/a/m/i/ly/'/s|My family's favourite holiday is camping by the lake.
dogs|d/o/g/s|Three dogs ran across the sand together.
boys|b/oy/s|The two boys are building a hut.
girls|g/ir/l/s|Six girls joined the hockey team this year.
teachers|t/ea/ch/er/s|All the teachers joined in the sack race.
babies|b/a/b/ie/s|The two babies smiled and waved at each other.
birds|b/ir/d/s|Many birds come to feed in our garden.
cats|c/a/t/s|Our two cats like to sleep in the sun.
sisters|s/i/s/t/er/s|My two sisters play in the same netball team.
schools|s/ch/oo/l/s|Five schools came to the swimming sports.
books|b/oo/k/s|We carried a pile of books to the library.
dogs'|d/o/g/s/'|Both dogs' bowls were empty after dinner.
boys'|b/oy/s/'|All three boys' bags were lined up outside.
girls'|g/ir/l/s/'|The four girls' bikes were parked in a row.
teachers'|t/ea/ch/er/s/'|All of the teachers' cars are behind the hall.
babies'|b/a/b/ie/s/'|Both babies' hats were knitted by their nana.
birds'|b/ir/d/s/'|In spring, many birds' nests are hidden in these trees.
cats'|c/a/t/s/'|Both cats' beds are beside the heater.
sisters'|s/i/s/t/er/s/'|My two sisters' room is painted yellow.
schools'|s/ch/oo/l/s/'|All five schools' teams met at the sports ground.
books'|b/oo/k/s/'|All the books' covers were wrapped in clear plastic.
princesses'|p/r/i/n/c/e/ss/es/'|Both princesses' ponies wore blue ribbons in the story.
bosses'|b/o/ss/es/'|Mum and Dad told us both their bosses' names.
ladies'|l/a/d/ie/s/'|The two ladies' gardens are side by side.
countries'|c/ou/n/t/r/ie/s/'|Both countries' flags were flying at the netball game.
families'|f/a/m/i/l/ie/s/'|Many families' tents were set up at the camp.
children's|ch/i/l/d/r/e/n/'/s|The children's paintings cover the classroom wall.
men's|m/e/n/'/s|Our uncle plays in the men's hockey team.
women's|w/o/m/e/n/'/s|We cheered for the women's rugby team.
lazy|l/a/z/y|The lazy cat slept all afternoon.
laziness|l/a/z/i/ness|It was pure laziness that left my bed unmade.
heaviest|h/ea/v/i/e/s/t|This pumpkin is the heaviest one in the garden.
tried|t/r/ie/d|She tried a new fruit at the market.
dried|d/r/ie/d|The washing dried quickly in the sunshine.
relied|r/e/l/ie/d|The farmer relied on his dog to move the sheep.
happiness|h/a/pp/i/ness|Playing with friends can bring a lot of happiness.
lazily|l/a/z/i/ly|The seal stretched lazily on the warm rock.
dryly|d/r/y/ly|Dad said dryly, "Lovely day," as the rain poured down.
do|d/o|What would you like to do after school?
doing|d/o/ing|What are you doing with that cardboard box?
play|p/l/ay|Let's play a game on the field.
enjoy|e/n/j/oy|I really enjoy reading books about sharks.
pay|p/ay|We need to pay for the tickets at the gate.
delay|d/e/l/ay|Heavy rain might delay the start of the race.
playful|p/l/ay/ful|The playful puppy chased its own tail.
enjoyment|e/n/j/oy/ment|Our garden gives the whole family a lot of enjoyment.
buyer|b/uy/er|The farmer found a buyer for the spare hay.
paying|p/ay/ing|Mum is paying for our swimming lessons.
delayed|d/e/l/ay/ed|Our bus was delayed by the heavy traffic.
trying|t/r/y/ing|I am trying to learn a new song.
playing|p/l/ay/ing|The kittens are playing with a ball of wool.
enjoying|e/n/j/oy/ing|We are enjoying our holiday by the sea.
buying|b/uy/ing|Dad is buying seeds for the vegetable garden.
greyest|g/r/ey/e/s/t|It was the greyest day of the whole winter.
copycat|c/o/p/y/c/a/t|My little brother is a copycat who does what I do.
carrying|c/a/rr/y/ing|She is carrying a basket of apples.
queue|qu/eue|We stood in a queue to buy ice blocks.
minor|m/i/n/or|We only had to make one minor change to the plan.
miner|m/i/n/er|The miner wore a helmet with a bright lamp.
ewe|ewe|The ewe fed her two lambs in the paddock.
serial|s/er/i/a/l|Each new bike has a serial number stamped underneath.
cereal|c/er/ea/l|I poured cold milk over my cereal at breakfast.
steel|s/t/ee/l|The new bridge is made from very strong steel.
steal|s/t/ea/l|Watch out that the seagulls don't steal your chips.
hole|h/o/l/e|The rabbit dug a deep hole in the garden.
whole|wh/o/l/e|I read the whole book in one day.
check|ch/e/ck|Please check your spelling before you hand it in.
cheque|ch/e/que|Nana wrote a cheque to pay for the new fence.
queueing|qu/eue/ing|People were queueing outside the shop for ice cream.
coalminer|c/oa/l/m/i/n/er|Our neighbour used to work underground as a coalminer.
steelworks|s/t/ee/l/w/or/k/s|The huge steelworks makes metal for bridges and roofs.
wholehearted|wh/o/l/e/h/ear/t/ed|We gave our netball team our wholehearted support.
blank cheque|b/l/a/nk/ /ch/e/que|Never give anyone a blank cheque with no amount written.
of|o/f|Would you like a glass of cold water?
stationary|s/t/a/tion/ar/y|The bus stayed stationary while the ducks crossed the road.
stationery|s/t/a/tion/er/y|We bought pencils, rulers and other stationery for school.
principal|p/r/i/n/c/i/p/a/l|Our school principal read us a story at assembly.
principle|p/r/i/n/c/i/p/le|Sharing fairly is an important principle in our class.
guest|g/u/e/s/t|We made up a bed for our overnight guest.
guessed|g/u/e/ss/ed|I did not know the answer, so I guessed.
weather forecast|w/ea/th/er/ /f/ore/c/a/s/t|The weather forecast says it will rain this afternoon.
blackboard|b/l/a/ck/b/oar/d|The teacher drew a chalk whale on the blackboard.
unprincipled|un/p/r/i/n/c/i/p/le/d|It would be unprincipled to cheat in the running race.
unallowed|un/a/ll/ow/ed|Running in the library is unallowed at our school.
over|o/v/er|The ball flew over the fence into our yard.
player|p/l/ay/er|Every player on our team gets a turn.
only|o/n/ly|There is only one biscuit left in the tin.
photo|ph/o/t/o|Dad took a photo of us at the beach.
graph|g/r/a/ph|We drew a graph to show our favourite fruit.
phone|ph/o/n/e|Mum used her phone to call the vet.
gram|g/r/a/m|A small paper clip weighs about one gram.
scope|s/c/o/p/e|We looked through the scope to watch the distant birds.
photos|ph/o/t/o/s|Our teacher showed us lots of photos from camp.
graphs|g/r/a/ph/s|We made bar graphs about the pets we have.
photograph|ph/o/t/o/g/r/a/ph|An old photograph of our school hangs in the hall.
biography|b/i/o/g/r/a/ph/y|I read a biography about a famous mountain climber.
telephone|t/e/l/e/ph/o/n/e|The office telephone rang while we were signing in.
telegram|t/e/l/e/g/r/a/m|Long ago, a telegram brought news very quickly.
telescope|t/e/l/e/s/c/o/p/e|We looked at the moon through a telescope.
photography|ph/o/t/o/g/r/a/ph/y|My aunt takes lovely bird pictures in her photography class.
graphics|g/r/a/ph/i/c/s|The new computer game has bright and colourful graphics.
biographical|b/i/o/g/r/a/ph/i/cal|We wrote a short biographical piece about our grandparents.
automated|au/t/o/m/a/t/ed|The automated doors slid open as we walked up.
autographed|au/t/o/g/r/a/ph/ed|The netball captain gave me an autographed poster.
telecommunications|tele/c/o/mm/u/n/i/ca/tions|She studied telecommunications to learn how phone networks work.
microscopic|micro/s/c/o/p/i/c|Pond water is full of microscopic living things.
graphic artist|g/r/a/ph/i/c/ /ar/t/i/s/t|A graphic artist designed the new logo for our school.
port|p/or/t|The big ship sailed into port early this morning.
report|re/p/or/t|I wrote a report about penguins for science.
export|e/x/p/or/t|New Zealand farmers export lots of apples to other countries.
import|i/m/p/or/t|Some shops import bananas from countries with warmer weather.
expect|e/x/p/e/c/t|We expect the weather to be warm on Friday.
erupt|e/r/u/p/t|Our model volcano will erupt when we add vinegar.
tractor|t/r/a/c/t/or|The farmer drove a red tractor across the paddock.
extract|e/x/t/r/a/c/t|You can extract juice from an orange by squeezing it.
transport|trans/p/or/t|Buses and trains are a good way to transport people.
inspect|in/s/p/e/c/t|We used a hand lens to inspect the leaf.
respect|re/s/p/e/c/t|We show respect by listening when others are speaking.
spectacle|s/p/e/c/t/a/c/le|The fireworks over the harbour were a wonderful spectacle.
rupture|r/u/p/ture|Too much water pressure can rupture an old garden hose.
attract|a/tt/r/a/c/t|Bright flowers attract bees to our garden.
distract|dis/t/r/a/c/t|Please don't distract me while I am counting.
inspection|in/s/p/e/c/tion|The bikes had a safety inspection before the school ride.
disrespectful|dis/re/s/p/e/c/t/ful|It is disrespectful to talk while someone else is speaking.
interruption|inter/r/u/p/tion|We finished our quiet reading without a single interruption.
subtraction|sub/t/r/a/c/tion|We practised subtraction with counters during maths.
attractive|a/tt/r/a/c/t/i/ve|The bright poster made our cake stall look more attractive.
distraction|dis/t/r/a/c/tion|The noisy lawnmower was a distraction during our test.
comfort|c/o/m/f/or/t|A warm blanket can bring comfort on a cold night.
system|s/y/s/t/e/m|Our class has a system for sharing out the jobs.
depend|de/p/e/n/d|Young plants depend on sunshine and water to grow.
equal|e/qu/a/l|Cut the pizza into four equal pieces.
active|a/c/t/i/ve|Playing outside is a fun way to stay active.
clear|c/l/ear|The water was so clear that we saw fish.
comfortably|c/o/m/f/or/t/ab/ly|All five of us fitted comfortably on the big couch.
systematically|s/y/s/t/e/m/a/t/i/cal/ly|We searched the shelves systematically to find the lost book.
independent|in/de/p/e/n/d/e/n/t|My little brother is more independent now he can dress.
equally|e/qu/a/ll/y|We shared the strawberries equally between the three of us.
actively|a/c/t/i/ve/ly|Everyone was actively helping to tidy up the beach.
directional|d/i/r/e/c/tion/a/l|Follow the directional arrows to find the school hall.
clearly|c/l/ear/ly|Please speak clearly so the back row can hear.
systemic|s/y/s/t/e/m/i/c|The problem was systemic, so the whole plan needed changing.
independence|in/de/p/e/n/d/e/n/ce|Learning to cook gave my sister more independence.
uncomfortable|un/c/o/m/f/or/t/able|These new shoes feel stiff and uncomfortable.
knit|kn/i/t|Nana is going to knit me a warm red scarf.
knee|kn/ee|I strapped a pad on each knee before skating.
wrap|wr/a/p|Please help me wrap the present in bright paper.
write|wr/i/t/e|Please write your name at the top of the page.
wrist|wr/i/s/t|She wore a woven band around her wrist.
wrong|wr/o/ng|I put my shoes on the wrong feet.
honest|h/o/n/e/s/t|Thank you for being honest about the spilt paint.
ghost|gh/o/s/t|My cousin dressed up as a friendly ghost.
gnaw|gn/aw|The puppy likes to gnaw on its rubber toy.
gnat|gn/a/t|A tiny gnat buzzed around the fruit bowl.
gnome|gn/o/m/e|A little garden gnome sits beside our letterbox.
knead|kn/ea/d|Dad showed me how to knead the bread dough.
knack|kn/a/ck|My sister has a knack for growing tomatoes.
wreck|wr/e/ck|Please be careful not to wreck my sandcastle.
wrestle|wr/e/s/t/le|The two puppies love to wrestle on the lawn.
wrinkle|wr/i/n/k/le|Smooth out every wrinkle in the tablecloth before dinner.
anchor|a/n/ch/or|The sailor dropped the anchor near the sandy beach.
wrecking ball|wr/e/ck/ing/ /b/a/ll|A huge wrecking ball knocked down the old building.
wrestled|wr/e/s/t/le/d|I wrestled with the tent until it finally stood up.
wrinkle-free|wr/i/n/k/le/-/f/r/ee|Hang your shirt up neatly to keep it wrinkle-free.
gnawing|gn/aw/ing|We found our rabbit gnawing on a fresh carrot.
knee-deep|kn/ee/-/d/ee/p|We stood knee-deep in the cool, clear river.
marae|m/a/r/a/e|Our class was warmly welcomed onto the marae.
pepeha|p/e/p/e/h/a|I named my mountain and river in my pepeha.
maunga|m/a/u/ng/a|The snow on the maunga sparkled in the sunshine.
awa|a/w/a|We saw ducks swimming on the awa near school.
iwi|i/w/i|My friend told us which iwi her family belongs to.
hapū|h/a/p/ū|Members of the hapū gathered to plant native trees.
mihi|m/i/h/i|He stood up and gave a mihi to the visitors.
waka|w/a/k/a|The paddlers moved the waka quickly across the harbour.
whānau|wh/ā/n/a/u|Our whole whānau enjoyed a picnic at the beach.
kete|k/e/t/e|She wove a flax kete to carry the vegetables.
whakapapa|wh/a/k/a/p/a/p/a|Koro taught us about our whakapapa and our ancestors.
tūrangawaewae|t/ū/r/a/ng/a/w/a/e/w/a/e|Our marae is my tūrangawaewae, the place where I belong.
whanaungatanga|wh/a/n/a/u/ng/a/t/a/ng/a|Working and sharing kai together helped build whanaungatanga.
kupu|k/u/p/u|We learned a new kupu in te reo today.
reo|r/e/o|Our class sings and speaks in te reo every morning.
mātauranga|m/ā/t/a/u/r/a/ng/a|The kuia shared her mātauranga about native plants.
very|v/er/y|The puppy was very happy to see us.
never|n/e/v/er|I have never seen a kiwi in the bush.
believe|be/l/ie/v/e|I believe our team can do well on Saturday.
every|e/v/er/y|We feed the hens every morning before school.
lamb|l/a/mb|The little lamb followed its mother across the paddock.
comb|c/o/mb|I used a comb to tidy my hair.
knight|kn/igh/t|The brave knight rode a white horse to the castle.
thumb|th/u/mb|I gave a thumb up to show I was ready.
knowledge|kn/ow/l/e/dge|Reading lots of books can grow your knowledge.
wrestler|wr/e/s/t/l/er|The young wrestler practised on a soft mat after school.
crumbed|c/r/u/mb/ed|We had crumbed fish and salad for tea.
knighthood|kn/igh/t/h/oo/d|The famous mountaineer was given a knighthood.
wretched|wr/e/tch/ed|The wretched weather meant we could not go outside.
gnashing|gn/a/sh/ing|The toy crocodile was gnashing its plastic teeth.
scene|sc/e/n/e|The last scene of our play made everyone laugh.
scent|sc/e/n/t|The sweet scent of roses filled the garden.
science|sc/i/e/n/ce|We grew crystals in science this week.
scissors|sc/i/ss/or/s|Use the scissors to cut along the dotted line.
scenery|sc/e/n/er/y|We painted mountains and trees as scenery for our play.
fascinate|f/a/sc/i/n/a/t/e|Octopuses fascinate me because they can change colour.
phantom|ph/a/n/t/o/m|We made a spooky phantom costume from an old sheet.
dolphin|d/o/l/ph/i/n|A dolphin leapt out of the water beside our boat.
rough|r/ough|The bark of the old tree felt rough.
tough|t/ough|These boots are made of tough leather for tramping.
scientific|sc/i/e/n/t/i/f/i/c|We did a scientific test to see which paper floats.
scenic|sc/e/n/i/c|We took the scenic road around the lake.
paragraph|p/ar/a/g/r/a/ph|Start a new paragraph when you write about something else.
atmosphere|a/t/m/o/s/ph/ere|The atmosphere is the layer of air around our planet.
coughing|c/ough/ing|The dust on the shelf started me coughing.
cough|c/ough|A warm lemon drink may help soothe a cough.
bough|b/ough|We hung a swing from a strong bough of the tree.
plough|p/l/ough|The farmer used a plough to turn over the soil.
sought|s/ough/t|The hikers sought shelter in a hut when it rained.
brought|b/r/ough/t|My friend brought a ball to play with at lunchtime.
thoroughbred|th/or/ough/b/r/e/d|The thoroughbred horse galloped swiftly around the paddock.
overthought|o/v/er/th/ough/t|I overthought the easy question and got muddled.
furlough|f/ur/l/ough|The sailor came home on furlough to visit family.
enough|e/n/ough|We have enough chairs for everyone to sit down.
weigh|w/eigh|We need to weigh the flour before we start baking.
caught|c/augh/t|I caught the ball with both hands.
taught|t/augh/t|My uncle taught me how to bait a fishing line.
eighth|eigh/th|My birthday is on the eighth of May.
naughty|n/augh/t/y|The naughty goat ate the washing off the line.
daughter|d/augh/t/er|The farmer and his daughter fed the calves together.
slaughter|s/l/augh/t/er|We hope the other team won't slaughter us at netball.
freighter|f/r/eigh/t/er|A huge freighter carried containers into the harbour.
straighten|s/t/r/aigh/t/en|Please straighten the chairs before you leave the room.
slaughterhouse|s/l/augh/t/er/h/ou/se|Our town's old slaughterhouse is now an art studio.
straight|s/t/r/aigh/t|Use your ruler to draw a straight line.
fair|f/air|It is fair that we all take turns.
pair|p/air|I found a clean pair of socks in the drawer.
bare|b/are|The tree looked bare after its leaves fell in winter.
bear|b/ear|We read about a brown bear that catches fish.
pear|p/ear|I packed a juicy pear in my lunch box.
repair|re/p/air|Dad will repair the hole in the fence.
despair|de/s/p/air|Don't despair if your first try does not work.
compare|c/o/m/p/are|We will compare the two leaves to see how they differ.
prepare|pre/p/are|We helped prepare a salad for the shared lunch.
declare|de/c/l/are|The judges will declare the winner after the last race.
nightmare|n/igh/t/m/are|Packing for camp without a list would be a nightmare.
wear|w/ear|You should wear a sunhat when you play outside.
swear|s/w/ear|I swear that I fed the cat this morning.
repairable|re/p/air/able|Luckily, the torn kite was still repairable.
comparison|c/o/m/p/ar/i/son|A comparison of the two maps shows what has changed.
declaration|de/c/l/a/r/a/tion|She made a declaration that she loved broccoli.
unbearable|un/b/ear/able|The heat in the car was almost unbearable.
unaware|un/a/w/are|The cat was unaware that we were watching it.
above|a/b/o/ve|A hawk circled high above the paddock.
seven|s/e/v/e/n|There are seven days in one week.
confident|c/o/n/f/i/d/e/n/t|I feel confident about swimming a whole length now.
hospital|h/o/s/p/i/t/a/l|The nurse at the hospital was kind to Nana.
general|g/e/n/er/a/l|The quiz had questions on maths and general facts.
memory|m/e/m/or/y|My favourite memory of summer is swimming at the lake.
family|f/a/m/i/ly|Our family likes to play cards on rainy days.
animal|a/n/i/m/a/l|My favourite animal at the zoo is the red panda.
confidential|c/o/n/f/i/d/e/n/tial|The surprise party plan is confidential, so please stay quiet.
hospitality|h/o/s/p/i/t/a/l/i/ty|We thanked our hosts for their warm hospitality.
memorable|m/e/m/or/able|Our trip to the snow was a memorable day.
definition|de/f/i/n/i/tion|Look up the definition of the word in your dictionary.
astronomy|a/s/t/r/o/n/o/my|In astronomy we learn about stars and planets.
circuit|c/ir/c/ui/t|We built a circuit to make the little bulb glow.
cylinder|c/y/l/i/n/d/er|A tin of peaches is shaped like a cylinder.
emergency|e/m/er/g/e/n/cy|In an emergency, stay calm and tell a grown-up.
generator|g/e/n/er/a/t/or|The generator gave us power when the lights went out.
agency|a/g/e/n/cy|Mum booked our holiday through a travel agency.
genius|g/e/n/i/us|You are a genius for solving that tricky puzzle.
gigantic|g/i/g/a/n/t/i/c|A gigantic pumpkin grew in our vegetable garden.
circulatory|c/ir/c/u/l/a/t/or/y|Your heart is part of the circulatory system.
cylindrical|c/y/l/i/n/d/r/i/cal|The farmer stored water in a large cylindrical tank.
genealogy|g/e/n/ea/l/o/g/y|Aunty studies genealogy to learn about our family tree.
generalisation|g/e/n/er/a/l/is/a/tion|Saying all dogs love water is a generalisation.
half|h/a/l/f|I gave my friend half of my sandwich.
calf|c/a/l/f|The newborn calf stood up on wobbly legs.
leaf|l/ea/f|A green caterpillar sat on the leaf.
knife|kn/i/f/e|Use a butter knife to spread the jam.
wife|w/i/f/e|The farmer and his wife planted a new orchard.
halves|h/a/l/ve/s|Cut both oranges into halves for the team.
calves|c/a/l/ve/s|The young calves drank milk in the paddock.
leaves|l/ea/ve/s|The autumn leaves crunched under our shoes.
lives|l/i/ve/s|People say that a cat has nine lives.
knives|kn/i/ve/s|Please set the table with forks and knives.
wives|w/i/ve/s|The husbands and wives danced together at the party.
wolves|w/o/l/ve/s|We learned that wolves howl to call each other.
shelves|sh/e/l/ve/s|We stacked the library books neatly on the shelves.
thieves|th/ie/ve/s|Those cheeky seagulls are thieves when we eat chips.
bookshelves|b/oo/k/sh/e/l/ve/s|Grandad built two wooden bookshelves for my room.
werewolves|w/ere/w/o/l/ve/s|We read a funny story about friendly werewolves.
lifeboat|l/i/f/e/b/oa/t|The crew practised lowering the lifeboat into the water.
lifespan|l/i/f/e/s/p/a/n|A tortoise has a very long lifespan.
halfway|h/a/l/f/w/ay|We stopped for a drink halfway up the hill.
unit|u/n/i/t|A metre is a unit we use to measure length.
bicycle|bi/c/y/c/le|I ride my bicycle to school on sunny days.
triangle|t/r/i/a/ng/le|A triangle has three sides and three corners.
decade|d/e/c/a/d/e|Our school garden has been growing for a decade.
uniform|u/n/i/f/or/m|I hung my school uniform up to dry.
unicorn|u/n/i/c/or/n|My sister drew a purple unicorn with a golden horn.
bilingual|bi/l/i/ng/u/a/l|Our bilingual teacher speaks te reo Māori and English.
bisect|bi/s/e/c/t|Draw a line to bisect the square into equal parts.
tricycle|t/r/i/c/y/c/le|The toddler pedalled a little red tricycle around the deck.
triathlon|t/r/i/a/th/l/o/n|She will swim, bike and run in the triathlon.
decathlon|d/e/c/a/th/l/o/n|An athlete competes in ten events in a decathlon.
century|c/e/n/t/u/r/y|A century is the same as one hundred years.
unidirectional|u/n/i/d/i/r/e/c/tion/al|Traffic on a one-way street is unidirectional.
bicentennial|bi/c/e/n/t/e/nn/i/a/l|The town held a bicentennial party after two hundred years.
triangulation|tri/a/ng/u/l/a/tion|The surveyor used triangulation to measure the distant hill.
decimate|d/e/c/i/m/a/t/e|Hungry caterpillars can decimate a whole row of cabbages.
centimetre|c/e/n/t/i/m/e/t/r/e|The seedling grew one more centimetre this week.
payment|p/ay/ment|The shop accepted our payment for the bread.
movement|m/o/ve/ment|We saw a small movement in the long grass.
heroism|h/er/o/i/s/m|The firefighter's heroism helped to save the farm animals.
biology|b/i/o/l/o/g/y|In biology we study plants, animals and other living things.
geology|g/e/o/l/o/g/y|My uncle studies geology because he loves rocks.
archaeology|ar/ch/ae/o/l/o/g/y|In archaeology, people dig carefully to learn about the past.
patriotism|p/a/t/r/i/o/t/i/s/m|Waving the flag at the games showed our patriotism.
accomplishment|a/cc/o/m/p/l/i/sh/ment|Swimming your first length is a great accomplishment.
famous|f/a/m/ous|The kiwi is a famous bird from New Zealand.
joyful|j/oy/ful|The children sang a joyful song at assembly.
musical|m/u/s/i/cal|The drum is my favourite musical instrument.
sensible|s/e/n/s/ible|Taking a raincoat on the walk was a sensible idea.
flexible|f/l/e/x/ible|A flexible ruler can bend without breaking.
dangerous|d/a/n/g/er/ous|It is dangerous to swim where there are strong currents.
tropical|t/r/o/p/i/cal|Bright fish swim in the warm tropical sea.
artistic|ar/t/i/s/t/i/c|My artistic friend paints wonderful pictures of birds.
carefully|c/are/ful/ly|Carry the eggs carefully so that they don't break.
irresponsible|i/rr/e/s/p/o/n/s/ible|It is irresponsible to leave the farm gate open.
incredulous|in/c/r/e/d/u/l/ous|Dad looked incredulous when the cat opened the door.
environmental|en/v/i/r/o/n/ment/al|Our class started an environmental project to protect the stream.
enthusiastic|en/th/u/s/i/a/s/t/i/c|The crowd gave an enthusiastic cheer for the runners.
forgetting|f/or/g/e/tt/ing|I keep forgetting to bring my library book back.
referring|re/f/e/rr/ing|The teacher was referring to the chart on the wall.
preferred|pre/f/e/rr/ed|I would have preferred the green paint for our fence.
beginner|be/g/i/nn/er|Every swimmer starts out as a beginner.
committed|c/o/mm/i/tt/ed|Our team is committed to practising twice a week.
admitted|a/d/m/i/tt/ed|My brother admitted that he ate the last muffin.
rebelled|re/b/e/ll/ed|The class rebelled against having the same game every day.
compelling|c/o/m/p/e/ll/ing|She gave a compelling speech about saving our native birds.
uncommitted|un/c/o/mm/i/tt/ed|He was still uncommitted about which sport to play.
retransmitting|re/trans/m/i/tt/ing|The radio tower is retransmitting the weather report to farmers.
propelling|p/r/o/p/e/ll/ing|The paddles were propelling our kayak across the lake.
riding|r/i/d/ing|My sister is learning about horse riding.
using|u/s/ing|We are using recycled boxes to build a robot.
hoping|h/o/p/ing|I am hoping for sunshine on sports day.
navigating|n/a/v/i/g/a/t/ing|We took turns navigating with a map on the tramp.
creating|c/r/e/a/t/ing|Our class is creating a mural for the library.
guidance|g/u/i/d/a/n/ce|With some guidance from Dad, I built a birdhouse.
irreplaceable|i/rr/e/p/l/a/ce/able|Grandma's old family photo album is irreplaceable.
unbelievable|un/be/l/ie/v/able|The view from the top of the hill was unbelievable.
reorganising|re/or/g/a/n/is/ing|We spent the afternoon reorganising the sports shed.
investigating|in/v/e/s/t/i/g/a/t/ing|The scientists are investigating why the river water looks cloudy.
cried|c/r/ie/d|The baby cried until someone found her soft toy.
miserably|m/i/s/er/ab/ly|The wet puppy sat miserably beside the back door.
reliable|re/l/i/able|Our old car is very reliable on long trips.
replied|re/p/l/ie/d|I asked a question and the teacher replied kindly.
worried|w/o/rr/ie/d|I was worried that we would miss the bus.
satisfies|s/a/t/i/s/f/ie/s|A cold drink of water satisfies me after running.
multiplying|multi/p/l/y/ing|We are learning about multiplying numbers by ten.
unreliable|un/re/l/i/able|The old torch is unreliable and sometimes goes out.
dissatisfied|dis/s/a/t/i/s/f/ie/d|The customer was dissatisfied with the broken chair.
heaviness|h/ea/v/i/ness|The heaviness of the wet towels surprised me.
multiplication|multi/p/l/i/ca/tion|We practised our multiplication facts before lunch.
camel|c/a/m/e/l|A camel can go a long time without water.
metal|m/e/t/a/l|This spoon is made of shiny metal.
fossil|f/o/ss/i/l|We found a shell fossil in the old rock.
model|m/o/d/e/l|I built a model of a waka from cardboard.
label|l/a/b/e/l|Stick a name label on your lunch box.
capital|c/a/p/i/t/a/l|Wellington is the capital city of New Zealand.
council|c/ou/n/c/i/l|The city council is building a new skate park.
metaphorical|m/e/t/a/ph/or/i/cal|Calling the classroom a zoo is just metaphorical.
counsellor|c/ou/n/s/e/ll/or|The school counsellor helped me talk about my worries.
geography|g/e/o/g/r/a/ph/y|In geography we learn about mountains, rivers and countries.
microscope|micro/s/c/o/p/e|We looked at a tiny seed under the microscope.
telecommunication|tele/c/o/mm/u/n/i/ca/tion|A mobile phone tower is used for telecommunication.
geothermal|g/e/o/th/er/m/a/l|Steam rises from the geothermal pools in Rotorua.
biodiversity|bi/o/d/i/v/er/s/i/ty|Planting many kinds of native trees helps biodiversity.
form|f/or/m|Please fill in the form for the school trip.
sight|s/igh/t|The leaping whales were an amazing sight.
inspector|in/s/p/e/c/t/or|The safety inspector checked every swing at the playground.
structure|s/t/r/u/c/ture|The climbing frame is a strong wooden structure.
transform|trans/f/or/m|A coat of paint can transform an old fence.
visible|v/i/s/ible|The mountain was clearly visible from our classroom window.
vision|v/i/sion|Wearing glasses has helped my vision a lot.
portable|p/or/t/able|We took a portable table to the beach.
retrospective|re/t/r/o/s/p/e/c/tive|The art gallery held a retrospective of the painter's work.
infrastructure|in/f/r/a/s/t/r/u/c/ture|Roads, pipes and bridges are part of a city's infrastructure.
transportation|trans/p/or/t/a/tion|A bicycle is a cheap and healthy form of transportation.
transformation|trans/f/or/m/a/tion|The caterpillar's transformation into a butterfly was amazing.
invisible|in/v/i/s/ible|The air around us is invisible.
indoor|in/d/oor|We played an indoor game because it was raining.
subway|sub/w/ay|We walked through the subway under the busy road.
midway|m/i/d/w/ay|We stopped for lunch midway through our long walk.
impossible|i/m/p/o/ss/ible|It is impossible to count every grain of sand.
illegal|i/ll/e/g/a/l|It is illegal to keep a wild kiwi as a pet.
irregular|i/rr/e/g/u/l/ar|The rocks had irregular shapes and bumpy sides.
inactive|in/a/c/t/i/ve|The old volcano has been inactive for many years.
transatlantic|trans/a/t/l/a/n/ti/c|The captain made a transatlantic voyage from England to America.
irreversible|i/rr/e/v/er/s/ible|Baking a cake is an irreversible change.
illogical|i/ll/o/g/i/cal|It seems illogical to wear gumboots in the bath.
intercontinental|inter/c/o/n/ti/n/e/n/tal|We took an intercontinental flight from New Zealand to Asia.
sister's coat|s/i/s/t/er/'/s/ /c/oa/t|My little sister's coat is hanging by the door.
brothers' room|b/r/o/th/er/s/'/ /r/oo/m|My two brothers' room has bunk beds in it.
children's toys|ch/i/l/d/r/e/n/'/s/ /t/oy/s|Please put the children's toys back in the basket.
women's hats|w/o/m/e/n/'/s/ /h/a/t/s|The shop sells both men's and women's hats.
boss's desk|b/o/ss/'/s/ /d/e/s/k|Mum left the letter on her boss's desk.
pupils' work|p/u/p/i/l/s/'/ /w/or/k|All the pupils' work was pinned up on the wall.
witness's testimony|w/i/t/ness/'/s/ /t/e/s/t/i/m/o/n/y|The judge listened closely to the witness's testimony.
passengers' luggage|p/a/ss/en/g/er/s/'/ /l/u/gg/a/ge|The driver loaded all the passengers' luggage onto the bus.
teachers' association|t/ea/ch/er/s/'/ /a/ss/o/c/i/a/tion|The teachers' association held a big meeting about maths.
it's|i/t/'/s|I think it's going to be sunny today.
mustn't|m/u/s/t/n/'/t|You mustn't feed chocolate to the dog.
who's|wh/o/'/s|Guess who's coming to stay with us this weekend.
what's|wh/a/t/'/s|Can you tell me what's inside the box?
shouldn't've|sh/oul/d/n/'/t/'/v/e|We shouldn't've left our towels out in the rain.
who'd|wh/o/'/d|I wonder who'd like to feed the class fish.
where'll|wh/ere/'/ll|Do you know where'll be best for our picnic?
there'd|th/ere/'/d|I hoped there'd be enough cake for everyone.
complement|c/o/m/p/l/e/ment|Fresh berries are a tasty complement to yoghurt.
compliment|c/o/m/p/l/i/ment|My friend paid me a kind compliment about my painting.
coarse|c/oar/se|The coarse sand felt scratchy on our towels.
course|c/our/se|The runners followed the cross country course around the park.
complementary|c/o/m/p/l/e/ment/ar/y|Blue and orange are complementary colours in art.
witness's|w/i/t/ness/'/s|The teacher wrote down each witness's story about the spill.
hear|h/ear|I can hear the birds singing in the bush.
sea|s/ea|The little boat bobbed gently on the sea.
affect|a/ff/e/c/t|Too little sleep can affect how well you think.
effect|e/ff/e/c/t|The rain had a good effect on our garden.
ascent|a/sc/e/n/t|The climbers began their slow ascent of the mountain.
assent|a/ss/e/n/t|Mum nodded her assent when we asked to swim.
counsel|c/ou/n/s/e/l|My grandad gave me wise counsel about making friends.
desert|d/e/s/er/t|Very little rain falls in the hot, sandy desert.
dessert|d/e/ss/er/t|We had fruit salad for dessert after tea.
past|p/a/s/t|We walked past the dairy on our way home.
passed|p/a/ss/ed|My sister passed me the salt at dinner.
unaffected|un/a/ff/e/c/t/ed|The hardy cactus was unaffected by the dry weather.
effective|e/ff/e/c/t/i/ve|Washing your hands is an effective way to remove germs.
councillor|c/ou/n/c/i/ll/or|A councillor from our town opened the new library.
deserted|d/e/s/er/t/ed|The beach was deserted on the cold winter morning.
karo|k/a/r/o|A tūī sang from the karo tree near the beach.
aroha|a/r/o/h/a|Nana showed her aroha by making us warm soup.
rangatira|r/a/ng/a/t/i/r/a|The rangatira spoke wisely to the people at the marae.
kaitiakitanga|k/a/i/t/i/a/k/i/t/a/ng/a|Caring for our stream is one way to show kaitiakitanga.
taonga|t/a/o/ng/a|The carved pendant is a precious taonga in our family.
tikanga|t/i/k/a/ng/a|We follow the tikanga of the marae when we visit.
kaitiaki|k/a/i/t/i/a/k/i|Each of us can be a kaitiaki of the beach.
manaakitanga|m/a/n/a/a/k/i/t/a/ng/a|Sharing kai with our visitors is a way of showing manaakitanga.
rangatiratanga|r/a/ng/a/t/i/r/a/t/a/ng/a|The iwi values its rangatiratanga over its own lands.
plant|p/l/a/n/t|We will plant some beans in the school garden.
earth|ear/th|Worms help to keep the earth healthy.
chart|ch/ar/t|We marked our reading progress on a chart.
hypothesis|h/y/p/o/th/e/s/is|Our hypothesis was that ice would melt faster in sunshine.
ecosystem|e/c/o/s/y/s/t/e/m|A rock pool is a small ecosystem full of life.
parliament|p/ar/l/ia/ment|Our class visited parliament in Wellington to see how laws are made.
percentage|per/c/e/n/t/a/ge|What percentage of our class walks to school?
coordinate|c/o/or/d/i/n/a/t/e|Each coordinate helps us find a point on the grid.
chronological|ch/r/o/n/o/l/o/g/i/cal|Put the events in chronological order, from first to last.
photosynthesis|ph/o/t/o/syn/th/e/s/is|Plants make their own food by photosynthesis.
constitution|c/o/n/s/t/i/t/u/tion|Our club wrote a constitution to set out its rules.
perpendicular|per/p/e/n/d/i/c/u/l/ar|The wall stands perpendicular to the floor.
sunlight|s/u/n/l/igh/t|The cat slept in a patch of warm sunlight.
rainstorm|r/ai/n/s/t/or/m|A sudden rainstorm sent us running for cover.
playground|p/l/ay/g/r/ou/n/d|There is a new slide at our school playground.
co-operate|c/o/-/o/p/er/a/t/e|We need to co-operate to put up this big tent.
re-enter|re/-/e/n/t/er|Please wipe your shoes before you re-enter the classroom.
pre-exist|pre/-/e/x/i/s/t|Some words we use today pre-exist the age of computers.
well-known|w/e/ll/-/kn/ow/n|The tūī is well-known for its beautiful song.
non-stop|n/o/n/-/s/t/o/p|The rain fell non-stop for the whole afternoon.
self-control|s/e/l/f/-/c/o/n/t/r/o/l|It takes self-control to wait for your turn.
cross-reference|c/r/o/ss/-/re/f/er/e/n/ce|Use the index to cross-reference facts about native birds.
co-ordination|c/o/-/or/d/i/n/a/tion|Juggling takes good co-ordination and lots of practice.
pre-eminent|pre/-/e/m/i/n/e/n/t|She is a pre-eminent scientist in the study of whales.
unco-operative|un/c/o/-/o/p/er/a/tive|The unco-operative sheep would not go through the gate.
led|l/e/d|Our guide led us along the narrow bush track.
bring a plate|b/r/i/ng/ /a/ /p/l/a/t/e|The invitation asked each family to bring a plate to share.
widespread|w/i/d/e/s/p/r/ea/d|The heavy rain caused widespread flooding on the farms.
misled|mis/l/e/d|The old sign misled us, so we took longer.
leadership|l/ea/d/er/sh/i/p|Our team captain showed great leadership during the game.
past tense|p/a/s/t/ /t/e/n/s/e|The word jumped is the past tense of jump.
`;

export const WORDS: BankWord[] = LINES.trim().split('\n').map((line) => {
  const [word, parts, sentence] = line.split('|');
  return { word, parts: parts.split('/'), sentence };
});

const BY_WORD = new Map(WORDS.map((w) => [w.word, w]));
/** The word as Bella has recorded it, whatever capitals or apostrophes it was typed with. */
export function bankWord(typed: string): BankWord | undefined {
  const tidy = typed.trim().replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').normalize('NFC');
  return BY_WORD.get(tidy) ?? BY_WORD.get(tidy.toLowerCase()) ?? BY_WORD.get(tidy.charAt(0).toUpperCase() + tidy.slice(1).toLowerCase());
}
