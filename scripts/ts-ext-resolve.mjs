/** Lets Node tests import extensionless TypeScript the same way Metro does. */
export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    if ((specifier.startsWith('./') || specifier.startsWith('../')) && !specifier.endsWith('.ts') && !specifier.endsWith('.tsx') && !specifier.endsWith('.js')) {
      return nextResolve(`${specifier}.ts`, context);
    }
    throw error;
  }
}
