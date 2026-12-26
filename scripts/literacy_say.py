"""How Bella says the literacy questions (public/voice/literacy), sound by sound.

A spelling question goes wrong if one sound is wrong ("long a" read as "long uh"), so these lines are not left to Kokoro's own
guess. Each line is turned into sounds with misaki (Kokoro's own British word list, https://github.com/hexgrad/misaki): it
tells "I read" from "to read" by the sentence. A word that isn't in its list or in WORDS below stops the recording.
British vowels, because "dance" and "caught" have the New Zealand sounds there, but with Bella's own American r kept at the end
of a syllable: without it her "bear" comes out as "bah" and "short" as "shot" (Whisper heard it so, 26 Dec 2026).

    pip install --no-deps misaki && pip install spacy num2words regex addict
    pip install https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl
"""
import re

LETTERS = {
    'A': 'ˈA', 'B': 'bˈiː', 'C': 'sˈiː', 'D': 'dˈiː', 'E': 'ˈiː', 'F': 'ˈɛf', 'G': 'ʤˈiː', 'H': 'ˈAʧ', 'I': 'ˈI', 'J': 'ʤˈA', 'K': 'kˈA',
    'L': 'ˈɛl', 'M': 'ˈɛm', 'N': 'ˈɛn', 'O': 'ˈQ', 'P': 'pˈiː', 'Q': 'kjˈuː', 'R': 'ˈɑɹ', 'S': 'ˈɛs', 'T': 'tˈiː', 'U': 'jˈuː', 'V': 'vˈiː',
    'W': 'dˈʌbəljˌuː', 'X': 'ˈɛks', 'Y': 'wˈI', 'Z': 'zˈɛd',
}

# Words that aren't in the list, or that it says some other way: "word sounds", split by |.
WORDS_TEXT = '''
# te reo Māori and names (Pasifika ones too)
ahakoa ʌhʌkˈɔːʌ|ao ˈW|aoraki Wɹˈʌki|ari ˈɑːɹi|ehara ɛhˈʌɹʌ|hana hˈɑːnə|hao hˈW|hemi hˈɛmi|hāngī hˈɑːŋiː|iti ˈɪti|kapa kˈʌpʌ|haka hˈɑːkə|kererū kˈɛɹɛɹˌuː|kiri kˈɪɹi|kākā kˈɑːkɑː
kākāpō kˈɑːkɑːpˌɔː|kōwhai kˈɔːfI|kūmara kˈuːməɹə|lani lˈɑːni|matariki mˌʌtʌɹˈiːki|mia mˈiːə|māori mˈWɹi|mātua mˈɑːtuːʌ|ngahere ŋˈʌhɛɹɛ|ngata ŋˈʌtʌ|ngeru ŋˈɛɹuː|nāku nˈɑːkuː|nāu nˈWuː
pita pˈiːtə|pua pˈuːʌ|pukapuka pˈʊkʌpˌʊkʌ|pāua pˈWə|pū pˈuː|pūkeko pˈuːkɛkˌɔː|rangitoto ɹˌʌŋitˈɔːtɔː|reo ɹˈɛɔː|rewi ɹˈɛwi|roa ɹˈɔːʌ|rourou ɹˈQɹQ|ruapehu ɹˌuːʌpˈɛhuː|ruha ɹˈuːhʌ|ruru ɹˈuːɹuː
sia sˈiːə|sina sˈiːnə|sione siːˈQnɛ|takitahi tˈʌkitˌʌhi|taku tˈʌkuː|tama tˈɑːmə|taupō tˈWpɔː|te tɛ|tia tˈiːə|toa tˈɔːʌ|tūī tˈuːiː|wai wˈI|wera wˈɛɹʌ|whakarongo fˌɑːkɑɹˈɔŋɔ|wharekai fˈʌɹɛkˌI
whare fˈʌɹɛ|whero fˈɛɹɔː|whānau fˈɑːnW|wētā wˈɛtə|ria ɹˈiːə|koro kˈɔːɹɔː|rua ɹˈuːʌ|aroha ˈʌɹɔːhʌ|moana mQˈɑːnə|kea kˈiːə|rangatahi ɹˌʌŋʌtˈʌhi|pounamu pˈQnʌmˌuː|marae mʌɹˈI|kai kˈI|ka kʌ|he hiː
nana nˈanə|tamariki tˌʌmʌɹˈiki|waiata wˈIʌtʌ|tangata tˈʌŋʌtʌ|rangatira ɹˌʌŋʌtˈiːɹʌ|manuhiri mˌʌnuːhˈiɹi|kaitiaki kˌItiˈʌki|whakapapa fˌɑːkɑpˈɑpɑ|whanaungatanga fˌʌnWŋʌtˈʌŋʌ|tangi tˈʌŋi|whenua fˈɛnuːʌ|waka wˈʌkʌ|noa nˈɔːʌ
# other names
eru ˈɛɹuː|hoo hˈuː|hotdog hˈɒtdɒɡ|jaya ʤˈIə|kaur kˈWəɹ|kim kˈɪm|leilani lAlˈɑːni|mei mˈA|sefa sˈɛfə|spilt spˈɪlt|sunhat sˈʌnhat|tāmati tˈɑːmʌti
bruno bɹˈuːnQ|eva ˈiːvə|isla ˈIlə|kerr kˈɜɹ|lina lˈiːnə|picton pˈɪktən|rosa ɹˈQzə|santa sˈantə|venn vˈɛn|wardy wˈɔɹdi|zoe zˈQi
# roots and word parts on their own
anthrop ˈanθɹɒp|astro ˈastɹQ|aud ˈɔːd|biblio bˈɪbliQ|circum sˈɜːkəm|civ sˈɪv|cogn kˈɒɡn|cracy kɹˈasi|deca dˈɛkə|dict dˈɪkt|equ ˈɛkw|gon ɡˈɒn|ject ʤˈɛkt|loqu lˈɒkw|magn mˈaɡn|mis- mˈɪs|omni ˈɒmni
popul pˈɒpjʊl|rupt ɹˈʌpt|sci sˈI|scrib skɹˈɪb|struct stɹˈʌkt|syn sˈɪn|terr tˈɛɹ|tist tˈɪst|un ˈʌn|vis vˈɪz|voc vˈQk
diss dˈɪs|izzum ˈɪzəm|kwod kwˈɒd|luh-jee lˈəʤi|mul-tee mˈʌlti|okt ˈɒkt|semmee sˈɛmi|yoo-nee jˈuːni|ree ɹˈiː|pree pɹˈiː|ment mˈɛnt|ur ˈɜɹ|ness nˈɛs|est ˈɛst|orr ˈɔɹ|heh hɛ|ekeh ˈɛkɛ|iih iː|teaa tˈɛʌ
cal-en-dar kˈal, ɪn, dəɹ|de-li-cious dɪ, lˈɪ, ʃəs|in-for-ma-tion ˈɪn, fə, mˈA, ʃən
# everyday words the list leaves out
apologise əpˈɒləʤˌIz|aunty ˈɑːnti|café kˈafA|copied kˈɒpid|could've kˈʊdəv|disorganised dɪsˈɔɹɡənˌIzd|faster fˈɑːstəɹ|fastest fˈɑːstɪst|flattest flˈatɪst|foldable fˈQldəbᵊl|funnier fˈʌniəɹ|funniest fˈʌniɪst
happier hˈapiəɹ|happiest hˈapiɪst|heavier hˈɛviəɹ|heaviest hˈɛviɪst|here'd hˈɪɹd|here'll hˈɪɹəl|heya hˈAjə|hopped hˈɒpt|hottest hˈɒtɪst|hugged hˈʌɡd|hummed hˈʌmd|jogged ʤˈɒɡd|kg kˈɪləɡɹˌamz|kiwifruit kˈiːwiːfɹˌuːt
letterbox lˈɛtəbˌɒks|littlies lˈɪtliz|look lˈʊk|ms mˈɪz|must've mˈʌstəv|nipped nˈɪpt|nodded nˈɒdɪd|oldest ˈQldɪst|oops ˈʊps|patted pˈatɪd|popped pˈɒpt|program pɹˈQɡɹam|recognise ɹˈɛkəɡnˌIz|rideable ɹˈIdəbᵊl|rubbed ɹˈʌbd
shh ʃː|should've ʃˈʊdəv|silliest sˈɪliɪst|snorkelled snˈɔɹkᵊld|sobbed sˈɒbd|synchronise sˈɪŋkɹənˌIz|tapped tˈapt|that'll ðˈatᵊl|there'll ðˈɛɹəl|there've ðˈɛɹəv|thinnest θˈɪnɪst|tidiest tˈIdiɪst|tipped tˈɪpt|wagged wˈaɡd|wettest wˈɛtɪst
where'll wˈɛɹəl|who've hˈuːv|would've wˈʊdəv|yummo jˈʌmQ
denied dɪnˈId|denies dɪnˈIz|babies bˈAbiz|asking ˈɑːskɪŋ|laughing lˈɑːfɪŋ|more mˈɔɹ|who're hˈuːəɹ|c-can't k, kˈɑːnt|-ed ˈiː dˈiː|ped pˈɛd|mis mˈɪs|mere mˈɛɹɛ|feijoa fiːʤˈQə|feijoas fiːʤˈQəz|raced ɹˈAst
fan-tas-tic fˈan, tˈas, tˈɪk|mar-ma-lade mˈɑɹ, mə, lˈAd|yuce jˈuːs|tair tˈɛɹ|liv lˈɪv|livs lˈɪvz|yooz jˈuːz|ah ʌ|bowd bˈWd|con-tent kəntˈɛnt
# more names and te reo Māori, from the short texts
ito ˈiːtQ|hine hˈiːnɛ|theo θˈiːQ|dev dˈɛv|zara zˈɑːɹə|elsie ˈɛlsi|kuaka kuːˈʌkʌ|tavita tʌvˈiːtə|sela sˈɛlə|lau lˈW|dunmore dˈʌnmɔɹ|kimi kˈɪmi|chen ʧˈɛn|parata pˈʌɹʌtə|paratas pˈʌɹʌtəz|amira əmˈɪəɹə|ioane jQˈɑːnɛ|vai vˈI
omar ˈQmɑɹ|nia nˈiːə|lal lˈɑːl|lou lˈuː|ahmed ˈɑːmɛd|rā ɹˈɑː|ko kɔː|tō tˈɔː|hoa hˈɔːʌ|kei kˈA|makariri mˌʌkʌɹˈiɹi|irirangi ˌɪɹiɹˈʌŋi|ia ˈiːʌ|ingoa ˈɪŋɔːʌ|matua mˈʌtuːʌ|kēkē kˈɛːkɛː|kua kˈuːʌ
rererangi ɹˌɛɹɛɹˈʌŋi|au ˈQ|ki kiː|kāinga kˈɑːiŋʌ|keke kˈɛkɛ|pāpā pˈɑːpɑː|ngaire nˈIɹi|kere kˈɛɹɛ|fetu fˈɛtuː|priya pɹˈiːə|faleolo fˌɑːlɛˈQlQ|patel pətˈɛl|nani nˈɑːni|beni bˈɛni|tāne tˈɑːnɛ|oduya QdˈuːjQ|keri kˈɛɹi|lupe lˈuːpɛ
nikhil nˈɪkɪl|pratt pɹˈat|hānau hˈɑːnW|arlo ˈɑɹlQ|kororā kˈɔːɹɔːɹˌɑː|hēmi hˈɛːmi|hapū hˈʌpuː|rowe ɹˈQ|pīngao pˈiːŋW|rangi ɹˈʌŋi|mele mˈɛlɛ|tamihana tˌʌmihˈʌnʌ|jonty ʤˈɒnti|losa lˈQsə|lin lˈɪn|rito ɹˈɪtɔː|rao ɹˈW
samuelu sˌɑːmuːˈɛluː|mānuka mˈɑːnuːkʌ|wiremu wˈɪɹɛmˌuː|nīkau nˈiːkW|paki pˈʌki|hoki hˈɔːki
noisier nˈYziəɹ|prizegiving pɹˈIzɡˌɪvɪŋ|robbed ɹˈɒbd|tidied tˈIdid|angrier ˈaŋɡɹiəɹ|scarier skˈɛɹiəɹ|organised ˈɔɹɡənˌIzd|silverbeet sˈɪlvəbˌiːt|kickboard kˈɪkbɔɹd|playscript plˈAskɹɪpt|answering ˈɑːnsəɹɪŋ|gasping ɡˈɑːspɪŋ|bough bˈW
# from the 80 skills added on 26 Dec 2026
cliché klˈiːʃA|tidier tˈIdiəɹ|al ˈal|begged bˈɛɡd|ap ˈap|thurs θˈɜɹzdA|sunburnt sˈʌnbɜɹnt|mit mˈɪt|glowworm ɡlˈQwɜɹm|glowworms ɡlˈQwɜɹmz|fri fɹˈIdA|sagged sˈaɡd|hungrier hˈʌŋɡɹiəɹ|wer wˈɜɹ
takahē tˈʌkʌhˌɛː|kōkako kˈɔːkʌkˌɔː|tipu tˈɪpuː|pene pˈɛnɛ|houdini huːdˈiːni|reid ɹˈiːd|pinocchio pɪnˈQkiˌQ|pitter pˈɪtəɹ|rapunzel ɹəpˈʌnzᵊl|hohaia hˈɔːhIʌ|banned bˈand|mopped mˈɒpt|dipped dˈɪpt
glacier ɡlˈasiəɹ|plip plˈɪp|kloze klˈQz|swimmable swˈɪməbᵊl|tahu tˈʌhuː|antislip ˌantislˈɪp|livelier lˈIvliəɹ|lazier lˈAziəɹ|shorten ʃˈɔɹtᵊn
# With their r, where the American list has no such word or splits it another way
morepork mˈɔɹpɔɹk|more-pork mˈɔɹpɔɹk|afternoon ˌɑːftəɹnˈuːn|password pˈɑːswɜɹd
napier nˈApiəɹ|centimetre sˈɛntɪmˌiːtəɹ|centimetres sˈɛntɪmˌiːtəɹz|kilometre kˈɪləmˌiːtəɹ|kilometres kˈɪləmˌiːtəɹz|metre mˈiːtəɹ|metres mˈiːtəɹz|litre lˈiːtəɹ|litres lˈiːtəɹz|colour kˈʌləɹ|colours kˈʌləɹz|flavour flˈAvəɹ|honour ˈɒnəɹ
traveller tɹˈavələɹ|mayor mˈɛɹ|mayors mˈɛɹz|earlier ˈɜɹliəɹ|easier ˈiːziəɹ|jumpier ʤˈʌmpiəɹ|luckier lˈʌkiəɹ|sillier sˈɪliəɹ|inferior ɪnfˈɪɹiəɹ|gardener ɡˈɑɹdnəɹ|temperature tˈɛmpɹəʧəɹ|certain sˈɜɹtᵊn|forgotten fəɹɡˈɒtᵊn|towards təwˈɔɹdz|transported tɹɑːnspˈɔɹtɪd
theatre θˈɪətəɹ|centre sˈɛntəɹ|neighbour nˈAbəɹ|neighbours nˈAbəɹz|harbour hˈɑɹbəɹ|humour hjˈuːməɹ|rumour ɹˈuːməɹ|five-metre fˈIv mˌiːtəɹ|controversial kˌɒntɹəvˈɜɹʃl
# the weekly spelling lists
tekapo tˈɛkʌpɔː|waiheke wˈIhˌɛkɛ|awa ˈʌwʌ|kupu kˈʊpuː|manaakitanga mˌʌnɑːkitˈʌŋʌ|maunga mˈWŋʌ|mātauranga mˌɑːtWɹˈʌŋʌ|pepeha pˈɛpɛhʌ|tūrangawaewae tˌuːɹʌŋʌwˈIwI
ablest ˈAblɪst|bookshelves bˈʊkʃˌɛlvz|coalminer kˈQlmˌInəɹ|drier dɹˈIəɹ|generalisation ʤˌɛnəɹəlIzˈAʃən|gladdest ɡlˈadɪst|glowworms ɡlˈQwɜɹmz|multicolour mˈʌltikˌʌləɹ|multiplied mˈʌltɪplˌId|multistep mˈʌltistˌɛp
multiuse mˈʌltijˌuːs|paddlers pˈadləɹz|saddest sˈadɪst|seatbelt sˈiːtbɛlt|shouldn't've ʃˈʊdᵊntəv|slimmest slˈɪmɪst|werewolves wˈɛɹwˌʊlvz|windiest wˈɪndiɪst
wrestler ɹˈɛsləɹ|juggler ʤˈʌɡləɹ|counsellor kˈWnsələɹ|councillor kˈWnsələɹ|co-ordination kQˌɔɹdɪnˈAʃᵊn|steelworks stˈiːlwɜɹks|piecework pˈiːswɜɹk
karo kˈʌɹɔː|kete kˈɛtɛ|kaitiakitanga kˌItiʌkitˈʌŋʌ|taonga tˈWŋʌ|tikanga tˈɪkʌŋʌ|rangatiratanga ɹˌʌŋʌtiːɹʌtˈʌŋʌ
'''
# Words that only the help says: names, and the beats of a word ("Pock, et makes two claps").
WORDS_TEXT += '''
roy ɹˈY|houdini huːdˈiːni|māui mˈWi|cliché klˈiːʃA|whakataukī fˌɑːkɑtˈWkiː|tōtara tˈɔːtʌɹʌ|noncommercial nˌɒnkəmˈɜɹʃᵊl|noderivatives nˌQ dɪɹˈɪvətɪvz|sharealike ʃˌɛɹ əlˈIk
tinier tˈIniəɹ|busier bˈɪziəɹ|likelier lˈIkliəɹ|oddest ˈɒdɪst|banned bˈand|bouncily bˈWnsɪli|rotted ɹˈɒtɪd|begged bˈɛɡd|spelt spˈɛlt|non nˈɒn|ov ɒv
kan kˈaŋ|di dˈI|saur sˈɔɹ|cil sᵊl|ap ˈap|ple pᵊl|nis nɪs|muf mˈʌf|blan blˈan|vel vˈɛl|mit mˈɪt|col kˈɒl|lect lˈɛkt|pu pjˈuː|tel tˈɛl|vi vɪ|sion ʒᵊn|hel hˈɛl|pil pˈɪl|lar ləɹ|mel mˈɛl
der dəɹ|al ˈal|ga ɡˈA|tor təɹ|dar dəɹ|de dɪ|cious ʃəs|tion ʃᵊn|et ɪt|por pˈɔɹ|tant tᵊnt|ven vˈɛn|ture ʧəɹ|phant fᵊnt|tume ʧˈuːm|ic ɪk|cos kˈɒs
ri ɹɪ|guh ɡə
cos-tume kˈɒs, ʧˈuːm|el-e-phant ˈɛl, ɪ, fᵊnt|im-por-tant ɪm, pˈɔɹ, tᵊnt|ad-ven-ture əd, vˈɛn, ʧəɹ
'''
# Words that only the reasons after an answer say: more word parts, and more beats.
WORDS_TEXT += '''
im ˈɪm|ir ˈɪɹ|inter ˈɪntəɹ|hos hˈɒs|mot mˈQt|circum sˈɜɹkəm|amm ˈam|re-cord ɹɪkˈɔɹd
ld ˈɛl dˈiː|ps pˈiː ˈɛs|ssion ʃˈʌn|iness ˈInɛs|ance ˈans|ation ˈAʃᵊn|ible ˈɪbᵊl|ory ˈɔɹi|pro pɹˈQ|gress ɡɹˈɛs|clude klˈuːd|vore vˈɔɹ|histor hˈɪstəɹ|claustro klˈɔːstɹQ|phon fˈɒn|oo ˈuː
suc sˈʌk|suf sˈʌf|sym sˈɪm|syl sˈɪl|par pˈɑɹ|lec lˈɛk|logged lˈɒɡd|binned bˈɪnd|seaview sˈiːvjˌuː|ngā ŋˈɑː|mihi mˈihi|tau tˈW|runga ɹˈuːŋʌ|rākau ɹˈɑːkW
e-lec-tric-i-ty ɪ, lˈɛk, tɹˈɪs, ˌɪ, ti|dis-cov-er-y dˈɪs, kˈʌv, əɹ, i|tem-per-a-ture tˈɛm, pəɹ, ə, ʧəɹ|al-pha-bet ˈal, fə, bˈɛt
ke-re-rū kˈɛ, ɹˈɛ, ɹˈuː|ta-ma-ri-ki tˈʌ, mˈʌ, ɹˈiː, kˈiː|wai-a-ta wˈI, ˈʌ, tˈʌ|ta-nga-ta tˈʌ, ŋˈʌ, tˈʌ|kō-whai kˈɔː, fˈI|wha-ka-ro-ngo fˈɑː, kˈɑː, ɹˈɔː, ŋˈɔː|ma-nu-hi-ri mˈʌ, nˈuː, hˈiː, ɹˈiː
kai-ti-a-ki kˈI, tˈiː, ˈʌ, kˈiː|wha-ka-pa-pa fˈɑː, kˈɑː, pˈɑː, pˈɑː|ra-nga-ti-ra ɹˈʌ, ŋˈʌ, tˈiː, ɹˈʌ|wha-nau-nga-ta-nga fˈʌ, nˈW, ŋˈʌ, tˈʌ, ŋˈʌ
keh kˈɛ|reh ɹˈɛ|hehh hˈɛ|ruu ɹˈuː|taah tˈʌ|maah mˈʌ|rii ɹˈiː|kii kˈiː|aah ˈʌ|ngaah ŋˈʌ|kō kˈɔː|whai fˈI|whaah fˈɑː|kaah kˈɑː|roh ɹˈɔː|ngoh ŋˈɔː|nuu nˈuː|hii hˈiː|parr pˈɑː|raah ɹˈʌ|tii tˈiː
kal kˈal|kyoo kjˈuː|ih ˈɪ|maa mˈa|jih ʤˈɪ|nay nˈA|shnn ʃᵊn|pih pˈɪ|tull tᵊl|neath nˈiːθ|comm kˈəm|myoo mjˈuː|nih nˈɪ|tee ti|ass ˈas|tro tɹˈQ|naut nˈɔːt|foh fˈQ|toh tˈQ|fuh fˈə|ruh ɹˈə|fee fi|uhh ˈə|perr pˈɜɹ|chur ʧəɹ
rih ɹˈɪ|spon spˈɒn|sih sˈɪ|bil bˈɪl|sye sˈI|kloh klˈQ|pea pˈiː|dee dˈiː|seh sˈɛ|ayt ˈAt|ann ˈan
'''
WORDS = {w.split(' ', 1)[0]: w.split(' ', 1)[1] for row in WORDS_TEXT.splitlines() if row and row[0] != '#' for w in row.split('|')}

# Words to swap before the sounds are worked out, where the same letters mean something else elsewhere.
SWAP = {
    'Kan, ga, roo': 'Kan, guh, roo',
    'or sound': 'orr sound',
    'He waka eke noa': 'Heh waka ekeh noa',
    'Ahakoa he iti, he pounamu': 'Ahakoa heh iti, heh pounamu',
    'taku toa i te toa': 'taku toa iih te toa',
    'ao tea': 'ao teaa',
    'is use blank': 'is yuce blank',
    'live alone': 'liv alone',
    'dancer bowed': 'dancer bowd',
    'take a bow': 'take a bough',
    'took a bow': 'took a bough',
    'Ana read. It': 'Ana red. It',
    'Mei read. So Mei read,': 'Mei red. So Mei red,',
    'Mum read in bed last night': 'Mum red in bed last night',
    'We read more now': 'We reed more now',
    'blank lives next door': 'blank livs next door',
    'lives next door.': 'livs next door.',
    'Use soap.': 'Yooz soap.',
    'use lights': 'yooz lights',
    'when views close': 'when views kloze',
    'find some live': 'find some liv',
    'Tear damp': 'Tair damp',
    'where Beni lives': 'where Beni livs',
    'use dates': 'yooz dates',
    'He makariri': 'Heh makariri',
    'kai a Mere': 'kai ah Mere',
    'hoki a Pāpā': 'hoki ah Pāpā',
    # The reasons
    'After tea, Ana read.': 'After tea, Ana red.',
    'then Sam read.': 'then Sam red.',
    '“Mia read” and': '“Mia red” and',
    '“Al read” stand': '“Al red” stand',
    'to think and read on': 'to think and reed on',
    'We read about the dark cave first': 'We reed about the dark cave first',
    'which we read, and': 'which we reed, and',
    'that judges read, a': 'that judges reed, a',
    '“Judges read the abstract': '“Judges reed the abstract',
    'Pleased and content are': 'Pleased and con-tent are',
    'name and date record who': 'name and date re-cord who',
    'record eggs and temp': 're-cord eggs and temp',
    '“am”': '“amm”',
    'letter of am is': 'letter of amm is',
    'in am is': 'in amm is',
    'Am, is, are': 'Amm, is, are',
    # The beats of a word
    'tem, per, a and ture': 'tem, perr, uhh and chur',
    'ke, ree and rū': 'keh, reh and ruu',
    'ta, ma, ri and ki': 'taah, maah, rii and kii',
    'wai, a and ta.': 'wai, aah and taah.',
    'ta, nga, ta.': 'taah, ngaah, taah.',
    'cal, cu, la, tor': 'kal, kyoo, lay, tor',
    'i, ma, gi, na, tion': 'ih, maa, jih, nay, shnn',
    'com, mu, ni, ty': 'comm, myoo, nih, tee',
    'as, tro, naut': 'ass, tro, naut',
    'wha, ka, ro, ngo': 'whaah, kaah, roh, ngoh',
    'ma, nu, hi, ri': 'maah, nuu, hii, rii',
    'wha, ka, pa, pa': 'whaah, kaah, parr, parr',
    'ra, nga, ti, ra': 'raah, ngaah, tii, raah',
    'nga, he and ree': 'ngaah, hehh and reh',
    'in, for, ma and tion': 'in, for, may and shnn',
    'ree, spon, si, bil, i and ty': 'rih, spon, sih, bil, ih and tee',
    'en, cy, clo, pe, di and a.': 'en, sye, kloh, pea, dee and uhh.',
    'pho, to and graph': 'foh, toh and graph',
    'pho, tog, ra and phy': 'fuh, tog, ruh and fee',
    'se, par, ate': 'seh, par, ayt',
    'hos, pi, tal': 'hos, pih, tull',
    'runga i te rākau': 'runga iih te rākau',
    'an, i, mal': 'ann, ih, mal',
}
# The same for a choice by itself, where there is no sentence to tell from.
SWAP_CHOICE = {'tear.': 'tair.', 'read.': 'red.', 'content.': 'con-tent.'}

_g2p = _american = None


NUCLEUS = re.compile('ɛː|ɔː|ɑː|ɪə|ʊə|ɜː|iː|uː|[AIOQWYaæeɛɪɒʌʊəiuɔɑɜɐᵊᵻ]')
WITH_R = {'ɛː': 'ɛɹ', 'ɔː': 'ɔɹ', 'ɑː': 'ɑɹ', 'ɪə': 'ɪɹ', 'ʊə': 'ʊɹ', 'ɜː': 'ɜɹ', 'ə': 'əɹ'}
# Words whose two ways of saying them don't line up: (British, American), for --sounds to print. Add an r by hand in WORDS.
UNEVEN: dict[str, tuple[str, str]] = {}


def keep_r(word: str, said: str, american: str) -> str:
    """The British sounds of a word with its r put back wherever the American ones have it: "ʃˈɔːt" becomes "ʃˈɔɹt"."""
    if not re.search(r'[r\d]', word.lower()) or 'ɹ' not in american or word.lower().removesuffix("'s") in WORDS:
        return said
    british, us = list(NUCLEUS.finditer(said)), list(NUCLEUS.finditer(american))
    if len(british) != len(us):
        if any(m.group() in WITH_R and said[m.end():m.end() + 1] != 'ɹ' for m in british):
            UNEVEN[word] = (said, american)
        return said
    out, at = '', 0
    for b, u in zip(british, us):
        r = american[u.end():u.end() + 1] == 'ɹ' and b.group() in WITH_R
        out += said[at:b.start()] + (WITH_R[b.group()] if r else b.group())
        at = b.end() + (r and said[b.end():b.end() + 1] == 'ɹ')
    return out + said[at:]


def is_letter(tokens: list, i: int) -> bool:
    """Is this lone capital a letter's name? "A" and "I" are words unless alone, after "long" or "the", or beside
    another letter. "A" is also a letter when it names a text: "Text A", "A is a poem, B reports"."""
    def lone(j: int) -> bool:
        return 0 <= j < len(tokens) and tokens[j].text.rstrip('.') in LETTERS
    if not lone(i):
        return False
    if tokens[i].text[0] not in 'AI':
        return True
    words = [t for t in tokens if any(c.isalnum() for c in t.text)]
    before = tokens[i - 1].text if i else ''
    if tokens[i].text == 'A' and len(words) > 1:
        after = tokens[i + 1].text if i + 1 < len(tokens) else ''
        first_of_two = words[0] is tokens[i] and any(t.text.startswith('B') and lone(j) for j, t in enumerate(tokens))
        if before.lower() in ('text', 'writer') or after in ('is', 'and', 'to') or first_of_two:
            return True
    return len(words) == 1 or before in ('long', 'the', 'to', 'does', 'each') or lone(i - 1) or lone(i + 1)


def tokens_of(text: str) -> list:
    """The line's words, each with its sounds; a word nobody has given sounds to has ❓."""
    global _g2p, _american
    if _g2p is None:
        from misaki import en
        _g2p = en.G2P(trf=False, british=True, fallback=lambda _: ('❓', 1), unk='❓')
        _american = en.G2P(trf=False, british=False, fallback=lambda _: ('❓', 1), unk='❓')
        for word, said in WORDS.items():
            for form in (word, word[0].upper() + word[1:]):
                _g2p.lexicon.golds[form] = _american.lexicon.golds[form] = said
    text = SWAP_CHOICE.get(text, text)
    for words, swap in SWAP.items():
        text = text.replace(words, swap)
    text = re.sub(r"(?<=\w)’(?=\w)", "'", text)  # an apostrophe, not a closing speech mark
    text = re.sub(r"(?<=s)’(?= [a-z])", '', text)  # "the dogs’ bowls" sounds like "the dogs bowls"
    _, tokens = _g2p(text)
    _, american = _american(text)
    if [t.text for t in tokens] != [t.text for t in american]:
        raise ValueError(f'The two word lists split this differently: {text}')
    for token, us in zip(tokens, american):
        token.phonemes = keep_r(token.text, token.phonemes or '', us.phonemes or '')
    for i, token in enumerate(tokens):
        if is_letter(tokens, i):
            token.phonemes = LETTERS[token.text[0]] + token.text[1:]  # "D." comes as one word
    return tokens


def sounds(text: str) -> str:
    """The line as Kokoro's sounds. Stops on a word nobody has given sounds to: add it to WORDS."""
    out = ''.join((t.phonemes or '') + t.whitespace for t in tokens_of(text)).strip()
    if '❓' in out:
        raise ValueError(f'No sounds for a word in: {text} ({out})')
    return out


# Little words that are said quickly in a sentence, as they sound by themselves.
ALONE = {'am': 'ˈam', 'an': 'ˈan', 'as': 'ˈaz', 'the': 'ðə', 'his': 'hˈɪz', 'been': 'bˈiːn', 'her': 'hˈɜɹ'}


def sounds_alone(word: str, sentence: str) -> str:
    """A spelling word by itself, said as it is in its sentence: "lives" in "nine lives", "use" in "you can use my ruler"."""
    word = word.rstrip('.')
    if word in ALONE:
        return ALONE[word]
    bare = word[:-1] if word.endswith("s'") else word  # "dogs'" sounds like "dogs"
    alone = [t.text for t in tokens_of(bare)]
    there = tokens_of(sentence)
    for i in range(len(there)):
        if [t.text for t in there[i:i + len(alone)]] == alone:
            said = ''.join((t.phonemes or '') + t.whitespace for t in there[i:i + len(alone)]).strip()
            if 'ˈ' in said and '❓' not in said:
                return said
    said = sounds(bare)
    # A word with no beat of its own ("was", "their") gets one, so it is said in full.
    return said if 'ˈ' in said else re.sub(NUCLEUS, lambda m: 'ˈ' + m.group(), said.replace('ˌ', ''), count=1)
