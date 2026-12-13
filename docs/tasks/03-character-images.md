# Character Image Generation

Generate canonical reference images per character and lock them for use across all scenes.

- [ ] Claude → Flux prompt generator: character description → detailed image prompt
- [ ] fal.ai Flux.1 Pro API client + error handling
- [ ] Character image generation BullMQ job (3 variants per character)
- [ ] Character image selection UI: 3 variants displayed, user picks one, locked as reference
- [ ] IP-Adapter conditioning on fal.ai: pass reference image into all scene image jobs
