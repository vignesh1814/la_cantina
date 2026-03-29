# AI Bug Report

## Summary
- Codebase analyzed for the `lacantinacode/canteen-system` project.
- No code changes were made during this review.
- Tests were attempted with available tooling.

## Findings

### Server
- Server entrypoint: `lacantinacode/canteen-system/server/index.js`
- Server code is structured with Express routes, controllers, middleware, models, and services.
- No syntax errors detected in server JavaScript files using `node --check`.
- `dotenv` is loaded in `index.js`, and MongoDB connection logic is in `server/config/db.js`.
- No existing automated test files were found in the repository.

### Client
- Client manifest: `lacantinacode/canteen-system/client/package.json`
- The client has a `lint` script, but ESLint configuration is missing in the project.
- Running `npm run lint` failed because ESLint could not find a config file.

### Possible Bugs and UI/UX Issues

#### Client-side bugs
- `client/src/services/api.js` converts all Axios errors into strings in the response interceptor. This breaks normal `catch(err)` handling and often hides server error details.
- `server/services/cart.service.js` returns enriched cart data without `stallId`. That means the client cannot reliably detect the current cart stall or enforce cross-stall behavior in the UI.
- `client/src/pages/StallMenuPage.jsx` computes `hasCrossStallConflict` from `cart.stallId`, but the cart payload does not include `stallId`, so the warning is ineffective.
- `AuthContext.login` / `AuthContext.register` both navigate to `/menu`, but `client/src/App.jsx` does not define a `/menu` route. This likely causes inconsistent redirect behavior.
- `LoginPage.jsx` and `RegisterPage.jsx` catch Axios errors assuming an object shape, yet the shared API interceptor returns strings, so users see generic messages instead of specific server feedback.
- `FoodCard.jsx` uses `alert()` for add-to-cart failures, which is a poor user experience.
- `CartContext.jsx` does not handle API errors in `addToCart` and `updateQuantity`; failed requests may leave the visible cart stale or inconsistent.
- `client/src/pages/CartPage.jsx` also expects `err.response?.data?.error`, which is incompatible with the current interceptor behavior.
- `client/src/pages/LoginPage.jsx` and `RegisterPage.jsx` call `navigate()` after `login`/`register`, but `AuthContext` already performs navigation, leading to redundant and potentially conflicting route changes.

#### Server-side bugs
- Some route handlers use `findById` or `findOne` with params that can be invalid Mongo ObjectIds; invalid IDs can throw Mongoose CastErrors and return 500 instead of a user-friendly 400/404.
- `CartController.addToCart` does not block adding an unavailable item, so unavailable items may still be added if the endpoint is called directly.
- `createOrderFromCart` deletes the cart after successful checkout, but if the client does not also clear its local cart state, the UI can remain inconsistent until the next reload.
- `owner.routes.js` uses an in-route `stallOwnerOnly` check rather than a shared middleware; the implementation is okay but could be centralized for consistency.

#### UI/UX issues
- `StallMenuPage.jsx` shows a cart conflict warning but only offers a link to the cart, not a clear option to replace or clear the existing cart contents.
- The cart experience lacks a visible stall origin or current cart summary on menu pages, making it hard for users to understand why some stalls become unavailable to order from.
- Password rules are enforced on the backend but not surfaced clearly in the registration form beyond a generic "Must be at least 8 characters" hint.
- There is no fallback route or 404 page, so invalid URLs may render a blank screen.

## Testing performed
- `node --check` passed for server files:
  - `index.js`
  - `config/db.js`
  - all controllers, middleware, and models in `server/`
- `npm run lint` was attempted in `lacantinacode/canteen-system/client` and failed due to missing ESLint config.

## Recommendations
- Add automated tests and/or a test framework to the repository.
- Add ESLint configuration for the client if linting is required.
- Consider adding a `test` script to `server/package.json` and `client/package.json`.

## Notes
- If code changes are made later, rerun relevant checks and update this document with the new findings.
- After each code change, run available tests or validation tooling and record the results here.
- Currently, the repository has no automated test files; available checks are syntax validation and client linting (with missing ESLint config).
