export const environment = {
  production: false,
  
  supabase: {
    url: 'https://your-project-id.supabase.co',
    anonKey: 'your-anon-key-here'
  },
  
  openWeatherMap: {
    apiKey: 'your-development-api-key-here'
  },
  
  apiBaseUrl: 'http://localhost:4200',
  logLevel: 'debug' // Mehr Logging in Entwicklung
};