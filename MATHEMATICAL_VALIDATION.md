# Mathematical validation

| Check | What it covers | Result |
|---|---|---|
| Lean 4.20.0 | 7 small statements, no `sorry` | FORMALLY VERIFIED (those 7 only) |
| Property tests | Algebraic rules on random inputs, such as QR giving back the matrix, and distribution functions being monotone | TESTED |
| Closed-form answers | Integrals, derivatives, matrix transformations, posteriors | TESTED |
| Written proofs | 20 full proofs, 1 sketch | IMPLEMENTED, HUMAN REVIEW REQUIRED |

Passing tests do not prove a general theorem. See [THEOREM_REGISTRY.md](THEOREM_REGISTRY.md) and `tests/mathematical/`.
