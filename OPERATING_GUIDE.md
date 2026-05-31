# Operating Guide

Welcome! Here is how you use this email validation and web search tool:

## 1. Starting the Application
Open your terminal and run:
```bash
npm run dev
```
This will start the development server and make the app available in your browser.

## 2. Setting up the API Key
To use the validation and search features, you need a RapidAPI key (specifically for the Validect Email Verification, ScrapeNinja, and Real-Time Web Search APIs).
- Locate the **API Key** section in the app.
- Paste your key there. This key is stored securely to power your searches and validations.

## 3. Adding Emails
There are three ways to get emails into the system:
- **Manual Entry**: Type or paste emails directly into the input box.
- **File Upload**: Upload a `.csv` or `.txt` file. The app will automatically find the emails inside.
- **Web Search**: Enter a search query. The app will search the web and scrape potential emails from the top results.

## 4. Validating Emails
Once your emails are loaded, click the **Start Validation** button. The app will check each email and provide details about its validity and associated company info.

## 5. Exporting Results
After the process is complete, you can click the **Export CSV** button to download a summary of all findings.

## 6. Projects
All your validations and searches are automatically saved as "Projects." You can find and reload them from the sidebar at any time.
