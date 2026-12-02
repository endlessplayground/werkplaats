
(() => {
    const config = window.itemListConfig;

    if (!config || !Array.isArray(config.products)) {
        console.error("New item list configuration or products are missing.");
        return;
    }

    const storageKey = config.storageKey || "groc-super-new";
    const customCategory = config.customCategory || "Rest";
    const products = config.products;

    // Build shopping categories from the central product database.
    const categories = {};

    products.forEach(product => {
        const shoppingCategories = product.shopping?.categories || [];

        shoppingCategories.forEach(category => {
            if (!categories[category]) {
                categories[category] = [];
            }

            if (!categories[category].includes(product.name)) {
                categories[category].push(product.name);
            }
        });
    });

    if (!categories[customCategory]) {
        categories[customCategory] = [];
    }

    const categoryNames = Object.keys(categories);

const restIndex = categoryNames.indexOf("Rest");
const zelfMakenIndex = categoryNames.indexOf("Zelf maken");

if (restIndex !== -1 && zelfMakenIndex !== -1) {
    const temp = categoryNames[restIndex];
    categoryNames[restIndex] = categoryNames[zelfMakenIndex];
    categoryNames[zelfMakenIndex] = temp;
}

    function findCategory(name) {
        const product = products.find(product => product.name === name);
        const productCategories = product?.shopping?.categories || [];

        return productCategories.find(category =>
            categoryNames.includes(category)
        ) || customCategory;
    }

    let items = [];

    // Load saved items.
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey)) || [];

        if (Array.isArray(saved)) {
            items = saved
                .filter(item =>
                    typeof item === "string" ||
                    (item && typeof item.name === "string")
                )
                .map(item => {
                    if (typeof item === "string") {
                        return {
                            name: item,
                            category: findCategory(item),
                            colourState: 0
                        };
                    }

                    return {
                        ...item,
                        name: item.name,
                        category: categoryNames.includes(item.category)
                            ? item.category
                            : findCategory(item.name),
                        colourState: [0, 1, 2, 3, 4].includes(item.colourState)
                            ? item.colourState
                            : 0
                    };
                });
        }
    } catch (error) {
        items = [];
    }

    function saveItems() {
        localStorage.setItem(storageKey, JSON.stringify(items));

        window.dispatchEvent(new CustomEvent("item-list-updated", {
            detail: { storageKey }
        }));
    }

    function addItem(name, category, quantity = null, unit = "", fromPantry = false) {
        name = name.trim();
        if (!name) return;

        const existingItem = items.find(item =>
            item.name === name &&
            item.category === category &&
            item.type !== "divider" &&
            (item.pantryItem === true) === fromPantry
        );

        if (existingItem) {
            if (quantity !== null) {
                existingItem.quantity = quantity;
                existingItem.unit = unit;
            }

            saveItems();
            renderItems();
            return;
        }

        const newItem = {
            name,
            category,
            colourState: 0
        };

        if (quantity !== null) {
            newItem.quantity = quantity;
            newItem.unit = unit;
        }

        if (fromPantry) {
            newItem.pantryItem = true;
        }

        items.push(newItem);
        saveItems();
        renderItems();
    }

    // Receive products transferred from the new pantry page.
    function processPantryTransfer() {
        const transferKey = "products-shopping-transfer-v1";
        const savedTransfer = localStorage.getItem(transferKey);

        if (!savedTransfer) return;

        let transferredProducts;

        try {
            transferredProducts = JSON.parse(savedTransfer);
        } catch {
            console.error("Invalid pantry transfer data.");
            return;
        }

        if (!Array.isArray(transferredProducts)) return;

        // Remove previous pantry items before adding current shortages.
        items = items.filter(item => !item.pantryItem);

        transferredProducts.forEach(product => {
            if (
                !product ||
                typeof product.name !== "string" ||
                !Number.isFinite(Number(product.quantity)) ||
                Number(product.quantity) <= 0
            ) return;

            const productCategories =
                product.categories ||
                product.shoppingCategories ||
                product.shopping_categories ||
                [];

            const category = productCategories.find(name =>
                categoryNames.includes(name)
            ) || findCategory(product.name);

            addItem(
                product.name,
                category,
                Number(product.quantity),
                product.unit || "",
                true
            );
        });

        saveItems();
        renderItems();
        localStorage.removeItem(transferKey);
    }

    // Add all products in a category.
    function addEntireList(category) {
        categories[category].forEach(name => {
            if (!items.some(item =>
                item.name === name &&
                item.category === category &&
                !item.pantryItem
            )) {
                items.push({
                    name,
                    category,
                    colourState: 0
                });
            }
        });

        saveItems();
        renderItems();
    }

    // Build the category selectors.
    const categoryContainer =
        document.getElementById("item-categories");

    if (categoryContainer) {
        categoryNames.forEach(category => {
            const section = document.createElement("section");
            section.className = "item-category";

            const heading = document.createElement("h3");
            heading.textContent = category;
            section.appendChild(heading);

            if (category !== customCategory) {
                const select = document.createElement("select");
                select.setAttribute("aria-label", category);

                const placeholder = document.createElement("option");
                placeholder.value = "";
                placeholder.textContent = "Kies...";
                placeholder.selected = true;
                placeholder.disabled = true;
                placeholder.hidden = true;
                select.appendChild(placeholder);

                categories[category].forEach(name => {
                    const option = document.createElement("option");
                    option.value = name;
                    option.textContent = name;
                    select.appendChild(option);
                });

                const loadAllOption = document.createElement("option");
                loadAllOption.value = "__LOAD_ENTIRE_LIST__";
                loadAllOption.textContent = "📋 Laad de hele lijst";
                select.appendChild(loadAllOption);

                select.addEventListener("change", () => {
                    if (select.value === "__LOAD_ENTIRE_LIST__") {
                        addEntireList(category);
                    } else if (select.value) {
                        addItem(select.value, category);
                    }

                    select.selectedIndex = 0;
                });

                section.appendChild(select);
            }

            categoryContainer.appendChild(section);
        });
    }

    // Optional shared custom-input form.
    const customForm = document.getElementById("item-custom-form");

    if (customForm && customCategory) {
        customForm.addEventListener("submit", event => {
            event.preventDefault();

            const input = document.getElementById("item-custom-input");

            if (input) {
                addItem(input.value, customCategory);
                input.value = "";
            }
        });
    }

    // Apply a colour to an item button.
    function applyItemColour(button, state) {
        button.classList.remove(
            "item-colour-1",
            "item-colour-2",
            "item-colour-3",
            "item-colour-4"
        );

        if (state > 0) {
            button.classList.add(`item-colour-${state}`);
        }
    }

    let suppressNextClick = false;

    function suppressClickBriefly() {
        suppressNextClick = true;

        setTimeout(() => {
            suppressNextClick = false;
        }, 500);
    }

    // Display items grouped by category.
    function renderItems() {
        const container = document.getElementById("item-list");
        if (!container) return;

        container.innerHTML = "";

        categoryNames.forEach(category => {
            const categoryItems = items.filter(
                item => item.category === category
            );

            if (!categoryItems.length) return;

            const group = document.createElement("section");
            group.className = "item-group";

            const heading = document.createElement("h3");
            heading.textContent = category;

            const buttons = document.createElement("div");
            buttons.className = "item-buttons";

            categoryItems.forEach(item => {
                const row = document.createElement("div");
                row.className = "item-row";
                row._item = item;

                const button = document.createElement("button");
                button.type = "button";
                button.className = "item-button";
                button.title = "Tik tweemaal om te verwijderen";

                if (item.type === "divider") {
                    button.classList.add("item-divider-button");
                    button.appendChild(document.createElement("hr"));
                } else {
                    const name = document.createElement("span");
                    name.className = "item-name";
                    name.textContent = item.name;
                    button.appendChild(name);

                    if (item.quantity !== undefined) {
                        const quantity = document.createElement("span");
                        quantity.className = "item-quantity";
                        quantity.textContent = item.quantity;
                        button.appendChild(quantity);
                    }

                    applyItemColour(button, item.colourState);
                }

                let confirmRemoval = false;

                button.addEventListener("click", event => {
                    if (suppressNextClick) {
                        event.preventDefault();
                        return;
                    }

                    if (!confirmRemoval) {
                        confirmRemoval = true;
                        button.classList.add("confirm-removal");
                        return;
                    }

                    const index = items.indexOf(item);

                    if (index !== -1) {
                        items.splice(index, 1);
                        saveItems();
                        renderItems();
                    }
                });

                row.appendChild(button);
                buttons.appendChild(row);
            });

            group.append(heading, buttons);
            container.appendChild(group);
        });
    }

    // Make functions available to the gestures script.
    window.itemListTools = {
        getItems: () => items,
        addItem,
        findCategory,
        saveItems,
        renderItems,
        applyItemColour,
        suppressClickBriefly
    };

    renderItems();
    processPantryTransfer();

})();
