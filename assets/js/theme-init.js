// Apply the saved appearance before painting the page.
try {
  const mode = localStorage.getItem("dark_mode");
  if (["true","false","auto"].includes(mode)) {
    if (mode === "true" || (mode === "auto" && matchMedia("(prefers-color-scheme: dark)").matches)) {
      document.documentElement.dataset.theme = "dark";
    } else delete document.documentElement.dataset.theme;
  }
} catch {
  // Storage may be unavailable. Keep the default supplied by the template.
}
