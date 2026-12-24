/** How strong is the evidence behind a statement? */
export type Status =
  | 'independent' // peer-reviewed, or measured/verified by a party other than the developer
  | 'company' // reported by the organisation that built the system
  | 'experimental' // preprint, research prototype, or early result not yet replicated

/** How closely the curators were able to read the source. */
export type Reading = 'full' | 'checked' | 'abstract' | 'excerpt'

export interface Source {
  id: string
  title: string
  publisher: string
  date: string // ISO, or YYYY-MM when the day is not known
  url: string
  kind: 'Developer' | 'Peer-reviewed' | 'Independent evaluator' | 'Preprint' | 'Press' | 'Policy body'
  reading: Reading
  /** What the source measures and how. Shown in Evidence Mode. */
  method: string
  /** What the source cannot tell us. */
  limits: string
}

/** A statement the exhibition makes, tied to its evidence. */
export interface Claim {
  text: string
  status: Status
  sources: string[]
  caveat?: string
}

export const DIMENSIONS = ['autonomy', 'reasoning', 'coding', 'multimodality', 'science', 'computer'] as const
export type Dimension = (typeof DIMENSIONS)[number]
export const DIMENSION_LABEL: Record<Dimension, string> = {
  autonomy: 'Autonomy',
  reasoning: 'Reasoning',
  coding: 'Coding',
  multimodality: 'Multimodality',
  science: 'Scientific research',
  computer: 'Computer interaction',
}
