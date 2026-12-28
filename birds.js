(function () {
  "use strict";

  var data = window.BIRDS;

  function setText(id, value) {
    document.getElementById(id).textContent = value;
  }

  setText("total-observations", data.observations);
  setText("total-species", data.species.length);
  setText("total-places", data.places.length);
  setText("updated", data.updated);

  function link(url, text) {
    var a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = text;
    return a;
  }

  // Карта
  var container = document.getElementById("map");

  if (window.L) {
    container.textContent = "";

    var map = L.map(container, { scrollWheelZoom: false });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    data.places.forEach(function (place) {
      var popup = document.createElement("div");
      var name = document.createElement("strong");
      var count = document.createElement("div");

      name.textContent = place.name;
      count.textContent = "Наблюдений: " + place.n;
      popup.append(name, count, link(place.url, "Открыть на Birds.kz"));

      L.circleMarker([place.lat, place.lon], {
        radius: 5 + Math.sqrt(place.n) * 2,
        color: "#08232c",
        weight: 1.5,
        fillColor: "#ff8a1f",
        fillOpacity: 0.9
      }).bindPopup(popup).addTo(map);
    });

    map.fitBounds(data.places.map(function (place) {
      return [place.lat, place.lon];
    }), { padding: [24, 24] });
  } else {
    container.firstElementChild.textContent = "Карта не загрузилась. Обновите страницу.";
  }

  // Список видов
  var list = document.getElementById("species");

  var rows = data.species.map(function (species) {
    var item = document.createElement("li");
    var a = link(species.url, "");

    var ru = document.createElement("span");
    ru.className = "ru";
    ru.textContent = species.ru;

    var lat = document.createElement("span");
    lat.className = "lat";
    lat.lang = "la";
    lat.textContent = species.lat;

    var meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent = "Впервые " + species.first + " · наблюдений: " + species.n;

    a.append(ru, lat, meta);
    item.appendChild(a);
    list.appendChild(item);

    return { item: item, text: normalize(species.ru + " " + species.lat) };
  });

  function normalize(text) {
    return text.toLowerCase().replace(/ё/g, "е").trim();
  }

  document.getElementById("search").addEventListener("input", function (event) {
    var query = normalize(event.target.value);
    var found = 0;

    rows.forEach(function (row) {
      var match = row.text.indexOf(query) !== -1;
      row.item.hidden = !match;
      if (match) found += 1;
    });

    document.getElementById("nothing").hidden = found > 0;
  });
})();
