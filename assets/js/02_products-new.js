
(() => {
    const table = document.getElementById("pantry-table");
    if (!table) return;

    // Separate storage for the new products system.
    const storageKey = "products-quantities-v1";

    let savedQuantities = {};

    try {
        savedQuantities = JSON.parse(
            localStorage.getItem(storageKey) || "{}"
        );
    } catch {
        savedQuantities = {};
    }

    const rows = table.querySelectorAll("tbody tr[data-product]");

    // Quantity input, storage and cell colouring.
    rows.forEach(row => {
        const productId = row.dataset.product;
        const desiredCell = row.querySelector(".desired");
        const input = row.querySelector("input");

        if (!desiredCell || !input) return;

        const desired = Number(desiredCell.textContent);

        if (savedQuantities[productId] !== undefined) {
            input.value = savedQuantities[productId];
        }

        function updateColour() {
            const cell = input.closest("td");
            const available = input.value;

            cell.classList.remove(
                "quantity-low",
                "quantity-ok",
                "quantity-high"
            );

            if (available === "") return;

            const amount = Number(available);

            if (amount < desired) {
                cell.classList.add("quantity-low");
            } else if (amount > desired) {
                cell.classList.add("quantity-high");
            } else {
                cell.classList.add("quantity-ok");
            }
        }

        input.addEventListener("input", () => {
            if (input.value === "") {
                delete savedQuantities[productId];
            } else {
                savedQuantities[productId] = input.value;
            }

            localStorage.setItem(
                storageKey,
                JSON.stringify(savedQuantities)
            );

            updateColour();
        });

        updateColour();

        // Homemade marker comes from the YAML.
        if (row.dataset.homemade === "true") {
            row.classList.add("homemade");
        }
    });


    // Collapse and expand pantry categories.
    const categories = table.querySelectorAll("tr.pantry-category");

    categories.forEach(category => {
        category.classList.add("collapsed");

        category.addEventListener("click", () => {
            category.classList.toggle("collapsed");
            updateVisibility();
        });
    });


    // Frequency filters and category visibility.
    let activeFilter = null;

    function updateVisibility() {
        categories.forEach(category => {
            let row = category.nextElementSibling;
            let categoryHasVisibleRows = false;

            const categoryRows = [];

            while (row && !row.classList.contains("pantry-category")) {
                categoryRows.push(row);

                const matchesFilter =
                    !activeFilter ||
                    row.dataset.frequency === activeFilter;

                if (matchesFilter) {
                    categoryHasVisibleRows = true;
                }

                row = row.nextElementSibling;
            }

            category.hidden = !categoryHasVisibleRows;

            categoryRows.forEach(currentRow => {
                const matchesFilter =
                    !activeFilter ||
                    currentRow.dataset.frequency === activeFilter;

                const isCollapsed =
                    category.classList.contains("collapsed");

                currentRow.hidden = !matchesFilter || isCollapsed;
            });
        });
    }

    document.querySelectorAll(".pantry-filters button").forEach(button => {
        button.addEventListener("click", () => {
            const filter = button.dataset.filter;

            activeFilter = activeFilter === filter ? null : filter;

            document.querySelectorAll(".pantry-filters button")
                .forEach(btn => btn.classList.remove("active"));

            if (activeFilter) {
                button.classList.add("active");
            }

            updateVisibility();
        });
    });

    updateVisibility();


    // Transfer shortages to the new shopping-list system.
    const transferButton = document.getElementById("transfer-pantry");

    if (transferButton) {
        const transferKey = "products-shopping-transfer-v1";

        transferButton.addEventListener("click", () => {

            if (localStorage.getItem(transferKey)) {
                alert(
                    "Er staat nog een eerdere overdracht klaar. " +
                    "Open eerst de nieuwe boodschappenlijst."
                );
                return;
            }

            const products = [];

            rows.forEach(row => {
                const input = row.querySelector("input");
                const desiredCell = row.querySelector(".desired");

                if (!input || !desiredCell || input.value === "") return;

                const desired = Number(desiredCell.textContent);
                const available = Number(input.value);

                if (
                    !Number.isFinite(desired) ||
                    !Number.isFinite(available)
                ) return;

                const shortage = desired - available;

                // Ignore shortages below 0.5.
                if (shortage < 0.5) return;

                // Round to the nearest whole number.
                const quantity = Math.round(shortage);

                if (quantity <= 0) return;

                const categories = (
                    row.dataset.shoppingCategories || ""
                )
                    .split(",")
                    .map(category => category.trim())
                    .filter(Boolean);

                const cells = row.querySelectorAll("td");

                products.push({
                    name: cells[0].textContent.trim(),
                    quantity: quantity,
                    unit: cells[3].textContent.trim(),
                    categories: categories
                });
            });

            localStorage.setItem(
                transferKey,
                JSON.stringify(products)
            );

            if (!products.length) {
                alert(
                    "Geen tekorten meer! " +
                    "Je voorraad is op orde."
                );
            } else {
                alert(
                    products.length +
                    " producten klaargezet voor de nieuwe boodschappenlijst."
                );
            }
        });
    }

})();
