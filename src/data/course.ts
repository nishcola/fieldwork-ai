import lessonData from './lessons.json' with { type: 'json' };

export interface Question { question: string; options: string[]; correct: number; explanation: string }
export interface Lesson {
  id: string; moduleId: string; slug: string; title: string; minutes: number;
  objective: string; sources: string[]; question: string; paragraphs: string[];
  example: string; activity: string; reflection: string; check: Question;
}
export interface Module { id: string; title: string; description: string; badge: string; color: string; questions: Question[] }
const q = (question: string, options: string[], correct: number, explanation: string): Question => ({ question, options, correct, explanation });
export const modules: Module[] = [
  { id: 'understand-ai', title: 'Understand AI', description: 'Look beneath the surface. Discover patterns, predictions, and the limits of a convincing answer.', badge: 'Pattern Finder', color: 'gold', questions: [
    q('What distinguishes a learned spam filter from a written reminder rule?', ['Patterns fitted from examples', 'The size of its screen', 'The number of buttons'], 0, 'A learned filter uses patterns derived from examples. A simple reminder can apply a rule written directly.'),
    q('What is the target category in a supervised dataset called?', ['An interface', 'A label', 'A browser'], 1, 'Features are inputs; the label is the category or value to predict.'),
    q('What is inference?', ['Deleting all examples', 'Adding a citation', 'Applying a model to an input to obtain a prediction'], 2, 'Inference uses a fitted model on an input. It is different from training or evaluating that model.'),
    q('In our classifier, what do two of three neighbor votes mean?', ['A guaranteed two-thirds chance of correctness', 'Two selected neighbors have that label', 'A universal confidence score'], 1, 'The count describes the neighbors, not a calibrated probability of real-world correctness.'),
    q('Why check a fluent generated claim?', ['All AI claims are false', 'Short answers are always correct', 'Plausibility does not establish factual support'], 2, 'Read original evidence and check the exact claim. Fluency is not verification.'),
  ] },
  { id: 'work-with-ai', title: 'Work with AI', description: 'Choose a useful tool, ask a better question, and build a workflow you can explain.', badge: 'Thoughtful Builder', color: 'green', questions: [
    q('Which tool is a good first choice for a class average?', ['An image generator', 'A calculator or spreadsheet with the actual data', 'An invented estimate'], 1, 'A reproducible calculation using the real data is more useful than a plausible guess.'),
    q('What belongs in a useful prompt?', ['Private passwords', 'An instruction to sound certain', 'Relevant context and a clear task'], 2, 'Give the model enough relevant context to perform a bounded task. Leave out private information.'),
    q('What does a detailed prompt guarantee?', ['Perfect citations', 'No guarantee of factual accuracy', 'Teacher permission'], 1, 'Better instructions can improve task fit, but do not guarantee factual accuracy or permission.'),
    q('Which check is independent?', ['Reading an original source and checking the claim', 'Asking the same model to agree', 'Rephrasing the same unsupported claim'], 0, 'Independent evidence tests the claim rather than repeating it.'),
    q('How should you disclose AI assistance?', ['Never if you edited the answer', 'Only when the answer was wrong', 'Follow assignment rules and describe substantive help accurately'], 2, 'Describe the assistance and your contribution. Disclosure does not override restrictions.'),
  ] },
  { id: 'use-ai-responsibly', title: 'Use AI Responsibly', description: 'Consider who is affected. Protect information, question evidence, and keep your authorship visible.', badge: 'Careful Explorer', color: 'blue', questions: [
    q('A transcription tool performs unevenly across groups. What next?', ['Rely only on its overall score', 'Investigate errors and use context before deployment', 'Hide the group labels'], 1, 'Investigate relevant groups, data, labels, and intended use with affected people. One metric cannot settle fairness.'),
    q('Which input fits a generic practice exercise?', ['An invented, non-personal paragraph', 'A named grade list', 'Private chat messages'], 0, 'An invented paragraph meets this task without sending someone else’s private information.'),
    q('What should you do with an unsupported viral screenshot?', ['Share it because it looks professional', 'Make the wording more dramatic', 'Trace the original and seek corroboration'], 2, 'Appearance alone is not evidence of authenticity. Check original and corroborating sources.'),
    q('An assignment prohibits generated paragraphs. Does citing the tool permit them?', ['Yes', 'No', 'Only if the text is short'], 1, 'Permission and attribution are different. A citation does not override the assignment policy.'),
    q('What makes a disclosure useful?', ['An accurate account of the help and your contribution', 'Technology was used', 'Claiming no tool was used when one was'], 0, 'Specific, truthful information makes the role of the tool and the learner understandable.'),
  ] },
];
export const lessons = lessonData as Lesson[];
export const lessonUrl = (lesson: Lesson) => `/learn/${lesson.id}/`;
export const moduleLessons = (id: string) => lessons.filter(lesson => lesson.moduleId === id);
export const capstoneQuestions: Question[] = [
  q('How should you begin the school garden proposal?', ['Invent a larger survey', 'Calculate from the supplied data and inspect original evidence', 'Ask for confident wording without checking'], 1, 'Work from the evidence you actually have. Use assistance for a defined task, not as a replacement for evidence.'),
  q('Which prompt fits the assignment policy?', ['Write my final proposal and invent a citation', 'Make the result sound certain', 'Using only the supplied survey, critique my outline. Ask about missing cost evidence. Do not write submission paragraphs or invent figures.'], 2, 'This prompt defines the task, preserves authorship, and identifies evidence gaps.'),
  q('What does the survey support?', ['15 of 24, or 62.5%, of the surveyed students support the garden', '90% of the whole school supports the garden', 'All students support the garden'], 0, '15 ÷ 24 × 100 = 62.5%. This describes the surveyed group, not necessarily the whole school.'),
  q('What should you do with the $400 savings claim?', ['Keep it because it is precise', 'Omit it or obtain relevant cost evidence', 'Invent a convincing source'], 1, 'No budget evidence was collected. Precision does not make a claim supported.'),
  q('Which disclosure describes the example process accurately?', ['No AI was used', 'AI did everything', 'I used AI to critique my outline, checked the survey, removed an unsupported claim, and wrote the proposal myself.'], 2, 'A real disclosure must match what actually happened and include the details your assignment requires.'),
];
