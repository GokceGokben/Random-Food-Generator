# Random Recipe Generator & Book

A dynamic, PWA-enabled web application that helps users decide what to eat! It fetches random recipes or searches by available ingredients, features a built-in recipe book for saving favorites, and supports real-time translation between English and Turkish.

## Live Demo
https://random-food-generator-jade.vercel.app/

## Features

- **Random Recipe:** Can't decide what to eat? Click the button to get a surprise meal with full ingredients, measurements, and step-by-step instructions.
- **Ingredient Search:** Have chicken or tomatoes in the fridge? Type your main ingredient and discover a relevant recipe.
- **Bilingual Support (EN/TR):** Fully supports English and Turkish. Automatically translates fetched recipes (titles, categories, ingredients, and instructions) using Google Translate. Even if you search in Turkish, the app smartly translates it to English in the background to fetch the correct data from the API.
- **My Recipe Book:** Save your favorite recipes locally using `localStorage`. They will stay there even if you close the browser.
- **Interactive Animations:** Features an Instagram-style "Double-Click to Like" functionality with a custom heart-pop animation and flying sparkles.
- **History Navigation:** Skipped a great recipe by accident? Use the "Back" button to navigate through your previously fetched recipes.
- **PWA Ready (Installable):** Fully configured as a Progressive Web App (PWA). Includes `manifest.json`, service workers, and custom icons. You can install it on your mobile phone or desktop as a standalone application.

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Styling:** Tailwind CSS (via CDN)
- **Icons:** FontAwesome
- **APIs Used:** - [TheMealDB API](https://www.themealdb.com/api.php) (For fetching recipes)
  - Google Translate Free Endpoint (For real-time i18n translation)

## Project Structure

\`\`\`text
Random-Food-Generator/
 ├── index.html          # Main HTML layout and PWA registration
 ├── style.css           # Custom animations (loaders, sparkles, heart pop)
 ├── script.js           # App logic, API calls, history, and local storage
 ├── translations.js     # Static dictionary for UI text and categories
 ├── manifest.json       # PWA configuration
 ├── service-worker.js   # Offline caching and PWA requirements
 ├── icon-192.png        # PWA Icon (192x192)
 ├── icon-512.png        # PWA Icon (512x512)
 └── favicon.ico         # Browser tab icon
\`\`\`

## How to Run Locally

Since this project is built with Vanilla JS and uses PWA features, it requires a local server to run properly (Service Workers cannot be registered via `file://` protocol).

1. Clone or download this repository.
2. Open the project folder in your favorite code editor (e.g., VS Code).
3. Use a local server extension like **Live Server** in VS Code:
   - Right-click on `index.html` -> Click **"Open with Live Server"**.
4. The app will open in your default browser (usually at `http://localhost:5500`).
5. **To Install:** Look for the install/download icon in the right side of your browser's URL bar to install it as a desktop/mobile app.

## Usage Tips
- **Double Click:** You can double-click the main recipe image to quickly save it to your Recipe Book.
- **Search:** Press `Enter` while typing in the ingredient input to quickly trigger the search.

## License
This project is licensed under the [MIT License](LICENSE).

---
*Powered by TheMealDB*
