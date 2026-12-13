# Claude QA

Claude reviews the completed template and asks up to 5 clarifying questions. One round only — no loops.

- [ ] Claude QA system prompt + structured JSON response schema (questions array)
- [ ] `POST /api/qa` endpoint: receives full template, returns questions
- [ ] QA review UI: questions grouped by scene, text input per question, skip option
- [ ] Merge QA answers back into template before proceeding
