/*
  Все фото сайта в одном месте.

  ru   - русское название вида
  lat  - латинское название вида
  file - путь к фото

  Пока названия пустые, на сайте видны подсказки.
  Пока файла нет, на его месте видна пустая рамка.
  Как подготовить сжатые фото: см. tools/prepare_photos.py
*/
window.SITE_PHOTOS = {
  // Крупное фото на первом экране
  hero: { file: "photos/hero.jpg" },

  // Сетка из 12 кадров
  gallery: [
    { file: "photos/01.jpg", ru: "Снегирь", lat: "Pyrrhula pyrrhula" },
    { file: "photos/02.jpg", ru: "Камышовая овсянка", lat: "Emberiza schoeniclus" },
    { file: "photos/03.jpg", ru: "Длиннохвостая неясыть", lat: "Strix uralensis" },
    { file: "photos/04.jpg", ru: "Белоспинный дятел", lat: "Dendrocopos leucotos" },
    { file: "photos/05.jpg", ru: "Болотный лунь", lat: "Circus aeruginosus" },
    { file: "photos/06.jpg", ru: "Славка-завирушка", lat: "Sylvia curruca" },
    { file: "photos/07.jpg", ru: "Ходулочник", lat: "Himantopus himantopus" },
    { file: "photos/08.jpg", ru: "Ястреб-перепелятник", lat: "Accipiter nisus" },
    { file: "photos/09.jpg", ru: "Рябинник", lat: "Turdus pilaris" },
    { file: "photos/10.jpg", ru: "Сплюшка", lat: "Otus scops" },
    { file: "photos/11.jpg", ru: "Азиатский черноголовый чекан", lat: "Saxicola maurus" },
    { file: "photos/12.jpg", ru: "Кудрявый пеликан", lat: "Pelecanus crispus" }
  ]
};
