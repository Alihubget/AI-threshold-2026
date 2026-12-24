/** Chapter 5. One research task, three ways of working. Durations are illustrative and labelled so on screen. */
export type Actor = 'human' | 'ai'
export interface Step { actor: Actor; label: string; start: number; dur: number; lane: number; detail: string }
export interface Stage { id: 'generate' | 'assist' | 'agent'; name: string; line: string; human: string; ai: string; steps: Step[]; span: number }

export const TASK = 'What does the evidence say about AI tutors and learning in universities?'

export const STAGES: Stage[] = [
  { id: 'generate', name: 'Generative AI', line: 'A person asks. AI generates.', human: 'Does everything between the answers', ai: 'Writes text on request', span: 100,
    steps: [
      { actor: 'human', label: 'Ask', start: 0, dur: 4, lane: 0, detail: 'Types a question' },
      { actor: 'ai', label: 'Summary', start: 5, dur: 3, lane: 1, detail: 'Fluent, and possibly unsourced' },
      { actor: 'human', label: 'Search databases', start: 9, dur: 20, lane: 0, detail: 'By hand' },
      { actor: 'human', label: 'Ask', start: 30, dur: 3, lane: 0, detail: 'Pastes one abstract' },
      { actor: 'ai', label: 'Summary', start: 34, dur: 3, lane: 1, detail: 'One paper at a time' },
      { actor: 'human', label: 'Screen and read', start: 38, dur: 28, lane: 0, detail: 'By hand' },
      { actor: 'human', label: 'Ask', start: 67, dur: 3, lane: 0, detail: 'Requests a draft' },
      { actor: 'ai', label: 'Draft', start: 71, dur: 3, lane: 1, detail: 'Needs full checking' },
      { actor: 'human', label: 'Rewrite and check', start: 75, dur: 25, lane: 0, detail: 'By hand' } ] },
  { id: 'assist', name: 'AI assistants', line: 'A person works alongside AI, task by task.', human: 'Directs every turn', ai: 'Does one task at a time, with tools', span: 70,
    steps: [
      { actor: 'human', label: 'Frame', start: 0, dur: 6, lane: 0, detail: 'Discusses scope' },
      { actor: 'ai', label: 'Search', start: 7, dur: 6, lane: 1, detail: 'Runs queries, returns a list' },
      { actor: 'human', label: 'Choose', start: 14, dur: 8, lane: 0, detail: 'Picks the papers' },
      { actor: 'ai', label: 'Extract', start: 23, dur: 7, lane: 1, detail: 'Fills a table' },
      { actor: 'human', label: 'Correct', start: 31, dur: 9, lane: 0, detail: 'Checks against the PDFs' },
      { actor: 'ai', label: 'Analyse', start: 41, dur: 5, lane: 1, detail: 'Writes and runs code' },
      { actor: 'human', label: 'Interpret', start: 47, dur: 9, lane: 0, detail: 'Decides what it means' },
      { actor: 'ai', label: 'Draft', start: 57, dur: 4, lane: 1, detail: 'From agreed notes' },
      { actor: 'human', label: 'Finish', start: 62, dur: 8, lane: 0, detail: 'Takes authorship' } ] },
  { id: 'agent', name: 'Agentic AI', line: 'A person sets goals and limits. Agents plan and carry out the work.', human: 'Decides at four gates', ai: 'Runs in parallel between them', span: 46,
    steps: [
      { actor: 'human', label: 'Protocol', start: 0, dur: 7, lane: 0, detail: 'Question, criteria, limits' },
      { actor: 'ai', label: 'Plan', start: 8, dur: 2, lane: 1, detail: 'Coordinator splits the work' },
      { actor: 'ai', label: 'Search A', start: 10, dur: 5, lane: 1, detail: 'Education databases' },
      { actor: 'ai', label: 'Search B', start: 10, dur: 6, lane: 2, detail: 'Preprints' },
      { actor: 'ai', label: 'Search C', start: 10, dur: 4, lane: 3, detail: 'Citation trails' },
      { actor: 'ai', label: 'Screen', start: 16, dur: 5, lane: 1, detail: 'Applies the criteria' },
      { actor: 'human', label: 'Eligibility', start: 21, dur: 5, lane: 0, detail: 'Settles the borderline cases' },
      { actor: 'ai', label: 'Extract', start: 26, dur: 5, lane: 1, detail: 'Outcomes and designs' },
      { actor: 'ai', label: 'Appraise', start: 26, dur: 5, lane: 2, detail: 'Risk of bias' },
      { actor: 'ai', label: 'Critic', start: 26, dur: 6, lane: 3, detail: 'Argues against the others' },
      { actor: 'human', label: 'Evidence', start: 32, dur: 6, lane: 0, detail: 'Opens the sources' },
      { actor: 'ai', label: 'Synthesis', start: 38, dur: 3, lane: 1, detail: 'Preliminary draft' },
      { actor: 'human', label: 'Sign-off', start: 41, dur: 5, lane: 0, detail: 'Accountable author' } ] },
]

export interface Gate { id: 'protocol' | 'eligibility' | 'evidence' | 'signoff'; name: string; duty: string; keeps: string; ifRemoved: string }
export const GATES: Gate[] = [
  { id: 'protocol', name: 'Protocol', duty: 'Methodological decisions', keeps: 'The researcher defines the question, the outcomes that count and what the agents may not do.', ifRemoved: 'The agents choose “satisfaction” as the outcome because it is reported most often. The review now answers a different question.' },
  { id: 'eligibility', name: 'Eligibility', duty: 'Research integrity', keeps: 'The researcher rules on borderline studies and records why.', ifRemoved: 'A vendor-funded study with no control group is admitted. It carries the largest effect in the set.' },
  { id: 'evidence', name: 'Evidence', duty: 'Evidence validation', keeps: 'The researcher opens the sources and checks that they exist and say what is claimed.', ifRemoved: 'One reference does not exist. Another reports the opposite of what the table says.' },
  { id: 'signoff', name: 'Sign-off', duty: 'Ethical accountability', keeps: 'A named person answers for the conclusions and for their use.', ifRemoved: 'The review circulates with no accountable author. When someone finds the errors, there is nobody to correct the record.' },
]
