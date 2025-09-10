Whenever introducing a new framework/library, changing folder structure, or altering separation of concerns:

1) Print a “Change Proposal” BEFORE coding:
   - Changes (exact libs/versions/files/folders)
   - Why (tie to UML/OpenAPI or NFRs)
   - Impact (build, runtime, CI, team workflows)
   - Compatibility / migration path
   - Alternatives considered
   - Rollback plan
2) WAIT for explicit approval (e.g., “Approve Change: CP-###”).
3) After coding, print a “Change Log & Rationale” summarizing what changed and where.
