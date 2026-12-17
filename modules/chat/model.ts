// Picked on Icelandic first, then cost and the wait. Dec 2026, against Gemini
// 3.8 Flash at low thinking, whose price doubles in January 2027: Miðeind's
// leaderboard has Sol at 79.6 and 3.8 Flash at 74.4. On 19 first questions
// from the logs Sol's figures were all right, its answers more decisive, its
// first words came in ~1.1 s against ~2.3 s and it was done in ~12 s against
// ~10 s. It called the car-details tool on 2 of them, where Gemini had on 7.
// scripts/eval-advisor-prompt.ts: 32/32; eval-advisor-list.ts: every list
// offered and read, none on a single car. It reads the prompt in 0.8 of
// Gemini's tokens and writes half as many, but its uncached input costs more,
// so the saving rests on OpenAI's cache, which lasts 30 minutes from the last
// call: ~$0.044 a turn that writes it against ~$0.007-0.012 one that reads it.
// At the ~6 turns a day production had, ~70% would read it, ~$0.021 a turn
// against Gemini's $0.033 from January. The 12-hour cache costs more than it
// saves at that traffic. GPT-6.1 Terra without reasoning cost half as much
// and read worse. Re-run those scripts and scripts/eval-advisor-models.ts on
// questions from the logs before changing it, and say here what they found.
// https://huggingface.co/spaces/mideind/icelandic-llm-leaderboard
export const advisorModel = 'gpt-6.2-sol'
export const advisorEffort = 'low'

// Answers a step OpenAI fails before any of it is shown
export const fallbackModel = 'gemini-3.8-flash'
