---
name: compare-models
description: Decide whether the advisor chat or the comparison verdicts should run on another model or thinking level, by running candidates on real questions and comparing Icelandic, figures, cost and speed. Use when a new model comes out, when asked whether a better, cheaper or faster one exists, or before changing any model constant.
---

# Comparing models

The scripts do the measuring; this is what goes around them. What runs today,
why it won and how to re-run its comparison is the comment on its constant:
`modules/chat/model.ts` for the chat, `app/api/verdict/[...slugs]/verdict.ts`
for the verdicts, and `app/api/filter-suggestions/model.ts` for the filter
pills, whose comparison is `scripts/eval-filter-intent.ts` alone. Read it first.

## 1. Shortlist

[Miðeind's leaderboard](https://huggingface.co/spaces/mideind/icelandic-llm-leaderboard)
earns a model a place on the list and nothing more: its entries often ran at
higher thinking than we would. Add a candidate to `scripts/advisorModels.ts` or
the `candidates` in `scripts/eval-verdict-models.ts`, with its price from the
provider's own page.

## 2. Ask, with a cost

The pills' eval needs no asking on the model the pills run on now. Every other
run, another pills model with `--model` included, is a real bill: work out
roughly what it will cost, say so, and wait for a yes; an earlier yes does not
cover another run. `--dry`, where a script has it, calls no model.

## 3. Run it on what people really ask

- **Chat:** `eval-advisor-models.ts` on about 20 first questions from the
  `veldu-rafbil-assistant` dataset in Axiom, then `eval-advisor-prompt.ts` and
  `eval-advisor-list.ts` for whether it reads the car list and offers lists.
- **Verdicts:** `eval-verdict-models.ts`, on the most-shown sets it holds. Use
  `--details-file` when ev-database answers 429.

Each script's header has its flags. Run today's model beside the candidate, on
the same checkout, questions and flags, and count it in the cost: a logged
answer or a kept verdict may be from an older prompt, car list or model, or from
fuller pages than `--details-file` gives. The questions are visitors' own words:
keep them and the answers outside the repo with `--out`, and out of commits and
pull requests.

## 4. Read the answers, then the table

Read them all beside today's model's from the same run, with production's own as
background. Twenty can rule a model out, but not rank two close ones, so put a
close call to the user with a few answers side by side. Look for:

- figures and price gaps that do not match the car data, and an "enda" or "því"
  joining two things that do not follow
- þú or ég in a verdict, slips in inflection, and English words
- the same opening or stock phrase in answer after answer
- whether it takes a side, or would fit any car

If a model grades the answers, give it the whole system prompt, or it marks
down what the prompt asks for, and do not use one from a candidate's vendor.

Compare **measured cost per answer, never list price**. Tokenizers count the
same Icelandic very differently, thinking is billed as output even at low, and
the chat's cost turns on how often its prompt is read from the cache. A run asks
its questions back to back, so its cache is warmer than production's, where
conversations start hours apart: work out a cold turn and a warm one, and weigh
them by the `tokenUsage` in the logs. For speed, take the time to first text and
to done, both as medians.

## 5. Fix habits with a rule, and test the rule

A rule that cured one model is untested on the next, so run the candidate with
it before switching; `--system-extra` does that for the verdicts. Word rules
abstractly: a model tends to copy an Icelandic phrase in a rule into its answers.

## 6. Switch, then check

- Rewrite the comment on the constant: what was compared, on how many, what it
  found, and what would change the answer.
- Keep the fallback on another provider.
- For the verdicts, a new model or prompt changes the key they are kept under.
  Give the outgoing model and its prompt a key of their own in `shownKeys`, as
  the ones before it have, or every set it wrote is written and billed again
  when next opened. Leave it out only if the user wants them rewritten.
- For the chat, the default in `scripts/advisorModels.ts` takes its id from
  `advisorModel` but its provider and price are written out: change those, and
  keep the outgoing model as an entry with its id written out.
- In Axiom, add the model's price to every query on the dashboards that works
  out a cost, and mark the switch with a `model-change` annotation.
- After about a week, compare cost per answer, cache hits, speed and fallbacks
  in the logs with the estimate, and tell the user if it does not hold.
