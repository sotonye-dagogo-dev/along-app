# Writing Standard

> **Metadata**
>
> - last-updated-by: v4.1.0
> - last-verified-against-code: (set on first run)
> - staleness-policy: this file changes rarely. Trust it unless explicitly flagged.

> **Overview:** How to write every document, summary, log entry, pull request text, and code comment in this framework. The style follows the ideas of ASD-STE100 Simplified Technical English. The goal is text that a reader with limited English can use without help. This standard covers text that people read. It does not cover code.

---

## Rules

1. **Short sentences.** At most 20 words in a step. At most 25 words in a description. One idea in each sentence.
2. **Active voice.** Write "The command writes the file", not "The file is written by the command".
3. **Simple words.** Write "use", not "utilize". Write "to", not "in order to". Write "before", not "prior to". Write "start", not "commence".
4. **One word for one meaning.** Pick a term and keep it. Do not use "task", "item", and "ticket" for the same thing.
5. **Commands for steps.** Write steps as instructions: "Run the tests." One action in each step.
6. **Say the reason in a second sentence.** Do not hide it inside a long sentence.
7. **No stacks of nouns.** More than three nouns in a row is hard to read. Add small words to split them.
8. **Keep articles.** Write "the file", not "file".
9. **No em dashes.** Do not use the em dash character. Use a period, a colon, a comma, or brackets. An en dash is only for number ranges. A hyphen is only inside compound words.
10. **Lists and tables for facts.** Use them for steps, options, and values.

## Where It Applies

- All files in `ai-system/` and `ai-context.md`.
- Text you generate: summaries, session logs, handoff notes, pull request titles and bodies, commit messages, issue comments.
- Comments in code you write.

It does not apply to quoted source text, code, command output, or proper names.

## Check It

- Tool: `check_writing_standard` (MCP server). It checks what a script can measure: em dashes (must be zero), sentence length, and a short list of complex words. It cannot check meaning or the full ASD-STE100 dictionary. A human review is still needed.
- Without the tool: search your text for the em dash character before you finish.
- `check_system_health` warns when em dashes are in `ai-system/` docs.

## When You Edit an Old File

Fix the sentences you touch. You do not need to rewrite the whole file. Never leave an em dash in text you write.
