Goal: Refactor code to resolve SonarQube rule S2486 — “Handle this exception or don’t catch it at all”

Files: cartController.js and orderController.js
✅ Rules (strict)
Detect all try/catch blocks
    Flag cases where catch:
        Only returns generic response (e.g., sendServerError)
        Is empty or does nothing meaningful
        Swallows the error
Apply one of the two valid fixes

