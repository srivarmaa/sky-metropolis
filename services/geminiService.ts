/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { GoogleGenAI, Type } from "@google/genai";
import { AIGoal, BuildingType, CityStats, Grid, NewsItem } from "../types";
import { BUILDINGS } from "../constants";

// AI features are optional: without a key the game runs with quests and news disabled.
// The key comes from the build (GEMINI_API_KEY) or from the player, who can paste their
// own key on the start screen. A player's key is kept only in this browser's localStorage.
const USER_KEY_STORAGE = 'skymetropolis.geminiKey';
const buildKey = process.env.API_KEY || '';

const readUserKey = (): string => {
  try { return localStorage.getItem(USER_KEY_STORAGE) ?? ''; } catch { return ''; }
};

let ai: GoogleGenAI | null = null;
const connect = (key: string) => { ai = key ? new GoogleGenAI({ apiKey: key }) : null; };
connect(buildKey || readUserKey());

export const hasBuildKey = Boolean(buildKey);
export const isAiAvailable = () => ai !== null;
export const hasUserKey = () => !hasBuildKey && Boolean(readUserKey());

// Saves (or, with an empty string, forgets) the player's own key. Returns whether AI is now available.
export const setUserApiKey = (key: string): boolean => {
  const trimmed = key.trim();
  if (trimmed) localStorage.setItem(USER_KEY_STORAGE, trimmed);
  else localStorage.removeItem(USER_KEY_STORAGE);
  if (!hasBuildKey) connect(trimmed);
  return isAiAvailable();
};

const modelId = 'gemini-2.5-flash';

// --- Goal Generation ---

// @google/genai-schema-fix: The `Schema` type is not exported from @google/genai. Use a const object for the schema.
const goalSchema = {
  type: Type.OBJECT,
  properties: {
    description: {
      type: Type.STRING,
      description: "A short, creative description of the goal from the perspective of city council or citizens.",
    },
    targetType: {
      type: Type.STRING,
      enum: ['population', 'money', 'building_count'],
      description: "The metric to track.",
    },
    targetValue: {
      type: Type.INTEGER,
      description: "The target numeric value to reach.",
    },
    buildingType: {
      type: Type.STRING,
      enum: [BuildingType.Residential, BuildingType.Commercial, BuildingType.Industrial, BuildingType.Park, BuildingType.Road],
      description: "Required if targetType is building_count.",
    },
    reward: {
      type: Type.INTEGER,
      description: "Monetary reward for completion.",
    },
  },
  required: ['description', 'targetType', 'targetValue', 'reward'],
};

export const generateCityGoal = async (stats: CityStats, grid: Grid): Promise<AIGoal | null> => {
  if (!ai) return null;

  // Count buildings
  const counts: Record<string, number> = {};
  grid.flat().forEach(tile => {
    counts[tile.buildingType] = (counts[tile.buildingType] || 0) + 1;
  });

  const context = `
    Current City Stats:
    Day: ${stats.day}
    Money: $${stats.money}
    Population: ${stats.population}
    Buildings: ${JSON.stringify(counts)}
    Building Costs/Stats: ${JSON.stringify(
      Object.values(BUILDINGS).filter(b => b.type !== BuildingType.None).map(b => ({type: b.type, cost: b.cost, pop: b.popGen, maxIncome: b.incomeGen, jobs: b.jobs}))
    )}
  `;

  const prompt = `You are the AI City Advisor for a simulation game. Based on the current city stats, generate a challenging but achievable short-term goal for the player to help the city grow. Return JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      // @google/genai-generate-content-fix: For text-only prompts, `contents` should be a single string.
      contents: `${context}\n${prompt}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: goalSchema,
        temperature: 0.7,
      },
    });

    // @google/genai-response-text-fix: Access the `text` property directly from the response.
    if (response.text) {
      const goalData = JSON.parse(response.text) as Omit<AIGoal, 'completed'>;
      return { ...goalData, completed: false };
    }
  } catch (error) {
    console.error("Error generating goal:", error);
  }
  return null;
};

// --- News Feed Generation ---

// @google/genai-schema-fix: The `Schema` type is not exported from @google/genai. Use a const object for the schema.
const newsSchema = {
  type: Type.OBJECT,
  properties: {
    text: { type: Type.STRING, description: "A one-sentence news headline representing life in the city." },
    type: { type: Type.STRING, enum: ['positive', 'negative', 'neutral'] },
  },
  required: ['text', 'type'],
};

export const generateNewsEvent = async (stats: CityStats, recentAction: string | null): Promise<NewsItem | null> => {
  if (!ai) return null;

  const context = `City Stats - Pop: ${stats.population}, Money: ${stats.money}, Day: ${stats.day}. ${recentAction ? `Recent Action: ${recentAction}` : ''}`;
  const prompt = "Generate a very short, isometric-sim-city style news headline based on the city state. Can be funny, cynical, or celebratory.";

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      // @google/genai-generate-content-fix: For text-only prompts, `contents` should be a single string.
      contents: `${context}\n${prompt}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: newsSchema,
        temperature: 1.1, // High temp for variety
      },
    });

    // @google/genai-response-text-fix: Access the `text` property directly from the response.
    if (response.text) {
      const data = JSON.parse(response.text);
      return {
        id: Date.now().toString() + Math.random(),
        text: data.text,
        type: data.type,
      };
    }
  } catch (error) {
    console.error("Error generating news:", error);
  }
  return null;
};