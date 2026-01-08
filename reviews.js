/* =========================================================
   reviews.js (CW2)
   Loads review comments from the CW2 API using fetch() (GET)
   and injects them into product.html (#reviews-list).

   API: https://cis1110apicw.computing.edgehill.ac.uk/reviews

   NOTE: WTE may warn about fetch() due to older libraries.
   This is a known issue; code runs in modern browsers.
   ========================================================= */

"use strict";

/* -------------------------
   CONFIG
   ------------------------- */
const API_URL = "https://cis1110apicw.computing.edgehill.ac.uk/reviews";
const MAX_REVIEWS = 5;

const ICON_1 = "images/reviewicon1.jpg";
const ICON_2 = "images/reviewicon2.jpg";

/* -------------------------
   DOM HOOKS (must exist)
   ------------------------- */
const reviewsList = document.getElementById("reviews-list");
const statusMessage = document.getElementById("reviews-status");

document.addEventListener("DOMContentLoaded", () => {
  loadReviewsFromApi();
});

/* -------------------------
   FETCH + RENDER
   ------------------------- */
function loadReviewsFromApi() {
  if (!reviewsList || !statusMessage) return;

  setStatus("Loading reviews…");

  fetch(API_URL, { method: "get" })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      // Support common shapes:
      // - Array: [ {...}, {...} ]
      // - Object: { reviews: [ ... ] } OR { data: [ ... ] }
      const rawArray = Array.isArray(data)
        ? data
        : (Array.isArray(data.reviews) ? data.reviews
        : (Array.isArray(data.data) ? data.data : []));

      const reviews = rawArray.slice(0, MAX_REVIEWS).map(normaliseReview);

      if (reviews.length === 0) {
        setStatus("No reviews available.");
        return;
      }

      renderReviews(reviews);
      setStatus("");
    })
    .catch((err) => {
      console.error(err);
      setStatus("Reviews could not be loaded at this time.");
    });
}

/* -------------------------
   Render reviews to <ul>
   ------------------------- */
function renderReviews(reviews) {
  reviewsList.innerHTML = "";

  reviews.forEach((review, index) => {
    const li = document.createElement("li");
    li.className = "review";

    const iconSrc = chooseIcon(review.icon, index);
    const stars = makeStars(review.rating);

    li.innerHTML = `
      <div class="review__avatar" aria-hidden="true">
        <img class="review__avatar-img" src="${iconSrc}" alt="" width="90" height="90">
      </div>

      <div class="review__content">
        <p class="review__rating">
          <span class="visually-hidden">Rating: ${review.rating} out of 5</span>
          <span aria-hidden="true">${stars}</span>
        </p>

        <h3 class="review__title">${escapeHTML(review.title)}</h3>

        <p class="review__text">${escapeHTML(review.text)}</p>
      </div>
    `;

    reviewsList.appendChild(li);
  });
}

/* -------------------------
   Helpers
   ------------------------- */

// Makes the code robust if the API uses different field names.
function normaliseReview(raw) {
  const title =
    raw.title ?? raw.heading ?? raw.name ?? raw.review_title ?? "Review";

  const text =
    raw.text ?? raw.body ?? raw.comment ?? raw.review ?? raw.message ?? "No review text provided.";

  const ratingNum = Number(raw.rating ?? raw.stars ?? raw.score ?? 5);
  const rating = clamp(isNaN(ratingNum) ? 5 : ratingNum, 1, 5);

  // Optional: if the API provides icon/avatar as 1 or 2
  const iconNum = Number(raw.icon ?? raw.avatar ?? raw.iconId ?? 0);

  return { title, text, rating, icon: iconNum };
}

function chooseIcon(iconValue, index) {
  if (iconValue === 2) return ICON_2;
  if (iconValue === 1) return ICON_1;
  return index % 2 === 0 ? ICON_1 : ICON_2;
}

function makeStars(rating) {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

function setStatus(message) {
  statusMessage.textContent = message;
}

function clamp(num, min, max) {
  return Math.max(min, Math.min(max, num));
}

function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, (char) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return map[char];
  });
}

