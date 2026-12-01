---
layout: default
title: Supermarkt
submenu: boodschappen
category: groceries
custom_css: 02_groc-list
---


<h2><div id="toggle-input" class="show-hide"><div class="pen"><img src="{{ '/assets/images/pen.svg' | relative_url }}"></div></div>Dagelijkse boodschappen</h2>



<div id="hidden" hidden>

<div id="item-categories" class="item-grid"></div>

<form id="item-custom-form" class="item-custom">
    <input
            type="text"
            id="item-custom-input"
            placeholder="Voeg zelf toe …"
            autocomplete="off"
    >
    <button type="submit">+</button>
</form>
</div>


<div id="item-list"></div>


{% assign products = site.data['products-new'].products %}

<script>
window.itemListConfig = {
    storageKey: "groc-super-new",
    customCategory: "Rest",
    products: [
        {% for product in products %}
        {
            name: {{ product.name | jsonify }},
            shopping: {
                categories: {{ product.shopping.categories | jsonify }}
            }
        }{% unless forloop.last %},{% endunless %}
        {% endfor %}
    ]
};
</script>

<script src="{{ '/assets/js/00_item-list-new.js' | relative_url }}"></script>
<script src="{{ '/assets/js/00_show-hide.js' | relative_url }}"></script>
<script src="{{ '/assets/js/00_item-list-gestures.js' | relative_url }}"></script>