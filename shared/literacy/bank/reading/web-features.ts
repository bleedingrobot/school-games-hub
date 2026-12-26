import type { BankSkill } from '../bank';

/** RS.Y6.CMP.TXT.K3: Web page features */
export const WEB_FEATURES: BankSkill = {
  id: 'web-features',
  help: { title: 'What each feature is for', steps: ['Ask what the feature lets the reader see, hear or do.', 'Then ask why that helps the message.'] },
  types: [
    { id: 'link-job', ask: '', tip: 'Think what happens when you click or tap it.', lines: [
      'On a web page, what does a hyperlink do?|opens another page|prints the page|turns it off',
      'What happens when you click a “Home” button on a site?|you go to the main page|the computer shuts down|your address is shown',
      'What does a play button on a web page usually do?|starts a video or sound|saves your password|makes the text bigger',
      'What does a “Back to top” link do?|jumps up the page|closes the website|deletes what you read',
      'On a site, what does a menu help you do?|move between sections|change the weather|write the articles',
    ] },
    { id: 'what-adds', ask: '', tip: 'What can it show or play that words alone cannot?', lines: [
      'A page teaches a dance. What would a video add?|You can see the moves.|You can spell the steps.|You can skip practice.',
      'A page is about bird calls. What would audio add?|You can hear each call.|You can see each feather.|You can read the names.',
      'A page tells about a walking track. What would a map add?|You can see the route.|You can smell the bush.|You can hear the river.',
      'A recipe page has photos of each step. What do they add?|You can check your work.|You can taste the food.|You can skip the oven.',
      'A page about a waiata has a sound clip. What does it add?|You can hear the tune.|You can see the singers.|You can read the words.',
    ] },
    { id: 'which-feature', ask: '', tip: 'Match the need to what the feature can do.', lines: [
      'You want readers to hear a tūī sing. What should you add?|an audio clip|a hyperlink|a sub-heading',
      'You want readers to watch a kite being folded. What is best?|a video|a sound clip|a long list',
      'You want readers to reach the library’s own site. What do you add?|a hyperlink|a photo|a bold heading',
      'You want readers to know what your pet lamb looks like. What helps?|a photo|a sound clip|a search box',
      'You want readers to keep a list by the fridge. What helps?|a print button|a video|a pop-up quiz',
    ] },
    { id: 'spot-it', ask: '', tip: 'Think how that thing looks and where it sits.', lines: [
      'Some blue, underlined words say “bus times”. What are they likely to be?|a link|a video|a caption',
      'A line under a photo says “Our kapa haka group.” What is it?|a caption|a menu|a hyperlink',
      'Big bold words sit at the top: “Saving Our Stream”. What are they?|the heading|the caption|the search box',
      'A row reads “Home, News, Photos, Contact”. What is it?|the menu|the caption|the main article',
      'A white box has a tiny magnifying glass beside it. What is it?|a search box|a video player|an audio clip',
    ] },
    { id: 'find-way', ask: 'What should you use?', tip: 'Think about the fastest way to get there.', lines: [
      'You want one word, “hāngī”, on a very big website.|the search box|a photo caption|the play button',
      'You want to see the school’s phone number.|the Contact page|the Photos page|the video',
      'You want to hear how a name is said.|the speaker button|the print button|the zoom button',
      'You want more about one hard word that is blue and underlined.|click the word|print the page|scroll to the top',
      'You want last week’s school stories.|the News tab|the Contact tab|the print button',
    ] },
    { id: 'why-feature', ask: '', tip: 'Think who is reading and what they need.', lines: [
      'A page gives a video and also printed steps. Why both?|people can pick how to learn|so the page has no words|to stop people watching',
      'Why might a video have words along the bottom?|to help people who can’t hear|to make the video longer|to hide the people in it',
      'Why does a news page put a photo near the top?|to catch the reader’s eye|to end the story|to make it load faster',
      'Why would a long page use sub-headings?|so readers can find parts|so readers must read it all|to make videos play',
      'Why does a zoo page link to each animal?|so visitors can learn more|so visitors leave the zoo|to make animals move',
    ] },
    { id: 'best-link', ask: '', tip: 'Good link words say where you will end up.', lines: [
      'Which link words best tell you where you will go?|“Pool opening hours”|“Click here”|“More”',
      'You want the track map. Which link do you choose?|“Map of the bush track”|“Our story”|“See this”',
      'Which link is clearest for buying a fair ticket?|“Buy fair tickets”|“Go”|“This one”',
      'Which link would help someone who wants to join the choir?|“How to join the choir”|“Read on”|“Choir photos”',
      'Which link tells you it will play a sound?|“Listen to the kōkako”|“See the kōkako”|“Kōkako facts”',
    ] },
    { id: 'judge-choice', ask: 'Which would get the message across best?', tip: 'Pick the one that shows the thing most clearly.', lines: [
      'To show how a frog leaps.|a short video|one still photo|a list of frog names',
      'To show where to park at the gala.|a labelled map|a song about cars|a paragraph of history',
      'To share the sound of the school band.|an audio clip|a photo of drums|a list of players',
      'To compare a town now and long ago.|two photos side by side|one link to a shop|a sound of traffic',
      'To let families send in their answers.|an online form|a photo gallery|a printed poem',
    ] },
  ],
};
