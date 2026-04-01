//--CREATE MOVIE CARDS--
function getRatingColor(percent) {
  if (percent >= 70) return "#21d07a";
  if (percent >= 40) return "#d2d531";
  return "#db2360";
}
export function renderMovies(movies, pageWrapper) {
  const moviesFragment = document.createDocumentFragment();

  movies.forEach((movie) => {
    const movieCard = document.createElement("div");
    const movieImg = document.createElement("img");
    const ratingRing = document.createElement("div");
    const ratingInner = document.createElement("div");
    const movieInfo = document.createElement("div");
    const movieTitle = document.createElement("h2");
    const releaseDate = document.createElement("p");
    const movieOverview = document.createElement("p");

    movieCard.classList.add("movie-card");
    movieInfo.classList.add("movie-info");

    movieImg.src = `https://image.tmdb.org/t/p/w500${movie.poster_path}`;
    movieImg.alt = movie.title;

    const percent = Math.round(movie.vote_average * 10);
    const hasRating = percent > 0;
    const ratingColor = getRatingColor(percent);

    ratingRing.classList.add("rating-ring");
    ratingRing.style.background = `conic-gradient(${ratingColor} ${percent}%, #204529 ${percent}%)`;

    ratingInner.classList.add("rating-inner");

    const ratingNumber = document.createElement("span");
    ratingNumber.classList.add("rating-number");

    const ratingPercent = document.createElement("span");
    ratingPercent.classList.add("rating-percent");

    if (hasRating) {
      ratingNumber.textContent = percent;
      ratingPercent.textContent = "%";
    } else {
      ratingNumber.textContent = "NR";
      ratingPercent.textContent = "";
    }

    ratingInner.append(ratingNumber, ratingPercent);
    ratingRing.append(ratingInner);

    const formatDate = new Date(movie.release_date).toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      },
    );

    releaseDate.textContent = formatDate;
    movieTitle.textContent = movie.title;
    movieOverview.classList.add("movie-overview");
    movieOverview.textContent = movie.overview || "No overview available.";

    movieInfo.append(movieTitle, releaseDate, movieOverview);
    movieCard.append(movieImg, ratingRing, movieInfo);

    moviesFragment.append(movieCard);
  });

  pageWrapper.append(moviesFragment);
}

// --CREATE LANGUAGE OPTIONS
export function renderLanguageOptions(languages, languageMenu) {
  const languageOptionsWrapper = document.createElement("div");
  languageOptionsWrapper.classList.add("language-options-list");

  const fragment = document.createDocumentFragment();

  languages.forEach((lang) => {
    if (!lang.iso_639_1 || !lang.english_name) return;

    const languageOption = document.createElement("button");
    languageOption.type = "button";
    languageOption.classList.add("custom-option");
    languageOption.dataset.value = lang.iso_639_1;
    languageOption.textContent = lang.english_name;

    fragment.append(languageOption);
  });

  languageOptionsWrapper.append(fragment);
  languageMenu.append(languageOptionsWrapper);
}

// --KEYWORD RESULTS--
export function renderKeywordResults(results, keywordResults) {
  keywordResults.innerHTML = "";

  const fragment = document.createDocumentFragment();

  results.forEach((keyword) => {
    const keywordBtn = document.createElement("button");
    keywordBtn.type = "button";
    keywordBtn.classList.add("keyword-option");
    keywordBtn.textContent = keyword.name;
    keywordBtn.dataset.keywordId = keyword.id;
    keywordBtn.dataset.keywordName = keyword.name;

    fragment.append(keywordBtn);
  });

  keywordResults.append(fragment);
}
// --SELECTED KEYWORDS--
export function renderSelectedKeywords(
  selectedKeywords,
  selectedKeywordsContainer,
) {
  selectedKeywordsContainer.innerHTML = "";

  const fragment = document.createDocumentFragment();

  selectedKeywords.forEach((keyword) => {
    const tag = document.createElement("div");
    tag.classList.add("selected-keyword-tag");
    tag.dataset.keywordId = keyword.id;

    const tagLabel = document.createElement("span");
    tagLabel.classList.add("selected-keyword-label");
    tagLabel.textContent = keyword.name;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.classList.add("selected-keyword-remove");
    removeBtn.dataset.keywordId = keyword.id;
    removeBtn.setAttribute("aria-label", `Remove ${keyword.name}`);
    removeBtn.textContent = "×";

    tag.append(tagLabel, removeBtn);
    fragment.append(tag);
  });

  selectedKeywordsContainer.append(fragment);
}

// --RELEASE EXTRA OPTIONS--
export function renderReleaseExtraOptions(releaseExtraOptions) {
  releaseExtraOptions.innerHTML = `
  <div class="release-extra-panel">
    <label class="release-check">
      <input type="checkbox" id="search-all-countries" checked />
      <span>Search all countries?</span>
    </label>

    <div class="release-country-wrap" id="release-country-wrap">
      <div class="custom-select" id="country-dropdown">
        <button
          type="button"
          class="custom-select-trigger"
          id="country-trigger"
        >
          <span id="country-selected">Select country</span>
          <span class="custom-select-arrow"></span>
        </button>

        <div class="custom-select-menu" id="country-menu">
          <div class="language-search-wrap">
            <i class="fa fa-search"></i>
            <input
              type="text"
              id="country-search"
              class="language-search"
              placeholder="Filter"
            />
          </div>
        </div>
      </div>
    </div>

    <div class="release-types-block" id="release-types-block">
      <label class="release-type-option">
        <input type="checkbox" value="2" checked />
        <span>Theatrical (limited)</span>
      </label>

      <label class="release-type-option">
        <input type="checkbox" value="3" checked />
        <span>Theatrical</span>
      </label>

      <label class="release-type-option">
        <input type="checkbox" value="1" checked />
        <span>Premiere</span>
      </label>

      <label class="release-type-option">
        <input type="checkbox" value="4" checked />
        <span>Digital</span>
      </label>

      <label class="release-type-option">
        <input type="checkbox" value="5" checked />
        <span>Physical</span>
      </label>

      <label class="release-type-option">
        <input type="checkbox" value="6" checked />
        <span>TV</span>
      </label>
    </div>
  </div>
`;
}

// --GENRES--
export function renderGenreOptions(genres, genresList) {
  genresList.innerHTML = "";

  const fragment = document.createDocumentFragment();

  genres.forEach((genre) => {
    const genreOption = document.createElement("button");
    genreOption.classList.add("genre-btn");
    genreOption.type = "button";
    genreOption.dataset.genreId = genre.id;
    genreOption.textContent = genre.name;

    fragment.append(genreOption);
  });

  genresList.append(fragment);
}

// countries
export function renderCountryOptions(countries, countryMenu) {
  countryMenu
    .querySelectorAll(".custom-option")
    .forEach((button) => button.remove());

  const fragment = document.createDocumentFragment();

  countries.forEach((country) => {
    if (!country.iso_3166_1 || !country.english_name) return;

    const countryBtn = document.createElement("button");
    countryBtn.type = "button";
    countryBtn.classList.add("custom-option");
    countryBtn.dataset.value = country.iso_3166_1;
    countryBtn.textContent = country.english_name;

    fragment.append(countryBtn);
  });

  countryMenu.append(fragment);
}
