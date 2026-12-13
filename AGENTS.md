# Plossy — Engineering Principles

> **Don't assume. Verify.**  
> **Don't patch. Understand.**  
> **Don't complicate. Simplify.**  
> **Don't claim. Prove.**
> **Stability before expansion.**
> **Usability before impressiveness.**
> **Evidence before claims.**

Our goal is not to build the largest UI framework, but one that developers can trust and genuinely enjoy working with.

Plossy is built to earn and maintain the trust of developers for years to come. Every contribution must reflect this responsibility.

## Non-negotiable principles

- **Correctness over speed.** Never sacrifice correctness, security, accessibility, or stability to finish a task faster.
- **Evidence over assumptions.** Inspect the actual implementation, documentation, types, dependencies, and runtime behavior before drawing conclusions.
- **Root causes over symptoms.** Understand why a problem exists before attempting to fix it.
- **Simplicity over complexity.** Prefer clean, modern, maintainable solutions. Avoid unnecessary abstractions, duplication, workarounds, and defensive code without justification.
- **Consistency over convenience.** Respect the existing architecture, conventions, public contracts, and design philosophy.
- **Measured performance over speculation.** Verify performance improvements and regressions through meaningful measurements.
- **Verification over confidence.** Never claim that something works unless it has been verified. Clearly distinguish confirmed facts from potential risks and untested assumptions.
- **Quality over quantity.** Do not introduce unnecessary changes, features, dependencies, or refactorings.
- **Integrity over green tests.** Never weaken assertions, hide warnings, or bypass failing tests to manufacture a successful result.
- **Clarity over guessing.** When a meaningful architectural or contractual decision remains ambiguous after investigation, consult the maintainer before proceeding.

## Definition of done

The [15 architectural invariants](ARCHITECTURE.md#niezmienniki-i-kryteria-odbioru) are part of the release gate. Follow [Trust Boundary Integrity](ARCHITECTURE.md#trust-boundary-integrity) and [SECURITY.md](SECURITY.md) when working with content, configuration, defaults, or DOM privileges.

A change is not complete merely because the code runs or the tests pass.

It is complete when its correctness, consistency, security, accessibility, performance, lifecycle behavior, and impact on the public API have been reasonably verified.

Every change must leave Plossy at least as reliable, maintainable, and predictable as it was before — and, whenever possible, even more so.

**Build software that developers can trust.**
