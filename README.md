# Can a text cleanup change a value without changing the count?

Yes. Put a zero-width space (U+200B) in the middle of a URL and a simple
extractor may stop at that space. Remove it and the same extractor reads
a longer address. Both passes still find one URL.

This small experiment is maintained for [RinseText](https://rinsetext.site/),
a browser-based text cleaner. It runs separately from the editor and uses
its own deliberately narrow patterns and invented examples. It does not
measure the accuracy of the product. For the editor's own test cases and
limitations, see [the first-party research notes](https://rinsetext.site/research).

## Run locally

With Node.js 22, in this directory, run

```sh
node --test preservation.test.cjs
```

No installs, network calls, clipboard access or personal data are needed.
Expect eight passing tests. The first test in each pair prints both matches.

## What the extractor sees

Here `[ZWSP]` represents one actual U+200B in the test input. These are
the substrings a simple pattern extracts, not necessarily valid values.

| Input with the space marked | Before removal | After removal |
| --- | --- | --- |
| `https://example.org/pr[ZWSP]ices` | `https://example.org/pr` | `https://example.org/prices` |
| `pay[ZWSP]ments@example.org` | `ments@example.org` | `payments@example.org` |
| `$4[ZWSP]250` | `$4` | `$4250` |

Each control moves the same space into the label “Field”. The text still
changes and produces the same cleaned line, but the extracted value stays
the same. Two more tests show how a set can miss reordered amounts and
how a digits-only pattern can miss a lost minus sign.

## How to adapt the experiment

Add a row to `examples` with a global regex and two halves of a synthetic
value. The first test expects one changed match. If splitting the string
produces zero or two matches, that assumption fails. Inspect the output
and create a separate expectation for the new case.

Keep the original available for review. A changed extraction is a reason
to check the source, not proof that an edit was wrong. Removing invisible
characters across an entire document can also change intentional word
boundaries. The removal function here is only a test fixture.
