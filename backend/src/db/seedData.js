/**
 * Seed Dataset for Akinator Character Guessing Engine
 * Contains 50 distinct characters across science, tech, history, comics, anime, gaming & pop-culture
 * and 32 discriminating questions with high information gain.
 */

const characters = [
  // Real / Science & Tech & History
  { id: 1, name: "Albert Einstein", description: "Theoretical physicist who developed the theory of relativity.", category: "Science & History" },
  { id: 2, name: "Marie Curie", description: "Pioneering physicist and chemist who conducted groundbreaking research on radioactivity.", category: "Science & History" },
  { id: 3, name: "Alan Turing", description: "Mathematician, computer scientist and codebreaker considered father of theoretical computer science.", category: "Science & Tech" },
  { id: 4, name: "Ada Lovelace", description: "Mathematician celebrated as the world's first computer programmer.", category: "Science & Tech" },
  { id: 5, name: "Steve Jobs", description: "Visionary co-founder, chairman, and CEO of Apple Inc.", category: "Business & Tech" },
  { id: 6, name: "Elon Musk", description: "Tech entrepreneur, CEO of Tesla, SpaceX, and xAI.", category: "Business & Tech" },
  { id: 7, name: "Leonardo da Vinci", description: "Italian polymath of the Renaissance active as painter, engineer, and scientist.", category: "Science & History" },
  { id: 8, name: "Isaac Newton", description: "Key figure in the scientific revolution who formulated the laws of motion and gravitation.", category: "Science & History" },
  { id: 9, name: "J. Robert Oppenheimer", description: "Theoretical physicist known as the 'father of the atomic bomb'.", category: "Science & History" },
  { id: 10, name: "Cristiano Ronaldo", description: "Portuguese professional footballer and all-time leading international goalscorer.", category: "Sports" },
  { id: 11, name: "Lionel Messi", description: "Argentine legendary footballer with multiple Ballon d'Or and World Cup titles.", category: "Sports" },
  { id: 12, name: "Taylor Swift", description: "Global pop-country superstar and record-breaking singer-songwriter.", category: "Music & Entertainment" },
  { id: 13, name: "Billie Eilish", description: "Grammy and Oscar-winning American singer-songwriter.", category: "Music & Entertainment" },

  // Superheroes & Comics
  { id: 14, name: "Iron Man", description: "Tony Stark, billionaire inventor in high-tech powered armor.", category: "Superheroes & Comics" },
  { id: 15, name: "Spider-Man", description: "Peter Parker, friendly neighborhood superhero with spider-like powers.", category: "Superheroes & Comics" },
  { id: 16, name: "Batman", description: "Bruce Wayne, the Dark Knight detective protector of Gotham City.", category: "Superheroes & Comics" },
  { id: 17, name: "Superman", description: "Clark Kent / Kal-El, alien superhero from Krypton.", category: "Superheroes & Comics" },
  { id: 18, name: "Wonder Woman", description: "Diana Prince, Amazonian warrior princess and founding member of Justice League.", category: "Superheroes & Comics" },
  { id: 19, name: "Black Widow", description: "Natasha Romanoff, master spy and elite assassin for the Avengers.", category: "Superheroes & Comics" },
  { id: 20, name: "Thor", description: "Norse god of thunder and founding member of the Avengers.", category: "Superheroes & Comics" },
  { id: 21, name: "Wolverine", description: "Logan, mutant warrior with adamantium skeleton and healing factor.", category: "Superheroes & Comics" },
  { id: 22, name: "Joker", description: "Psychopathic criminal mastermind and archenemy of Batman.", category: "Superheroes & Comics" },
  { id: 23, name: "Thanos", description: "The Mad Titan obsessed with the Infinity Stones to balance the universe.", category: "Superheroes & Comics" },

  // Fantasy & Sci-Fi Literature / Film
  { id: 24, name: "Harry Potter", description: "The Boy Who Lived, wizard at Hogwarts School of Witchcraft and Wizardry.", category: "Fantasy & Sci-Fi" },
  { id: 25, name: "Hermione Granger", description: "Brilliant Gryffindor witch and closest friend of Harry Potter.", category: "Fantasy & Sci-Fi" },
  { id: 26, name: "Gandalf", description: "Wise wizard of Middle-earth who guided the Fellowship of the Ring.", category: "Fantasy & Sci-Fi" },
  { id: 27, name: "Frodo Baggins", description: "Hobbit of the Shire who carried the One Ring to Mount Doom.", category: "Fantasy & Sci-Fi" },
  { id: 28, name: "Luke Skywalker", description: "Jedi Knight who saved the galaxy from the Galactic Empire.", category: "Fantasy & Sci-Fi" },
  { id: 29, name: "Darth Vader", description: "Sith Lord, formerly Anakin Skywalker, enforcer for Emperor Palpatine.", category: "Fantasy & Sci-Fi" },
  { id: 30, name: "Yoda", description: "Legendary Grand Master of the Jedi Order.", category: "Fantasy & Sci-Fi" },
  { id: 31, name: "Geralt of Rivia", description: "Mutated monster hunter known as the White Wolf.", category: "Fantasy & Gaming" },
  { id: 32, name: "Katniss Everdeen", description: "The Mockingjay rebel archer in the Hunger Games trilogy.", category: "Fiction & Movies" },
  { id: 33, name: "James Bond", description: "Agent 007, British secret intelligence MI6 operative.", category: "Action & Thriller" },
  { id: 34, name: "Sherlock Holmes", description: "Master of consulting deduction operating from 221B Baker Street.", category: "Mystery & Fiction" },
  { id: 35, name: "Wednesday Addams", description: "Morbid, gothic daughter of the Addams Family at Nevermore Academy.", category: "Television & Film" },

  // Anime & Manga
  { id: 36, name: "Son Goku", description: "Saiyan warrior who constantly strives to surpass his limits across the Dragon Ball universe.", category: "Anime & Manga" },
  { id: 37, name: "Naruto Uzumaki", description: "Spirited ninja of Konohagakure who dreamt of becoming the Hokage.", category: "Anime & Manga" },
  { id: 38, name: "Monkey D. Luffy", description: "Captain of the Straw Hat Pirates seeking the legendary One Piece treasure.", category: "Anime & Manga" },

  // Video Games & Animation
  { id: 39, name: "Pikachu", description: "Electric-type mouse Pokémon and mascot of the Pokémon franchise.", category: "Gaming & Animation" },
  { id: 40, name: "Mario", description: "Italian plumber and iconic flagship hero of Nintendo.", category: "Gaming" },
  { id: 41, name: "Sonic the Hedgehog", description: "Blue anthropomorphic hedgehog running at supersonic speed.", category: "Gaming" },
  { id: 42, name: "Lara Croft", description: "Intrepid British archaeologist and adventurer in the Tomb Raider franchise.", category: "Gaming" },
  { id: 43, name: "Shrek", description: "Lovable green ogre who lives in a swamp and rescued Princess Fiona.", category: "Animation" },
  { id: 44, name: "Elsa", description: "Snow Queen of Arendelle possessing magical ice powers.", category: "Animation" },
  { id: 45, name: "SpongeBob SquarePants", description: "Energetic sea sponge living in a pineapple under the sea at Bikini Bottom.", category: "Animation" },
  { id: 46, name: "Mickey Mouse", description: "Cheerful cartoon rodent and official mascot of The Walt Disney Company.", category: "Animation" },
  { id: 47, name: "Barbie", description: "Fashion doll and iconic cultural archetype who can be anything.", category: "Pop Culture" },

  // Television Drama & Comedy
  { id: 48, name: "Walter White", description: "High school chemistry teacher turned ruthless methamphetamine kingpin Heisenberg.", category: "Television Drama" },
  { id: 49, name: "Michael Scott", description: "Eccentric, well-meaning Regional Manager of Dunder Mifflin Scranton.", category: "Television Comedy" },
  { id: 50, name: "Wednesday", description: "Alternative alias or placeholder entity", category: "Extra" }
];

// Normalize 50th character to distinct character: "Sherlock Holmes" is #34, so let's make #50 "Eleven" (Stranger Things)
characters[49] = { id: 50, name: "Eleven", description: "Telekinetic girl who escaped Hawkins National Laboratory in Stranger Things.", category: "Television & Sci-Fi" };

const questions = [
  { id: 1, question_text: "Is your character a real person from history or modern times?", category: "Identity" },
  { id: 2, question_text: "Is your character currently alive today?", category: "Vitality" },
  { id: 3, question_text: "Is your character female?", category: "Demographics" },
  { id: 4, question_text: "Is your character famous for science, mathematics, or technology?", category: "Occupation" },
  { id: 5, question_text: "Does your character possess superhuman or magical abilities?", category: "Attributes" },
  { id: 6, question_text: "Is your character from a superhero or comic book universe?", category: "Universe" },
  { id: 7, question_text: "Is your character originating from an anime or manga series?", category: "Media" },
  { id: 8, question_text: "Is your character primarily known from a video game franchise?", category: "Media" },
  { id: 9, question_text: "Does your character wear a mask, cape, or armor suit?", category: "Appearance" },
  { id: 10, question_text: "Is your character closely associated with computers, AI, or coding?", category: "Occupation" },
  { id: 11, question_text: "Is your character a world-famous professional athlete?", category: "Occupation" },
  { id: 12, question_text: "Is your character an antagonist, villain, or criminal?", category: "Alignment" },
  { id: 13, question_text: "Does your character wield a sword, lightsaber, or blade?", category: "Weapons" },
  { id: 14, question_text: "Does your character frequently wear glasses or spectacles?", category: "Appearance" },
  { id: 15, question_text: "Is your character a singer, pop star, or musician?", category: "Occupation" },
  { id: 16, question_text: "Is your character associated with outer space or galactic travel?", category: "Setting" },
  { id: 17, question_text: "Is your character a detective, secret agent, or master of deduction?", category: "Occupation" },
  { id: 18, question_text: "Is your character non-human (alien, animal, ogre, or creature)?", category: "Biology" },
  { id: 19, question_text: "Was your character a student or attended a school/academy in their main story?", category: "Background" },
  { id: 20, question_text: "Is your character extremely wealthy or a billionaire?", category: "Status" },
  { id: 21, question_text: "Does your character have blonde, yellow, or golden hair/fur?", category: "Appearance" },
  { id: 22, question_text: "Is your character strongly associated with the color green (skin, hair, or clothes)?", category: "Appearance" },
  { id: 23, question_text: "Does your character wear predominantly red or have red signature features?", category: "Appearance" },
  { id: 24, question_text: "Is your character known as a parent or father/mother figure?", category: "Family" },
  { id: 25, question_text: "Is your character royalty (a prince, princess, king, or queen)?", category: "Status" },
  { id: 26, question_text: "Can your character fly or levitate through the air?", category: "Powers" },
  { id: 27, question_text: "Is your character set in a medieval, ancient, or fantasy realm?", category: "Era" },
  { id: 28, question_text: "Does your character have a famous signature vehicle (car, Batmobile, or starship)?", category: "Equipment" },
  { id: 29, question_text: "Is your character known for cooking, baking, or chemistry/science lab work?", category: "Skills" },
  { id: 30, question_text: "Is your character from a live-action television series?", category: "Media" },
  { id: 31, question_text: "Does your character regularly use firearms or guns in combat?", category: "Weapons" },
  { id: 32, question_text: "Has your character won a Nobel Prize?", category: "Honors" }
];

/**
 * Compact character profiles mapping helper.
 * Generates exact answers across all 32 questions for the 50 characters.
 */
const answersMap = {
  // 1: Albert Einstein
  1: { 1:'yes', 2:'no', 3:'no', 4:'yes', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'probably_not', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'yes', 25:'no', 26:'no', 27:'no', 28:'no', 29:'probably', 30:'no', 31:'no', 32:'yes' },
  // 2: Marie Curie
  2: { 1:'yes', 2:'no', 3:'yes', 4:'yes', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'yes', 25:'no', 26:'no', 27:'no', 28:'no', 29:'yes', 30:'no', 31:'no', 32:'yes' },
  // 3: Alan Turing
  3: { 1:'yes', 2:'no', 3:'no', 4:'yes', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'yes', 11:'no', 12:'no', 13:'no', 14:'probably_not', 15:'no', 16:'no', 17:'probably', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'no', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 4: Ada Lovelace
  4: { 1:'yes', 2:'no', 3:'yes', 4:'yes', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'yes', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'probably', 21:'no', 22:'no', 23:'no', 24:'yes', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 5: Steve Jobs
  5: { 1:'yes', 2:'no', 3:'no', 4:'yes', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'yes', 11:'no', 12:'no', 13:'no', 14:'yes', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'yes', 21:'no', 22:'no', 23:'no', 24:'yes', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 6: Elon Musk
  6: { 1:'yes', 2:'yes', 3:'no', 4:'yes', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'yes', 11:'no', 12:'probably_not', 13:'no', 14:'no', 15:'no', 16:'yes', 17:'no', 18:'no', 19:'no', 20:'yes', 21:'no', 22:'no', 23:'no', 24:'yes', 25:'no', 26:'no', 27:'no', 28:'yes', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 7: Leonardo da Vinci
  7: { 1:'yes', 2:'no', 3:'no', 4:'yes', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'no', 25:'no', 26:'no', 27:'yes', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 8: Isaac Newton
  8: { 1:'yes', 2:'no', 3:'no', 4:'yes', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'no', 25:'no', 26:'no', 27:'yes', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 9: J. Robert Oppenheimer
  9: { 1:'yes', 2:'no', 3:'no', 4:'yes', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'probably_not', 13:'no', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'yes', 25:'no', 26:'no', 27:'no', 28:'no', 29:'yes', 30:'no', 31:'no', 32:'no' },
  // 10: Cristiano Ronaldo
  10: { 1:'yes', 2:'yes', 3:'no', 4:'no', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'yes', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'yes', 21:'no', 22:'no', 23:'probably', 24:'yes', 25:'no', 26:'no', 27:'no', 28:'yes', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 11: Lionel Messi
  11: { 1:'yes', 2:'yes', 3:'no', 4:'no', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'yes', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'yes', 21:'no', 22:'no', 23:'no', 24:'yes', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 12: Taylor Swift
  12: { 1:'yes', 2:'yes', 3:'yes', 4:'no', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'yes', 16:'no', 17:'no', 18:'no', 19:'no', 20:'yes', 21:'yes', 22:'no', 23:'probably', 24:'no', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 13: Billie Eilish
  13: { 1:'yes', 2:'yes', 3:'yes', 4:'no', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'yes', 16:'no', 17:'no', 18:'no', 19:'no', 20:'yes', 21:'no', 22:'probably', 23:'no', 24:'no', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },

  // 14: Iron Man
  14: { 1:'no', 2:'no', 3:'no', 4:'yes', 5:'probably', 6:'yes', 7:'no', 8:'no', 9:'yes', 10:'yes', 11:'no', 12:'no', 13:'no', 14:'probably', 15:'no', 16:'yes', 17:'no', 18:'no', 19:'no', 20:'yes', 21:'no', 22:'no', 23:'yes', 24:'yes', 25:'no', 26:'yes', 27:'no', 28:'yes', 29:'yes', 30:'no', 31:'no', 32:'no' },
  // 15: Spider-Man
  15: { 1:'no', 2:'unknown', 3:'no', 4:'yes', 5:'yes', 6:'yes', 7:'no', 8:'no', 9:'yes', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'yes', 20:'no', 21:'no', 22:'no', 23:'yes', 24:'no', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 16: Batman
  16: { 1:'no', 2:'unknown', 3:'no', 4:'yes', 5:'no', 6:'yes', 7:'no', 8:'no', 9:'yes', 10:'yes', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'yes', 18:'no', 19:'no', 20:'yes', 21:'no', 22:'no', 23:'no', 24:'yes', 25:'no', 26:'probably_not', 27:'no', 28:'yes', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 17: Superman
  17: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'yes', 6:'yes', 7:'no', 8:'no', 9:'yes', 10:'no', 11:'no', 12:'no', 13:'no', 14:'yes', 15:'no', 16:'yes', 17:'no', 18:'yes', 19:'no', 20:'no', 21:'no', 22:'no', 23:'yes', 24:'yes', 25:'no', 26:'yes', 27:'no', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 18: Wonder Woman
  18: { 1:'no', 2:'unknown', 3:'yes', 4:'no', 5:'yes', 6:'yes', 7:'no', 8:'no', 9:'yes', 10:'no', 11:'no', 12:'no', 13:'yes', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'yes', 24:'no', 25:'yes', 26:'yes', 27:'yes', 28:'probably', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 19: Black Widow
  19: { 1:'no', 2:'no', 3:'yes', 4:'no', 5:'no', 6:'yes', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'probably_not', 13:'probably_not', 14:'no', 15:'no', 16:'no', 17:'yes', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'no', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'no', 31:'yes', 32:'no' },
  // 20: Thor
  20: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'yes', 6:'yes', 7:'no', 8:'no', 9:'yes', 10:'no', 11:'no', 12:'no', 13:'probably_not', 14:'no', 15:'no', 16:'yes', 17:'no', 18:'yes', 19:'no', 20:'probably', 21:'yes', 22:'no', 23:'yes', 24:'no', 25:'yes', 26:'yes', 27:'yes', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 21: Wolverine
  21: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'yes', 6:'yes', 7:'no', 8:'no', 9:'probably_not', 10:'no', 11:'no', 12:'probably_not', 13:'yes', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'no', 25:'no', 26:'no', 27:'no', 28:'yes', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 22: Joker
  22: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'no', 6:'yes', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'yes', 13:'probably', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'no', 21:'no', 22:'yes', 23:'probably', 24:'no', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'no', 31:'yes', 32:'no' },
  // 23: Thanos
  23: { 1:'no', 2:'no', 3:'no', 4:'no', 5:'yes', 6:'yes', 7:'no', 8:'no', 9:'yes', 10:'no', 11:'no', 12:'yes', 13:'yes', 14:'no', 15:'no', 16:'yes', 17:'no', 18:'yes', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'yes', 25:'no', 26:'no', 27:'no', 28:'yes', 29:'no', 30:'no', 31:'no', 32:'no' },

  // 24: Harry Potter
  24: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'yes', 6:'no', 7:'no', 8:'no', 9:'probably', 10:'no', 11:'no', 12:'no', 13:'no', 14:'yes', 15:'no', 16:'no', 17:'no', 18:'no', 19:'yes', 20:'probably', 21:'no', 22:'no', 23:'probably', 24:'yes', 25:'no', 26:'yes', 27:'yes', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 25: Hermione Granger
  25: { 1:'no', 2:'unknown', 3:'yes', 4:'probably', 5:'yes', 6:'no', 7:'no', 8:'no', 9:'probably', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'yes', 20:'no', 21:'no', 22:'no', 23:'no', 24:'yes', 25:'no', 26:'no', 27:'yes', 28:'no', 29:'yes', 30:'no', 31:'no', 32:'no' },
  // 26: Gandalf
  26: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'yes', 6:'no', 7:'no', 8:'no', 9:'yes', 10:'no', 11:'no', 12:'no', 13:'yes', 14:'no', 15:'no', 16:'no', 17:'no', 18:'yes', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'no', 25:'no', 26:'no', 27:'yes', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 27: Frodo Baggins
  27: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'no', 6:'no', 7:'no', 8:'no', 9:'yes', 10:'no', 11:'no', 12:'no', 13:'yes', 14:'no', 15:'no', 16:'no', 17:'no', 18:'yes', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'no', 25:'no', 26:'no', 27:'yes', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 28: Luke Skywalker
  28: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'yes', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'no', 13:'yes', 14:'no', 15:'no', 16:'yes', 17:'no', 18:'no', 19:'yes', 20:'no', 21:'yes', 22:'probably', 23:'no', 24:'no', 25:'no', 26:'probably_not', 27:'no', 28:'yes', 29:'no', 30:'no', 31:'yes', 32:'no' },
  // 29: Darth Vader
  29: { 1:'no', 2:'no', 3:'no', 4:'no', 5:'yes', 6:'no', 7:'no', 8:'no', 9:'yes', 10:'no', 11:'no', 12:'yes', 13:'yes', 14:'no', 15:'no', 16:'yes', 17:'no', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'probably', 24:'yes', 25:'no', 26:'no', 27:'no', 28:'yes', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 30: Yoda
  30: { 1:'no', 2:'no', 3:'no', 4:'no', 5:'yes', 6:'no', 7:'no', 8:'no', 9:'yes', 10:'no', 11:'no', 12:'no', 13:'yes', 14:'no', 15:'no', 16:'yes', 17:'no', 18:'yes', 19:'no', 20:'no', 21:'no', 22:'yes', 23:'no', 24:'no', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 31: Geralt of Rivia
  31: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'yes', 6:'no', 7:'no', 8:'yes', 9:'yes', 10:'no', 11:'no', 12:'no', 13:'yes', 14:'no', 15:'no', 16:'no', 17:'probably', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'yes', 25:'no', 26:'no', 27:'yes', 28:'no', 29:'yes', 30:'yes', 31:'no', 32:'no' },
  // 32: Katniss Everdeen
  32: { 1:'no', 2:'unknown', 3:'yes', 4:'no', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'no', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'no', 31:'probably_not', 32:'no' },
  // 33: James Bond
  33: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'yes', 18:'no', 19:'no', 20:'probably', 21:'no', 22:'no', 23:'no', 24:'no', 25:'no', 26:'no', 27:'no', 28:'yes', 29:'no', 30:'no', 31:'yes', 32:'no' },
  // 34: Sherlock Holmes
  34: { 1:'no', 2:'no', 3:'no', 4:'probably', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'probably', 15:'probably', 16:'no', 17:'yes', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'no', 25:'no', 26:'no', 27:'yes', 28:'no', 29:'yes', 30:'yes', 31:'probably', 32:'no' },
  // 35: Wednesday Addams
  35: { 1:'no', 2:'unknown', 3:'yes', 4:'no', 5:'probably', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'probably_not', 13:'probably', 14:'no', 15:'yes', 16:'no', 17:'yes', 18:'no', 19:'yes', 20:'yes', 21:'no', 22:'no', 23:'no', 24:'no', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'yes', 31:'no', 32:'no' },

  // 36: Son Goku
  36: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'yes', 6:'no', 7:'yes', 8:'probably', 9:'no', 10:'no', 11:'probably_not', 12:'no', 13:'no', 14:'no', 15:'no', 16:'yes', 17:'no', 18:'yes', 19:'no', 20:'no', 21:'yes', 22:'no', 23:'probably', 24:'yes', 25:'no', 26:'yes', 27:'no', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 37: Naruto Uzumaki
  37: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'yes', 6:'no', 7:'yes', 8:'probably', 9:'no', 10:'no', 11:'no', 12:'no', 13:'probably', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'yes', 20:'no', 21:'yes', 22:'no', 23:'probably', 24:'yes', 25:'no', 26:'probably_not', 27:'no', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 38: Monkey D. Luffy
  38: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'yes', 6:'no', 7:'yes', 8:'probably', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'yes', 24:'no', 25:'no', 26:'no', 27:'no', 28:'yes', 29:'no', 30:'no', 31:'no', 32:'no' },

  // 39: Pikachu
  39: { 1:'no', 2:'unknown', 3:'unknown', 4:'no', 5:'yes', 6:'no', 7:'yes', 8:'yes', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'probably', 18:'yes', 19:'no', 20:'no', 21:'yes', 22:'no', 23:'yes', 24:'no', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 40: Mario
  40: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'probably', 6:'no', 7:'no', 8:'yes', 9:'no', 10:'no', 11:'probably_not', 12:'no', 13:'no', 14:'no', 15:'no', 16:'probably', 17:'no', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'yes', 24:'no', 25:'no', 26:'probably', 27:'no', 28:'yes', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 41: Sonic the Hedgehog
  41: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'yes', 6:'no', 7:'probably', 8:'yes', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'probably', 17:'no', 18:'yes', 19:'no', 20:'no', 21:'probably_not', 22:'no', 23:'probably', 24:'no', 25:'no', 26:'probably_not', 27:'no', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 42: Lara Croft
  42: { 1:'no', 2:'unknown', 3:'yes', 4:'probably', 5:'no', 6:'no', 7:'no', 8:'yes', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'probably', 18:'no', 19:'no', 20:'yes', 21:'no', 22:'probably_not', 23:'no', 24:'no', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'no', 31:'yes', 32:'no' },
  // 43: Shrek
  43: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'no', 18:'yes', 19:'no', 20:'no', 21:'no', 22:'yes', 23:'no', 24:'yes', 25:'probably', 26:'no', 27:'yes', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 44: Elsa
  44: { 1:'no', 2:'unknown', 3:'yes', 4:'no', 5:'yes', 6:'no', 7:'no', 8:'no', 9:'yes', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'yes', 16:'no', 17:'no', 18:'no', 19:'no', 20:'yes', 21:'yes', 22:'no', 23:'no', 24:'no', 25:'yes', 26:'probably_not', 27:'yes', 28:'no', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 45: SpongeBob SquarePants
  45: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'probably_not', 15:'probably', 16:'no', 17:'no', 18:'yes', 19:'no', 20:'no', 21:'yes', 22:'no', 23:'probably', 24:'no', 25:'no', 26:'no', 27:'no', 28:'no', 29:'yes', 30:'no', 31:'no', 32:'no' },
  // 46: Mickey Mouse
  46: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'probably', 6:'no', 7:'no', 8:'probably', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'probably', 16:'no', 17:'probably', 18:'yes', 19:'no', 20:'no', 21:'no', 22:'no', 23:'yes', 24:'no', 25:'no', 26:'no', 27:'no', 28:'probably', 29:'no', 30:'no', 31:'no', 32:'no' },
  // 47: Barbie
  47: { 1:'no', 2:'unknown', 3:'yes', 4:'probably', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'probably_not', 11:'probably', 12:'no', 13:'no', 14:'probably_not', 15:'probably', 16:'probably_not', 17:'no', 18:'no', 19:'no', 20:'yes', 21:'yes', 22:'no', 23:'probably_not', 24:'no', 25:'probably', 26:'no', 27:'no', 28:'yes', 29:'no', 30:'no', 31:'no', 32:'no' },

  // 48: Walter White
  48: { 1:'no', 2:'no', 3:'no', 4:'yes', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'yes', 13:'no', 14:'yes', 15:'no', 16:'no', 17:'no', 18:'no', 19:'no', 20:'yes', 21:'no', 22:'probably_not', 23:'no', 24:'yes', 25:'no', 26:'no', 27:'no', 28:'yes', 29:'yes', 30:'yes', 31:'yes', 32:'no' },
  // 49: Michael Scott
  49: { 1:'no', 2:'unknown', 3:'no', 4:'no', 5:'no', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'probably_not', 16:'no', 17:'probably_not', 18:'no', 19:'no', 20:'no', 21:'no', 22:'no', 23:'no', 24:'probably', 25:'no', 26:'no', 27:'no', 28:'no', 29:'no', 30:'yes', 31:'no', 32:'no' },
  // 50: Eleven (Stranger Things)
  50: { 1:'no', 2:'unknown', 3:'yes', 4:'no', 5:'yes', 6:'no', 7:'no', 8:'no', 9:'no', 10:'no', 11:'no', 12:'no', 13:'no', 14:'no', 15:'no', 16:'no', 17:'no', 18:'no', 19:'yes', 20:'no', 21:'probably_not', 22:'no', 23:'no', 24:'no', 25:'no', 26:'yes', 27:'no', 28:'no', 29:'no', 30:'yes', 31:'no', 32:'no' }
};

module.exports = {
  characters,
  questions,
  answersMap
};
