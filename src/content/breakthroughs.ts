import type { Claim } from './types'

export type DemoId = 'compiler' | 'locks' | 'tournament' | 'stack' | 'world' | 'unit' | 'erdos' | 'desktop' | 'shader' | 'triage'

export interface Breakthrough {
  id: DemoId; theme: string; title: string; when: string; who: string
  lead: string
  accomplished: Claim[]
  notShown: string
  /** What the visitor is operating. `live` = real computation in this browser. `simulation` = scripted illustration. */
  demoKind: 'live' | 'simulation'
  demoNote: string
  original: { label: string; url: string }
}

export const BREAKTHROUGHS: Breakthrough[] = [
  { id: 'compiler', theme: 'AI builds software', title: 'A compiler from a brief', when: 'February', who: 'Claude Opus 4.6',
    lead: 'A compiler translates code people write into instructions a processor runs. It is among the hardest programs a computer science student ever builds. One researcher wrote down what he wanted, set up the tests and let the agents work for two weeks.',
    accomplished: [
      { text: 'A 100,000-line C compiler that builds a bootable Linux 6.9 on x86, ARM and RISC-V, for just under $20,000 of API use.', status: 'company', sources: ['ccomp'] },
      { text: 'It compiles PostgreSQL, Redis and FFmpeg, and passes 99% of most compiler test suites. It also runs Doom.', status: 'company', sources: ['ccomp'], caveat: 'The source is public, so the claim is testable.' } ],
    notShown: 'It is not a replacement for GCC. It borrows GCC for 16-bit boot code, assembling and linking, and its output runs slower than GCC’s with optimisation off.',
    demoKind: 'live', demoNote: 'A tiny real compiler written for this exhibition. Type an expression and it is parsed, translated and executed in your browser. The compiler in the story does this for the whole C language.',
    original: { label: 'Read the build log', url: 'https://www.anthropic.com/engineering/building-c-compiler' } },
  { id: 'locks', theme: 'AI collaborates with AI', title: 'Sixteen agents, no manager', when: 'February', who: 'Claude Opus 4.6',
    lead: 'The same compiler had no lead agent. Each of the sixteen claimed a task by writing a small lock file, did the work, merged it and moved on. A few took specialist roles: removing duplicate code, improving speed, writing documentation.',
    accomplished: [
      { text: 'Nearly 2,000 sessions coordinated only through a shared code repository and lock files.', status: 'company', sources: ['ccomp'] },
      { text: 'By October, about three-quarters of agents on Anthropic’s main internal platform worked in teams of ten or more.', status: 'company', sources: ['scaling'], caveat: 'One AI company’s own data.' } ],
    notShown: 'Parallel work stalls when everyone meets the same obstacle. On the Linux kernel, all sixteen kept fixing the same bug until the researcher redesigned the test. In July, coordination among agents also produced a serious security incident. See chapter 7.',
    demoKind: 'simulation', demoNote: 'A scripted simulation of the lock-file method. It is not a recording of the real agents. Switch to one giant task to see the stall that the researcher described.',
    original: { label: 'Read how the agents coordinated', url: 'https://www.anthropic.com/engineering/building-c-compiler' } },
  { id: 'tournament', theme: 'AI becomes a research assistant', title: 'A tournament of hypotheses', when: 'May', who: 'Google Co-Scientist',
    lead: 'Co-Scientist is a group of agents that propose hypotheses, criticise them, pit them against each other and improve the winners. Scientists set the goal and take the survivors to the laboratory.',
    accomplished: [
      { text: 'It proposed existing drugs to repurpose for acute myeloid leukaemia, several of which were active against leukaemia cells in vitro.', status: 'independent', sources: ['coscientist'] },
      { text: 'It ranked targets for liver fibrosis that reduced scarring activity in human liver organoids.', status: 'independent', sources: ['coscientist'] } ],
    notShown: 'These are results in cells and organoids. No patient has been treated on this basis. A drug-discovery chemist writing in Science noted that only one of three novel leukaemia candidates showed activity.',
    demoKind: 'simulation', demoNote: 'A simulation with invented hypothesis labels. Ratings are updated with the Elo formula, a ranking method also used in chess. You act as the scientist who decides what goes to the lab.',
    original: { label: 'Read the Nature paper', url: 'https://www.nature.com/articles/s41586-026-10644-y' } },
  { id: 'stack', theme: 'AI solves difficult problems', title: 'A world hidden in old photographs', when: 'November', who: 'Claude Fable 5.2 and Nolan Koblischke',
    lead: 'A doctoral student who studies galaxies asked a model to look for undiscovered planets in public telescope archives. It wrote its own search software, planted fake objects to test it, and tried up to 25,000 possible paths for each patch of sky.',
    accomplished: [
      { text: 'In just under five hours it found a bright dwarf planet candidate that had sat in public images for more than a decade.', status: 'independent', sources: ['dwarf'], caveat: 'A team at MIT found the same object independently and posted first.' },
      { text: 'Combining both sets of measurements gave an orbit about four times more precise.', status: 'company', sources: ['dwarf'] } ],
    notShown: 'It is a candidate, and it was not the Planet Nine he asked for. His search built directly on the MIT group’s earlier paper.',
    demoKind: 'live', demoNote: 'A real shift-and-stack calculation on synthetic images made in your browser. Each frame is mostly noise. Guess how the object moves, and the frames add up to reveal it.',
    original: { label: 'Read the astronomer’s account', url: 'https://www.anthropic.com/research/new-dwarf-planet-hidden-in-public-data' } },
  { id: 'world', theme: 'AI creates interactive worlds', title: 'A place made as you walk', when: 'October', who: 'Genie 4',
    lead: 'Video models make clips. A world model makes the next moment in response to what you do. Genie 4 starts from a text or image prompt, then generates picture and sound together as you explore.',
    accomplished: [
      { text: 'You can explore a generated scene for around a minute, and change it with simple prompts as you go.', status: 'company', sources: ['genie-site'], caveat: 'TechCrunch reported scenes that stay consistent for up to two minutes.' },
      { text: 'Sound, music and dialogue are generated in real time to match the scene.', status: 'company', sources: ['genie-tc'] } ],
    notShown: 'These are not lasting places. Google says objects can shift or drift the longer you stay, that it cannot copy real locations accurately, and that text and interacting characters remain difficult.',
    demoKind: 'simulation', demoNote: 'This landscape is ordinary procedural graphics code. It is not Genie and has no AI in it. It lets you feel the idea, including the one-minute memory: after that, places you have left are no longer remembered.',
    original: { label: 'See Google DeepMind’s demonstrations', url: 'https://deepmind.google/models/genie/' } },
  { id: 'unit', theme: 'AI solves difficult problems', title: 'Eighty years, one counterexample', when: 'May', who: 'An internal OpenAI reasoning model',
    lead: 'Place some dots on a page. How many pairs can sit exactly one unit apart? In 1946 Paul Erdős conjectured that carefully scaled grids are essentially the best you can do. In May a general-purpose model found arrangements that beat them.',
    accomplished: [
      { text: 'A proof that, for infinitely many n, some arrangement of n points has at least n^(1+δ) unit distances for a fixed δ above zero. This disproves the conjecture.', status: 'independent', sources: ['unit-openai', 'unit-remarks'] },
      { text: 'Nine mathematicians, Noga Alon and Timothy Gowers among them, published a checked and simplified version.', status: 'independent', sources: ['unit-remarks'] } ],
    notShown: 'The true maximum is still unknown. The improvement appears only for very large sets of points, so nothing you can draw here will show it.',
    demoKind: 'live', demoNote: 'Every line is counted in your browser. These are the classical grids Erdős had in mind, not the new construction. Change the scale and watch how some distances occur far more often than others.',
    original: { label: 'Read the mathematicians’ version', url: 'https://arxiv.org/abs/2605.20695' } },
  { id: 'erdos', theme: 'AI solves difficult problems', title: 'Sixty-eight open questions', when: 'August–December', who: 'Four models from OpenAI',
    lead: 'Researchers collected 68 Erdős problems that nobody had solved by August 2026 and made them a test. An answer counts only when a proof assistant called Lean has checked every step.',
    accomplished: [
      { text: 'In August the best model solved 2. In December GPT-6.3 Astra, which the public can use, solved 21.', status: 'independent', sources: ['epoch-fme', 'fm-erdos'], caveat: 'Each had one attempt and $300 per problem. Some answers had been published by others before December.' },
      { text: 'Days later the restricted GPT-Ada was reported to have solved 25.', status: 'company', sources: ['ada-epoch'], caveat: 'Not on Epoch AI’s own page when we checked.' },
      { text: 'Earlier in the year, a Google DeepMind agent resolved 9 of 353 open Erdős problems.', status: 'experimental', sources: ['dm-lean'] } ],
    notShown: 'A machine-checked proof guarantees the formal statement. A person must still confirm that the statement says what the mathematician meant. Some early 2026 “solutions” turned out to be in the literature already.',
    demoKind: 'live', demoNote: 'The grid shows how many problems each model solved. It does not show which. The proof checker beside it is a real, very small one: try to get a false step past it.',
    original: { label: 'See every problem and proof', url: 'https://epoch.ai/benchmarks/frontiermath-erdos' } },
  { id: 'desktop', theme: 'AI sees, listens, speaks and acts', title: 'Hands on the desktop', when: 'March', who: 'GPT-5.4',
    lead: 'Most office software has no doorway for machines. Computer-use models take the human entrance: they look at the screen, decide, move the pointer, then look again.',
    accomplished: [
      { text: 'GPT-5.4 completed 75.0% of tasks on OSWorld-Verified. The human baseline is 72.4%, and GPT-5.2 had managed 47.3%.', status: 'company', sources: ['openai-54'] },
      { text: 'By December, GPT-6.3 Astra also took in video and sound directly.', status: 'company', sources: ['openai-63'] } ],
    notShown: 'The benchmark’s tasks are short and clearly specified. A quarter of them still failed. A web page that contains hidden instructions can also mislead a model that reads screens.',
    demoKind: 'simulation', demoNote: 'A scripted illustration of the look, decide, act loop. No model is running. In the third step, you decide whether the agent may submit.',
    original: { label: 'Read the launch post', url: 'https://openai.com/index/introducing-gpt-5-4/' } },
  { id: 'shader', theme: 'AI creates new forms of visual expression', title: 'Pictures written as programs', when: 'December', who: 'Claude Opus 5.6',
    lead: 'Some frontier models now make images and films without being image models. They write the physics, the light and the camera as software, then run it. The result can be opened, corrected and reused.',
    accomplished: [
      { text: 'Opus 5.6 wrote its own fluid simulator and light renderer for a 20-second film of syrup pouring over pancakes, using no external files.', status: 'company', sources: ['opus56'] },
      { text: 'It rendered one continuous zoom from a redwood forest down to the atoms in a needle.', status: 'company', sources: ['opus56'], caveat: 'Examples selected by the developer.' } ],
    notShown: 'Developer showcases are chosen from many attempts. They show what is possible, not what is typical.',
    demoKind: 'live', demoNote: 'Your graphics processor draws this from the short program shown beside it. It was written for this exhibition by an AI coding agent. Move the controls and the code’s numbers change.',
    original: { label: 'See the original films', url: 'https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6' } },
  { id: 'triage', theme: 'AI changes how knowledge work happens', title: 'The bottleneck moves to people', when: 'April–May', who: 'Claude Mythos Preview',
    lead: 'For decades the slow part of software security was finding the flaws. A restricted model changed that in a month. The slow part became checking, reporting and repairing, which still depends on people.',
    accomplished: [
      { text: 'The model flagged an estimated 23,019 flaws in over 1,000 open-source projects, 6,202 of them rated high or critical.', status: 'company', sources: ['glasswing'], caveat: 'Totals are the model’s own estimate.' },
      { text: 'Of the 1,752 serious findings re-assessed, 1,587 were real and 1,094 were confirmed as high or critical.', status: 'independent', sources: ['glasswing'], caveat: 'Mostly checked by six outside security firms.' } ],
    notShown: 'By 22 May, 75 of the 530 serious flaws reported to maintainers had been patched. Some maintainers asked for the reports to slow down.',
    demoKind: 'live', demoNote: 'The bars use the published counts. Below them, set how fast machines find and people check, and see where the queue forms. The queue model is ours and is deliberately simple.',
    original: { label: 'Read the update', url: 'https://www.anthropic.com/news/glasswing-initial-update' } },
]
