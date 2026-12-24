import type { Claim } from './types'

/** Chapter 1. Each shift pairs a 2025 fact with a 2026 fact. `touches` drives the schematic thread only. */
export interface Shift { id: string; name: string; metaphor: string; y2025: Claim; y2026: Claim; touches: [number, number] }

export const SHIFTS: Shift[] = [
  { id: 'autonomy', name: 'Autonomy', metaphor: 'From minutes on a lead to a day out of sight', touches: [11, 3],
    y2025: { text: 'GPT-5 could finish software tasks that take a skilled person about 3 hours and 20 minutes, half the time.', status: 'independent', sources: ['metr-th11'], caveat: 'METR’s corrected estimate on suite TH1.1: 203 minutes, range 113 to 406.' },
    y2026: { text: 'The best public models completed about half of the tasks that take a person 27 hours, on the part of METR’s newer suite that can be checked.', status: 'independent', sources: ['metr-q4'], caveat: 'A different task suite from the 2025 figure, so read these as two snapshots and not as a ratio.' } },
  { id: 'reasoning', name: 'Reasoning', metaphor: 'From contest answers to open questions', touches: [9, 2],
    y2025: { text: 'An AI system reached gold-medal standard at the International Mathematical Olympiad with 35 of 42 points.', status: 'independent', sources: ['imo-afp'] },
    y2026: { text: 'A general-purpose model disproved a geometry conjecture that had stood since 1946. Nine mathematicians checked the proof.', status: 'independent', sources: ['unit-openai', 'unit-remarks'] } },
  { id: 'multimodality', name: 'Multimodality', metaphor: 'From describing a scene to stepping into it', touches: [8, 4],
    y2025: { text: 'Models read images well. The generated worlds that people could explore had no sound.', status: 'company', sources: ['genie-tc'], caveat: 'Inferred from coverage of Genie 4, which was the first version with audio.' },
    y2026: { text: 'Genie 4 generates a scene and its sound in real time, for around a minute of exploring. GPT-6.3 Astra takes in video and audio directly.', status: 'company', sources: ['genie-site', 'openai-63'], caveat: 'Google’s page says around a minute. TechCrunch reported scenes that stay consistent for up to two.' } },
  { id: 'science', name: 'Scientific research', metaphor: 'From summarising papers to proposing experiments', touches: [12, 5],
    y2025: { text: 'AI for science mostly meant preprints and promises.', status: 'experimental', sources: ['coscientist'], caveat: 'Curators’ summary. Co-Scientist first appeared as a preprint in February 2025.' },
    y2026: { text: 'Nature published AI-proposed leukaemia drug candidates that held up in laboratory cell tests.', status: 'independent', sources: ['coscientist'], caveat: 'In vitro only. No patients were involved.' } },
  { id: 'coding', name: 'Coding', metaphor: 'From completing a function to completing a project', touches: [12, 2],
    y2025: { text: 'Claude Opus 4.5 could write a working compiler, but not one able to build any large real project.', status: 'company', sources: ['ccomp'] },
    y2026: { text: 'Sixteen agents wrote a 100,000-line compiler that builds a bootable Linux kernel.', status: 'company', sources: ['ccomp'], caveat: 'The code is public. It still relies on GCC for some stages.' } },
  { id: 'work', name: 'Professional work', metaphor: 'From drafting the text to using the software', touches: [10, 4],
    y2025: { text: 'GPT-5.2 completed 47% of the desktop tasks in the OSWorld-Verified test.', status: 'company', sources: ['openai-54'] },
    y2026: { text: 'GPT-5.4 completed 75% of them in March, just above the 72% human baseline.', status: 'company', sources: ['openai-54'], caveat: 'Same benchmark, reported by OpenAI. The tasks are short and well specified.' } },
]
