(function () {
  "use strict";

  var data = window.SITE_PHOTOS || { hero: {}, gallery: [] };
  var photos = data.gallery;

  document.getElementById("year").textContent = new Date().getFullYear();

  // Число моих видов берётся из birds-data.js
  if (window.BIRDS) {
    document.getElementById("my-species").textContent = window.BIRDS.species.length;
  }

  function ruName(photo) {
    return photo.ru || "Название вида";
  }

  function latName(photo) {
    return photo.lat || "Латинское название";
  }

  // photos/01.jpg -> photos/thumbs/01.jpg
  function thumbPath(file) {
    return file.replace(/([^\/]+)$/, "thumbs/$1");
  }

  // Пробует пути по очереди. Если ни один не открылся, остаётся пустая рамка.
  function fillFrame(frame, sources, alt, lazy) {
    var img = document.createElement("img");
    var index = 0;

    img.alt = alt;
    img.decoding = "async";
    if (lazy) img.loading = "lazy";

    img.addEventListener("error", function () {
      index += 1;
      if (index < sources.length) {
        img.src = sources[index];
      } else {
        img.remove();
        frame.classList.add("empty");
      }
    });

    frame.classList.remove("empty");
    frame.textContent = "";
    frame.appendChild(img);
    img.src = sources[0];
  }

  // Фото на первом экране
  if (data.hero && data.hero.file) {
    var heroImg = new Image();
    heroImg.alt = "";
    heroImg.addEventListener("load", function () {
      var media = document.getElementById("hero-media");
      media.textContent = "";
      media.appendChild(heroImg);
    });
    heroImg.src = data.hero.file;
  }

  // Сетка
  var gallery = document.getElementById("gallery");

  photos.forEach(function (photo, i) {
    var card = document.createElement("button");
    card.type = "button";
    card.className = "photo reveal";

    var frame = document.createElement("span");
    frame.className = "frame";
    frame.setAttribute("data-label", "Фото " + (i + 1));

    var caption = document.createElement("span");
    caption.className = "caption";

    var ru = document.createElement("span");
    ru.className = "ru";
    ru.textContent = ruName(photo);

    var lat = document.createElement("span");
    lat.className = "lat";
    lat.lang = "la";
    lat.textContent = latName(photo);

    caption.append(ru, lat);
    card.append(frame, caption);
    card.addEventListener("click", function () { open(i); });
    gallery.appendChild(card);

    fillFrame(frame, [thumbPath(photo.file), photo.file], photo.ru, true);
  });

  // Крупный просмотр
  var lightbox = document.getElementById("lightbox");
  var bigFrame = document.getElementById("lightbox-frame");
  var current = 0;

  function show(i) {
    current = (i + photos.length) % photos.length;
    var photo = photos[current];

    bigFrame.setAttribute("data-label", "Фото " + (current + 1));
    fillFrame(bigFrame, [photo.file], photo.ru, false);
    document.getElementById("lightbox-ru").textContent = ruName(photo);
    document.getElementById("lightbox-lat").textContent = latName(photo);
    document.getElementById("lightbox-counter").textContent = (current + 1) + " / " + photos.length;
  }

  function open(i) {
    show(i);
    lightbox.showModal();
    document.body.classList.add("locked");
  }

  lightbox.addEventListener("close", function () {
    document.body.classList.remove("locked");
  });

  lightbox.addEventListener("click", function (event) {
    var button = event.target.closest("button");

    if (button) {
      var action = button.getAttribute("data-action");
      if (action === "close") lightbox.close();
      if (action === "prev") show(current - 1);
      if (action === "next") show(current + 1);
    } else if (event.target === lightbox || event.target.tagName === "FIGURE") {
      lightbox.close();
    }
  });

  lightbox.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });

  // Листание пальцем
  var startX = null;
  var startY = null;

  lightbox.addEventListener("touchstart", function (event) {
    if (event.touches.length !== 1) {
      startX = null;
      return;
    }
    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;
  }, { passive: true });

  lightbox.addEventListener("touchend", function (event) {
    if (startX === null) return;
    var dx = event.changedTouches[0].clientX - startX;
    var dy = event.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      show(current + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });

  // Плавное появление блоков
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    document.documentElement.classList.add("js");
    document.querySelectorAll(".reveal").forEach(function (element) {
      observer.observe(element);
    });
  }
})();
