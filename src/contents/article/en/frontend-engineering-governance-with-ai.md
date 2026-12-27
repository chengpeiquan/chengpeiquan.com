---
title: "Frontend Engineering Governance with AI: Code Structure, CJK Typography, and i18n JSON"
desc: "How we tackled frontend governance after moving to Oxc in an AI-assisted workflow, covering directory layering, CJK typography, and i18n JSON checks with @bassist/lint."
keywords: ai coding,vibe coding,frontend engineering,engineering governance,basslint,oxc,oxlint,oxfmt,autocorrect,rust,tailwindcss,cjk typography,chinese typography,pangu spacing,markdown lint,json sort,project structure,biome,eslint,lint,bassist
date: 2026-12-27 18:10:00
cover: https://cdn.chengpeiquan.com/img/2026/12/20261228022923111.jpg?x-oss-process=image/interlace,1
categories:
  - tech
  - open-source
repo: https://github.com/chengpeiquan/basslint
---

First, the big context: over the past half year or so, as AI coding became widespread, the way our team splits work has changed dramatically.

## How Collaboration Evolved

I have always been involved in product design and full-stack development alongside frontend work. These days, my daily routine covers frontend, backend, and product across several projects, while I have also handed off parts of what I used to do — for instance, UI visual polish now goes to the designers I work with.

AI is impressive right now, yet it still struggles with UI. I am not talking about flashy open-source project UIs where "good enough" by the author's own taste passes — I am plenty happy with my own open-source projects, since nobody is signing off on them except me.

The real friction shows up in commercial products with designers involved. Designers hand off Figma specs to web and app developers, who then let AI generate the screens. The result looks passable at a glance, but during design review countless small details never quite line up, and you still burn hours tweaking them back and forth. Worse, when a minor revision slips in without an explicit callout, developers have no idea anything changed — turning it into a revision "only the person who made it knows about."

![Complaining about revisions "only the person who made it knows about"](https://cdn.chengpeiquan.com/img/2026/12/20261224225837383.jpg?x-oss-process=image/interlace,1)

Since designers have the visual eye and know exactly what look they want and which details they adjusted, our workflow evolved: designers pull the repo themselves, use Vibe Coding to dial in the visuals first, and then hand the branch to developers to wire up the business logic. We have been running this model for a while now, and I think the direction is spot on — the output quality has been genuinely great.

## The Side Effects

Visuals aside, pulling those branches as a developer can be rough when you look at the code quality.

Some people argue you no longer need to read AI-generated code. From where we stand and looking at long-term maintainability, leaving a commercial codebase on autopilot quickly turns the whole repo into a black box. When something breaks, even the owner has no idea what happened, and that is a non-starter.

For code reviews, even though I let AI run a first pass, I still check the key flows and overall code organization myself so someone else's AI does not ignore `AGENTS.md` — which is really just a gentlemen's agreement — and turn the repo into AI slop.

### What Happens If You Leave It Unchecked?

As luck would have it, I inherited exactly that kind of project this year. A frontend engineer with far more years of experience than me went full autopilot. By the end of phase one, the codebase was already out of control: it could run, barely worked, and was impossible to iterate on.

Phase one went to QA twice and got rejected both times by product, design, and testing for missing expectations, stalling phase two completely.

I asked Codex to trace back what happened after I took over. Below are two reports from different angles — having lived through it once, I never want to go through it again.

> Note: Since I usually talk to AI in Cantonese, the screenshots below are in Cantonese.

#### Maintenance Costs Skyrocketed

This first report looks at maintenance cost. Contrary to what people without deep engineering experience assume, an unmanaged codebase eventually becomes unmaintainable for AI as well. Context windows keep getting compacted, and the model struggles to connect related modules when reasoning.

In day-to-day work, even a tiny UI tweak or small logic change burns far more tokens and time, and the output regularly drifts far from what you asked for.

![An experience I never want to repeat](https://cdn.chengpeiquan.com/img/2026/12/20261224234440946.jpg?x-oss-process=image/interlace,1)

#### Product Delivery Stalled

This second report traces the time spent from takeover to the v1.0.0 launch. Normally, taking over meant moving straight into phase two. Instead, almost all our energy went into fixing phase-one bugs and refactoring — two solid months without a single weekend off just to dig out of the hole.

![Asking Codex to trace back the work during that period](https://cdn.chengpeiquan.com/img/2026/12/20261227203758106.jpg?x-oss-process=image/interlace,1)

## Trying Off-the-Shelf Solutions

Right after taking over that project, the first thing I did was agent-engineering cleanup: indexing `AGENTS.md` and splitting responsibilities into dedicated references and skills. Still, those remain gentlemen's agreements that AI can ignore. When it matters, you need hard guardrails — the traditional linters from frontend engineering.

For years I used ESLint with Prettier and maintained [`@bassist/eslint-config`](./a-modern-flat-eslint-configuration-for-eslint) so every new repo could just install it and skip boilerplate setup. Around 2025, Rust-based frontend toolchains really took off. The speed difference is huge, and once you get used to it, going back to pure JS tooling feels painful. Naturally, I kept an eye on how to migrate our frontend infrastructure into the Rust ecosystem.

Right now the two mainstream Rust options are Biome and Oxc. Based on their documentation and hands-on testing, here is how they compare:

| Criteria                              | ESLint + Prettier        | Biome                                           | Oxlint + Oxfmt                        |
| ------------------------------------- | ------------------------ | ----------------------------------------------- | ------------------------------------- |
| Performance                           | Struggles on large repos | Fast                                            | Fast                                  |
| TypeScript type-aware linting         | Mature                   | Custom type inference engine                    | Supported (aligned with TypeScript 7) |
| ESLint plugin reuse                   | Native                   | Requires adapting to Biome's plugin system      | Compatible with most existing plugins |
| Incremental migration                 | N/A                      | Migration tool available, some rule differences | Supports incremental migration        |
| JSON / JSONC sorting & duplicate keys | Via plugins              | Built-in natural sorting                        | Needs extra handling                  |
| Markdown Chinese typography           | Via extra plugins        | No built-in support                             | No built-in support                   |
| Project-level Tailwind CSS checks     | Rich third-party plugins | Some built-in rules                             | Can reuse ESLint plugins              |
| AI directory structure constraints    | Custom rules needed      | Custom rules needed                             | Custom rules needed                   |

Biome's all-in-one experience is solid, though it comes with its own configuration format and plugin API. After testing its migration tooling, the switching cost still looked high, and years of accumulated ESLint configs could not be reused directly.

Oxc sticks close to ESLint conventions and belongs to the same ecosystem as Vite and Vitest. I have been using Vite since the early Vite 2.0 days in early 2021 (see [Rewriting in Vite](./rewrite-in-vite)), so moving toward Oxc felt much more natural in both habit and long-term direction.

## Friction During the Transition

Settling on Oxc was the easy part; rolling it out in real projects was bumpier.

Earlier, when Oxc's rule coverage was still incomplete, I followed the official guide ([Running Oxlint and ESLint together](https://oxc.rs/docs/guide/usage/linter/migrate-from-eslint#running-oxlint-and-eslint-together)) and put together a transitional wrapper package, `@bassist/oxc-integration`, to migrate repos gradually from ESLint + Prettier to Oxlint + Oxfmt (covered in [An Oxc-first workflow package for Oxlint and Oxfmt](./an-oxc-first-workflow-package-for-oxlint-and-oxfmt)).

The idea was straightforward: let Oxlint handle everything it supports and leave the rest to ESLint, capturing as much of the Rust speedup as possible. Running `pnpm lint` myself worked fine, yet for AI agents it felt fractured. Even though `AGENTS.md` spelled out how to check code, agents kept running only one tool and calling it done, forcing me to step in every time.

So I asked the AI directly why it kept doing that. Two reasons came up: first, it tended to treat Oxlint and ESLint as interchangeable alternatives, when in our setup they were complementary; second, our wrapped `pnpm lint` scanned the entire project by default, while AI prefers linting only the files it just edited.

```sh
# e.g. How AI typically runs lint checks
pnpm exec oxlint src/App.tsx
```

On top of that, scripts, agent hooks, and dev guidelines were scattered in different places, and over time they drifted out of sync across several of my repos:

![Had to ask the AI directly — otherwise I really would not have guessed why](https://cdn.chengpeiquan.com/img/2026/12/20261227231109043.jpg?x-oss-process=image/interlace,1)

That made the transitional setup painful to live with. Incremental migration makes sense in principle, yet in practice the execution kept slipping.

## Gaps in Standard Tooling

Beyond that awkward transition, a few recurring pain points remained uncovered by standard linters.

### Directory Layering

Conventional linters do little against structural sprawl. For example, a module ends up like this — over a dozen files with completely different responsibilities dumped flat into a single folder, or a single file bloated past a thousand lines:

```text
src/player/
├── Player.tsx
├── PlayerHeader.tsx
├── PlayerControls.tsx
├── PlayerSettings.tsx
├── usePlayer.ts
├── usePlayerHotkeys.ts
├── usePlayerProgress.ts
├── formatDuration.ts
├── parseSubtitle.ts
├── constants.ts
└── types.ts
```

I also asked AI to analyze its own behavior here, and it came down to four factors.

#### AI Prioritizes Testability

Modern coding agents proactively add unit tests. To make testing easier, they naturally extract logic out of components:

- Splitting UI into standalone components for component tests
- Pulling state management into hooks for `renderHook` tests
- Extracting data transformations into pure functions for unit tests

Once that is done, the immediate task is complete, and directory organization is easy to overlook.

#### AI Defaults to Colocation

This is not inherently bad — colocation is a well-known frontend pattern with real maintenance benefits:

- Smaller change footprint
- Shorter relative import paths
- Clear feature ownership
- Minimal disruption to existing directories

When AI splits a file, placing the new file right next to the original follows that instinct. Applied blindly over time, however, the folder flattens into the mess above.

#### Local Optimizations Ignore Overall Structure

From the AI's perspective, each new file looks reasonable in isolation. Worse, it mirrors the existing flat layout and reinforces the habit. After dozens of iterations, the directory loses all structure.

#### No Explicit Feedback Loop for Layering

Modern frontend engineering relies on automated feedback from language checks, tests, and linters. Common checks and their feedback loops look like this:

| Code Issue                       | Feedback Mechanism                 |
| -------------------------------- | ---------------------------------- |
| Type errors                      | TypeScript compiler fails directly |
| Logic bugs                       | Unit tests fail and turn red       |
| Formatting issues                | Formatter flags or auto-fixes them |
| Oversized files                  | `max-lines` rule triggers an error |
| File role mismatched with folder | No default check — passes silently |

For an AI agent, the first four issues produce clear signals it can iterate on. The last one passes every standard check with green lights, because nothing enforces separating mixed components, hooks, and utility functions into their own subdirectories.

A properly layered folder looks more like this:

```text
src/player/
├── components/
│   ├── PlayerHeader.tsx
│   ├── PlayerControls.tsx
│   └── PlayerSettings.tsx
├── hooks/
│   ├── usePlayer.ts
│   ├── usePlayerHotkeys.ts
│   └── usePlayerProgress.ts
├── utils/
│   ├── formatDuration.ts
│   └── parseSubtitle.ts
├── constants.ts
├── types.ts
└── index.tsx
```

### Chinese Typography

Standard code linters and formatters care about code, ignoring Chinese typography rules in Markdown. When a paragraph mixes Chinese characters with Latin words and numbers, having "[Pangu spacing](https://github.com/vinta/pangu.js)" makes a noticeable difference in readability:

<!-- autocorrect-disable -->

```text
// Without spaces, everything feels cramped together
项目从ESLint9和Prettier3迁移到Oxlint0.15后，在CI里跑完1200个TSX文件只花了1.8s，比原来快了将近20倍。

// With spaces between CJK characters, Latin words, and numbers
项目从 ESLint 9 和 Prettier 3 迁移到 Oxlint 0.15 后，在 CI 里跑完 1200 个 TSX 文件只花了 1.8s，比原来快了将近 20 倍。
```

<!-- autocorrect-enable -->

If a long Chinese article feels cramped and tiring to read without an obvious reason, this is usually why. You can read the [Chinese Copywriting Guidelines](https://github.com/sparanoid/chinese-copywriting-guidelines) for more details.

Prettier 2.x actually used to insert spaces between CJK and Latin characters in Markdown by default. In [Prettier 3.0](https://prettier.io/blog/2023/07/05/3.0.0.html), the team removed that behavior because East Asian languages disagree on spacing conventions (Japanese typography generally avoids forced spaces). Community members opened an issue asking for an option to restore it (see [#15015](https://github.com/prettier/prettier/issues/15015)), which was never adopted.

Moving to the Rust ecosystem, neither Biome nor Oxc handles Chinese typography out of the box either. That makes maintaining docs, blog posts, and READMEs frustrating.

### i18n JSON Sorting and Duplicate Keys

Internationalization today mostly lives in JSON files, and with AI handling translations, key ordering across locales gets messy fast.

The same `common.save` key can sit at the bottom in Chinese, at the top in English, and somewhere in the middle in Japanese:

```jsonc
// zh-CN.json
{
  "player.play": "播放",
  "player.pause": "暂停",
  "common.save": "保存"
}

// en-US.json
{
  "common.save": "Save",
  "player.pause": "Pause",
  "player.play": "Play"
}

// ja-JP.json
{
  "player.pause": "一時停止",
  "common.save": "保存",
  "player.play": "再生"
}
```

Once committed to Git, a wall of diff noise caused purely by shifted keys is miserable to review. Key order should never be the reason a diff blows up.

## Putting It Together in One Tool

None of the mainstream tools covered all four needs — code linting, directory layering, Chinese typography, and i18n JSON checks — out of the box. Fortunately, solid building blocks already existed for most of them, so I brought everything together in an Oxc-centered open-source project, [Basslint](https://github.com/chengpeiquan/basslint).

Code checks no longer juggle two toolchains. Running `basslint` invokes Oxlint and Oxfmt underneath with type-aware linting enabled. Full-repo runs and single-file checks by an AI agent share the exact same entry point, so nothing gets skipped.

For directory layering, it ships an Oxlint plugin set to error level by default, with concrete split suggestions in the error messages. In practice, AI agents reorganize the files on their own as soon as they see the feedback. Paired with the Oxc editor extension, you also get inline red squiggles while writing code.

For Chinese typography and i18n JSON outside of JS/TS, since moving to Oxc was about Rust-level speed in the first place, both run inside a compiled native Rust binary instead of pulling in JS plugins that would slow everything back down.

Once the JS ecosystem is off the table, [AutoCorrect](https://github.com/huacnlee/autocorrect) is basically the only mature choice for Chinese typography in Rust — the only other route is writing one from scratch. Hand-rolling regexes is a minefield: code blocks, links, and proper nouns get mangled easily, and maintaining edge cases and dictionaries takes real effort. AutoCorrect parses Markdown and other file formats properly so it only touches prose, skips code fences and syntax markers, ships with proper-noun dictionaries and configurable rules, and covers both linting and auto-formatting. Since an existing library already covers these needs, compiling it directly into the native binary makes far more sense than rebuilding it.

For i18n JSON sorting and duplicate key checks, Oxfmt's built-in sorting currently only handles `package.json` and leaves regular JSON and JSONC files untouched. I implemented natural key sorting, duplicate key detection, and JSONC comment preservation in Rust, running in the same native binary alongside typography checks.

This blog repository already uses it to manage code, article typography, and Tailwind CSS checks. Oxlint, Oxfmt, and the native Rust binary are all bundled inside the package, so getting started in an existing project takes just a few commands:

```sh
# Install dependency
npm install -D @bassist/lint

# (Optional) Apply the default Oxlint / Oxfmt configs and directory layering rules
npm create preset@latest -- apply . \
  --from https://raw.githubusercontent.com/chengpeiquan/basslint/main/packages/lint/preset.json

# Check or auto-fix
npx basslint
npx basslint --fix
```

Full CLI options, custom configurations, and Tailwind CSS rules are documented in the [GitHub README](https://github.com/chengpeiquan/basslint/blob/main/packages/lint/README.md).
