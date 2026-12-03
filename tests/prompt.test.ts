import { describe, expect, it } from 'vitest';
import { assemblePrompt, gardenPromptDefaults, promptCharacterLimit, validatePrompt } from '../src/data/promptExercise';

describe('prompt exercise input',()=>{
  it('includes an actual draft in the default and fits the API input limit',()=>{
    const result=validatePrompt(gardenPromptDefaults);
    expect(result.error).toBeUndefined();
    expect(result.prompt).toContain(`Draft outline: ${gardenPromptDefaults['Draft outline']}`);
    expect(result.prompt).toContain('two raised beds for herbs');
    expect(result.prompt.length).toBeLessThan(promptCharacterLimit);
  });
  it('requires the work that the student asks the model to review',()=>{
    expect(validatePrompt({...gardenPromptDefaults,'Draft outline':'   '}).error).toContain('draft');
  });
  it('validates the combined prompt rather than just each field',()=>{
    const base={...gardenPromptDefaults,Task:''};
    const remaining=promptCharacterLimit-assemblePrompt(base).length;
    const atLimit={...base,Task:'x'.repeat(remaining)};
    expect(validatePrompt(atLimit).prompt).toHaveLength(promptCharacterLimit);
    expect(validatePrompt(atLimit).error).toBeUndefined();
    expect(validatePrompt({...atLimit,Task:atLimit.Task+'x'}).error).toContain('Shorten');
  });
});
