---
description: "Require named variables and centralized constants instead of inline literals in application source."
applyTo: "frontend/src/**/*.{ts,tsx,js,jsx},backend/**/*.cs,frontend/src-tauri/src/**/*.rs"
---
# Centralized constants and strings

- Do not embed string literals or fixed primitive values in application logic. Define them as clearly named constants in the owning application's constants file, then reference those constants.
- Keep string values—including user-facing text, errors, URLs, API paths, labels, keys, and selectors—in the constants file. Do not duplicate literal values across modules.
- Keep fixed numeric, boolean, and other primitive configuration values in the constants file as well. Dynamic values and values computed from runtime data remain ordinary local variables.
- Use the language's immutable constant form where available (`const`/`readonly`, `const`, or `pub const`). Constants files contain declarations only, not behavior.
- Keep constants in a constants file belonging to the relevant application/language boundary; do not create a cross-language file that consumers cannot import.
- If an existing constants file is absent, create one in the application's source area and export only the constants needed by consumers.
- The only inline literal exceptions are values the language or build tool requires to be written literally in syntax, such as static module import paths or compile-time attribute/macro arguments. Keep these exceptions minimal; do not use them for runtime values.
- Before finishing a change, inspect the modified application source for remaining inline string or fixed-value literals and replace them with named constants wherever the language permits.
