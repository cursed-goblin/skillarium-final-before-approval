/**
 * Gemini API configuration for Skillarium chatbot
 *
 * HOW TO GET A FREE KEY (no paid "public" key exists):
 * 1. Open https://aistudio.google.com/apikey
 * 2. Sign in with a Google account
 * 3. Click "Create API key" (free tier for personal/dev use)
 * 4. Paste the key between the quotes below
 * 5. Optionally restrict the key by HTTP referrer in Google Cloud Console
 *
 * WARNING: A key in frontend JS can be seen by users.
 * For production, proxy requests through your own backend.
 */
window.SKILLARIUM_GEMINI = {
	// Paste your key here
	apiKey: "YOUR_GEMINI_API_KEY_HERE",
	// Use only models that currently have quota for this key
	model: "gemini-flash-latest",
	// Fallbacks (avoid gemini-2.0-flash — free quota often shows limit: 0)
	fallbacks: ["gemini-flash-latest"],
	endpoint: "",
};
