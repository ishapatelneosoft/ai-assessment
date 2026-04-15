SonarQube fix log:

Issues fixed:
- Vulnerability: SQL injection in controllers/userController.js
- Vulnerability: authentication bypass and hardcoded admin bypass in middleware/auth.js
- Vulnerability: sensitive query logging in middleware/auth.js
- Bug: duplicate function declarations in middleware/auth.js
- Bug: missing returns after error responses in controllers/userController.js
- Bug: transaction commits after failed query in utils/db.js
- Code smell: duplicate route handler logic in routes/userRoutes.js
- Code smell: unnecessary memory allocation in routes/userRoutes.js
- Code smell: unused imports and unused functions in controllers and utils
- Code smell: duplicate schema, method, static, model, and export declarations in models
- Code smell: non-specific parseInt usage in controllers/orderController.js
