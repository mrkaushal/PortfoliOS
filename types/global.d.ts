// Custom DOM events used across the site.
interface WindowEventMap {
  /** Fired by setTheme() with the new theme id. */
  themechange: CustomEvent<string>;
}
