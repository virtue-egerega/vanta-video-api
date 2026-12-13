import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_AUDIO_GEN } from '../../../queue/queue.constants';

export interface AudioGenJobData {
  projectId: string;
  sceneId: string;
  dialogueLines: Array<{
    id: string;
    text: string;
    characterId: string;
    elevenlabsVoiceId: string;
  }>;
}

@Processor(QUEUE_AUDIO_GEN)
export class AudioGenProcessor extends WorkerHost {
  private readonly logger = new Logger(AudioGenProcessor.name);

  async process(job: Job<AudioGenJobData>): Promise<void> {
    const { projectId, sceneId, dialogueLines } = job.data;
    this.logger.log(
      `Generating audio for scene ${sceneId} — ${dialogueLines.length} lines`,
    );

    for (let i = 0; i < dialogueLines.length; i++) {
      const line = dialogueLines[i];
      await job.updateProgress(Math.round(((i + 1) / dialogueLines.length) * 100));
      this.logger.log(`TTS line ${i + 1}/${dialogueLines.length}: voice ${line.elevenlabsVoiceId}`);
      // TODO: POST https://api.elevenlabs.io/v1/text-to-speech/:voice_id
      // TODO: upload audio file to storage, update dialogue_line.audio_url in DB
    }

    this.logger.log(`Audio generation complete for scene ${sceneId}`);
  }
}
