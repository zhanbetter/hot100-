import { GoogleGenAI, Type } from "@google/genai";
import { Problem, Difficulty, DifficultyMode } from "../types";

// Helper to normalize enum values from string response
const normalizeDifficulty = (diff: string): Difficulty => {
  const normalized = diff.charAt(0).toUpperCase() + diff.slice(1).toLowerCase();
  if (normalized === "Easy") return Difficulty.Easy;
  if (normalized === "Hard") return Difficulty.Hard;
  return Difficulty.Medium; // Default
};

export const fetchRandomProblem = async (
  mode: DifficultyMode = 'Random',
  seenIds: string[] = [],
  retryCount = 0
): Promise<Problem> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Construct difficulty constraint
    let difficultyPrompt = "";
    if (mode !== 'Random') {
      difficultyPrompt = `题目难度必须是 "${mode}"。`;
    }

    // Construct exclusion constraint (limit to last 20 to save tokens)
    const recentSeen = seenIds.slice(-20);
    let excludePrompt = "";
    if (recentSeen.length > 0) {
      excludePrompt = `请避开以下 ID 的题目：[${recentSeen.join(", ")}]。`;
    }

    const prompt = `随机生成一道 LeetCode "热题 HOT 100" (Top 100 Liked Questions) 中的编程题目。
    
    要求：
    1. ${difficultyPrompt}
    2. ${excludePrompt}
    3. 必须是真实的 LeetCode 原题。
    
    请以 JSON 格式返回以下内容（除代码外，其余文本请使用简体中文）：
    - id: 题目编号 (数字字符串，例如 "1")
    - title: 题目名称 (中文)
    - difficulty: 难度 (Easy, Medium, Hard)
    - tags: 算法标签列表 (中文)
    - description: 题目描述 (清晰纯文本，严禁使用 Markdown 加粗符号 "**" 或 "__"，保持排版整洁)
    - hint1: 第一个提示 (引导思路，不要直接给出答案)
    - hint2: 第二个提示 (更具体的解法提示)
    - solutionCode: 优化的解法代码 (Java 语言)
    - solutionExplanation: 时间和空间复杂度分析及思路讲解 (中文，严禁使用 "**" 加粗符号)`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 1.0, // Maximize randomness
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING, description: "题目编号，如 '1'" },
            title: { type: Type.STRING, description: "题目名称，例如 '两数之和'" },
            difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] },
            tags: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "相关算法标签，例如 ['数组', '哈希表']"
            },
            description: { type: Type.STRING, description: "题目详细描述，不含加粗符号" },
            hint1: { type: Type.STRING, description: "第一个提示" },
            hint2: { type: Type.STRING, description: "第二个提示" },
            solutionCode: { type: Type.STRING, description: "最优解法代码 (Java)" },
            solutionExplanation: { type: Type.STRING, description: "复杂度分析和思路解析，不含加粗符号" }
          },
          required: ["id", "title", "difficulty", "tags", "description", "hint1", "hint2", "solutionCode", "solutionExplanation"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    
    if (!data.title) {
      throw new Error("Invalid response structure");
    }

    return {
      id: data.id || "?",
      title: data.title,
      difficulty: normalizeDifficulty(data.difficulty),
      tags: data.tags || [],
      description: data.description,
      hint1: data.hint1,
      hint2: data.hint2,
      solutionCode: data.solutionCode,
      solutionExplanation: data.solutionExplanation
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    if (retryCount < 2) {
      // Simple retry logic
      return fetchRandomProblem(mode, seenIds, retryCount + 1);
    }
    throw new Error("生成题目失败，请检查网络或 API Key。");
  }
};