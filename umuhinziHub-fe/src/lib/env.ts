// Environment variable validation
export function validateEnv() {
  const requiredVars = {
    VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  };

  const missingVars = Object.entries(requiredVars)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missingVars.length > 0) {
    console.warn(
      `⚠️  Missing environment variables: ${missingVars.join(', ')}\n` +
      `Using default: http://localhost:3000/api`
    );
  }

  return {
    apiBaseUrl: requiredVars.VITE_API_BASE_URL || 'http://localhost:3000/api',
  };
}

export const env = validateEnv();
