---
description: "Use when designing, implementing, refactoring, or reviewing code to apply the SOLID object-oriented design principles and preserve maintainable, modular dependencies."
applyTo: "**/*.{ts,tsx,js,jsx,cs,rs}"
---
# SOLID Principles

- **Single Responsibility Principle:** Give each class, module, component, service, hook, and function one clear reason to change. Keep unrelated behavior out of the same unit.
- **Open/Closed Principle:** Design production code to support extension without modifying stable abstractions. Prefer composition, configuration, polymorphism, and small extension points where change is expected.
- **Liskov Substitution Principle:** Implementations must remain substitutable for their abstractions without changing callers' expectations. Avoid widening preconditions, weakening postconditions, or introducing surprise behavior in overrides.
- **Interface Segregation Principle:** Keep interfaces, props, contracts, and APIs focused on the needs of their consumers. Do not force consumers to depend on methods or fields they do not use.
- **Dependency Inversion Principle:** Depend on abstractions rather than concrete implementations for replaceable infrastructure and cross-boundary behavior. Keep composition roots responsible for constructing concrete dependencies.
- Prefer small cohesive units and explicit dependencies over speculative abstractions, inheritance hierarchies, god classes, or overly generic frameworks.
- Preserve the simplest design that satisfies current requirements; introduce abstractions when they remove known duplication or isolate a meaningful change boundary.
- Review each changed unit for responsibility, extensibility, substitutability, interface size, and dependency direction, and add focused tests for the behavior and boundaries introduced.
