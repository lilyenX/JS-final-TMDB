//--IMPORT FUNCTIONS
import {
  renderMovies,
  renderLanguageOptions,
  renderKeywordResults,
  renderSelectedKeywords,
  renderReleaseExtraOptions,
  renderGenreOptions,
  renderCountryOptions,
} from "../tmdb-code/render.js";
import {
  fetchFilmData,
  fetchGenres,
  fetchLanguages,
  fetchKeywords,
  fetchCountries,
} from "../tmdb-code/fetchData.js";
// --SORTING OPTIONS--
const sortOptions = {
  popularity_desc: "popularity.desc",
  popularity_asc: "popularity.asc",
  primary_release_date_desc: "primary_release_date.desc",
  primary_release_date_asc: "primary_release_date.asc",
  vote_average_desc: "vote_average.desc",
  vote_average_asc: "vote_average.asc",
  title_asc: "original_title.asc",
  title_desc: "original_title.desc",
};

//--MYTOKEN--
const TMDB_TOKEN =
  "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI2MTQzYTVlMGFhZGNhMWFlZTE0ZGJhNTY0MjIzN2MwYSIsIm5iZiI6MTc3NDYxNDAxMy42NCwic3ViIjoiNjljNjc1ZmQ1NmUwMDhhOWYxYzYzMGE3Iiwic2NvcGVzIjpbImFwaV9yZWFkIl0sInZlcnNpb24iOjF9.-oskI_01r_I_TkBrnZRhaOzRSv6en6lrqb3fITdhUPM";
const tmdbOptions = {
  method: "GET",
  headers: {
    Authorization: `Bearer ${TMDB_TOKEN}`,
    "Content-Type": "application/json",
  },
};
// --URLS FROM TMDB--
const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const DISCOVER_MOVIE_URL = `${TMDB_BASE_URL}/discover/movie`;
const GENRES_URL = `${TMDB_BASE_URL}/genre/movie/list`;
const LANGUAGES_URL = `${TMDB_BASE_URL}/configuration/languages`;
const COUNTRIES_URL = `${TMDB_BASE_URL}/configuration/countries`;
const SEARCH_KEYWORD_URL = `${TMDB_BASE_URL}/search/keyword`;
// --DOM CONSTANTS--
const pageWrapper = document.querySelector(".page-wrapper");
const loadMoreBtn = document.getElementById("load-more");
const sortToggle = document.getElementById("sort-toggle");
const sortContent = document.getElementById("sort-content");
const searchBtn = document.getElementById("search-btn");
const genresList = document.getElementById("genre-filter");
const sortDropdown = document.getElementById("sort-dropdown");
const sortTrigger = document.getElementById("sort-trigger");
const sortMenu = document.getElementById("sort-menu");
const sortSelected = document.getElementById("sort-selected");
const languageDropdown = document.getElementById("language-dropdown");
const languageTrigger = document.getElementById("language-trigger"); //button
const languageMenu = document.getElementById("language-menu"); //area where all languages will appear
const languageSelected = document.getElementById("language-selected"); //gets the text where from noen selected->selectedlang
const voteFilter = document.getElementById("votes-filter"); //minimum user votes
const languageSearch = document.getElementById("language-search"); //language filter input
const keywordInput = document.getElementById("keyword");
const keywordResults = document.querySelector(".keyword-results");
const selectedKeywordsContainer = document.querySelector(".selected-keywords");
const releaseDateFrom = document.getElementById("release-date-from"); //from date
const releaseDateTo = document.getElementById("release-date-to"); //to date
const filterToggle = document.getElementById("filter-toggle");
const filterContent = document.getElementById("filter-content");
const hiddenTextVote = document.querySelector(".hidden-text-vote");
const userScoreMin = document.getElementById("user-score-min");
const userScoreMax = document.getElementById("user-score-max");
const hiddenTextScore = document.querySelector(".hidden-text-score");
const minRuntimeMinute = document.getElementById("runtime-min");
const maxRuntimeMinute = document.getElementById("runtime-max");
const hiddenTextRuntime = document.querySelector(".hidden-text-runtime");
const searchAllReleases = document.getElementById("search-all-releases"); //input checkbox
const releaseExtraOptions = document.getElementById("release-extra-options"); //div for not checked releases
let voteMessage;
let scoreMessageTimeout;
let runtimeMessage;
// --STATES--
const state = {
  currentPage: 1,
  isLoading: false,
  infiniteScroll: false,
  currentSort: sortOptions.popularity_desc,
  selectedGenres: [],
  currentLanguage: "",
  gteUserScore: "",
  lteUserScore: "",
  minUserVotes: "",
  gteRuntime: "",
  lteRuntime: "",
  selectedKeywords: [],
  pendingKeyword: null,
  releaseFrom: "",
  releaseTo: "",
  searchAllReleases: true,
  searchAllCountries: true,
  selectedRegion: "",
  selectedReleaseTypes: [],
};

// --HELPER FUNCTIONS--
function hasActiveFilters() {
  return (
    state.currentSort !== sortOptions.popularity_desc ||
    state.selectedGenres.length > 0 ||
    state.currentLanguage !== "" ||
    (state.gteUserScore !== "" && Number(state.gteUserScore) > 0) ||
    (state.lteUserScore !== "" && Number(state.lteUserScore) < 10) ||
    (state.minUserVotes !== "" && Number(state.minUserVotes) > 0) ||
    (state.gteRuntime !== "" && Number(state.gteRuntime) > 0) ||
    (state.lteRuntime !== "" && Number(state.lteRuntime) < 405) ||
    state.selectedKeywords.length > 0 ||
    state.releaseFrom !== "" ||
    state.releaseTo !== "" ||
    state.searchAllReleases === false ||
    state.searchAllCountries === false ||
    state.selectedRegion !== "" ||
    state.selectedReleaseTypes.length > 0
  );
}

function updateSearchButtonState() {
  const isActive = hasActiveFilters();
  searchBtn.disabled = !isActive;
  searchBtn.classList.toggle("is-sticky", isActive);
}

searchBtn.disabled = true;

function makeCompleteUrl(baseUrl, params) {
  const url = new URL(baseUrl);

  if (params && typeof params === "object") {
    Object.keys(params).forEach((key) => {
      const value = params[key];
      if (value !== "" && value !== null && value !== undefined) {
        url.searchParams.append(key, value);
      }
    });
  }
  return url.toString();
}

function updateLoadMoreVisibility(page, totalPages) {
  loadMoreBtn.style.display = page >= totalPages ? "none" : "block";
}

function fetchWithCurrentFilters(page = state.currentPage) {
  return fetchFilmData({
    page,
    state,
    loadMoreBtn,
    tmdbOptions,
    makeCompleteUrl,
    discoverMovieUrl: DISCOVER_MOVIE_URL,
    updateLoadMoreVisibility,
    renderMovies,
    pageWrapper,
  });
}

const observer = new IntersectionObserver(
  async (entries) => {
    const entry = entries[0];

    if (entry.isIntersecting && state.infiniteScroll) {
      state.currentPage++;
      await fetchWithCurrentFilters(state.currentPage);
    }
  },
  {
    root: null,
    rootMargin: "200px",
    threshold: 0,
  },
);
// --STATE UPDATE FUNCTIONS--
function updateSortStyle() {
  if (state.currentSort === sortOptions.popularity_desc) {
    sortTrigger.classList.add("default-sort");
  } else {
    sortTrigger.classList.remove("default-sort");
  }
  updateSearchButtonState();
}

//Minimum user votes
function updateVotesSliderBackground() {
  const min = Number(voteFilter.min);
  const max = Number(voteFilter.max);
  const value = Number(voteFilter.value);

  const percentVote = ((value - min) / (max - min)) * 100;

  voteFilter.style.background = `linear-gradient(
    to right,
    #01b4e4 0%,
    #01b4e4 ${percentVote}%,
    #dbe3ea ${percentVote}%,
    #dbe3ea 100%
  )`;

  hiddenTextVote.textContent = `${value}`;
  hiddenTextVote.classList.add("show");
  clearTimeout(voteMessage);

  voteMessage = setTimeout(() => {
    hiddenTextVote.classList.remove("show");
  }, 1000);
}

//User score

function updateUsersScoreSlider() {
  let minValue = Number(userScoreMin.value);
  let maxValue = Number(userScoreMax.value);

  if (minValue > maxValue) {
    [minValue, maxValue] = [maxValue, minValue];
  }
  const minPercent = minValue;
  const maxPercent = maxValue;

  const background = `linear-gradient(
    to right,
    #d7e3ec 0%,
    #d7e3ec ${minPercent}%,
    #01b4e4 ${minPercent}%,
    #01b4e4 ${maxPercent}%,
    #d7e3ec ${maxPercent}%,
    #d7e3ec 100%
  )`;
  userScoreMin.style.background = background;
  userScoreMax.style.background = background;

  state.gteUserScore = minValue / 10;
  state.lteUserScore = maxValue / 10;
  updateSearchButtonState();

  hiddenTextScore.textContent = `Rated ${state.gteUserScore} - ${state.lteUserScore}`;
  hiddenTextScore.classList.add("show");
  clearTimeout(scoreMessageTimeout);

  scoreMessageTimeout = setTimeout(() => {
    hiddenTextScore.classList.remove("show");
  }, 1000);
}

// Runtime

function updateRuntime() {
  let minRuntime = Number(minRuntimeMinute.value);
  let maxRuntime = Number(maxRuntimeMinute.value);

  if (minRuntime > maxRuntime) {
    [minRuntime, maxRuntime] = [maxRuntime, minRuntime];
  }

  state.gteRuntime = minRuntime; //always change states
  state.lteRuntime = maxRuntime;
  updateSearchButtonState();

  const minPercent = (minRuntime / 405) * 100;
  const maxPercent = (maxRuntime / 405) * 100;

  const background = `linear-gradient(
    to right,
    #d7e3ec 0%,
    #d7e3ec ${minPercent}%,
    #01b4e4 ${minPercent}%,
    #01b4e4 ${maxPercent}%,
    #d7e3ec ${maxPercent}%,
    #d7e3ec 100%
  )`;

  minRuntimeMinute.style.background = background;
  maxRuntimeMinute.style.background = background;

  hiddenTextRuntime.textContent = `${minRuntime} min - ${maxRuntime} min`;
  hiddenTextRuntime.classList.add("show");
  clearTimeout(runtimeMessage);
  runtimeMessage = setTimeout(() => {
    hiddenTextRuntime.classList.remove("show");
  }, 1000);
}

// Keywords
function addSelectedKeyword(id, name) {
  const alreadySelected = state.selectedKeywords.some(
    (keyword) => String(keyword.id) === String(id),
  );

  if (alreadySelected) return;

  state.selectedKeywords.push({ id, name });
  renderSelectedKeywords(state.selectedKeywords, selectedKeywordsContainer);
  updateSearchButtonState();
}

selectedKeywordsContainer.addEventListener("click", (e) => {
  const removeBtn = e.target.closest(".selected-keyword-remove");
  if (!removeBtn) return;

  const keywordId = removeBtn.dataset.keywordId;
  state.selectedKeywords = state.selectedKeywords.filter(
    (keyword) => String(keyword.id) !== String(keywordId),
  );

  renderSelectedKeywords(state.selectedKeywords, selectedKeywordsContainer);
  updateSearchButtonState();
});

function updateKeywordPlaceholderState() {
  keywordInput.classList.toggle("has-value", keywordInput.value.trim() !== "");
}

//same as above function just split one
function getReleaseExtraElements() {
  return {
    searchAllCountries: document.getElementById("search-all-countries"),
    releaseCountryWrap: document.getElementById("release-country-wrap"),
    countryDropdown: document.getElementById("country-dropdown"),
    countryTrigger: document.getElementById("country-trigger"),
    countryMenu: document.getElementById("country-menu"),
    countrySelected: document.getElementById("country-selected"),
    countrySearch: document.getElementById("country-search"),
    releaseTypeInputs: releaseExtraOptions.querySelectorAll(
      '.release-type-option input[type="checkbox"]',
    ),
  };
}
function initializeReleaseExtraState(elements) {
  const { searchAllCountries, releaseCountryWrap, releaseTypeInputs } =
    elements;

  state.searchAllCountries = searchAllCountries.checked;
  state.selectedReleaseTypes = [...releaseTypeInputs]
    .filter((input) => input.checked)
    .map((input) => input.value);

  releaseCountryWrap.style.display = searchAllCountries.checked
    ? "none"
    : "block";

  updateSearchButtonState();
}
function bindReleaseCountryListeners(elements) {
  const {
    searchAllCountries,
    releaseCountryWrap,
    countryDropdown,
    countryTrigger,
    countryMenu,
    countrySelected,
    countrySearch,
  } = elements;

  searchAllCountries.addEventListener("change", () => {
    state.searchAllCountries = searchAllCountries.checked;
    releaseCountryWrap.style.display = searchAllCountries.checked
      ? "none"
      : "block";

    if (state.searchAllCountries) {
      state.selectedRegion = "";
      countrySelected.textContent = "Select country";
    }

    updateSearchButtonState();
  });

  countryTrigger.addEventListener("click", () => {
    countryDropdown.classList.toggle("open");
  });

  countrySearch.addEventListener("input", () => {
    const searchValue = countrySearch.value.trim().toLowerCase();
    const countryButtons = countryMenu.querySelectorAll(".custom-option");

    countryButtons.forEach((button) => {
      const countryName = button.textContent.toLowerCase();
      button.style.display = countryName.includes(searchValue) ? "" : "none";
    });
  });

  countryMenu.addEventListener("click", (event) => {
    const countryBtn = event.target.closest(".custom-option");
    if (!countryBtn) return;

    countryMenu.querySelectorAll(".custom-option").forEach((btn) => {
      btn.classList.remove("active");
    });

    countryBtn.classList.add("active");
    state.selectedRegion = countryBtn.dataset.value;
    countrySelected.textContent = countryBtn.textContent;
    countryDropdown.classList.remove("open");
    updateSearchButtonState();
  });
}
function bindReleaseTypeListeners(elements) {
  const { releaseTypeInputs } = elements;

  releaseTypeInputs.forEach((input) => {
    input.addEventListener("change", () => {
      state.selectedReleaseTypes = [...releaseTypeInputs]
        .filter((item) => item.checked)
        .map((item) => item.value);

      updateSearchButtonState();
    });
  });
}
function setupReleaseExtraOptions() {
  const elements = getReleaseExtraElements();

  initializeReleaseExtraState(elements);
  bindReleaseCountryListeners(elements);
  bindReleaseTypeListeners(elements);

  fetchCountries(
    COUNTRIES_URL,
    tmdbOptions,
    renderCountryOptions,
    elements.countryMenu,
  );
}
//

function updateReleaseExtraOptions() {
  if (searchAllReleases.checked) {
    releaseExtraOptions.innerHTML = "";
    return;
  }

  renderReleaseExtraOptions(releaseExtraOptions);
  setupReleaseExtraOptions();
}

function syncMobileFilterState() {
  const isMobile = window.innerWidth <= 768;

  if (isMobile) {
    filterContent.classList.remove("open");
    filterToggle.classList.remove("active");
  }
}

// --EVENT/LISTENER SETUP--
// sorting button

loadMoreBtn.addEventListener("click", async () => {
  state.currentPage++;
  await fetchWithCurrentFilters(state.currentPage);

  if (!state.infiniteScroll) {
    state.infiniteScroll = true;
    observer.observe(loadMoreBtn);
  }
});

searchBtn.addEventListener("click", async () => {
  state.currentPage = 1;
  pageWrapper.innerHTML = "";
  state.infiniteScroll = false;
  observer.unobserve(loadMoreBtn);
  loadMoreBtn.style.display = "block";
  await fetchWithCurrentFilters(state.currentPage);
});

sortToggle.addEventListener("click", () => {
  sortContent.classList.toggle("open");
  sortToggle.classList.toggle("active");
});

filterToggle.addEventListener("click", () => {
  filterContent.classList.toggle("open");
  filterToggle.classList.toggle("active");
});

genresList.addEventListener("click", (e) => {
  const genreBtn = e.target.closest(".genre-btn");
  if (!genreBtn) return;

  const genreId = genreBtn.dataset.genreId;

  if (state.selectedGenres.includes(genreId)) {
    state.selectedGenres = state.selectedGenres.filter((id) => id !== genreId);
    genreBtn.classList.remove("active");
  } else {
    state.selectedGenres.push(genreId);
    genreBtn.classList.add("active");
  }

  updateSearchButtonState();
});

languageMenu.addEventListener("click", (event) => {
  const languageOption = event.target.closest(".custom-option");
  if (!languageOption) return;

  languageMenu.querySelectorAll(".custom-option").forEach((btn) => {
    btn.classList.remove("active");
  });

  languageOption.classList.add("active");
  state.currentLanguage = languageOption.dataset.value;
  languageSelected.textContent = languageOption.textContent;
  languageDropdown.classList.remove("open");
  updateSearchButtonState();
});

languageTrigger.addEventListener("click", () => {
  languageDropdown.classList.toggle("open");
});

sortTrigger.addEventListener("click", () => {
  sortDropdown.classList.toggle("open");
});

sortMenu.addEventListener("click", (event) => {
  const sortOption = event.target.closest(".custom-option");
  if (!sortOption) return;

  sortMenu.querySelectorAll(".custom-option").forEach((btn) => {
    btn.classList.remove("active");
  });

  sortOption.classList.add("active");
  state.currentSort = sortOption.dataset.value;
  sortSelected.textContent = sortOption.textContent.trim();
  sortDropdown.classList.remove("open");
  updateSortStyle();
});

document.addEventListener("click", (event) => {
  if (!sortDropdown.contains(event.target)) {
    sortDropdown.classList.remove("open");
  }

  if (!languageDropdown.contains(event.target)) {
    languageDropdown.classList.remove("open");
  }
});

voteFilter.addEventListener("input", () => {
  state.minUserVotes = Number(voteFilter.value); // slider changes save the value into state
  updateVotesSliderBackground();
  updateSearchButtonState();
});

userScoreMax.addEventListener("input", updateUsersScoreSlider);
userScoreMin.addEventListener("input", updateUsersScoreSlider);

minRuntimeMinute.addEventListener("input", updateRuntime);
maxRuntimeMinute.addEventListener("input", updateRuntime);

languageSearch.addEventListener("input", () => {
  const searchValue = languageSearch.value.trim().toLowerCase();
  const languageButtons = languageMenu.querySelectorAll(".custom-option");

  languageButtons.forEach((button) => {
    if (button.dataset.value === "") {
      button.style.display = "";
      return;
    }

    const languageName = button.textContent.toLowerCase();
    button.style.display = languageName.includes(searchValue) ? "" : "none";
  });
});

selectedKeywordsContainer.addEventListener("click", (e) => {
  const removeBtn = e.target.closest(".selected-keyword-remove");
  if (!removeBtn) return;

  const keywordId = removeBtn.dataset.keywordId;
  state.selectedKeywords = state.selectedKeywords.filter(
    (keyword) => String(keyword.id) !== String(keywordId),
  );

  renderSelectedKeywords(state.selectedKeywords, selectedKeywordsContainer);
  updateSearchButtonState();
});

keywordResults.addEventListener("click", (e) => {
  const keywordBtn = e.target.closest(".keyword-option");
  if (!keywordBtn) return;

  addSelectedKeyword(
    keywordBtn.dataset.keywordId,
    keywordBtn.dataset.keywordName,
  );

  state.pendingKeyword = null;
  keywordInput.value = "";
  keywordResults.innerHTML = "";
  updateKeywordPlaceholderState();
});

keywordInput.addEventListener("input", () => {
  state.pendingKeyword = null;
  updateKeywordPlaceholderState();

  fetchKeywords(
    keywordInput.value,
    SEARCH_KEYWORD_URL,
    tmdbOptions,
    renderKeywordResults,
    keywordResults,
  );
});

keywordInput.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;

  e.preventDefault();

  const typedValue = keywordInput.value.trim().toLowerCase();

  if (state.pendingKeyword) {
    addSelectedKeyword(state.pendingKeyword.id, state.pendingKeyword.name);
  } else {
    const firstMatch = [
      ...keywordResults.querySelectorAll(".keyword-option"),
    ].find((option) => option.dataset.keywordName.toLowerCase() === typedValue);
    if (!firstMatch) return;

    addSelectedKeyword(
      firstMatch.dataset.keywordId,
      firstMatch.dataset.keywordName,
    );
  }
  keywordInput.value = "";
  keywordResults.innerHTML = "";
  state.pendingKeyword = null;
  updateKeywordPlaceholderState();
});

releaseDateFrom.addEventListener("change", () => {
  state.releaseFrom = releaseDateFrom.value;
  updateSearchButtonState();
});

releaseDateTo.addEventListener("change", () => {
  state.releaseTo = releaseDateTo.value;
  updateSearchButtonState();
});

searchAllReleases.addEventListener("change", () => {
  state.searchAllReleases = searchAllReleases.checked;
  if (state.searchAllReleases) {
    state.searchAllCountries = true;
    state.selectedRegion = "";
    state.selectedReleaseTypes = [];
  }
  updateReleaseExtraOptions();
  updateSearchButtonState();
});

// init

state.minUserVotes = Number(voteFilter.value); //start from 0
// --INIT SECTION--
fetchGenres(GENRES_URL, tmdbOptions, renderGenreOptions, genresList);
fetchLanguages(LANGUAGES_URL, tmdbOptions, renderLanguageOptions, languageMenu);
updateSortStyle();
updateSearchButtonState();
updateKeywordPlaceholderState();
updateReleaseExtraOptions();
syncMobileFilterState();
fetchWithCurrentFilters(state.currentPage);

window.addEventListener("resize", syncMobileFilterState);
