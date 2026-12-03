export const reflectionRubric = [
  { label: 'Answer the question', description: 'Address the question directly and give a relevant answer.' },
  { label: 'Explain your reasoning', description: 'Explain why your answer makes sense.' },
  { label: 'Apply the lesson', description: 'Use a lesson idea, example, or practical next step to support your answer.' },
] as const;

export interface ReflectionGrade {
  score: number;
  criteria: { score: number; feedback: string }[];
  feedback: string;
  nextStep: string;
}
export interface SavedReflection { answer: string; grade: ReflectionGrade }

export function parseReflectionGrade(value: unknown): ReflectionGrade | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Record<string, unknown>;
  const text = (value: unknown, max: number): value is string => typeof value === 'string' && Boolean(value.trim()) && value.length <= max;
  if (!Array.isArray(data.criteria) || data.criteria.length !== 3 || !text(data.feedback, 800) || !text(data.nextStep, 400)) return null;
  const criteria: ReflectionGrade['criteria'] = [];
  for (const item of data.criteria) {
    if (!item || typeof item !== 'object' || !Number.isInteger(item.score) || item.score < 0 || item.score > 2 || !text(item.feedback, 400)) return null;
    criteria.push({ score: item.score, feedback: item.feedback.trim() });
  }
  return { score: criteria.reduce((sum, item) => sum + item.score, 0), criteria, feedback: data.feedback.trim(), nextStep: data.nextStep.trim() };
}
