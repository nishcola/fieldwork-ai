import { useState } from 'react';
import Icon from './Icon';
const glossary = [
  ['Artificial intelligence', 'Technology for tasks such as making predictions, working with language, or planning. Different AI tools work in different ways.', 'understand-ai/rules-and-patterns'],
  ['Machine learning', 'A way for software to find patterns in examples and use them to make predictions or create content.', 'understand-ai/rules-and-patterns'],
  ['Model', 'The part of an AI system that uses what it learned from examples to produce an answer, such as predicting what is in a photo.', 'understand-ai/learning-from-data'],
  ['Feature', 'A detail a model uses, such as a plant’s height or a measurement from a photo.', 'understand-ai/learning-from-data'],
  ['Label', 'The answer attached to a training example, such as “cat” on a photo of a cat.', 'understand-ai/learning-from-data'],
  ['Dataset', 'A collection of examples, such as photos with labels, used to teach or test a model.', 'understand-ai/learning-from-data'],
  ['Training', 'The process of using examples to build or adjust a model’s patterns.', 'understand-ai/learning-from-data'],
  ['Inference', 'Using a model to make a prediction or produce an answer from new information.', 'understand-ai/learning-from-data'],
  ['Classification', 'Predicting which group something belongs to, such as whether an email is spam.', 'understand-ai/learning-from-data'],
  ['Generative AI', 'AI that uses learned patterns to create text, images, audio, or other content.', 'understand-ai/generation-and-uncertainty'],
  ['Token', 'A unit processed by a language model, which can be a word, part of a word, or punctuation.', 'understand-ai/generation-and-uncertainty'],
  ['Prompt', 'The message you give an AI tool, including your instructions and any background material.', 'work-with-ai/build-a-prompt'],
  ['Context', 'The information a model has to work with when producing a reply, including your instructions and earlier text.', 'work-with-ai/build-a-prompt'],
  ['Hallucination', 'An AI answer that sounds convincing but includes incorrect or unsupported information.', 'understand-ai/generation-and-uncertainty'],
  ['Bias', 'A repeated tendency in a system’s results. It can lead to unfair outcomes, so check who is affected and how.', 'use-ai-responsibly/bias-and-representation'],
  ['Verification', 'Checking whether a claim agrees with evidence you can examine, such as an original source or a calculation.', 'work-with-ai/check-and-improve'],
  ['Disclosure', 'Explaining what AI helped you do and what you did yourself, following your assignment’s rules.', 'use-ai-responsibly/integrity-and-disclosure'],
];
export default function Resources() {
  const [query, setQuery] = useState(''); const results = glossary.filter(entry => `${entry[0]} ${entry[1]}`.toLowerCase().includes(query.toLowerCase().trim()));
  return <section aria-labelledby="glossary-heading"><div className="resource-search-heading"><div><h2 id="glossary-heading">AI glossary</h2><p>Clear definitions, with links to the missions.</p></div><label className="search-field"><Icon name="search" /><span className="sr-only">Search the glossary</span><input type="search" placeholder="Find a term or idea" value={query} onChange={event => setQuery(event.target.value)} /></label></div><p className="small muted" role="status">{results.length} {results.length === 1 ? 'term' : 'terms'} found</p><dl className="glossary">{results.map(([term, definition, lesson]) => <div key={term}><dt>{term}</dt><dd>{definition}<a href={`/learn/${lesson}/`}>Explore this idea<Icon size={16} /></a></dd></div>)}</dl>{!results.length && <div className="empty-state"><h3>No matching terms.</h3><p>Try a shorter word, such as “data”, “model”, or “check”.</p><button className="button secondary" onClick={() => setQuery('')}>Show all terms</button></div>}</section>;
}
