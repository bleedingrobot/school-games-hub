/** The address of a file under public/tornado/assets/. */
export const assetUrl = (path: string) => new URL(path.replace(/^\/+/, ""), new URL("assets/", document.baseURI)).href;
