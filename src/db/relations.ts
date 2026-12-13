import { defineRelations } from 'drizzle-orm';
import * as schema from './schema';

export const relations = defineRelations(schema, (r) => ({
  projects: {
    characters: r.many.characters(),
    scenes: r.many.scenes(),
    pipelineJobs: r.many.pipelineJobs(),
  },
  characters: {
    project: r.one.projects({
      from: r.characters.projectId,
      to: r.projects.id,
    }),
    dialogueLines: r.many.dialogueLines(),
  },
  scenes: {
    project: r.one.projects({
      from: r.scenes.projectId,
      to: r.projects.id,
    }),
    dialogueLines: r.many.dialogueLines(),
  },
  dialogueLines: {
    scene: r.one.scenes({
      from: r.dialogueLines.sceneId,
      to: r.scenes.id,
    }),
    character: r.one.characters({
      from: r.dialogueLines.characterId,
      to: r.characters.id,
    }),
  },
  pipelineJobs: {
    project: r.one.projects({
      from: r.pipelineJobs.projectId,
      to: r.projects.id,
    }),
  },
}));
