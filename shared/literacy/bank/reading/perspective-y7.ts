import type { BankSkill } from '../bank';

/** RS.Y7.CRA.CTX.P3: Whose view, and when? */
export const PERSPECTIVE_Y7: BankSkill = {
  id: 'perspective-y7',
  help: { title: 'Whose view, and when?', steps: ['Work out who is speaking and what they care about.', 'Look for clues to the time: dates, objects, jobs and rules.', 'Ask who might have seen it another way.'] },
  texts: {
    vote: 'Letter to a newspaper, 1892 ¶ Sir, if women are given the vote, who will cook the dinner on election day? A wife may whisper her opinion to her husband, and he will carry it to the polls. That has served our farming district well enough. Let us hear no more of petitions. ¶ Yours, A Husband',
    phone: 'School magazine, 1948 ¶ This term a telephone was put in the office. Mr Hale showed us how to speak up without shouting, but only he may touch it. Jean’s family shares a line with five other farms, so everybody knows what everybody is having for tea. One telephone for the whole school will do us nicely. I can’t think why anyone would want more.',
    bog: 'Farming newsletter, 1921 ¶ The swamp at Moss Creek is gone at last! Three years of draining have turned a useless bog into good grass. Nothing lived there but ducks and eels. Every settler should follow this fine example and put his idle wet land to work.',
    sign: 'Visitor sign, 2023 ¶ Welcome to Moss Creek wetland. A century ago it was drained for farming. Today local iwi, farmers and schools are bringing it back. The plants help to clean the water and slow down floods, and the tuna (eels) have returned. Please keep to the path, and leave your drone in the car.',
    nan: 'Nan’s talk to Room 9 ¶ In 1965 we were sent out after breakfast and told to be home when the street lights came on. No one knew where we were. We thought it was freedom. My mother thought it was Tuesday. Now I follow my grandson’s bus on my phone, and I still worry. I’m not sure which of us has got it right.',
    comic: 'Children’s comic, 1955 ¶ By the year 2000, every family will fly about in its own rocket! Mother will cook the dinner by pressing one button, while Father reads his newspaper on the Moon. Even homework will be done by robots. Hurry up, future! We are ready for you!',
    coach: 'Traveller’s diary, 1874 ¶ Reached the village at dusk, after nine hours by horse and coach. Our host, Hēmi, gave us kūmara and eel, and his daughter corrected my poor Māori with great patience. In London I had been told to expect a wilderness. I find instead gardens, laws and jokes, several of them about my hat.',
    sewing: 'Class blog, 2024 ¶ Our teacher put her grandmother’s school timetable on the wall. In 1962 the girls had sewing while the boys had woodwork, and nobody could swap. Arlo, who sews better than any of us, laughed out loud. Then he stopped. “Would I have been allowed?” he asked. No one liked the answer.',
  },
  types: [
    { id: 'whose-view', ask: '', tip: 'Look for what the writer knows, wants and says about “we” or “I”.', lines: [
      'vote: Whose view does this letter give?|a man against change|a woman who wants the vote|the newspaper’s editor',
      'phone: Who is most likely writing?|a pupil at the school|Mr Hale, the teacher|a telephone worker',
      'bog: Whose view does this give?|farmers wanting more grass|families who fish for eels|scientists who study swamps',
      'nan: Which two times does Nan compare?|her childhood and now|her childhood and her wedding|her grandson’s past and future',
      'sewing: Whose view does this blog post give?|a pupil looking back in time|a girl at school in 1962|a boy who took woodwork',
    ] },
    { id: 'clue-to-the-time', ask: '', tip: 'Find the detail that would not fit another time.', lines: [
      'sign: Which detail tells you that the sign is modern?|the drone|the path|the farming',
      'comic: Which clue shows that this was written before 2000?|It treats 2000 as the future|It mentions homework|It is meant for children',
      'coach: Which detail fits 1874 much better than today?|the way they travelled|the kūmara they ate|the jokes they told',
      'vote: Which words show that women could not yet vote?|if women are given the vote|the dinner on election day|our farming district',
      'phone: Which clue shows that telephones were still unusual there?|A new one is school news|Jean lives on a farm|Shouting is not allowed',
    ] },
    { id: 'what-has-changed', ask: '', tip: 'Compare what people did or thought then with now.', lines: [
      'bog: What does this show about the time?|Wet land was seen as waste|Farmers wanted to save swamps|Eels were kept on farms',
      'sign: How have views of Moss Creek changed in a century?|It is now worth saving|It is now wanted for farming|It is now seen as a danger',
      'nan: What has changed since 1965, going by Nan’s talk?|how closely we track children|what time breakfast is served|when the street lights come on',
      'comic: What does the comic show about 1955?|Rockets seemed exciting|Families already had robots|Children feared the future',
      'sewing: What does the timetable show about 1962?|Girls and boys were split up|Pupils chose their own classes|Boys were better at sewing',
    ] },
    { id: 'writers-attitude', ask: '', tip: 'Listen for the feeling behind the words.', lines: [
      'vote: What does the writer think of women voting?|It is not needed|It is long overdue|It would make dinner cheaper',
      'sign: What is the sign’s attitude to the wetland?|proud of its return|sorry that it was saved|unsure what it is for',
      'nan: What does Nan think is the best way to bring up children?|She can’t decide|the way she was raised|the way she does it now',
      'coach: How does the traveller feel about the village?|pleasantly surprised|bored and let down|nervous of the host',
      'sewing: How does Arlo’s feeling change?|from amused to troubled|from cross to cheerful|from worried to proud',
    ] },
    { id: 'another-view', ask: '', tip: 'Ask who would see this differently, and why.', lines: [
      'sign: Who would be most likely to disagree with the sign?|those who once drained it|school groups who plant there|people who gather tuna',
      'comic: Which idea in the comic would many people question now?|that Mother does the cooking|that homework takes time|that families like to travel',
      'coach: Which view does the diary prove wrong?|the one heard in London|the one Hēmi’s daughter holds|the one in the village jokes',
      'bog: Who would have had good reason to disagree with the writer?|families who caught eels|farmers who wanted more grass|settlers who drained swamps',
      'phone: Which view in this text would seem strangest today?|that one phone is enough|that shouting isn’t needed|that neighbours share news',
    ] },
    { id: 'reading-it-today', ask: '', tip: 'Put yourself in today and look back at the text.', lines: [
      'bog: Which word would someone who loves wetlands be least likely to use?|useless|ducks|creek',
      'nan: What does Nan’s phone tell us about when she gives this talk?|It is long after 1965|It is during her childhood|It is before buses ran',
      'comic: What would a reader today notice about the comic?|Its guesses were mostly wrong|Its rockets are now common|Its robots do all our homework',
      'coach: What can a reader today learn from the diary?|how one visitor’s view changed|how everyone in London lived|how the village looks today',
      'sewing: Why could this post not have been written in 1962?|It looks back and compares|It is full of sewing tips|It says the rule was fair',
    ] },
    { id: 'place-and-people', ask: '', tip: 'Where people live, and with whom, shapes what they think.', lines: [
      'vote: What kind of place does the writer live in?|a farming area|a crowded city|a fishing port',
      'phone: What does the shared line tell us about Jean’s home?|It is in the country|It is beside the school|It is in a big town',
      'bog: How does this writer judge whether land is good?|by the grass it grows|by the birds it shelters|by how pretty it looks',
      'coach: Where did the traveller’s first idea of the place come from?|talk in London|an earlier visit there|a letter from Hēmi',
      'comic: What kind of family does the comic imagine?|one where Mother makes dinner|one where the children cook|one where Father stays home',
    ] },
    { id: 'taken-for-granted', ask: '', tip: 'Find what the writer believes without stopping to prove it.', lines: [
      'vote: What does the writer take for granted?|that cooking is a wife’s job|that wives have no opinions|that husbands will not vote',
      'phone: What does the writer take for granted?|that one phone is enough|that every home has a phone|that farms should be quiet',
      'sign: What does the sign take for granted?|that clean water matters|that drones help the birds|that eels are a nuisance',
      'nan: What does Nan mean by “My mother thought it was Tuesday”?|It was quite normal then|Her mother mixed up the days|Her mother was very worried',
      'sewing: What does “No one liked the answer” tell us about the class?|They find the rule unfair|They think Arlo sews badly|They wish they had woodwork',
    ] },
  ],
};
