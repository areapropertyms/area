
/* =========================================
   AREA PROPERTY - RENTAL PAGE
========================================= */

const rentalContainer = document.getElementById("all-properties");
const rentalCount = document.getElementById("count");

const searchInput = document.getElementById("search");
const categoryFilter = document.getElementById("category");
const sortFilter = document.getElementById("sort");

// Get rental data
const rentals = window.RENTAL_PROPERTIES || [];


/* =========================================
   DISPLAY RENTAL PROPERTIES
========================================= */

function displayRentals(properties) {

  if (!rentalContainer) return;

  if (properties.length === 0) {

    rentalContainer.innerHTML = `
      <p class="listing-count">
        No rental properties found.
        Please try another search.
      </p>
    `;

    rentalCount.textContent = "0 properties found";

    return;
  }

  rentalContainer.innerHTML = properties.map(property => `

    <article class="property-card">

      <!-- PROPERTY IMAGE -->
        <a
        href="rental-property.html?id=${property.id}"
        class="property-photo"
        >

        <img
          src="${property.images[0]}"
          alt="${property.name}"
          loading="lazy"
        >

        <span>${property.type}</span>

        <b>↗</b>

      </a>


      <!-- PROPERTY INFORMATION -->
      <div class="property-info">

        <small>${property.location}</small>

        <h3>${property.name}</h3>

        <div class="property-bottom">

          <strong>${property.rentLabel}</strong>

            <a href="rental-property.html?id=${property.id}">
            View details ↗
            </a>

        </div>

      </div>

    </article>

  `).join("");

  rentalCount.textContent =
    `${properties.length} rental properties found`;
}


/* =========================================
   SEARCH, FILTER AND SORT
========================================= */

function filterRentals() {

  let filtered = [...rentals];

  // SEARCH
  const searchValue = searchInput.value.toLowerCase().trim();

  if (searchValue) {

    filtered = filtered.filter(property =>

      property.name.toLowerCase().includes(searchValue) ||

      property.location.toLowerCase().includes(searchValue) ||

      property.type.toLowerCase().includes(searchValue)

    );

  }


  // CATEGORY FILTER
  const selectedCategory = categoryFilter.value;

  if (selectedCategory !== "all") {

    filtered = filtered.filter(property =>
      property.type === selectedCategory
    );

  }


  // SORT BY RENT
  const sortValue = sortFilter.value;

  if (sortValue === "low") {

    filtered.sort((a, b) => a.rent - b.rent);

  }

  if (sortValue === "high") {

    filtered.sort((a, b) => b.rent - a.rent);

  }


  displayRentals(filtered);

}


/* =========================================
   EVENT LISTENERS
========================================= */

searchInput.addEventListener("input", filterRentals);

categoryFilter.addEventListener("change", filterRentals);

sortFilter.addEventListener("change", filterRentals);


/* =========================================
   INITIAL DISPLAY
========================================= */

if (rentals.length > 0) {

  displayRentals(rentals);

} else {

  rentalContainer.innerHTML = `
    <p>No rental properties available currently.</p>
  `;

  rentalCount.textContent = "0 rental properties found";

  console.error(
    "Rental data not found. Check rental.js and RENTAL_PROPERTIES."
  );

}
