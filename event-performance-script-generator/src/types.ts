export interface PerformanceConcept {
  id: string;
  title: string;
  vibe: string;
  storytelling: string;
  musicStyle: string;
  visualVibe: string;
  highlights: string[];
}

export interface ScriptTimelineRow {
  part: string;
  time: string;
  action: string;
  musicAudio: string;
  lightingVisual: string;
  voScript: string;
}

export interface EventScript {
  id: string;
  theme: string;
  eventType: string;
  performanceGenre: string;
  duration: number;
  mood: string;
  audience: string;
  props: string;
  title: string;
  conceptName: string;
  mainMessage: string;
  technicalOverview: string;
  propsAndCostumes: string;
  directorNotes: string;
  timeline: ScriptTimelineRow[];
  createdAt: string;
}
