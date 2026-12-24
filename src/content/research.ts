import type { Claim } from './types'

/** Chapter 6. Grades summarise published evidence as judged by the curators. They are not measurements. */
export type Grade = 0 | 1 | 2 | 3
export const GRADE_LABEL = ['No good evidence', 'Early signs', 'Some evidence', 'Good evidence'] as const
export interface ResearchStage { id: string; name: string; changing: string; speed: Grade; quality: Grade; speedNote: string; qualityNote: string; human: string; evidence: Claim }

export const RESEARCH: ResearchStage[] = [
  { id: 'question', name: 'Research question', changing: 'Models map a field quickly and suggest gaps.', speed: 2, quality: 0, speedNote: 'Scoping takes hours instead of weeks.', qualityNote: 'Nothing we found shows that the questions are better.', human: 'Deciding what is worth knowing, and for whom.',
    evidence: { text: 'Deciding work is the least automated part of research at one AI company: 14% was led by agents, against 75% of analysis and building.', status: 'company', sources: ['aires'] } },
  { id: 'literature', name: 'Literature', changing: 'Agents search, retrieve and summarise at a scale no person can.', speed: 3, quality: 1, speedNote: 'The clearest gain in daily work.', qualityNote: 'Coverage can improve while accuracy of citation falls.', human: 'Opening the source. Knowing which work is missing.',
    evidence: { text: 'An audit of 2.5 million papers estimated 146,932 citations to works that do not exist, in 2025 alone.', status: 'experimental', sources: ['citations-pre', 'citations-nature'], caveat: 'From the preprint. Nature published the final paper on 23 December 2026.' } },
  { id: 'design', name: 'Research design', changing: 'Models draft protocols and point out common flaws.', speed: 2, quality: 1, speedNote: 'First drafts come fast.', qualityNote: 'Criticism is useful, but the model does not know your field site or participants.', human: 'Justifying the method. Answering to participants and communities.',
    evidence: { text: 'Randomly assigned coding agents led social scientists to start 14% more empirical projects.', status: 'company', sources: ['rct'], caveat: 'A preregistered randomized trial, but run and published by the vendor with university co-authors.' } },
  { id: 'analysis', name: 'Analysis', changing: 'Agents write, run and debug the analysis from beginning to end.', speed: 3, quality: 1, speedNote: 'Use rose for cleaning, analysis and robustness checks.', qualityNote: 'More checks were run, yet graded quality did not change.', human: 'Choosing the model, and knowing when a result is too good.',
    evidence: { text: 'Researchers given an agent ran AI-assisted robustness checks more often (39% against 28%). Their papers were graded no better and no worse.', status: 'company', sources: ['rct'], caveat: 'Quality was graded by an AI model.' } },
  { id: 'hypothesis', name: 'Hypotheses', changing: 'Systems generate, debate and rank thousands of candidates.', speed: 3, quality: 2, speedNote: 'Ideas have become plentiful.', qualityNote: 'Some survived laboratory tests, which is the evidence that counts.', human: 'Choosing what to test, and designing a test that could fail.',
    evidence: { text: 'Several AI-proposed leukaemia candidates were active in cell experiments.', status: 'independent', sources: ['coscientist'], caveat: 'In vitro only.' } },
  { id: 'discovery', name: 'Discovery', changing: 'Agents search public archives and formal mathematics for results people missed.', speed: 2, quality: 2, speedNote: 'Strong where answers can be checked.', qualityNote: 'New results, confirmed by proof or by observation.', human: 'Recognising what matters. Repeating it independently.',
    evidence: { text: 'A model-generated disproof of an 80-year-old conjecture was checked by nine mathematicians.', status: 'independent', sources: ['unit-remarks'] } },
  { id: 'writing', name: 'Writing', changing: 'Drafting, translation and revision are nearly free.', speed: 3, quality: 0, speedNote: 'Fast, and helpful to those writing in a second language.', qualityNote: 'More text. Scientists disagree about whether the literature is better for it.', human: 'Authorship: standing behind every sentence.',
    evidence: { text: '40% of surveyed scientists said AI had increased low-quality papers in their field. 35% said it had reduced them.', status: 'experimental', sources: ['google-scientists'], caveat: 'Opinions from a non-representative survey.' } },
  { id: 'teaching', name: 'Teaching and assessment', changing: 'Tutors are always available, and unsupervised coursework no longer proves what a student can do.', speed: 2, quality: 1, speedNote: 'Feedback arrives at once.', qualityNote: 'Two large trials point in opposite directions. Design appears to decide it.', human: 'Designing the learning, and judging it face to face.',
    evidence: { text: 'One randomized trial found that access to an AI tutor lowered grades by 0.37 standard deviations. Another, with AI designed by instructors, found a gain of 0.32.', status: 'experimental', sources: ['umd-tutor', 'tutor-19'] } },
  { id: 'supervision', name: 'Graduate training', changing: 'Students can direct agents before they have learned to do the work themselves.', speed: 1, quality: 0, speedNote: 'Early projects move faster.', qualityNote: 'Whether judgement still develops is unknown.', human: 'Forming judgement through practice, error and conversation.',
    evidence: { text: 'Access alone did not close the gap: six months on, 66% of trial participants at top-25 institutions used coding agents, against 41% elsewhere.', status: 'company', sources: ['rct'] } },
]

export const QUESTIONS = [
  { q: 'What should researchers delegate to AI agents?', a: 'A starting rule: delegate work whose result you can check for less effort than doing it. Searching, formatting, code with tests and first-pass extraction usually pass. Interpretation usually does not.' },
  { q: 'What intellectual judgments must remain with researchers?', a: 'Those that need someone to answer for them: which question matters, what counts as evidence, what participants are owed, and when to say “we do not know”.' },
  { q: 'How should universities redesign research training for increasingly autonomous AI systems?', a: 'Teach the work before its delegation. Then teach delegation as a skill in its own right: writing a brief, designing checks, reading an agent’s record and refusing a fluent answer that has no support.' },
]

export const DELEGATION_TASKS = ['Searching databases', 'Screening abstracts', 'Choosing the research question', 'Cleaning data', 'Interviewing participants', 'Running robustness checks', 'Interpreting a surprising result', 'Checking references exist', 'Drafting the methods section', 'Deciding who is an author']
