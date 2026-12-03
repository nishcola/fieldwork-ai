export const promptCharacterLimit = 1600;

export const gardenPromptDefaults = {
  Task: 'Give feedback on the draft outline below for a school garden proposal.',
  Context: 'This is a made-up school project. A class survey has 24 responses: 15 support a garden, 6 are unsure, and 3 oppose it. No costs have been researched yet.',
  'Draft outline': '1. Introduce a small school garden.\n2. Use our class survey to explain the interest in it.\n3. Propose two raised beds for herbs.\n4. Work out the cost and who would water the plants.\n5. Ask the school for permission to try it.',
  Constraints: 'Use only the information here. Do not invent costs, write my final proposal, or treat our class responses as a survey of the whole school.',
  Format: 'Ask three numbered questions that would help me improve this outline. Give one short reason for each question.'
};

export type PromptFields = Record<keyof typeof gardenPromptDefaults, string>;
export const assemblePrompt = (fields: PromptFields) => Object.entries(fields)
  .map(([label,value])=>`${label}: ${value.trim()}`).join('\n\n');

export function validatePrompt(fields: PromptFields): { prompt: string; error?: string } {
  const prompt=assemblePrompt(fields);
  if(Object.values(fields).some(value=>!value.trim()))return {prompt,error:'Add something to every field, including the draft you want feedback on.'};
  if(prompt.length>promptCharacterLimit)return {prompt,error:`Your complete prompt is ${prompt.length.toLocaleString('en-US')} characters. Shorten it to ${promptCharacterLimit.toLocaleString('en-US')} or fewer, then build it again.`};
  return {prompt};
}
