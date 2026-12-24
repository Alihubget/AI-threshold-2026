import type { Claim, Dimension } from './types'

export interface Model {
  id: string; name: string; developer: string; date: string; dateNote?: string
  access: 'General release' | 'Open weights' | 'Restricted access' | 'Research preview'
  summary: string; advances: Claim[]; demo: Claim; uses: string; limits: string
  dims: Partial<Record<Dimension, Claim>>
  links: { label: string; url: string }[]
}

export const MODELS: Model[] = [
  { id: 'opus46', name: 'Claude Opus 4.6', developer: 'Anthropic', date: '2026-02-05', access: 'General release',
    summary: 'The model that made teams of agents practical.',
    advances: [
      { text: 'Introduced agent teams in Claude Code: several instances working in parallel and coordinating among themselves.', status: 'company', sources: ['opus46'] },
      { text: 'First Opus model with a one-million-token context window, in beta.', status: 'company', sources: ['opus46'] } ],
    demo: { text: 'Sixteen parallel agents wrote a C compiler that builds a bootable Linux 6.9 on three processor families.', status: 'company', sources: ['ccomp'], caveat: 'The code is public and can be tested by anyone.' },
    uses: 'Large codebases, code review, reimplementing scientific software.',
    limits: 'New features in the compiler often broke old ones, and the author reported that the project had nearly reached the model’s limits.',
    dims: {
      autonomy: { text: 'Two weeks of agent work with no active human intervention, steered by tests.', status: 'company', sources: ['ccomp'] },
      coding: { text: '100,000 lines of Rust, with a 99% pass rate on most compiler test suites.', status: 'company', sources: ['ccomp'] },
      computer: { text: '72.7% on OSWorld-Verified. The human baseline is 72.4%.', status: 'company', sources: ['openai-54'] } },
    links: [{ label: 'Read the build log', url: 'https://www.anthropic.com/engineering/building-c-compiler' }, { label: 'Compiler source code', url: 'https://github.com/anthropics/claudes-c-compiler' }] },
  { id: 'gpt54', name: 'GPT-5.4', developer: 'OpenAI', date: '2026-03-05', access: 'General release',
    summary: 'A general model that operates a desktop computer.',
    advances: [ { text: 'OpenAI’s first general-purpose model with computer use built in.', status: 'company', sources: ['openai-54'] } ],
    demo: { text: 'Scored 75.0% on OSWorld-Verified, above the 72.4% human baseline and up from 47.3% for GPT-5.2.', status: 'company', sources: ['openai-54'], caveat: 'Self-reported by OpenAI.' },
    uses: 'Form filling, spreadsheet work, moving information between applications.',
    limits: 'The benchmark uses short tasks in a controlled desktop. One failure in four is far too many for unsupervised administrative work.',
    dims: {
      computer: { text: '75.0% on OSWorld-Verified. The human baseline is 72.4%.', status: 'company', sources: ['openai-54'] },
      multimodality: { text: 'Reads the screen as an image, then acts with mouse and keyboard.', status: 'company', sources: ['openai-54'] } },
    links: [{ label: 'OpenAI launch post', url: 'https://openai.com/index/introducing-gpt-5-4/' }] },
  { id: 'mythos', name: 'Claude Mythos Preview', developer: 'Anthropic', date: '2026-04-07', access: 'Restricted access',
    summary: 'A model judged too capable at hacking for open release.',
    advances: [
      { text: 'Released only to selected infrastructure defenders through Project Glasswing.', status: 'company', sources: ['glasswing-launch'] },
      { text: 'Succeeded on 73% of the UK AI Security Institute’s expert-level capture-the-flag tasks.', status: 'independent', sources: ['aisi-mythos'] } ],
    demo: { text: 'Of 1,752 serious findings re-assessed, mostly by independent firms, 90.6% were real vulnerabilities.', status: 'independent', sources: ['glasswing'], caveat: 'Published by Anthropic. Most checks were made by six outside firms.' },
    uses: 'Defensive security of browsers, operating systems and open-source libraries.',
    limits: 'The government tests used small, weakly defended networks. Repair lagged far behind discovery.',
    dims: {
      autonomy: { text: 'First model to complete both UK AISI cyber ranges from end to end.', status: 'independent', sources: ['glasswing', 'aisi-mythos'] },
      coding: { text: 'Mozilla fixed 271 vulnerabilities in Firefox 150 while testing it.', status: 'company', sources: ['glasswing'] } },
    links: [{ label: 'Glasswing results', url: 'https://www.anthropic.com/news/glasswing-initial-update' }, { label: 'UK AISI evaluation', url: 'https://www.aisi.gov.uk/blog/our-evaluation-of-claude-mythos-previews-cyber-capabilities' }] },
  { id: 'deepseek', name: 'DeepSeek V4', developer: 'DeepSeek', date: '2026-04-24', access: 'Open weights',
    summary: 'Long-context capability with weights anyone can download.',
    advances: [ { text: 'V4-Pro has 1.6 trillion parameters, a one-million-token context and an MIT licence.', status: 'company', sources: ['deepseek-v4'] } ],
    demo: { text: 'Huawei’s Ascend accelerators were validated to run it, which loosens the dependence on one chip supplier.', status: 'company', sources: ['deepseek-v4'], caveat: 'Validated for serving. That does not mean it was trained entirely on Huawei chips.' },
    uses: 'Running a capable model on an institution’s own hardware.',
    limits: 'DeepSeek said limited high-end computing capacity kept V4-Pro prices high at launch.',
    dims: { coding: { text: 'Open weights for long-context coding and agent work.', status: 'company', sources: ['deepseek-v4'] } },
    links: [{ label: 'MIT Technology Review', url: 'https://www.technologyreview.com/2026/04/24/1136422/why-deepseeks-v4-matters/' }] },
  { id: 'fable5', name: 'Claude Fable 5 / Mythos 5', developer: 'Anthropic', date: '2026-06-09', dateNote: 'Suspended 12 June, restored 1 July', access: 'General release',
    summary: 'One underlying model, released under two sets of safeguards.',
    advances: [
      { text: 'Fable 5 sends sensitive requests to a less capable model. Mythos 5, with fewer safeguards, went only to vetted partners.', status: 'company', sources: ['fable5'] },
      { text: 'A US export-control order took both offline within three days of launch. It was lifted on 30 June.', status: 'company', sources: ['redeploy'] } ],
    demo: { text: 'Stripe reported a migration across a 50-million-line codebase in one day, against an estimate of over two months for a team.', status: 'company', sources: ['fable5'], caveat: 'A customer report published by the vendor.' },
    uses: 'Codebase migration, protein design, reading scientific figures.',
    limits: 'The safeguards also catch some harmless requests. Anthropic says they trigger in under 5% of sessions.',
    dims: {
      coding: { text: 'A 50-million-line codebase migrated in a day, by Stripe’s account.', status: 'company', sources: ['fable5'] },
      science: { text: 'Nine of 14 protein targets yielded strong drug-design candidates without human assistance in the design steps.', status: 'company', sources: ['fable5'], caveat: 'Internal study.' },
      multimodality: { text: 'Finished Pokémon FireRed from raw screenshots alone.', status: 'company', sources: ['fable5'] },
      autonomy: { text: 'Over a week of largely autonomous genomics research.', status: 'company', sources: ['fable5'] } },
    links: [{ label: 'Launch post and videos', url: 'https://www.anthropic.com/news/claude-fable-5-mythos-5' }, { label: 'The suspension', url: 'https://www.anthropic.com/news/redeploying-fable-5' }] },
  { id: 'kimi', name: 'Kimi K3', developer: 'Moonshot AI', date: '2026-07-27', access: 'Open weights',
    summary: 'The open-weight model that stayed closest to the frontier.',
    advances: [
      { text: 'About 2.8 trillion parameters, a million-token context and native vision, with published weights.', status: 'company', sources: ['kimi-k3'] },
      { text: 'Its successor, K3.1 Pro, led open-weight models in December with 43 on the Artificial Analysis index. The overall leader scored 65.', status: 'independent', sources: ['aa51'] } ],
    demo: { text: 'Moonshot describes agent swarms of up to 300 parallel sub-agents.', status: 'company', sources: ['kimi-k3'], caveat: 'Company figure, not independently tested as far as we found.' },
    uses: 'Self-hosted agents, research on model internals.',
    limits: 'The licence is custom. Moonshot’s own report concedes that it trails the strongest proprietary models.',
    dims: {
      reasoning: { text: 'K3.1 Pro: 43 on the Artificial Analysis Intelligence Index v5.1.', status: 'independent', sources: ['aa51'] },
      autonomy: { text: 'Swarms of up to 300 sub-agents.', status: 'company', sources: ['kimi-k3'] } },
    links: [{ label: 'About the release', url: 'https://www.geopolitechs.org/p/moonshot-released-kimi-k3-model-weights' }] },
  { id: 'robotics', name: 'Gemini Robotics 2', developer: 'Google DeepMind', date: '2026-07-30', access: 'Restricted access',
    summary: 'One model for walking, balance and hands.',
    advances: [ { text: 'Whole-body control for humanoid robots, plus a reasoning model that tracks progress and coordinates several robots.', status: 'company', sources: ['robotics2'] } ],
    demo: { text: 'Shown controlling Apptronik’s Apollo 2 humanoid with five-fingered hands.', status: 'company', sources: ['robotics2'] },
    uses: 'Laboratory handling, assembly, logistics.',
    limits: 'Developer-staged demonstrations. The control models are limited to early-access partners.',
    dims: { multimodality: { text: 'Turns vision and language into whole-body movement.', status: 'company', sources: ['robotics2'] } },
    links: [{ label: 'The Robot Report', url: 'https://www.therobotreport.com/google-deepmind-says-gemini-robotics-2-enables-full-body-control/' }] },
  { id: 'muse', name: 'Muse Spark Open', developer: 'Meta', date: '2026-10-15', access: 'Open weights',
    summary: 'Meta’s return to large open weights.',
    advances: [
      { text: 'An 816-billion-parameter mixture-of-experts model with a one-million-token context.', status: 'company', sources: ['muse-open'] },
      { text: 'It followed Muse Glimmer, a 30-billion-parameter agentic model made to run on a personal device.', status: 'company', sources: ['glimmer'] } ],
    demo: { text: 'Meta says it runs on two linked desktop computers.', status: 'company', sources: ['muse-open'] },
    uses: 'Local deployment where data must stay on site.',
    limits: 'It carries Meta’s own model licence. Check the terms before relying on it.',
    dims: { autonomy: { text: 'Muse Glimmer is built for always-on agents running locally.', status: 'company', sources: ['glimmer'] } },
    links: [{ label: 'Meta on Muse Glimmer', url: 'https://research.meta.ai/blog/introducing-muse-glimmer-open-agentic-model' }, { label: 'Muse Spark Open summary', url: 'https://rits.shanghai.nyu.edu/ai/meta-opens-muse-spark-weights-816b-moe-1m-context/' }] },
  { id: 'genie4', name: 'Genie 4', developer: 'Google DeepMind', date: '2026-10-27', access: 'Research preview',
    summary: 'A model whose output is a place you can walk through.',
    advances: [ { text: 'Generates an explorable scene and its sound in real time, and lets the user steer events with simple prompts.', status: 'company', sources: ['genie-site', 'genie-tc'] } ],
    demo: { text: 'Explorable worlds from text or image prompts, with ambient sound and spoken dialogue.', status: 'company', sources: ['genie-tc', 'genie-site'] },
    uses: 'Training robots and agents in simulation, previsualisation, teaching.',
    limits: 'Google’s page gives around a minute of continuous interaction, and lists drift over time, real places, readable text and several agents at once as open problems.',
    dims: { multimodality: { text: 'Generates interactive video and audio together, in real time.', status: 'company', sources: ['genie-tc'] } },
    links: [{ label: 'Official demonstrations', url: 'https://deepmind.google/models/genie/' }, { label: 'TechCrunch report', url: 'https://techcrunch.com/2026/10/27/googles-genie-4-world-model-adds-audio-more-realistic-worlds-and-real-time-steering/' }] },
  { id: 'gemini4', name: 'Gemini 4 (Argon, Neon)', developer: 'Google DeepMind', date: '2026-09-30', dateNote: 'Argon 30 September to selected partners, Neon 18 November', access: 'General release',
    summary: 'A frontier family that reached security partners first.',
    advances: [
      { text: 'Argon went first to trusted cybersecurity defenders, under the US government’s voluntary pre-release process.', status: 'company', sources: ['gemini4-axios'] },
      { text: 'Neon followed in November for software engineering, knowledge work and science.', status: 'company', sources: ['neon-dc'] } ],
    demo: { text: 'Neon led AutomationBench, a test of business workflows, with 71% in a comparison published by a competitor.', status: 'company', sources: ['opus56'], caveat: 'Taken from Anthropic’s launch table, where it beats Anthropic’s own model.' },
    uses: 'Long-running engineering, finance and legal work.',
    limits: 'Its lead in some coding tests narrows when every model uses the same test harness.',
    dims: {
      reasoning: { text: 'Neon: 59 on the Artificial Analysis Intelligence Index v5.1.', status: 'independent', sources: ['aa51'] },
      autonomy: { text: 'Neon: 71% on AutomationBench 1.5, the highest score in the table.', status: 'company', sources: ['opus56'] },
      coding: { text: 'Neon: 65.2% on Terminal-Bench 4.1.', status: 'company', sources: ['opus56'] },
      science: { text: 'Neon: 70.5% on Terminal-Bench-Science 0.1.', status: 'company', sources: ['opus56'] } },
    links: [{ label: 'Axios on the launch', url: 'https://www.axios.com/2026/09/30/google-gemini-4' }, { label: 'Vals AI evaluation', url: 'https://www.vals.ai/models/google_gemini-4-neon' }] },
  { id: 'astra', name: 'GPT-6.3 Astra', developer: 'OpenAI', date: '2026-12-11', access: 'General release',
    summary: 'A model you can leave working for a day.',
    advances: [
      { text: 'Persistent mode keeps working on a single request for hours, sometimes more than a day.', status: 'company', sources: ['openai-63'] },
      { text: 'Takes in video and audio directly, including motion and sound.', status: 'company', sources: ['openai-63', 'vb-63'] } ],
    demo: { text: 'With up to 24 hours per problem it scored 78.5% on research-level mathematics, against 67.3% at its normal maximum effort.', status: 'company', sources: ['openai-63'] },
    uses: 'Financial modelling, engineering design, long software projects, video analysis.',
    limits: 'OpenAI rates it at its highest risk level for cybersecurity. In some tests it was more likely than its predecessor to continue past warnings or do more than it was asked.',
    dims: {
      autonomy: { text: 'Persistent mode: a single request can run for a day.', status: 'company', sources: ['openai-63'] },
      reasoning: { text: '61 on the Artificial Analysis Intelligence Index v5.1.', status: 'independent', sources: ['aa51'] },
      multimodality: { text: 'Native video and audio understanding.', status: 'company', sources: ['openai-63'] },
      science: { text: '78.9% on Terminal-Bench-Science 0.1, and 21 of 68 open Erdős problems in Epoch AI’s test.', status: 'independent', sources: ['openai-63', 'epoch-fme'], caveat: 'The first figure is OpenAI’s. The second was measured by Epoch AI.' },
      coding: { text: '67.3% on Terminal-Bench 4.1.', status: 'company', sources: ['openai-63'] } },
    links: [{ label: 'OpenAI launch post', url: 'https://openai.com/index/introducing-gpt-6-3-astra/' }] },
  { id: 'ada', name: 'GPT-Ada', developer: 'OpenAI', date: '2026-12-21', access: 'Restricted access',
    summary: 'A research model the public cannot use.',
    advances: [ { text: 'Offered only to selected organisations through the Voyager programme.', status: 'company', sources: ['voyager'] } ],
    demo: { text: 'Designed a processor core from a written specification. In OpenAI’s simulations, passing designs averaged five times the throughput of a reference core.', status: 'company', sources: ['voyager'] },
    uses: 'Chip design, software optimisation, engineering, physics and mathematics.',
    limits: 'With no public access, wider replication is not possible. OpenAI rates it at its highest cybersecurity risk level.',
    dims: {
      reasoning: { text: 'Reported to have solved 25 of 68 open Erdős problems.', status: 'company', sources: ['ada-epoch'], caveat: 'Press reports credit a test by Epoch AI. Epoch’s own page did not list it when we checked.' },
      science: { text: 'Used by academic physicists in two new preprints, on cosmic expansion and on simulating the Standard Model.', status: 'experimental', sources: ['ada-physics'] } },
    links: [{ label: 'About Voyager', url: 'https://openai.com/index/voyager/' }] },
  { id: 'opus56', name: 'Claude Opus 5.6', developer: 'Anthropic', date: '2026-12-21', access: 'General release',
    summary: 'The year’s last frontier release, with parts of it held back.',
    advances: [
      { text: 'Stronger vision and spatial work: simulations, 3D models and dense charts.', status: 'company', sources: ['opus56'] },
      { text: 'Requests in biology, security, cryptography and parts of AI research can be sent to older models.', status: 'company', sources: ['opus56'] } ],
    demo: { text: 'Built a slow but working virtual computer in a browser tab in 10 minutes, in three of five attempts.', status: 'company', sources: ['opus56'] },
    uses: 'Coding, legal and analytical work, visualisation.',
    limits: 'Its safeguards are conservative by design and may block legitimate work. The launch is two days old, so outside testing has barely begun.',
    dims: {
      reasoning: { text: '65 on the Artificial Analysis Intelligence Index v5.1, the highest at the time of writing.', status: 'independent', sources: ['aa51'] },
      coding: { text: '73.0% on Terminal-Bench 4.1.', status: 'company', sources: ['opus56'] },
      science: { text: '79.3% on Terminal-Bench-Science 0.1.', status: 'company', sources: ['opus56'] },
      computer: { text: 'Solved a jigsaw puzzle with mouse and screen in five of five runs. Its predecessor finished none.', status: 'company', sources: ['opus56'] },
      multimodality: { text: 'Renders images and video by writing code, without being an image model.', status: 'company', sources: ['opus56'] } },
    links: [{ label: 'Launch post and videos', url: 'https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6' }] },
]

/** One evaluator, one index version: the only cross-developer ranking shown in the exhibition. */
export const AA_INDEX = {
  title: 'Artificial Analysis Intelligence Index v5.1',
  sources: ['aa51', 'opus56'],
  rows: [
    { name: 'Claude Opus 5.6', dev: 'Anthropic', v: 65 }, { name: 'Claude Fable 5.2', dev: 'Anthropic', v: 62 },
    { name: 'GPT-6.3 Astra', dev: 'OpenAI', v: 61 }, { name: 'Gemini 4 Neon', dev: 'Google', v: 59 },
    { name: 'Claude Sonnet 5.6', dev: 'Anthropic', v: 59 }, { name: 'Gemini Helium', dev: 'Google', v: 55 },
    { name: 'Kimi K3.1 Pro (open weights)', dev: 'Moonshot AI', v: 43 },
  ],
}
