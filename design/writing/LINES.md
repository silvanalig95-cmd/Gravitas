# Lines written by people

**What the designer decided (30 December):**
- Our own short lines, one to three sentences, stay. Many of them are good.
- Beside them stand lines from works that people wrote, so that one thing says something else in another run.
- Anything longer, and anything that tells a story, is taken from a real work and kept close to it. We do not write story prose of our own.

**The rule for a line**
1. Take a real line. Keep its thought, its order, and its plainness.
2. Change only what stands in the way today: thou, hath, methinks, names of people and places, old spelling.
3. Keep the original and its source beside it, so that anybody can check how far it has moved.
4. It has to fit the thing it stands on: a stranger who sees the name, the picture, and the line must see why. A fine line in the wrong place is a wrong line.
5. No line is better than a weak one. A line in a fight has at most 12 words, a line on a card or a person at most about 20, a scene at most 70, a passage of an Ordeal at most 90.
6. What a choice does is never told by such a line. It stands beside it, in plain words.
7. Leave out what everybody knows by heart. A famous verse pulls the player out of this world.

**What makes a good find:** somebody who was there and says one exact thing. A hangman praises a rope. A chronicler counts. A man in a siege asks for salt. Look in
records, letters, chronicles, manuals, and sagas before you look in poetry.

**How it works**

| File | What it does |
|---|---|
| `library/sources.json` | The works, with links. `library/fetch.py` loads them as plain text into `library/raw/` (not in the repository) |
| `library/find.py` | Finds sentences, talk, or whole passages by a word, over all works or some |
| `library/places.js` | Lists every text in the game with its place, what the thing does, and our own line |
| `lines/*.json` | The further lines: `at` (the place), `text`, `original`, `source`. `…` in an original marks words left out |
| `library/credits.json` | A plainer title and name for some works, as the game's menu shows them (“Whose words these are”). Volumes of one work stand once |
| `library/check.py` | Proves each line: the original stands in the work, the line is close to it, and it is short enough |
| `play/game/lines.js` | Deals one line of all for each thing, by the seed of the run |

**Where it stands (31 December):** 2144 lines from 235 works stand in the game: 913 on cards, 225 on enemies, 350 in events and leads, and 656 on gear, people, traits, and places. Each was read
against the thing it stands on. The library holds 256 works; 62 of them are scans or web pages without a plain text to load, and their link leads to the book. Left out for good: works whose rights are clear only through a modern translation, and every modern rule book.

**What was struck in the reading, so that it is not proposed again**
- A line in the place of something the player must know (what a place holds, what a school does, what somebody owes).
- A scene without the thing a choice speaks of, or with a thing that cannot be there (a window in an open field).
- One passage in two places. The thing it fits best keeps it.
- Proverbs that need a second reading, and lines that sound like a promised effect.

**Sources of the first selection** (old works and old translations; Project Gutenberg and the Saga Database offer them as public domain. Checked for the USA only)

| Short | Work | From |
|---|---|---|
| Grettir | The Saga of Grettir the Strong, translated by G. A. Hight, 1914 | https://www.gutenberg.org/ebooks/347 |
| Njal | The Story of Burnt Njal, translated by G. W. Dasent, 1861 | https://www.gutenberg.org/ebooks/597 |
| Gisli | The Story of Gisli the Outlaw, translated by G. W. Dasent, 1866 | https://www.sagadb.org/gisla_saga_surssonar.en |
| Egil | Egil's Saga, translated by W. C. Green, 1893 | https://www.sagadb.org/egils_saga.en |
| Volsungs | The Story of the Volsungs, translated by E. Magnusson and W. Morris, 1870 | https://www.gutenberg.org/ebooks/1152 |
| Edda | The Poetic Edda, translated by H. A. Bellows, 1923 | https://www.gutenberg.org/ebooks/73533 |
| Malfi | John Webster, The Duchess of Malfi, 1614 | https://www.gutenberg.org/ebooks/2232 |
| Plague | Daniel Defoe, A Journal of the Plague Year, 1722 | https://www.gutenberg.org/ebooks/376 |
| Ballads | F. J. Child, The English and Scottish Popular Ballads, 1882 | https://www.gutenberg.org/ebooks/44969 |
| Bible | King James Bible, 1611 | https://www.gutenberg.org/ebooks/10 |

## A first selection

| Where | The line in the game | The original | Source |
|---|---|---|---|
| You are badly hurt | They use broad spears these days. | They use broad spear-blades nowadays. | Grettir |
| An enemy has hurt you badly | I do not think you will suffer long with this wound. | I do not think that you will suffer very long with this wound. | Grettir |
| An enemy greets you | I want to fight with you. | I want to fight with you. | Grettir |
| An enemy greets you | You have come far to seek me. Some of you will bear the marks of it. | You have come far to seek me, and some of you shall bear the marks of our game before we part. | Grettir |
| An enemy calls for more men | Let us all run at him at once. He has no shield. | Let us run all of us upon him at once; he has no shield and we shall have his life in our hands. | Njal |
| An enemy winds up | Now I am only three feet short of my aim. | Now am I but three feet short of my aim. | Egil |
| An enemy kills quietly | Strangling is a very quiet death. | Strangling is a very quiet death. | Malfi |
| An enemy goes for your head | I will not give you time to pray. | I 'll not give thee so much leisure as to pray. | Malfi |
| You begin a fight against many | I am not afraid of ghosts. It will be less dull. | I am not afraid of ghosts. It will be the less dull. | Grettir |
| You lose a follower | Bare is his back who has no brother. | Bare is his back who has no brother! | Grettir |
| You win | Work not done needs no reward. | Work not done needs no reward. | Grettir |
| You rob somebody | I must have this. I often stoop to little things. | I must have this; I often stoop to little things. | Grettir |
| You arrive with blood on you | Why is your axe bloody? | Why is thine axe bloody? | Njal |
| A town that has seen too much | Our housecarls are not allowed to die of old age. | Hallgerda does not let our housecarles die of old age. | Njal |
| Somebody warns you | Do not carry the banner. Everybody who carries it gets killed. | Don't bear the banner! For all they who bear it get their death. | Njal |
| A gift with a price | I see that you took it as a gift. May this ring not be your death. | I see plainly that thou must have taken it as a gift, and may this ring not be thy death! | Njal |
| Cursed gold | The gold that I owned will be your death too. | for that same gold which I have owned shall be thy bane too. | Volsungs |
| Somebody dead | Why is your hand so cold? | Why is thy hand so cold, Thorgrim? | Gisli |
| Two jobs | Which of us fights the berserk today, and which of us slaughters the calf? | Which of us twain now shall fight with the Bearsark to-day, and which of us shall slaughter the calf? | Gisli |
| An inn | I would give you better drink if I had any. | I should like (said Bard) to give you better drink if I had any. | Egil |
| Advice | Tell one man your thoughts, but beware of two. What three know, everybody knows. | Tell one thy thoughts, but beware of two,— All know what is known to three. | Edda |
| Advice | The wolf that lies idle wins little meat. | The wolf that lies idle shall win little meat | Edda |
| A dead man on the road | It is better to live than to lie a corpse. The living man gets the cow. | It is better to live than to lie a corpse, The live man catches the cow | Edda |
| A battlefield | In every fur coat I look for a fist. | in each furry coat a fist I look for. | Edda |
| The end of a run | Cattle die, and kinsmen die, and you will die yourself. One thing I know that never dies: what is said of a dead man. | Cattle die, and kinsmen die, And so one dies one's self; One thing I know that never dies, The fame of a dead man's deeds. | Edda |
| A plague house | The dead cart has not taken me yet. They have promised to call next week. | the dead cart had not taken him yet, but that they had promised to call for him next week. | Plague |
| A plague town | Most of the midwives are dead. | Most of the midwives were dead, especially of such as served the poor; | Plague |
| A hanging | What death do you wish to die? | What death dost thou desire to die, Son Davie, son Davie? | Ballads |
| Your lover's grave | Better men have died for my sake. Their graves are growing green. | Many better's died for my sake, Their graves are growing green. | Ballads |
| Running away | A living dog is better than a dead lion. | for a living dog is better than a dead lion. | Bible, Ecclesiastes 9:4 |
| The dead walk | Men will look for death and not find it. They will want to die, and death will run from them. | And in those days shall men seek death, and shall not find it; and shall desire to die, and death shall flee from them. | Bible, Revelation 9:6 |
| A land without a lord | There was no king in those days. Everybody did what seemed right to him. | In those days there was no king in Israel, but every man did that which was right in his own eyes. | Bible, Judges 17:6 |
| The Penitent, badly hurt | He has broken my teeth with gravel. He has covered me with ashes. | He hath also broken my teeth with gravel stones, he hath covered me with ashes. | Bible, Lamentations 3:16 |
| A quarrel that is not yours | He who joins a quarrel that is not his takes a dog by the ears. | He that passeth by, and meddleth with strife belonging not to him, is like one that taketh a dog by the ears. | Bible, Proverbs 26:17 |
| Hunger | We got our bread at the risk of our lives. | We gat our bread with the peril of our lives because of the sword of the wilderness. | Bible, Lamentations 5:9 |
