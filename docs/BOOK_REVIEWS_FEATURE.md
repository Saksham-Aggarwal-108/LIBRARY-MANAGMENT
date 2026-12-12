# BookNest — Complete Book Reviews and Ratings System

## 1. Feature Introduction

The **Book Reviews and Ratings System** upgrades BookNest from static catalog ratings to an authenticated, persistent, community-driven book review platform. Readers can rate titles on a 1–5 star scale, write titled reviews, sort/paginate feedback, edit or delete their own reviews, and browse dynamically ranked **Top Rated Books** and **Most Popular Books** computed from live backend data.

---

## 2. Problem Solved

Previously, book cards and book detail pages only displayed predefined static numbers from `books.json`, with no user input, review persistence, duplicate prevention, or circulation-based popularity tracking. This implementation:
- Separates predefined legacy catalog estimates (`legacyRating`) from genuine reader ratings (`averageRating` & `reviewCount`).
- Displays `0 / 5 (0 ratings)` cleanly whenever a book has no reader reviews.
- Dynamically recalculates averages and star distributions whenever a review is created, edited, or deleted.
- Ranks **Most Popular Books** strictly from real borrowing transactions stored in `backend/data/borrowings.json`.

---

## 3. Backend Architecture & API Endpoints

- **Configuration:** `backend/config/config.js` registers `FILES.reviews` (`backend/data/reviews.json`), initialized cleanly as `[]` in `backend/services/seedService.js`.
- **Service Layer:** `backend/services/reviewService.js` implements payload validation, duplicate prevention, ownership enforcement, sorting (`recent`, `highest`, `lowest`), and dynamic rating summary aggregation.
- **Catalog Enrichment:** `backend/services/catalogService.js` computes real `averageRating`, `reviewCount`, `ratingDistribution`, `borrowCount`, `distinctBorrowerCount`, and preserves `legacyRating` for every book returned by `/api/books`.
- **Controllers & Routes:** `backend/controllers/reviewController.js`, `backend/controllers/bookController.js`, and `backend/routes/bookRoutes.js`.

### API Endpoints

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/books/:bookId/reviews?sort=recent\|highest\|lowest` | Public | Returns sorted reviews and recalculated summary for a book |
| `GET` | `/api/books/:bookId/rating-summary` | Public | Returns dynamic average rating, total reviews, 1–5 distribution, and separated legacy rating |
| `POST` | `/api/books/:bookId/reviews` | Bearer Token | Validates input, prevents duplicates (`409`), creates review (`201`) |
| `PUT` | `/api/books/:bookId/reviews/:reviewId` | Bearer Token | Verifies ownership (`403` otherwise), updates review, recalculates summary (`200`) |
| `DELETE` | `/api/books/:bookId/reviews/:reviewId` | Bearer Token | Verifies ownership (`403` otherwise), removes review, recalculates summary (`200`) |
| `GET` | `/api/books/top-rated` | Public | Returns reviewed books prioritized by `minReviewThreshold` (`>= 2` reviews) then average rating |
| `GET` | `/api/books/most-popular` | Public | Returns books ordered by real `borrowCount` and `distinctBorrowerCount` from borrowings |

---

## 4. Review Data Structure (`backend/data/reviews.json`)

```json
{
  "id": "rev_1770000000000_ab12",
  "bookId": 1,
  "userId": "usr_student_01",
  "username": "student",
  "userName": "Jane Student",
  "rating": 5,
  "title": "Excellent Book",
  "comment": "A very useful and informative book.",
  "createdAt": "2026-12-10T04:30:00.000Z",
  "updatedAt": "2026-12-10T04:30:00.000Z"
}
```

---

## 5. Dynamic Average Rating Formula

Computed inside `calculateRatingSummary(bookId, allReviews)` in `backend/services/reviewService.js`:

$$\text{averageRating} = \frac{\sum_{i=1}^{N} r_i}{N} \quad (\text{rounded to 2 decimal places; } 0 \text{ when } N = 0)$$

```js
const reviewCount = bookReviews.length;
const averageRating = reviewCount > 0 ? Number((sum / reviewCount).toFixed(2)) : 0;
```

Example: Ratings `[5, 4, 3, 5]` sum to `17`, divided by `4` yields `4.25 / 5 (4 reviews)`. When all reviews are removed (`N = 0`), it resets cleanly to `0 / 5 (0 ratings)`.

---

## 6. Authentication, Ownership & Duplicate Prevention

1. **Authentication Guard:** `POST`, `PUT`, and `DELETE` endpoints pass through `authenticateToken` (`backend/middleware/authMiddleware.js`), returning `401 Unauthorized` to unauthenticated callers. Unauthenticated React visitors see a `<Link to="/login?redirect=...">` gate inside `ReviewForm.jsx`.
2. **Duplicate Prevention:** Before inserting a review, `reviewService.createReview` checks `reviews.some(r => r.bookId === bookId && r.userId === user.userId)` and rejects duplicates with `409 Conflict`. On the frontend, `useReviews` computes `userReview` so `ReviewForm` hides submission and presents **Edit Your Review** instead.
3. **Ownership Enforcement:** Both `updateReview` and `deleteReview` compare `reviews[idx].userId !== user.userId` and reject unauthorized edits or deletions with `403 Forbidden` on the server—regardless of UI button visibility. Deletion in React requires confirmation via `<ConfirmationDialog />`.

---

## 7. Frontend React Architecture & Actual Files

- **API Service:** `frontend/src/services/reviewService.js`
- **Custom Hook:** `frontend/src/hooks/useReviews.js` (uses `useState`, `useEffect`, `useCallback`, `useMemo`, `useContext`)
- **Review UI Components (`frontend/src/components/reviews/`):**
  - `StarRating.jsx` — Hover/click 5-star radio selector & read-only half/full star display using unique SVG gradient IDs (`useId`)
  - `RatingSummary.jsx` — Dynamic average readout, distribution bars, and separated legacy pill
  - `ReviewForm.jsx` — Controlled create/edit form with live validation, login prompt, and duplicate guard
  - `ReviewCard.jsx` — Reviewer initials/avatar, rating, timestamp, `(Edited)` badge, and owner-only Edit/Delete + `<ConfirmationDialog />`
  - `ReviewSort.jsx` & `ReviewList.jsx` — `Most Recent` / `Highest Rated` / `Lowest Rated` sorting with paginated `Load More Reviews`
  - `TopRatedBooks.jsx` & `PopularBooks.jsx` — Real backend-backed rankings displayed on `frontend/src/pages/Home.jsx`
- **Pages & Styles:** `frontend/src/components/BookCard.jsx`, `frontend/src/components/BookDetailsView.jsx`, `frontend/src/pages/BookDetails.jsx`, `frontend/src/pages/Books.jsx`, `frontend/src/pages/Home.jsx`, `frontend/src/styles/books.css`

### Actual Hook Snippet (`frontend/src/hooks/useReviews.js`)

```jsx
const submitReview = useCallback(
  async (payload) => {
    setSubmitting(true);
    try {
      const res = await reviewService.createReview(bookId, payload);
      await fetchReviews(sort);
      if (bookCtx?.refreshBooks) {
        bookCtx.refreshBooks().catch(() => {});
      }
      return res;
    } finally {
      setSubmitting(false);
    }
  },
  [bookId, sort, fetchReviews, bookCtx]
);
```

---

## 8. Verified Testing Coverage

1. **Jest + React Testing Library (`frontend/src/tests/ReviewsSystem.test.jsx`):** Verifies star selection, exact `4.25 / 5` average & `0 ratings` UI, guest login prompt, empty validation, duplicate prevention banner, owner-only Edit/Delete controls, confirmation modal trigger, full create flow on `BookDetails`, and `TopRatedBooks` / `PopularBooks`.
2. **Backend API Integration (`tests/api/test_reviews.js`):** Exercises live HTTP requests covering guest `401`, empty `400`, duplicate `409`, 1-star & 5-star creation, exact `(5+4+3+5)/4 = 4.25` math, cross-user `PUT`/`DELETE` `403`, owner edit recalculation (`3.25`), highest/lowest sorting, `/api/books/top-rated`, `/api/books/most-popular`, and cleanup back to `0`.
3. **Playwright E2E (`tests/e2e/test_reviews_e2e.js`):** Verifies guest gate -> student login redirect -> review submission without page reload -> browser refresh persistence -> edit recalculation -> homepage Top Rated & Most Popular sections -> Dark Mode card contrast (`rgb(30, 41, 59)`) -> Delete confirmation dialog -> zero console errors.
