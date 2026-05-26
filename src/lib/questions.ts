import { Question, Category } from '@/types';
import { v4 as uuidv4 } from 'uuid';

const questions: Question[] = [
  // --- PROGRAMMING ---
  {
    id: uuidv4(), text: 'Which data structure uses LIFO (Last In First Out)?',
    options: ['Queue', 'Stack', 'Tree', 'Graph'],
    correctIndex: 1, category: 'programming', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'What does "HTTP" stand for?',
    options: ['HyperText Transfer Protocol', 'High Text Transfer Protocol', 'HyperText Transform Protocol', 'High Transfer Text Protocol'],
    correctIndex: 0, category: 'programming', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'Which language is primarily used for styling web pages?',
    options: ['HTML', 'JavaScript', 'CSS', 'Python'],
    correctIndex: 2, category: 'programming', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'What is the time complexity of binary search?',
    options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'],
    correctIndex: 2, category: 'programming', difficulty: 'medium', points: 200, timeLimit: 20,
  },
  {
    id: uuidv4(), text: 'In JavaScript, what does "=== " check?',
    options: ['Value only', 'Type only', 'Value and type', 'Reference'],
    correctIndex: 2, category: 'programming', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'What does REST stand for?',
    options: ['Remote Execution State Transfer', 'Representational State Transfer', 'Relational State Transfer', 'Resource Exchange State Transfer'],
    correctIndex: 1, category: 'programming', difficulty: 'medium', points: 200, timeLimit: 20,
  },
  {
    id: uuidv4(), text: 'Which sorting algorithm has average O(n log n) complexity?',
    options: ['Bubble sort', 'Insertion sort', 'Quick sort', 'Selection sort'],
    correctIndex: 2, category: 'programming', difficulty: 'medium', points: 200, timeLimit: 20,
  },
  {
    id: uuidv4(), text: 'What is a closure in JavaScript?',
    options: ['A way to close a browser tab', 'A function with access to its outer scope', 'A method to end async operations', 'An ES6 class feature'],
    correctIndex: 1, category: 'programming', difficulty: 'hard', points: 300, timeLimit: 25,
  },

  // --- VIDEOGAMES ---
  {
    id: uuidv4(), text: 'In which game do you play as a plumber named Mario?',
    options: ['Sonic the Hedgehog', 'Super Mario Bros', 'Crash Bandicoot', 'Spyro the Dragon'],
    correctIndex: 1, category: 'videogames', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'What year was the original Doom released?',
    options: ['1991', '1993', '1995', '1997'],
    correctIndex: 1, category: 'videogames', difficulty: 'medium', points: 200, timeLimit: 20,
  },
  {
    id: uuidv4(), text: 'Which company developed The Legend of Zelda?',
    options: ['Sega', 'Capcom', 'Nintendo', 'Konami'],
    correctIndex: 2, category: 'videogames', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'In Minecraft, what material is the strongest tool made of?',
    options: ['Diamond', 'Gold', 'Iron', 'Netherite'],
    correctIndex: 3, category: 'videogames', difficulty: 'medium', points: 200, timeLimit: 20,
  },
  {
    id: uuidv4(), text: 'What is the name of the princess in The Legend of Zelda?',
    options: ['Peach', 'Zelda', 'Samus', 'Rosalina'],
    correctIndex: 1, category: 'videogames', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'Which game features a character named "Master Chief"?',
    options: ['Call of Duty', 'Halo', 'Gears of War', 'Battlefield'],
    correctIndex: 1, category: 'videogames', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'What does "RPG" stand for in gaming?',
    options: ['Rocket Propelled Game', 'Role-Playing Game', 'Real Player Game', 'Resource Planning Game'],
    correctIndex: 1, category: 'videogames', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'In which game do you build bases and gather resources in "Battle Royale" mode?',
    options: ['PUBG', 'Apex Legends', 'Fortnite', 'Warzone'],
    correctIndex: 2, category: 'videogames', difficulty: 'easy', points: 100, timeLimit: 15,
  },

  // --- ANIME ---
  {
    id: uuidv4(), text: 'What is the name of the main character in Naruto?',
    options: ['Sasuke Uchiha', 'Naruto Uzumaki', 'Kakashi Hatake', 'Rock Lee'],
    correctIndex: 1, category: 'anime', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'In Dragon Ball Z, what is the maximum Saiyan transformation called?',
    options: ['Super Saiyan God', 'Ultra Instinct', 'Super Saiyan Blue', 'Legendary Super Saiyan'],
    correctIndex: 1, category: 'anime', difficulty: 'hard', points: 300, timeLimit: 25,
  },
  {
    id: uuidv4(), text: 'What studio produced "Spirited Away"?',
    options: ['Toei Animation', 'Madhouse', 'Studio Ghibli', 'Bones'],
    correctIndex: 2, category: 'anime', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'In Attack on Titan, what is the name of the protagonist?',
    options: ['Mikasa Ackerman', 'Armin Arlert', 'Eren Yeager', 'Levi Ackerman'],
    correctIndex: 2, category: 'anime', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'Which anime features the "Nen" power system?',
    options: ['Bleach', 'Hunter x Hunter', 'Fairy Tail', 'Black Clover'],
    correctIndex: 1, category: 'anime', difficulty: 'medium', points: 200, timeLimit: 20,
  },
  {
    id: uuidv4(), text: 'What is the name of the demon-slaying organization in Demon Slayer?',
    options: ['Akatsuki', 'Demon Slayer Corps', 'Soul Society', 'Hero Association'],
    correctIndex: 1, category: 'anime', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'In One Piece, what is the name of Luffy\'s crew?',
    options: ['Whitebeard Pirates', 'Straw Hat Pirates', 'Red Hair Pirates', 'Heart Pirates'],
    correctIndex: 1, category: 'anime', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'Which anime is set in a world where 80% of people have superpowers called "Quirks"?',
    options: ['Sword Art Online', 'My Hero Academia', 'Fullmetal Alchemist', 'Black Clover'],
    correctIndex: 1, category: 'anime', difficulty: 'easy', points: 100, timeLimit: 15,
  },

  // --- GENERAL ---
  {
    id: uuidv4(), text: 'What is the capital of France?',
    options: ['London', 'Berlin', 'Paris', 'Madrid'],
    correctIndex: 2, category: 'general', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'How many continents are there on Earth?',
    options: ['5', '6', '7', '8'],
    correctIndex: 2, category: 'general', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'What is the chemical symbol for water?',
    options: ['WA', 'H2O', 'HO2', 'OHH'],
    correctIndex: 1, category: 'general', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'Who painted the Mona Lisa?',
    options: ['Michelangelo', 'Vincent van Gogh', 'Pablo Picasso', 'Leonardo da Vinci'],
    correctIndex: 3, category: 'general', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'What is the largest ocean on Earth?',
    options: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'],
    correctIndex: 3, category: 'general', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'In what year did World War II end?',
    options: ['1943', '1944', '1945', '1946'],
    correctIndex: 2, category: 'general', difficulty: 'medium', points: 200, timeLimit: 20,
  },
  {
    id: uuidv4(), text: 'What is the speed of light in a vacuum (approximately)?',
    options: ['300,000 km/s', '150,000 km/s', '450,000 km/s', '200,000 km/s'],
    correctIndex: 0, category: 'general', difficulty: 'medium', points: 200, timeLimit: 20,
  },
  {
    id: uuidv4(), text: 'What is the most spoken language in the world by native speakers?',
    options: ['English', 'Spanish', 'Mandarin Chinese', 'Hindi'],
    correctIndex: 2, category: 'general', difficulty: 'medium', points: 200, timeLimit: 20,
  },

  // --- MATH ---
  {
    id: uuidv4(), text: 'What is 12 × 12?',
    options: ['132', '144', '122', '154'],
    correctIndex: 1, category: 'math', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'What is the value of π (pi) approximately?',
    options: ['2.718', '3.141', '1.618', '1.732'],
    correctIndex: 1, category: 'math', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'What is the square root of 144?',
    options: ['10', '11', '12', '13'],
    correctIndex: 2, category: 'math', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'If a triangle has angles of 60°, 60°, and 60°, what type of triangle is it?',
    options: ['Isosceles', 'Scalene', 'Right', 'Equilateral'],
    correctIndex: 3, category: 'math', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'What is 2^10 (2 to the power of 10)?',
    options: ['512', '1024', '2048', '256'],
    correctIndex: 1, category: 'math', difficulty: 'medium', points: 200, timeLimit: 20,
  },
  {
    id: uuidv4(), text: 'Solve: If x + 5 = 13, what is x?',
    options: ['6', '7', '8', '9'],
    correctIndex: 2, category: 'math', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'What is the sum of interior angles of a pentagon?',
    options: ['360°', '450°', '540°', '630°'],
    correctIndex: 2, category: 'math', difficulty: 'medium', points: 200, timeLimit: 20,
  },
  {
    id: uuidv4(), text: 'What is the derivative of x² with respect to x?',
    options: ['x', '2x', 'x²', '2x²'],
    correctIndex: 1, category: 'math', difficulty: 'hard', points: 300, timeLimit: 25,
  },

  // --- MOVIES ---
  {
    id: uuidv4(), text: 'Who directed "The Dark Knight" (2008)?',
    options: ['Steven Spielberg', 'Christopher Nolan', 'Tim Burton', 'Zack Snyder'],
    correctIndex: 1, category: 'movies', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'Which film won the Academy Award for Best Picture in 2020?',
    options: ['1917', 'Joker', 'Parasite', 'Once Upon a Time in Hollywood'],
    correctIndex: 2, category: 'movies', difficulty: 'medium', points: 200, timeLimit: 20,
  },
  {
    id: uuidv4(), text: 'Who plays Iron Man in the Marvel Cinematic Universe?',
    options: ['Chris Evans', 'Robert Downey Jr.', 'Chris Hemsworth', 'Mark Ruffalo'],
    correctIndex: 1, category: 'movies', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'What 1994 film follows a man with a low IQ who witnesses major historical events?',
    options: ['Rain Man', 'Good Will Hunting', 'Forrest Gump', 'Cast Away'],
    correctIndex: 2, category: 'movies', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'In which movie does the quote "I\'ll be back" appear?',
    options: ['Predator', 'RoboCop', 'The Terminator', 'Total Recall'],
    correctIndex: 2, category: 'movies', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'What is the name of the island in "Jurassic Park"?',
    options: ['Isla Nublar', 'Isla Sorna', 'Isla Mujeres', 'Isla Verde'],
    correctIndex: 0, category: 'movies', difficulty: 'medium', points: 200, timeLimit: 20,
  },
  {
    id: uuidv4(), text: 'Which director is known for films like "Pulp Fiction" and "Kill Bill"?',
    options: ['Martin Scorsese', 'Quentin Tarantino', 'David Fincher', 'Ridley Scott'],
    correctIndex: 1, category: 'movies', difficulty: 'easy', points: 100, timeLimit: 15,
  },
  {
    id: uuidv4(), text: 'What is the highest-grossing film of all time (as of 2023)?',
    options: ['Avengers: Endgame', 'Avatar', 'Titanic', 'Star Wars: The Force Awakens'],
    correctIndex: 1, category: 'movies', difficulty: 'hard', points: 300, timeLimit: 25,
  },
];

export function getQuestionsByCategory(category: Category | 'mixed', count = 10): Question[] {
  const pool = category === 'mixed'
    ? questions
    : questions.filter(q => q.category === category);

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export { questions };
