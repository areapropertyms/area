
let p = PROPERTIES.find(
  (x) => x.id === new URLSearchParams(location.search).get("id")
),
root = document.getElementById("detail");

if (!p) {
  root.innerHTML =
    '<p>Property not found. <a href="properties.html">Browse listings</a></p>';
} else {
  document.title = p.name + " | Estate & Co.";

  root.innerHTML = `
    <p class="kicker">
      ${p.type.toUpperCase()} / PROPERTY DETAILS
    </p>

    <h1 class="detail-title">
      ${p.name}
    </h1>

    <p class="muted">
      ${p.location}
    </p>

    <!-- PROPERTY IMAGE GALLERY -->
    <div class="gallery">

      <img
        id="main-image"
        src="${p.images[0]}"
        alt="${p.name}"
      >

      <div>
        ${p.images.map((s, i) => `
          <button
            class="thumb ${i === 0 ? "selected" : ""}"
            data-src="${s}"
          >
            <img
              src="${s}"
              alt="View ${i + 1}"
            >
          </button>
        `).join("")}
      </div>

    </div>

    <!-- PROPERTY DETAILS SECTION -->
    <div class="detail-grid">

      <!-- PROPERTY OVERVIEW -->
      <article>
        <br><br><br><br><br><br><br>

        <p class="kicker">
          PROPERTY OVERVIEW
        </p>

        <h2>
          Space for your
          <em>next chapter.</em>
        </h2>

        <p class="detail-description">
          ${p.description}
        </p>

        <h3>Key information</h3>

        <ul class="features">
          ${p.features.map((x) => `
            <li>${x}</li>
          `).join("")}
        </ul>

      </article>

      <!-- PROPERTY PRICE AND INFORMATION -->
      <aside class="price-panel">

        <small>INDICATIVE ASKING PRICE</small>

        <strong>
          ${p.priceLabel}
        </strong>

        <div>
          <span>Plot area</span>
          <b>${p.area}</b>
        </div>

        <div>
          <span>Dimensions</span>
          <b>${p.dimensions}</b>
        </div>

        <div>
          <span>Facing</span>
          <b>${p.facing}</b>
        </div>

        <div>
          <span>Road</span>
          <b>${p.road}</b>
        </div>

        <div>
          <span>Approval</span>
          <b>${p.approval}</b>
        </div>

        <!-- ENQUIRY BUTTON -->
        <a
          class="btn dark full"
          href="about.html#contact"
        >
          Enquire about this land ↗
        </a>

        <small class="warning">
          Sample data only. Verify all property and legal information.
        </small>

      </aside>

    </div>

    <!-- SELL YOUR PROPERTY SECTION -->
    <section class="band sell-property-cta">

      <div>
        <p class="kicker light">
          SELL WITH AREA PROPERTY
        </p>

        <h2>
          Want to sell your <em>property?</em>
        </h2>

        <p class="sell-property-copy">
          You can also sell your property on our website.
          Get in touch with us and let us help you showcase
          your property to potential buyers.
        </p>
      </div>

      <div class="sell-property-action">

        <p>Have a property to sell?</p>

        <a
          class="btn copper"
          href="about.html#contact"
        >
          List your property ↗
        </a>

      </div>

    </section>
  `;

  // PROPERTY IMAGE GALLERY
  document.querySelectorAll(".thumb").forEach(
    (b) =>
      (b.onclick = () => {
        document.getElementById("main-image").src = b.dataset.src;

        document
          .querySelectorAll(".thumb")
          .forEach((t) => t.classList.remove("selected"));

        b.classList.add("selected");
      })
  );
}
