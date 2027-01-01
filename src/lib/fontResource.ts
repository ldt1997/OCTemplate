export type FontDefinition = { family: string; weight: number };

/** Returns a loader that runs once, and can be called again after a failure. */
export function createFontLoader(fonts: readonly FontDefinition[]) {
  let request: Promise<void> | null = null;

  return () => {
    request ??= Promise.all(
      fonts.map(async ({ family, weight }) => {
        // Check the family on its own: a loaded fallback would hide a misspelled name.
        // load() resolves with an empty list, not an error, when nothing matches.
        const faces = await document.fonts.load(`${weight} 16px "${family}"`);
        if (!faces.length) throw new Error(`字体未能加载：${family} ${weight}`);
      }),
    ).then(() => undefined).catch((error: unknown) => {
      request = null;
      throw error;
    });
    return request;
  };
}
