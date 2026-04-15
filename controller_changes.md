Controller duplicate cleanup log:

Duplicates found:
- controllers/userController.js: getAllUsers
- controllers/orderController.js: getAllOrders
- controllers/orderController.js: getUserOrders
- controllers/orderController.js: getRevenue
- controllers/orderController.js: calculateStats
- controllers/cartController.js: getCart
- controllers/cartController.js: getCartTotal
- controllers/cartController.js: getAbandonedCarts

Plan:
- Keep the currently effective class method for each duplicate name.
- Remove earlier shadowed methods only.
- Do not rename exports, route handlers, or response payloads.
