
/* =========================================
   AREA PROPERTY - RENTAL DETAILS
========================================= */

const rentalRoot = document.getElementById("rental-detail");

const rentalId = new URLSearchParams(
  window.location.search
).get("id");

const rentalProperty = (
  window.RENTAL_PROPERTIES || []
).find(property => property.id === rentalId);


/* =========================================
   CHECK PROPERTY
========================================= */

if (!rentalProperty) {

  rentalRoot.innerHTML = `
    <p class="kicker">RENTAL PROPERTY</p>

    <h2>Property not found.</h2>

    <a class="btn dark" href="rental.html">
      ← Back to rentals
    </a>
  `;

} else {

  const p = rentalProperty;

  document.title = p.name + " | Area Property";


  /* =========================================
     PROPERTY DETAILS HTML
  ========================================= */

  rentalRoot.innerHTML = `

    <p class="kicker">
      ${p.type.toUpperCase()} / RENTAL DETAILS
    </p>

    <h1 class="detail-title">
      ${p.name}
    </h1>

    <p class="muted">
      ${p.location}
    </p>


    <!-- IMAGE GALLERY -->

    <div class="gallery">

      <img
        id="main-image"
        src="${p.images[0]}"
        alt="${p.name}"
      >

      <div>
        ${p.images.map((image, index) => `
          <button
            class="thumb ${index === 0 ? "selected" : ""}"
            data-src="${image}"
            type="button"
          >
            <img
              src="${image}"
              alt="${p.name} image ${index + 1}"
            >
          </button>
        `).join("")}
      </div>

    </div>


    <!-- RENTAL INFORMATION -->

    <div class="detail-grid">

      <article>

        <br><br><br><br><br><br><br><br><br><br><br><br><br>

        <p class="kicker">
          RENTAL PROPERTY OVERVIEW
        </p>

        <h2>
          Find your<br>
          <em>place to call home.</em>
        </h2>

        <p class="detail-description">
          ${p.description}
        </p>


        <h3>Property information</h3>

        <ul class="features">
          <li>${p.bedrooms} Bedrooms</li>
          <li>${p.bathrooms} Bathrooms</li>
          <li>${p.area} Built-up Area</li>
          <li>${p.furnishing}</li>
          <li>${p.floor}</li>
          <li>${p.parking}</li>
        </ul>


        <h3>Amenities & Features</h3>

        <ul class="features">
          ${p.amenities.map(item => `
            <li>${item}</li>
          `).join("")}
        </ul>

      </article>


      <!-- RENTAL PRICE PANEL -->

      <aside class="price-panel">

        <small>MONTHLY RENT</small>

        <strong>
          ${p.rentLabel}
        </strong>


        <div>
          <span>Security Deposit</span>
          <b>${p.deposit}</b>
        </div>

        <div>
          <span>Bedrooms</span>
          <b>${p.bedrooms}</b>
        </div>

        <div>
          <span>Bathrooms</span>
          <b>${p.bathrooms}</b>
        </div>

        <div>
          <span>Furnishing</span>
          <b>${p.furnishing}</b>
        </div>

        <div>
          <span>Availability</span>
          <b>${p.availability}</b>
        </div>


        <a
          class="btn dark full"
          href="about.html#contact"
        >
          Enquire about this rental ↗
        </a>


        <small class="warning">
          Confirm rental terms, deposit and availability
          with the property owner.
        </small>

      </aside>

    </div>


    <!-- LIST YOUR PROPERTY CTA -->

    <section class="band sell-property-cta">

      <div>

        <p class="kicker light">
          LIST WITH AREA PROPERTY
        </p>

        <h2>
          Have a property<br>
          <em>to rent out?</em>
        </h2>

        <p class="sell-property-copy">
          You can also list your property for rent on our website.
          Connect with potential tenants and showcase your
          property to the right audience.
        </p>

      </div>


      <div class="sell-property-action">

        <p>Ready to rent your property?</p>

        <a
          class="btn copper"
          href="about.html#contact"
        >
          List your property ↗
        </a>

      </div>

    </section>

  `;


  /* =========================================
     IMAGE GALLERY FUNCTION
  ========================================= */

  document.querySelectorAll(".thumb").forEach(button => {

    button.addEventListener("click", () => {

      document.getElementById("main-image").src =
        button.dataset.src;

      document.querySelectorAll(".thumb").forEach(item => {
        item.classList.remove("selected");
      });

      button.classList.add("selected");

    });

  });

}
