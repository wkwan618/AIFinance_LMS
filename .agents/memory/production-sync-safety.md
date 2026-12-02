---
name: Production sync safety
description: Non-obvious constraints when refreshing development activity from production.
---

Replace activity tables in a single development transaction, in dependency order, rather than assuming primary-key upserts can reconcile them. Preserve existing binary contents separately during that transaction.

**Why:** Production and development submissions can have different IDs for the same assignment/student/attempt, so primary-key upserts can violate the unique attempt constraint. Production must remain read-only, and development course content must remain untouched.

**How to apply:** Validate account identities and course references first, then delete child activity before parents and insert parents before children. Check data equality, content fingerprints, and retained binary contents before committing.

Keep transfer batches small and discard large callback payloads instead of retaining a complete encoded SQL script in the execution notebook.

**Why:** A production sync exceeded the notebook's 32 MiB state limit, and transferring submissions in one block exceeded its 3 MB file-operation budget.

**How to apply:** Stage restricted-access, short-lived data batches outside the repository; split transfers across execution blocks and remove temporary data after completion. Never log account credentials or student records.
