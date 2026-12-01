---
layout: default
title: Supermarkt
submenu: boodschappen
category: groceries
custom_css: products-new
---

<h2>
  <div id="toggle-input" class="show-hide">
    <div class="pen">
      <img src="{{ '/assets/images/pen.svg' | relative_url }}">
    </div>
  </div>
  Voorraadlijst
</h2>

<div class="pantry-filters">
  <button type="button" data-filter="telkens">Vaak</button>
  <button type="button" data-filter="wekelijks">Week</button>
  <button type="button" data-filter="maandelijks">Maand</button>
  <button type="button" data-filter="heelsoms">Soms</button>
</div>

<div class="pantry-table" id="pantry-table">

{% assign products = site.data['products-new'].products %}
{% assign pantry_products = products | where_exp: "product", "product.pantry" %}

{% capture pantry_categories_string -%}
{%- for product in pantry_products -%}
{{- product.pantry.category | strip -}}|
{%- endfor -%}
{%- endcapture %}

{% assign pantry_categories = pantry_categories_string | split: "|" | uniq %}

  <table>
    <thead>
      <tr>
        <th>Produkt</th>
        <th>Gewenst</th>
        <th>Aanwezig</th>
        <th>Eenheid</th>
      </tr>
    </thead>

    <tbody>
      {% for category in pantry_categories %}

        <tr class="pantry-category">
          <td colspan="4">{{ category }}</td>
        </tr>

        {% for product in pantry_products %}
          {% if product.pantry.category == category %}
            <tr
              data-product="{{ product.name | slugify }}"
              data-frequency="{{ product.pantry.frequency }}"
              data-groups="{{ product.pantry.groups | join: ',' }}"
              data-shopping-categories="{{ product.shopping.categories | join: ',' }}"
              {% if product.pantry.homemade %}
                data-homemade="true"
              {% endif %}
              class="{{ product.pantry.frequency }}"
            >
              <td>{{ product.name }}</td>
              <td class="desired">{{ product.pantry.voorraad }}</td>
              <td class="available">
                <input type="number" min="0" step="1">
              </td>
              <td>{{ product.pantry.eenheid }}</td>
            </tr>
          {% endif %}
        {% endfor %}

      {% endfor %}
    </tbody>
  </table>

</div>

<button type="button" id="transfer-pantry">
  Zet tekorten op boodschappenlijst
</button>

<script src="{{ '/assets/js/02_products-new.js' | relative_url }}"></script>
