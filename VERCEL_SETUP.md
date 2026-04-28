# Vercel Deployment Setup

## Environment Variables Required

The AI chat feature requires Google API keys to function. You **must** add these environment variables in your Vercel project settings:

### Required Environment Variables:

1. **GOOGLE_GENAI_API_KEY**
   - Your Google Generative AI API key
   - Used by Genkit for AI chat responses

2. **GOOGLE_API_KEY**
   - Your Google API key
   - Alternative key for Google services

### How to Add Environment Variables in Vercel:

1. Go to your Vercel project: https://vercel.com/dashboard
2. Navigate to your project `MANASMITRAA`
3. Click on **Settings** tab
4. Click on **Environment Variables** in the left sidebar
5. Add each variable:
   - Name: `GOOGLE_GENAI_API_KEY`
   - Value: Your API key from Google AI Studio
   - Environments: Select **Production**, **Preview**, and **Development**
   - Click **Save**
6. Repeat for `GOOGLE_API_KEY`
7. **Redeploy** your application for changes to take effect

### Get Google API Keys:

1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key or use an existing one
3. Copy the API key and add it to Vercel

### Important Notes:

- ⚠️ **Never commit `.env` files to Git** - They are already in `.gitignore`
- 🔄 After adding env variables, trigger a new deployment
- ✅ The latest code push already includes the AI chat integration

### Troubleshooting:

If chat still doesn't work after adding environment variables:
1. Check browser console (F12) for error messages
2. Verify environment variables are set correctly in Vercel
3. Ensure you redeployed after adding the variables
4. Check Vercel deployment logs for API errors
