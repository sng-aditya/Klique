import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load questions from co-located Questions.json
const questionsPath = path.join(__dirname, 'Questions.json');
const rawData = fs.readFileSync(questionsPath, 'utf-8');
const questionsData = JSON.parse(rawData);

/**
 * Get all available category names
 */
export function getCategories() {
  return questionsData.categories.map(c => c.name);
}

/**
 * Get random questions from a specific category (or all categories for "Random")
 * @param {string} category - Category name or "Random"
 * @param {number} count - Number of questions to select
 * @returns {Array} Array of question objects
 */
export function getRandomQuestions(category, count) {
  let pool = [];

  if (category === 'Random') {
    // Pool from all categories
    for (const cat of questionsData.categories) {
      pool.push(...cat.questions.map(q => ({ ...q, category: cat.name })));
    }
  } else {
    const cat = questionsData.categories.find(
      c => c.name.toLowerCase() === category.toLowerCase()
    );
    if (!cat) {
      // Fallback to random if category not found
      for (const c of questionsData.categories) {
        pool.push(...c.questions.map(q => ({ ...q, category: c.name })));
      }
    } else {
      pool = cat.questions.map(q => ({ ...q, category: cat.name }));
    }
  }

  // Shuffle using Fisher-Yates
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, Math.min(count, shuffled.length));
}
