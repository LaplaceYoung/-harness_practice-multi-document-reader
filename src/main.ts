import "./styles.css";

function renderBootFailure(error: unknown): void {
  const appRoot = document.querySelector<HTMLDivElement>("#app");
  if (!appRoot) {
    return;
  }

  const message = error instanceof Error ? error.message : "Unknown startup error";
  const safeMessage = message
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  appRoot.innerHTML = `
    <section class="boot-error">
      <p class="eyebrow">Startup Error</p>
      <h1>Reader failed to load</h1>
      <p>Please restart the app or reinstall the latest build.</p>
      <pre>${safeMessage}</pre>
    </section>
  `;
}

async function bootstrap(): Promise<void> {
  const appRoot = document.querySelector<HTMLDivElement>("#app");
  if (!appRoot) {
    throw new Error("Missing #app mount node");
  }

  const { mountReaderApp } = await import("./app");
  mountReaderApp(appRoot);
}

void bootstrap().catch((error) => {
  console.error(error);
  renderBootFailure(error);
});
