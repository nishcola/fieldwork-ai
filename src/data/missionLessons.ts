export interface MissionLesson {
  title: string;
  intro: string;
  sections: { title: string; paragraphs: string[] }[];
  example: { title: string; text: string };
  steps: string[];
  takeaway: string;
}

// These lessons stand on their own so learners can enter the map in any order.
export const missionLessons: Record<string, MissionLesson> = {
  'signal-sort': {
    title: 'How does a computer decide what to do?',
    intro: 'A phone alarm, a video recommendation, and an AI chatbot all run on software. But they can arrive at an answer in different ways. Understanding that difference is a useful first step toward understanding AI, or artificial intelligence.',
    sections: [
      { title: 'Rules and learned patterns', paragraphs: [
        'A written rule tells a computer exactly what to do when something happens. For example, “If the battery drops below 10%, show a warning.” A programmer can write that decision directly.',
        'Machine learning uses examples to find patterns. A model is the part of the software that uses those patterns to make a prediction. For instance, a music app might use songs you liked to suggest another song. Its suggestion can be wrong.'
      ] },
      { title: 'Creating something new', paragraphs: [
        'Generative AI uses learned patterns to create text, images, or other content. A chatbot can write a new explanation, but a fluent explanation can still contain mistakes. One app can combine generation, predictions, and written rules. Look at the particular action in the question.'
      ] }
    ],
    example: { title: 'Think about a music app', text: 'Turning the volume down at a set time can follow a written rule. Recommending a song from your listening history can use learned patterns. Creating a new song is generation. The same app could do all three.' },
    steps: ['Read each description and choose how that action works.', 'Select one answer for each of the three examples, then choose “Check my choices”.', 'Read the feedback. You can change an answer and check again.'],
    takeaway: 'Ask how the software reaches its answer. An impressive-looking screen tells you very little about what happens underneath.'
  },
  'dataset-rescue': {
    title: 'A prediction depends on its examples',
    intro: 'Imagine sorting unfamiliar fruit using pictures of fruit you already know. If most of your pictures show apples, your guesses may be less useful for other fruit. The examples a prediction tool uses matter.',
    sections: [
      { title: 'What the dots mean', paragraphs: [
        'A dataset is a collection of examples. A label names the group an example belongs to. In this experiment, blue circles belong to group A and gold triangles belong to group B. These are made-up groups, so you do not need to know anything about fruit or coding.',
        'Each dot has two measurements, called features. One sets its position from left to right; the other sets its position from bottom to top. The diamond is a new point with no label yet.'
      ] },
      { title: 'Let the closest examples vote', paragraphs: [
        'This small classifier, a tool that predicts a group, looks at the three examples closest to the diamond. Whichever label appears most often wins. Two A labels and one B label produce an A prediction.',
        '“Balanced” has equal numbers from the two groups. “Skewed” has more from one group. Keep the diamond still when you switch sets so you can see the effect of changing only the examples. A vote of two out of three describes those neighbors; it does not prove the prediction is right.'
      ] }
    ],
    example: { title: 'A nearby example can change the answer', text: 'Suppose a diamond has B, B, and A as its three closest neighbors. It is predicted to be B. Replace the examples, and its new neighbors might be A, A, and B. The diamond stayed put, but the prediction changed.' },
    steps: ['Leave the sliders in place and choose “Run prediction” with Balanced selected.', 'Switch to Skewed and run the prediction again. Compare the nearby examples and their votes.', 'Running a prediction with both sets earns your experiment star. Then try moving the diamond with either slider.'],
    takeaway: 'Check what examples a tool uses before trusting the answer it gives.'
  },
  'test-the-model': {
    title: 'Can it handle something it has never seen?',
    intro: 'Knowing the answers to a practice quiz does not guarantee you can answer new questions on a test. A machine-learning model needs a similar check: can it make useful predictions on examples outside its practice material?',
    sections: [
      { title: 'Separate practice from testing', paragraphs: [
        'A model uses patterns in examples to make predictions. The training set is the collection it learns from or uses as reference. A test set contains separate examples with known answers. Those answers let us check its predictions.',
        'A model that does well on training examples can still struggle with new ones. This is sometimes called overfitting: the patterns it relies on fit the practice material too closely to work well elsewhere.'
      ] },
      { title: 'Read the results', paragraphs: [
        'Here, the model predicts whether each test point belongs to group A or B by letting its three closest training examples vote. “Actual” shows the known answer. “Predicted” shows the model’s answer. A match is correct; an error is a reason to look more closely.',
        'Balanced has the same number of training examples from A and B; Skewed has more from A. The four test points stay the same when you switch. Four examples can show a problem, but a bigger, varied test would be needed before an important decision. Repeatedly adjusting a model to pass the same test also makes that test less useful as an independent check.'
      ] }
    ],
    example: { title: 'Practice photos and new photos', text: 'A plant tool might recognize every bright, clear photo it practiced with, then struggle with photos taken in shade. Testing new photos in different conditions reveals a weakness the practice score missed.' },
    steps: ['Choose Balanced and compare the actual and predicted labels on all four test points.', 'Choose Skewed and check the same points again. Notice which predictions change.', 'Select both example sets to finish the experiment. Think about which new examples you would want to test next.'],
    takeaway: 'A useful test includes unfamiliar examples that resemble the situations where the model will be used.'
  },
  'toolbelt-match': {
    title: 'Start with the job you need to do',
    intro: 'You do not need AI for every task. Before choosing a tool, ask what you need: an exact calculation, evidence for a claim, or help practicing an idea. The answer gives you a place to start.',
    sections: [
      { title: 'Match the tool to the task', paragraphs: [
        'A calculator or spreadsheet works with the numbers and formulas you provide. It is a good starting point for a total or an average. Check that you entered the right numbers and used the right formula.',
        'A search tool can help you find a document, but the result preview is only a starting point. Open the original source to check a quotation or fact. An original source is the document, record, or study the information came from.',
        'An AI assistant can suggest practice questions or explain a step. Because it generates answers from learned patterns, it can give an incorrect answer that sounds convincing. Compare its help with your class notes or another reliable source.'
      ] },
      { title: 'Plan how you will check', paragraphs: [
        'Before using an answer, decide how you could tell whether it is right. You can combine tools: calculate measurements in a spreadsheet, ask for questions about the results, then check those questions yourself. Follow the assignment rules and leave out private details.'
      ] }
    ],
    example: { title: 'Planning a club event', text: 'Use a spreadsheet to add up receipt amounts. Read the school’s event policy to check a rule. If AI help is allowed, an assistant could suggest questions to help you prepare. Each tool has a different job.' },
    steps: ['Read each task and choose the most useful first step.', 'Answer all three, then choose “Check my choices”.', 'Use the feedback to revise any answer before moving to the new situations.'],
    takeaway: 'Choose a tool for the work it can help you do, and have a way to check the result.'
  },
  'prompt-forge': {
    title: 'Tell the AI what help you need',
    intro: 'A prompt is the message you give an AI tool. “Help with science” leaves a lot for the tool to guess. Explaining what you are doing and where you are stuck makes the request easier to follow.',
    sections: [
      { title: 'Give enough information', paragraphs: [
        'The builder below has five fields. Task is the job you want help with. Context gives the background. Draft outline is the actual work you want feedback on. Constraints set limits, such as “do not invent facts.” Format describes the reply you want, such as three questions.',
        'You can edit the garden example or use it as it is. The survey numbers in the example are made up for this lesson. Include the facts the answer needs and leave out names, private records, and other unnecessary personal details.'
      ] },
      { title: 'Read the answer as carefully as the prompt', paragraphs: [
        'Clear instructions can improve a response, but they cannot guarantee accuracy. Notice whether the answer used your evidence, followed your limits, or invented something. Revise the request if it missed the point, and check factual claims against a source.',
        'The two written responses below let you compare weak and more useful feedback without needing a live AI connection. Trying live AI is optional.'
      ] }
    ],
    example: { title: 'Ask for help with one step', text: '“I am comparing two plants for science. One grew 8 cm and the other grew 5 cm in a week. Ask me two questions about what else I should measure. Do not write my conclusion.” This gives a task, background, a limit, and a reply format.' },
    steps: ['Read the five fields, including the draft outline. Use the example or edit it, keeping something in every field.', 'Choose “Build my prompt” to see the complete message.', 'Open “Compare two example responses” and read both. Building a prompt and opening the comparison completes the experiment.'],
    takeaway: 'Ask for help you can use and check. A clear prompt still needs a thoughtful reader.'
  },
  'workflow-circuit': {
    title: 'Keep your own thinking in the process',
    intro: 'A workflow is just the order in which you do a task. With AI, that order matters. Checking the rules at the beginning and checking facts before you submit can save you from having to redo your work.',
    sections: [
      { title: 'Begin with your own attempt', paragraphs: [
        'Read the assignment rules and try the work yourself first. That helps you identify what you need help with. If AI is allowed, ask for that specific help, such as a hint or feedback on an outline.',
        'Next, verify the response. Verification means checking something against evidence: recalculate a total, compare an explanation with class notes, or open the original source for a claim. Asking the same AI to repeat its answer does not give you independent evidence.'
      ] },
      { title: 'Revise, then explain what you used', paragraphs: [
        'Use what you learned from checking to revise your work. Make sure you can explain the reasoning in your own words. If you cannot, return to the part you do not understand.',
        'Disclosure means explaining the help you received. Follow your teacher’s instructions for saying what AI did and what you did yourself. Acknowledging a tool does not make a forbidden use acceptable.'
      ] }
    ],
    example: { title: 'Checking a history timeline', text: 'After reading the assignment and drafting your timeline, you use permitted AI feedback to spot gaps. You check a suggested date in your textbook, correct the timeline, and explain the help you used. The checking happens before the final revision.' },
    steps: ['Read the five steps, which start in a mixed-up order.', 'Use the up and down arrow buttons beside a step to move it. Start with checking the rules and trying the work yourself.', 'Choose “Check the workflow”. Read the feedback and rearrange steps if needed.'],
    takeaway: 'Use AI as one part of a process you understand and can explain.'
  },
  'token-trail': {
    title: 'How can a tool predict the next word?',
    intro: 'When your phone suggests the next word in a message, it is using the words you already typed as clues. A language model also uses context, the text and instructions available to it, to work out possible continuations.',
    sections: [
      { title: 'Words become pieces the model can use', paragraphs: [
        'A token is a piece of text: a whole word, part of a word, or punctuation. Language models process tokens and use patterns learned from text to generate a reply. The name of this mission comes from those text pieces.',
        'Our small predictor treats each word as a token. It counts which words came immediately after your chosen word in a short practice text. It shows those counts so you can see where its suggestions came from. Real language models use much more complex patterns and longer context.'
      ] },
      { title: 'A likely word is not proof', paragraphs: [
        'A count tells you what happened in this sample. It does not tell you whether a sentence is true. Generated writing can sound familiar and sensible while containing a wrong date or an invented source. Check important claims outside the generated answer.'
      ] }
    ],
    example: { title: 'A tiny practice text', text: 'Suppose the text contains “birds can fly” twice and “birds can swim” once. After “can”, a counter finds “fly” twice and “swim” once. That tells you about the sample, but it does not tell you what every bird can do.' },
    steps: ['Choose one of the word buttons. Under “After”, read the words and the number of times they followed it.', 'Choose a different word and compare the list. A longer bar means that next word appeared more often in this sample.', 'Select at least two different words to earn the experiment star.'],
    takeaway: 'Predicting familiar wording and checking a fact are different tasks.'
  },
  'evidence-hunt': {
    title: 'Does the evidence support the answer?',
    intro: 'An AI answer can include a precise percentage or a confident promise even when the evidence does not support it. You can check the answer one claim at a time. A claim is a statement that could be checked, such as how many students answered a survey.',
    sections: [
      { title: 'Compare the claim with the record', paragraphs: [
        'The garden exercise below is fictional. Its record says 24 students answered a survey, 15 supported a garden, and no budget data was collected. Any claim about the survey needs to agree with that record.',
        'To find a percentage, divide the number in the group by the total, then multiply by 100. Also check who the number describes. The students who answered a class survey do not automatically represent everyone at school.'
      ] },
      { title: 'Notice what is missing', paragraphs: [
        'A survey about opinions cannot show how much money a garden will save. That would need evidence about costs and savings. If a claim goes beyond the evidence, find an appropriate source or remove the claim.',
        'The claims here are written teaching examples. They show mistakes you might meet in a generated answer. A convincing tone or a detailed number is still something to check.'
      ] }
    ],
    example: { title: 'Checking a different survey', text: 'If 12 of 20 club members prefer Friday meetings, 12 ÷ 20 × 100 = 60%. You can say 60% of those respondents preferred Friday. That survey says nothing about the cost of renting a meeting room.' },
    steps: ['Read the evidence box before looking at the four claims.', 'Select the two claims that the record does not support. Check both the numbers and whether the evidence covers the topic.', 'Choose “Inspect the claims” and use the feedback to try again if needed.'],
    takeaway: 'Check the number, the people it describes, and whether the source measured the thing being claimed.'
  },
  'source-detective': {
    title: 'Follow a claim back to its source',
    intro: 'A source is the place information comes from, such as a survey, a school policy, or a photograph. Finding a source is only the first step. You still need to check whether it supports the particular claim you want to make.',
    sections: [
      { title: 'Check the wording, date, and group', paragraphs: [
        'Read what the source says, including limits. A survey of one class describes the students who answered it. A draft estimate is not a final bill. A photo caption can identify an event, but it usually cannot tell you the organization’s budget.',
        'Check the date too. An older source may be useful for a historical question while being unsuitable for today’s prices or rules. If an article refers to a different report, follow the link to that report when you can.'
      ] },
      { title: 'Choose evidence that answers your question', paragraphs: [
        'The three cards below contain fictional records about a school garden. Open each one and think about what you could safely say using that record alone. A source can be useful for one question and give no answer to another. If you cannot find support, say what is missing.'
      ] }
    ],
    example: { title: 'A bus fare from another year', text: 'A transport notice from 2022 can tell you what fare was listed then. To check the price of a pass now, you would need a current fare notice. Repeating the old price in an AI answer does not make it current.' },
    steps: ['Open all three source cards and read the information each reveals.', 'Compare their dates and ask which questions each record could answer.', 'Opening all three earns the experiment star. Use the same checking habits in the cases below.'],
    takeaway: 'A source supports only the claims its evidence can answer.'
  },
  'fairness-lens': {
    title: 'Who does the overall score leave out?',
    intro: 'Imagine a voice tool that understands some students clearly and often mishears others. One score for the whole class could hide that difference. To understand how well an AI tool works, look at the mistakes as well as the average.',
    sections: [
      { title: 'Compare the groups', paragraphs: [
        'Accuracy means the share of answers that are correct. In this fictional experiment, a transcription tool, which turns speech into writing, was tested on two groups of 20 recordings. The combined result is 28 correct out of 40, or 70%.',
        'Open the separate group results to see how that total is made up. The groups are the same size, so you can compare their counts directly. Ask which group has more mistakes and what the combined percentage hides.'
      ] },
      { title: 'Investigate before deciding', paragraphs: [
        'A gap is a reason to investigate. Look at the recordings, the examples the model learned from, and the conditions in which the tool was tested. Bias can mean a repeated tendency in a system’s results. One score does not explain what caused it.',
        'Fairness also depends on the consequences. A wrong word in a personal note and a wrong result used to place a student in a class can have very different effects. People affected by a tool should help evaluate proposed improvements.'
      ] }
    ],
    example: { title: 'Same total, different experience', text: 'If a tool gets all 10 quiet recordings right and only 4 of 10 noisy recordings right, its total is 14 of 20, or 70%. Someone using it in a noisy room faces many more errors than the overall score suggests.' },
    steps: ['Select each group card to reveal its correct results and percentage.', 'Compare both group results with the combined 70% score.', 'Once both cards are open, choose what the team should do next and check your answer.'],
    takeaway: 'Ask who experiences the errors and what those errors could mean for them.'
  },
  'privacy-filter': {
    title: 'Share only what the task needs',
    intro: 'Anything you send to an AI service is information that service receives. Before pasting in a message, a document, or a class record, stop and check what is in it. A practice task often works just as well with a made-up example.',
    sections: [
      { title: 'Recognize personal information', paragraphs: [
        'Names, passwords, addresses, student IDs, grades, and private messages can reveal information about someone. Removing a name may still leave a person recognizable from the remaining details. You also need permission to share someone else’s work.',
        'Ask what the tool needs to answer your question. For general writing practice, an invented paragraph can be enough. For a pattern in class data, approved totals might answer the question without sharing individual records.'
      ] },
      { title: 'Check what you pass on', paragraphs: [
        'Care also matters when sharing an answer or a screenshot with others. Text and images can be altered or generated. A screenshot that looks official still needs checking. Find the original publication and compare it with another reliable source when the claim matters.'
      ] }
    ],
    example: { title: 'Ask about the topic without naming the person', text: 'Instead of pasting a friend’s private message about a low test score, you could ask, “Create a made-up paragraph about a student planning a study schedule.” The practice task does not need your friend’s identity or message.' },
    steps: ['Choose the input that lets you practice summarizing without exposing anyone’s private information.', 'For the screenshot question, choose how you would check the claim before sharing it.', 'Choose “Check my choices” and read the feedback for both decisions.'],
    takeaway: 'Keep unnecessary personal details out of a request and check important information before passing it on.'
  },
  'authorship-trail': {
    title: 'Be clear about the help you used',
    intro: 'Different assignments allow different kinds of AI help. One teacher might allow practice questions while another asks you to work entirely without AI. Start with the rules for the assignment in front of you.',
    sections: [
      { title: 'Read what is allowed', paragraphs: [
        'The fictional policy below allows practice questions and feedback on an outline. It does not allow AI-written paragraphs for submission. “Critique an outline” means giving feedback on its ideas or organization; you still make the revisions yourself.',
        'Changing a few words in a generated paragraph does not make that paragraph your own work under this policy. Adding a citation, a note identifying a source or tool, also does not make a forbidden use acceptable. Ask the teacher about uses the rules do not cover.'
      ] },
      { title: 'Describe your contribution', paragraphs: [
        'Disclosure means explaining what help you used. Say what the tool helped with and what you did yourself. Your assignment may ask for details such as the tool, date, or prompt. Follow those instructions and cite original sources you actually read.',
        'Be specific enough that a reader can understand the process. “AI helped” tells them less than “I used AI to suggest practice questions, checked the answers in my notes, and wrote the final response myself.”'
      ] }
    ],
    example: { title: 'A useful disclosure', text: '“I asked an AI assistant for feedback on my outline. I chose which suggestions to use, checked the facts against my textbook, and wrote the paragraphs myself.” This explains both the assistance and the student’s work.' },
    steps: ['Read the example assignment policy above the questions.', 'For each action, decide whether the policy allows it, forbids it, or leaves something you need to ask about.', 'Choose “Check my choices”. You can revise your answers after reading the explanation.'],
    takeaway: 'Follow the assignment rules and describe the help you received accurately.'
  }
};
