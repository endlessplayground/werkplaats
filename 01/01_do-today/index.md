---
layout: default
title: Vandaag
submenu: huishouden1
category: to-do
custom_css: extra-button
---


{% include 01_extra-button.html %}

<h2>
<div id="toggle-input" class="show-hide"><div class="pen"><img src="{{ '/assets/images/pen.svg' | relative_url }}"></div></div>Vandaag!
</h2>


<div id="hidden" hidden>
    <div id="item-categories" class="item-grid"></div>
</div>

<div id="item-list"></div>

<script>
window.itemListConfig = {
    storageKey: "to-do-vandaag",
    customInputPerCategory: true,

    categories: {

"Vandaag": [
    "Ochtend",
    "Afwas 1",
    "Keukenvloer",
    "Vuilnis",
    "Boodschappen",
    "Klusje",
    "Praktisch en Admin",
    "Vitamines",
    "__DIVIDER__",
    "Middag",
    "Was",
    "Planten",
    "🧩",
    "😁",
    "Afwas 2",
    "__DIVIDER__",
    "Plus!", "Mail", "Planten", "Sas", "Rondom bed", "Werktas", "Rondom bank", "Bed verschonen", "Trappen en vloeren", "Koelkast", "Vriezer"
],
"Extra…": [    
    "Plus!", "Mail", "Planten", "Voorraadlijst",
    "Rondom bed", "Werktas", "Rondom bank", "Bed verschonen", "Koelkast", "Trappen en vloeren", "Vriezer", "Brooddeeg"
],
"Later…": ["En!", "HR: Vrije dagen VdV?!", "Beschikbaarheid HS", "Pakketje terugbrengen", "Bed verschonen + elektrische deken", "Voorradenlijst"
]
    }
};
</script>

<script src="{{ '/assets/js/00_item-list.js' | relative_url }}"></script>
<script src="{{ '/assets/js/00_show-hide.js' | relative_url }}"></script>
<script src="{{ '/assets/js/00_item-list-gestures.js' | relative_url }}"></script>



