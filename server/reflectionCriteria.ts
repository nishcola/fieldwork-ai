// Guidance stays on the server. Alternative well-supported answers can earn full credit.
export const reflectionCriteria: Record<string, string> = {
  'rules-and-patterns': 'A strong answer asks how the app produces its output: written rules, learned examples, search, generation, or a combination. It explains why the interface alone cannot establish this and suggests documentation, inputs, or an observable test.',
  'learning-from-data': 'A strong answer says that success on one point does not establish general reliability. It explains the need for separate relevant test examples, varied conditions, or examining errors. Accept concrete equivalent evaluation plans.',
  'generation-and-uncertainty': 'A strong answer identifies the missing cost evidence behind the savings claim, such as a budget, recurring costs, credible estimates, or a cost comparison. It explains how this evidence would support or disprove the claim.',
  'choose-the-tool': 'A strong answer identifies the learner’s own reasoning, judgment, authorship, or responsibility. It explains why that contribution matters and gives a concrete example of useful assistance that preserves it.',
  'build-a-prompt': 'A strong answer identifies a part of the prompt that makes the response checkable, such as supplied evidence, limiting invented facts, requesting specific questions, or a clear format. It explains the connection to verification.',
  'check-and-improve': 'A strong answer proposes a useful record of sources, checks, prompts, changes, or decisions and explains how it would help someone understand or reproduce the learner’s process.',
  'bias-and-representation': 'A strong answer includes affected users and people able to evaluate errors and intended use. It explains why their perspectives matter. Accept different stakeholder choices when the reasoning addresses consequences and fairness.',
  'privacy-and-verification': 'A strong answer explains that contextual details can identify a person after names are removed, and gives an example or a practical way to reduce the risk of identification.',
  'test-the-model': 'Explain why held-out examples reveal model failures and name a relevant further test, such as unfamiliar inputs or subgroup errors.',
  'token-trail': 'Explain that this predictor counts next-word transitions in a small sample, and why plausible continuations cannot establish truth.',
  'source-detective': 'Explain how a cited excerpt must match the exact claim, date, and population, and describe a useful way to trace the source.',
  'integrity-and-disclosure': 'A strong answer describes the actual AI task and the learner’s own contribution accurately. It may mention the tool, prompt, checks, revisions, or assignment requirements. It should not invent a history of assistance.',
};
