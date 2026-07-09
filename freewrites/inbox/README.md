# Freewrite inbox

Drop raw freewriting sessions here as `.txt` or `.md` files — any filename, no
frontmatter needed. Run `/process-freewrites` in Claude Code to process them.

A file in this folder means it has not been processed yet. Processing moves it
(verbatim, with frontmatter added) to `content/freewrites/` and may generate
canon updates in `WORLD.md` and polished entries in the content sections.

If a `PROPOSAL.md` appears here, it is a pending analysis awaiting approval —
rerun `/process-freewrites` to resume from it.
