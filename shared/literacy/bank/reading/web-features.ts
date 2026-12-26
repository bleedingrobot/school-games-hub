import type { BankSkill } from '../bank';

/** RS.Y6.CMP.TXT.K3: Web page features */
export const WEB_FEATURES: BankSkill = {
  id: 'web-features',
  help: { title: 'What each feature is for', steps: ['Ask what the feature lets the reader see, hear or do.', 'Then ask why that helps the message.'], also: { title: 'What the names mean', steps: ['A hyperlink is linked words or a picture to click or tap. A menu is a row of links to parts of a site.', 'A caption is words under a picture. A heading is big words naming a page or part.', 'An audio clip is sound you can play. A video is moving pictures.'] } },
  types: [
    { id: 'link-job', ask: '', tip: 'Think what happens when you click or tap it.', lines: [
      'On a web page, what does a hyperlink do?|opens another page|prints the page|turns it off',
      'What happens when you click a “Home” button on a site?|you go to the main page|the computer shuts down|your address is shown',
      'What does a play button on a web page usually do?|starts a video or sound|saves your password|makes the text bigger',
      'What does a “Back to top” link do?|jumps up the page|closes the website|deletes what you read',
      'On a site, what does a menu help you do?|move between sections|change the weather|write the articles',
    ], whys: [
      'A hyperlink is a link: click it and it takes you somewhere else.',
      '“Home” is the name for a website’s main page.',
      'The play button, often a triangle, starts something that moves or makes sound.',
      'The words say it: it takes you back up to the top of the page.',
      'A menu lists the parts of a site so you can choose where to go.',
    ] },
    { id: 'what-adds', ask: '', tip: 'What can it show or play that words alone cannot?', lines: [
      'A page teaches a dance. What would a video add?|You can see the moves.|You can spell the steps.|You can skip practice.',
      'A page is about bird calls. What would audio add?|You can hear each call.|You can see each feather.|You can read the names.',
      'A page tells about a walking track. What would a map add?|You can see the route.|You can smell the bush.|You can hear the river.',
      'A recipe page has photos of each step. What do they add?|You can check your work.|You can taste the food.|You can skip the oven.',
      'A page about a waiata has a sound clip. What does it add?|You can hear the tune.|You can see the singers.|You can read the words.',
    ], whys: [
      'A video shows movement, so you can watch how the dance goes.',
      'Audio is sound, so it lets you hear what each bird sounds like.',
      'A map is a picture from above that shows where the track goes.',
      'You can compare what you made with the photo of each step.',
      'A sound clip plays the waiata, so you can hear how it goes.',
    ] },
    { id: 'which-feature', ask: '', tip: 'Does the reader need to see, hear, go somewhere or keep it? Which choice lets them?', lines: [
      'You want readers to hear a tūī sing. What should you add?|an audio clip|a hyperlink|a sub-heading',
      'You want readers to watch a kite being folded. What is best?|a video|a sound clip|a long list',
      'You want readers to reach the library’s own site. What do you add?|a hyperlink|a photo|a bold heading',
      'You want readers to know what your pet lamb looks like. What helps?|a photo|a sound clip|a search box',
      'You want readers to keep a list by the fridge. What helps?|a print button|a video|a pop-up quiz',
    ], whys: [
      'A tūī’s song is a sound, and an audio clip plays sound.',
      'Folding happens step by step, and a video shows the hands moving.',
      'A hyperlink takes readers straight to another site.',
      'A photo shows what something looks like.',
      'Printing puts the list on paper that can go on the fridge.',
    ] },
    { id: 'spot-it', ask: '', tip: 'Think how that thing looks and where it sits.', lines: [
      'Some blue, underlined words say “bus times”. What are they likely to be?|a link|a video|a caption',
      'A line under a photo says “Our kapa haka group.” What is it?|a caption|a menu|a hyperlink',
      'Big bold words sit at the top: “Saving Our Stream”. What are they?|the heading|the caption|the search box',
      'A row reads “Home, News, Photos, Contact”. What is it?|the menu|the caption|the main article',
      'A white box has a tiny magnifying glass beside it. What is it?|a search box|a video player|an audio clip',
    ], whys: [
      'Blue underlined words are the usual sign of a link.',
      'A short line under a photo that says what it shows is a caption.',
      'Big bold words at the top name what the whole page is about.',
      'A row of page names that you can choose from is a menu.',
      'A magnifying glass is the sign for searching.',
    ] },
    { id: 'find-way', ask: 'What should you use?', tip: 'Think about the fastest way to get there.', lines: [
      'You want one word, “hāngī”, on a very big website.|the search box|a photo caption|the play button',
      'You want to see the school’s phone number.|the Contact page|the Photos page|the video',
      'You want to hear how a name is said.|the speaker button|the print button|the zoom button',
      'You want more about one hard word that is blue and underlined.|click the word|print the page|scroll to the top',
      'You want last week’s school stories.|the News tab|the Contact tab|the print button',
    ], whys: [
      'A search box finds a word for you, however big the site is.',
      'Phone numbers and other ways to reach a school go on the Contact page.',
      'A speaker picture means you can play a sound, such as a name being said.',
      'Blue underlined words are a link, which can take you to more about the word.',
      'Stories about what has been happening are news.',
    ] },
    { id: 'why-feature', ask: '', tip: 'Think who is reading and what they need.', lines: [
      'A page gives a video and also printed steps. Why both?|people can pick how to learn|so the page has no words|to stop people watching',
      'Why might a video have words along the bottom?|to help people who can’t hear|to make the video longer|to hide the people in it',
      'Why does a news page put a photo near the top?|to catch the reader’s eye|to end the story|to make it load faster',
      'Why would a long page use sub-headings?|so readers can find parts|so readers must read it all|to make videos play',
      'Why does a zoo page link to each animal?|so visitors can learn more|so visitors leave the zoo|to make animals move',
    ], whys: [
      'Some people like to watch and others like to read the steps.',
      'The words let people who can’t hear follow what is said.',
      'A picture is noticed quickly and makes people want to read on.',
      'Sub-headings name each part, so you can jump to the one you need.',
      'A link lets visitors find out more about the animal they choose.',
    ] },
    { id: 'best-link', ask: '', tip: 'Good link words say where you will end up.', lines: [
      'Which link words best tell you where you will go?|“Pool opening hours”|“Click here”|“More”',
      'You want the track map. Which link do you choose?|“Map of the bush track”|“Our story”|“See this”',
      'Which link is clearest for buying a fair ticket?|“Buy fair tickets”|“Go”|“This one”',
      'Which link would help someone who wants to join the choir?|“How to join the choir”|“Read on”|“Choir photos”',
      'Which link tells you it will play a sound?|“Listen to the kōkako”|“See the kōkako”|“Kōkako facts”',
    ], whys: [
      'It names what you will find: the hours the pool is open.',
      'It says there is a map and which track the map shows.',
      'It says what you can do there: buy fair tickets.',
      'It names just what the person wants to do: join the choir.',
      '“Listen” tells you there will be something to hear.',
    ] },
    { id: 'judge-choice', ask: 'Which would get the message across best?', tip: 'Ask what people need to see, hear or do. Pick the one that lets them.', lines: [
      'To show how a frog leaps.|a short video|one still photo|a list of frog names',
      'To show where to park at the gala.|a labelled map|a song about cars|a paragraph of history',
      'To share the sound of the school band.|an audio clip|a photo of drums|a list of players',
      'To compare a town now and long ago.|two photos side by side|one link to a shop|a sound of traffic',
      'To let families send in their answers.|an online form|a photo gallery|a printed poem',
    ], whys: [
      'A leap is movement, and a video can show it happening.',
      'A map with names on it shows just where the parking is.',
      'Sound can only be shared by something you can hear.',
      'Side by side, you can see what has changed.',
      'A form lets people type answers and send them back.',
    ] },
  ],
};
