import { useState, useEffect, useRef } from "react";
import styles from "./SkyVault.module.css";

export default function SkyVault() {
  const [query, setQuery] = useState("");
  const [uiState, setUiState] = useState("empty"); // empty | loading | data | error
  const [errorMsg, setErrorMsg] = useState("");
  const [weather, setWeather] = useState(null);
  const inputRef = useRef(null);

  function showError(msg) {
    setErrorMsg(msg);
    setUiState("error");
  }

  async function fetchWeather(location) {
    const url = `https://api.weatherapi.com/v1/current.json?key=6fc74cf82bc44773a8a171855241407&q=${encodeURIComponent(location)}&aqi=no`;
    const response = await fetch(url);
    if (response.status === 400) return { error: "Invalid location. Try another city." };
    if (!response.ok) return { error: `Server error (${response.status}). Try again.` };
    return { data: await response.json() };
  }

  async function handleSearch() {
    const val = query.trim();
    if (!val) { showError("Please enter a city name."); return; }

    setUiState("loading");

    try {
      const result = await fetchWeather(val);
      if (result.error) { showError(result.error); return; }

      const d = result.data;
      const [date, time] = d.location.localtime.split(" ");

      setWeather({
        city: `${d.location.name}, ${d.location.country}`,
        date,
        time,
        temp: d.current.temp_c,
        icon: "https:" + d.current.condition.icon,
        cond: d.current.condition.text,
      });
      setUiState("data");
    } catch {
      showError("Network error. Check your connection and try again.");
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") handleSearch();
  }

  return (
    <div className={styles.root}>
      <div className={styles.bgLayer} />
      <div className={styles.stars} />

      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>SKYVAULT</div>
        <div className={styles.searchBar}>
          <input
            ref={inputRef}
            className={styles.locationInput}
            type="text"
            placeholder="City, country…"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            className={styles.searchBtn}
            onClick={handleSearch}
            disabled={uiState === "loading"}
          >
            Search
          </button>
        </div>
      </header>

      {/* Main */}
      <main className={styles.main}>
        {/* Empty state */}
        {uiState === "empty" && (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>🌍</span>
            <h2>Where are you?</h2>
            <p>Search a city to get real-time weather</p>
          </div>
        )}

        {/* Loader */}
        {uiState === "loading" && (
          <div className={styles.loader}>
            <div className={styles.spinner} />
            <p>Fetching weather…</p>
          </div>
        )}

        {/* Error */}
        {uiState === "error" && (
          <div className={styles.errorMsg}>{errorMsg}</div>
        )}

        {/* Weather card */}
        {uiState === "data" && weather && (
          <div className={styles.weatherCard}>
            <div className={styles.cardTop}>
              <div className={styles.locationBlock}>
                <div className={styles.cityName}>{weather.city}</div>
                <div className={styles.dateTime}>{weather.date} · {weather.time}</div>
              </div>
              <div className={styles.conditionBlock}>
                <img
                  className={styles.condIcon}
                  src={weather.icon}
                  alt={weather.cond}
                />
                <div className={styles.conditionText}>{weather.cond}</div>
              </div>
            </div>

            <div className={styles.tempDisplay}>{weather.temp}°C</div>

            <div className={styles.divider} />

            <div className={styles.metaRow}>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Local Time</span>
                <span className={styles.metaValue}>{weather.time}</span>
              </div>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Date</span>
                <span className={styles.metaValue}>{weather.date}</span>
              </div>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Condition</span>
                <span className={styles.metaValue}>{weather.cond}</span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}