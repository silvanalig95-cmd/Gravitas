// The works that the voice lines are taken from (voices-heroes.js), and how a line stands in the table. The rule for a line is in design/writing/LINES.md.
// All of them are old works or old translations that Project Gutenberg or the Saga Database offer as public domain (checked for the USA only).
'use strict';
const SOURCES = {
  grettir: { work: 'The Saga of Grettir the Strong', by: 'translated by G. A. Hight', year: 1914, link: 'https://www.gutenberg.org/ebooks/347' },
  njal: { work: 'The Story of Burnt Njal', by: 'translated by G. W. Dasent', year: 1861, link: 'https://www.gutenberg.org/ebooks/597' },
  gisli: { work: 'The Story of Gisli the Outlaw', by: 'translated by G. W. Dasent', year: 1866, link: 'https://www.sagadb.org/gisla_saga_surssonar.en' },
  egil: { work: 'Egil’s Saga', by: 'translated by W. C. Green', year: 1893, link: 'https://www.sagadb.org/egils_saga.en' },
  volsungs: { work: 'The Story of the Volsungs', by: 'translated by E. Magnusson and W. Morris', year: 1870, link: 'https://www.gutenberg.org/ebooks/1152' },
  edda: { work: 'The Poetic Edda', by: 'translated by H. A. Bellows', year: 1923, link: 'https://www.gutenberg.org/ebooks/73533' },
  malfi: { work: 'The Duchess of Malfi', by: 'John Webster', year: 1614, link: 'https://www.gutenberg.org/ebooks/2232' },
  plague: { work: 'A Journal of the Plague Year', by: 'Daniel Defoe', year: 1722, link: 'https://www.gutenberg.org/ebooks/376' },
  ballads: { work: 'The English and Scottish Popular Ballads', by: 'F. J. Child', year: 1882, link: 'https://www.gutenberg.org/ebooks/44969' },
  malory: { work: 'Le Morte d’Arthur', by: 'Thomas Malory', year: 1485, link: 'https://www.gutenberg.org/ebooks/1251' },
  grimm: { work: 'Fairy Tales', by: 'the Brothers Grimm, translated by E. Taylor and M. Edwardes', year: 1812, link: 'https://www.gutenberg.org/ebooks/2591' },
  proverbs: { work: 'A Collection of Scotch Proverbs', by: 'Pappity Stampoy', year: 1663, link: 'https://www.gutenberg.org/ebooks/7018' },
  russian: { work: 'Russian Fairy Tales', by: 'translated by W. R. S. Ralston', year: 1873, link: 'https://www.gutenberg.org/ebooks/22373' },
  norse: { work: 'Popular Tales from the Norse', by: 'translated by G. W. Dasent', year: 1859, link: 'https://www.gutenberg.org/ebooks/8933' },
  whitedevil: { work: 'The White Devil', by: 'John Webster', year: 1612, link: 'https://www.gutenberg.org/ebooks/12915' },
  timon: { work: 'Timon of Athens', by: 'William Shakespeare', year: 1623, link: 'https://www.gutenberg.org/ebooks/1536' },
  everyman: { work: 'Everyman, with other Interludes', by: 'edited by Ernest Rhys', year: 1909, link: 'https://www.gutenberg.org/ebooks/19481' },
  spanish: { work: 'The Spanish Tragedy', by: 'Thomas Kyd', year: 1592, link: 'https://www.gutenberg.org/ebooks/35330' },
  faustus: { work: 'The Tragical History of Doctor Faustus', by: 'Christopher Marlowe', year: 1604, link: 'https://www.gutenberg.org/ebooks/779' },
  worm: { work: 'The Worm Ouroboros', by: 'E. R. Eddison', year: 1922, link: 'https://www.gutenberg.org/ebooks/67090' },
  riders: { work: 'The Black Riders, and Other Lines', by: 'Stephen Crane', year: 1895, link: 'https://www.gutenberg.org/ebooks/40786' },
  warkind: { work: 'War is Kind', by: 'Stephen Crane', year: 1899, link: 'https://www.gutenberg.org/ebooks/9870' },
  graal: { work: 'The High History of the Holy Graal', by: 'translated by Sebastian Evans', year: 1898, link: 'https://www.gutenberg.org/ebooks/750' },
  kings: { work: 'Heimskringla, the Chronicle of the Kings of Norway', by: 'Snorri Sturluson, translated by Samuel Laing', year: 1844, link: 'https://www.gutenberg.org/ebooks/598' },
  simplic: { work: 'The Adventurous Simplicissimus', by: 'H. J. C. von Grimmelshausen, translated by A. T. S. Goodrick', year: 1912, link: 'https://www.gutenberg.org/ebooks/33858' },
  berry: { work: 'My Experiences as an Executioner', by: 'James Berry', year: 1892, link: 'https://www.gutenberg.org/ebooks/46579' },
  hunting: { work: 'The Master of Game', by: 'Edward of Norwich, edited by W. A. and F. Baillie-Grohman', year: 1909, link: 'https://www.gutenberg.org/ebooks/43452' },
  monk: { work: 'The Monk and the Hangman’s Daughter', by: 'Adolphe Danziger De Castro and Ambrose Bierce', year: 1911, link: 'https://www.gutenberg.org/ebooks/38602' },
  amber: { work: 'Mary Schweidler, the Amber Witch', by: 'Wilhelm Meinhold, translated by Lady Duff Gordon', year: 1844, link: 'https://www.gutenberg.org/ebooks/8743' },
  trials: { work: 'The Chronicles of Crime, or the New Newgate Calendar', by: 'Camden Pelham', year: 1841, link: 'https://www.gutenberg.org/ebooks/46585' },
  jocelin: { work: 'The Chronicle of Jocelin of Brakelond', by: 'translated by L. C. Jane', year: 1907, link: 'https://www.gutenberg.org/ebooks/37780' },
  richard: { work: 'King Richard III', by: 'William Shakespeare', year: 1597, link: 'https://www.gutenberg.org/ebooks/1503' },
  macbeth: { work: 'Macbeth', by: 'William Shakespeare', year: 1623, link: 'https://www.gutenberg.org/ebooks/1533' },
  tambur: { work: 'Tamburlaine the Great, Part 2', by: 'Christopher Marlowe', year: 1590, link: 'https://www.gutenberg.org/ebooks/1589' },
  mariner: { work: 'The Rime of the Ancient Mariner', by: 'Samuel Taylor Coleridge', year: 1798, link: 'https://www.gutenberg.org/ebooks/151' },
  mabin: { work: 'The Mabinogion', by: 'translated by Lady Charlotte Guest', year: 1849, link: 'https://www.gutenberg.org/ebooks/5160' },
  orkney: { work: 'The Orkneyinga Saga', by: 'translated by J. A. Hjaltalin and G. Goudie, edited by J. Anderson', year: 1873, link: 'https://www.gutenberg.org/ebooks/57723' },
  gudrun: { work: 'Laxdæla Saga', by: 'translated by Muriel Press', year: 1899, link: 'https://www.gutenberg.org/ebooks/17803' },
  gawain: { work: 'Sir Gawain and the Green Knight', by: 'retold by Jessie L. Weston', year: 1898, link: 'https://www.gutenberg.org/ebooks/66084' },
  canterbury: { work: 'The Canterbury Tales', by: 'Geoffrey Chaucer, edited by D. Laing Purves', year: 1870, link: 'https://www.gutenberg.org/ebooks/2383' },
  rip: { work: 'The Sketch-Book, Rip Van Winkle', by: 'Washington Irving', year: 1819, link: 'https://www.gutenberg.org/ebooks/2048' },
  bible: { work: 'The King James Bible', by: '', year: 1611, link: 'https://www.gutenberg.org/ebooks/10' },
};
// how many words a line has, without the marks {he} and {hound} at its head
const words = t => t.replace(/^\{[\w-]+\} /, '').replace(/[*.,!?…:;“”]/g, ' ').trim().split(/\s+/).length;
// ---- text and original share most of their words. An old form counts as the new one: thou and you, hath and has, goeth and goes ----
const OLD = { thou: 'you', thee: 'you', ye: 'you', thy: 'your', thine: 'your', mine: 'my', hath: 'has', doth: 'does', dost: 'do', art: 'are', shalt: 'shall', wilt: 'will', hast: 'have', wert: 'were', wast: 'were', unto: 'to', upon: 'on', saith: 'say', says: 'say', nought: 'nothing', naught: 'nothing', wherefore: 'why', nay: 'no', aye: 'ever', oft: 'often', didst: 'did', tis: 'it is', im: 'i am', ill: 'i will', whats: 'what is', dont: 'do not', cant: 'cannot', id: 'i would', be: 'is', his: 'its', sittest: 'sit', whoso: 'whoever', ere: 'before',
  // the Scots of the proverbs
  neirest: 'nearest', widdie: 'gallows', quhiles: 'sometimes', whiles: 'sometimes', hes: 'has', bairn: 'child', gang: 'walks', dyke: 'wall', sicker: 'sure' };
const stem = w => w.replace(/(eth|est|ing|ed|es|s|e)$/, '') || w;
const bag = t => t.toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z]+/g, ' ').trim().split(' ').flatMap(w => (OLD[w] || w).split(' ')).map(stem);
const shared = (text, original) => { const o = new Set(bag(original)), t = bag(text.replace(/^\{[\w-]+\} /, '')); return t.filter(w => o.has(w)).length / t.length; };
module.exports = { SOURCES, words, shared };
