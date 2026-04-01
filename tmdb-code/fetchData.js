// --MOVIE DATA--
export async function fetchFilmData({
  page,
  state,
  loadMoreBtn,
  tmdbOptions,
  makeCompleteUrl,
  discoverMovieUrl,
  updateLoadMoreVisibility,
  renderMovies,
  pageWrapper,
}) {
  if (state.isLoading) return;

  try {
    state.isLoading = true;
    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = "Loading...";

    const keywordQuery = state.selectedKeywords
      .map((keyword) => keyword.id)
      .join(",");
    const releaseTypeQuery =
      !state.searchAllReleases && state.selectedReleaseTypes.length > 0
        ? state.selectedReleaseTypes.join("|")
        : null;

    const params = {
      page,
      sort_by: state.currentSort,
      with_genres: state.selectedGenres.join(",") || null,
      with_original_language: state.currentLanguage || null,
      "vote_average.gte": state.gteUserScore || null,
      "vote_average.lte": state.lteUserScore || null,
      "vote_count.gte": state.minUserVotes || null,
      "with_runtime.gte": state.gteRuntime || null,
      "with_runtime.lte": state.lteRuntime || null,
      "primary_release_date.gte": state.releaseFrom || null,
      "primary_release_date.lte": state.releaseTo || null,
      region:
        !state.searchAllReleases && !state.searchAllCountries
          ? state.selectedRegion
          : null,
      with_release_type: releaseTypeQuery,
      with_keywords: keywordQuery || null,
    };

    const url = makeCompleteUrl(discoverMovieUrl, params);
    const filmData = await fetch(url, tmdbOptions);

    if (!filmData.ok) {
      throw new Error("Failed to fetch movie data.");
    }

    const data = await filmData.json();
    const movies = data.results;

    updateLoadMoreVisibility(data.page, data.total_pages);
    renderMovies(movies, pageWrapper);
  } catch (error) {
    console.error("Failed to fetch movie data.", error);
  } finally {
    state.isLoading = false;
    loadMoreBtn.disabled = false;
    loadMoreBtn.textContent = "Load More";
  }
}

// --GENRES DATA--
export async function fetchGenres(
  genresUrl,
  tmdbOptions,
  renderGenreOptions,
  genresList,
) {
  try {
    const genresData = await fetch(genresUrl, tmdbOptions);

    if (!genresData.ok) {
      throw new Error("Failed to fetch genres list:");
    }

    const genres = await genresData.json();
    renderGenreOptions(genres.genres, genresList);
  } catch (error) {
    console.error("Failed to fetch genres list:", error);
  }
}
// --LANGUAGES--
export async function fetchLanguages(
  languagesUrl,
  tmdbOptions,
  renderLanguageOptions,
  languageMenu,
) {
  try {
    const languageData = await fetch(languagesUrl, tmdbOptions);

    if (!languageData.ok) {
      throw new Error("Failed to fetch language data:");
    }

    const languages = await languageData.json();

    languageMenu.querySelector(".language-options-list")?.remove();

    renderLanguageOptions(languages, languageMenu);
  } catch (error) {
    console.error("Failed to fetch language list:", error);
  }
}

// --KEYWORD--
export async function fetchKeywords(
  query,
  searchKeywordUrl,
  tmdbOptions,
  renderKeywordResults,
  keywordResults,
) {
  try {
    if (!query || !query.trim()) {
      keywordResults.innerHTML = "";
      return;
    }

    const cleanQuery = query.trim();
    const url = `${searchKeywordUrl}?query=${encodeURIComponent(cleanQuery)}`;

    const keywordData = await fetch(url, tmdbOptions);

    if (!keywordData.ok) {
      throw new Error("Failed to fetch keywords:");
    }

    const data = await keywordData.json();
    renderKeywordResults(data.results, keywordResults);
  } catch (error) {
    console.error("Failed to fetch keywords:", error);
  }
}
// --COUNTRIES--
export async function fetchCountries(
  countriesUrl,
  tmdbOptions,
  renderCountryOptions,
  countryMenu,
) {
  try {
    const countryData = await fetch(countriesUrl, tmdbOptions);

    if (!countryData.ok) {
      throw new Error("Failed to fetch country data:");
    }

    const countries = await countryData.json();
    renderCountryOptions(countries, countryMenu);
  } catch (error) {
    console.error("Failed to fetch country data:", error);
  }
}
