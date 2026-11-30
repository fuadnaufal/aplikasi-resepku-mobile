import { Meal, IngredientItem } from '../types';
import { INDONESIAN_MEALS } from '../data/indonesianMeals';

// Kategori masakan Indonesia
export const INDONESIAN_CATEGORIES = [
  'Ayam',
  'Daging Sapi',
  'Seafood',
  'Sayuran',
  'Aneka Nasi',
  'Sup',
  'Dessert',
  'Tradisional',
];

/**
 * Simulasi fetch asinkronus dengan penanganan latency & error
 */
const simulateNetwork = async <T>(data: T, delayMs: number = 400): Promise<T> => {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      resolve(data);
    }, delayMs);
  });
};

/**
 * Mencari resep makanan Indonesia berdasarkan nama atau kata kunci (Scope 1)
 */
export const searchMeals = async (query: string = ''): Promise<Meal[]> => {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = INDONESIAN_MEALS.filter((meal) => {
    if (!normalizedQuery) return true;

    const matchName = meal.strMeal.toLowerCase().includes(normalizedQuery);
    const matchCategory = meal.strCategory.toLowerCase().includes(normalizedQuery);
    const matchArea = meal.strArea.toLowerCase().includes(normalizedQuery);

    // Cek juga kecocokan bahan
    let matchIngredient = false;
    for (let i = 1; i <= 20; i++) {
      const ing = meal[`strIngredient${i}`];
      if (ing && typeof ing === 'string' && ing.toLowerCase().includes(normalizedQuery)) {
        matchIngredient = true;
        break;
      }
    }

    return matchName || matchCategory || matchArea || matchIngredient;
  });

  return simulateNetwork(filtered);
};

/**
 * Mengambil daftar resep Indonesia berdasarkan kategori (Scope 4)
 */
export const getMealsByCategory = async (category: string): Promise<Meal[]> => {
  if (category === 'All' || category === 'Semua') {
    return simulateNetwork(INDONESIAN_MEALS);
  }

  const filtered = INDONESIAN_MEALS.filter(
    (meal) => meal.strCategory.toLowerCase() === category.toLowerCase()
  );

  return simulateNetwork(filtered);
};

/**
 * Mengambil detail lengkap resep berdasarkan ID
 */
export const getMealDetailById = async (id: string): Promise<Meal> => {
  const found = INDONESIAN_MEALS.find((meal) => String(meal.idMeal) === String(id));
  if (!found) {
    throw new Error('Resep makanan Indonesia tidak ditemukan.');
  }
  return simulateNetwork(found, 250);
};

/**
 * Mengambil seluruh daftar kategori resep makanan Indonesia
 */
export const getCategories = async (): Promise<string[]> => {
  return simulateNetwork(INDONESIAN_CATEGORIES, 200);
};

/**
 * Mitigasi Risiko 2:
 * Memetakan strIngredient1..20 dan strMeasure1..20 menjadi array terstruktur
 */
export const parseMealIngredients = (meal: Meal | null | undefined): IngredientItem[] => {
  if (!meal) return [];
  const items: IngredientItem[] = [];

  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];

    if (ingredient && typeof ingredient === 'string' && ingredient.trim() !== '') {
      items.push({
        id: i,
        ingredient: ingredient.trim(),
        measure: measure && typeof measure === 'string' && measure.trim() !== '' ? measure.trim() : '-',
      });
    }
  }

  return items;
};

/**
 * Scope 5: Memformat daftar bahan untuk disalin ke clipboard
 */
export const formatIngredientsForClipboard = (
  mealName: string,
  ingredients: IngredientItem[]
): string => {
  const header = `📋 Resep Masakan Indonesia: ${mealName}\n\nBahan dan Takaran:\n`;
  const list = ingredients
    .map((item, index) => `${index + 1}. ${item.ingredient} — ${item.measure}`)
    .join('\n');
  const footer = '\n\nDicatat dari ResepKU - Katalog & Pemandu Resep Masakan Indonesia';
  return `${header}${list}${footer}`;
};
