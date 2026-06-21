const API_BASE = 'https://www.themealdb.com/api/json/v1/1';
let currentMeal = null;
let savedRecipes = JSON.parse(localStorage.getItem('savedMeals')) || [];
let mealHistory = []; 

const areaTranslationsTR = {
    "American": "Amerika", "British": "İngiltere", "Canadian": "Kanada", 
    "Chinese": "Çin", "Croatian": "Hırvatistan", "Dutch": "Hollanda", 
    "Egyptian": "Mısır", "Filipino": "Filipin", "French": "Fransa", 
    "Greek": "Yunanistan", "Indian": "Hindistan", "Irish": "İrlanda", 
    "Italian": "İtalya", "Jamaican": "Jamaika", "Japanese": "Japonya", 
    "Kenyan": "Kenya", "Malaysian": "Malezya", "Mexican": "Meksika", 
    "Moroccan": "Fas", "Norwegian": "Norveç", "Polish": "Polonya", 
    "Portuguese": "Portekiz", "Russian": "Rus", "Spanish": "İspanya", 
    "Thai": "Tayland", "Tunisian": "Tunus", "Turkish": "Türkiye", 
    "Vietnamese": "Vietnam", "Saudi Arabian": "Suudi Arabistan",
    "Argentine": "Arjantin", "Slovakian": "Slovakya", "Syrian": "Suriye", 
    "Algerian": "Cezayir", "Unknown": "Bilinmeyen"
};

// Ülke sözlüğünün hemen altına ekleyin:
const categoryTranslationsTR = {
    "Side": "Garnitür",
    "Starter": "Başlangıç",
    "Dessert": "Tatlı",
    "Beef": "Et",
    "Chicken": "Tavuk",
    "Pork": "Domuz Eti",
    "Lamb": "Kuzu Eti",
    "Seafood": "Deniz Ürünleri",
    "Pasta": "Makarna",
    "Vegetarian": "Vejetaryen",
    "Vegan": "Vegan",
    "Miscellaneous": "Çeşitli",
    "Breakfast": "Kahvaltı",
    "Goat": "Keçi Eti"
};

// DOM Elementleri
const langSelect = document.getElementById('langSelect');
const bookModalBtn = document.getElementById('bookModalBtn');
const closeBookBtn = document.getElementById('closeBookBtn');
const randomBtn = document.getElementById('randomBtn');
const searchBtn = document.getElementById('searchBtn');
const ingredientInput = document.getElementById('ingredientInput');
const saveBtn = document.getElementById('saveBtn');
const saveIcon = document.getElementById('saveIcon');
const resultContainer = document.getElementById('resultContainer');
const loader = document.getElementById('loader');
const errorMessage = document.getElementById('errorMessage');
const savedRecipesList = document.getElementById('savedRecipesList');
const bookCount = document.getElementById('bookCount');
const backBtn = document.getElementById('backBtn'); 

// Dinleyiciler
document.addEventListener('DOMContentLoaded', init);
langSelect.addEventListener('change', changeLanguage);
bookModalBtn.addEventListener('click', toggleRecipeBook);
closeBookBtn.addEventListener('click', toggleRecipeBook);
randomBtn.addEventListener('click', getRandomMeal);
searchBtn.addEventListener('click', getMealByIngredient);
saveBtn.addEventListener('click', toggleSaveCurrentRecipe);
backBtn.addEventListener('click', goBack);
ingredientInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') getMealByIngredient();
});

function init() {
    changeLanguage();
    updateBookCount();
}

// Google Translate Ücretsiz Uç Noktası
async function translateText(text, targetLang, sourceLang = 'en') {
    if (!text || (targetLang === 'en' && sourceLang === 'en')) return text;
    try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
        const response = await fetch(url);
        const data = await response.json();
        return data[0].map(item => item[0]).join('');
    } catch (error) {
        console.error("Çeviri Hatası:", error);
        return text;
    }
}

async function changeLanguage() {
    const lang = langSelect.value;
    document.documentElement.lang = lang;
    const dict = translations[lang];

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (dict[key]) el.placeholder = dict[key];
    });

    if (currentMeal && !resultContainer.classList.contains('hidden')) {
        showLoader();
        await displayMeal(currentMeal, true); // BURAYA , true EKLENDİ
    }
    
    await renderSavedRecipes();
}

async function getRandomMeal() {
    showLoader();
    try {
        const response = await fetch(`${API_BASE}/random.php`);
        const data = await response.json();
        await displayMeal(data.meals[0]);
    } catch (error) {
        showError();
    }
}

async function goBack() {
    if (mealHistory.length > 1) {
        mealHistory.pop(); // Şu anki tarifi geçmişten çıkar
        const previousMeal = mealHistory[mealHistory.length - 1]; // Bir öncekini al
        
        showLoader();
        await displayMeal(previousMeal, true); // isHistoryNav=true olarak gönderiyoruz
    }
}

async function getMealByIngredient() {
    const rawIngredient = ingredientInput.value.trim();
    if (!rawIngredient) return;

    showLoader();
    try {
        const lang = langSelect.value;
        let searchIngredient = rawIngredient;

        if (lang !== 'en') {
            searchIngredient = await translateText(rawIngredient, 'en', lang);
        }

        const filterRes = await fetch(`${API_BASE}/filter.php?i=${searchIngredient}`);
        const filterData = await filterRes.json();

        if (!filterData.meals) {
            showError();
            return;
        }

        const randomMealFromList = filterData.meals[Math.floor(Math.random() * filterData.meals.length)];
        const detailRes = await fetch(`${API_BASE}/lookup.php?i=${randomMealFromList.idMeal}`);
        const detailData = await detailRes.json();
        
        await displayMeal(detailData.meals[0]);
    } catch (error) {
        showError();
    }
}

// GERİ DÖN FONKSİYONU
async function goBack() {
    if (mealHistory.length > 1) {
        mealHistory.pop(); // Şu anki tarifi geçmişten çıkar
        const previousMeal = mealHistory[mealHistory.length - 1]; // Bir öncekini al
        
        showLoader();
        await displayMeal(previousMeal, true); // Geçmişteki tarifi ekrana bas
    }
}

// ANA EKRANA YAZDIRMA FONKSİYONU (Geri Tuşu Uyumlu Tam Hali)
async function displayMeal(meal, isHistoryNav = false) {
    currentMeal = meal;

    // YENİ TARİFSE GEÇMİŞE EKLE
    if (!isHistoryNav) {
        if (mealHistory.length === 0 || mealHistory[mealHistory.length - 1].idMeal !== meal.idMeal) {
            mealHistory.push(meal);
        }
    }

    // GEÇMİŞTE BİRDEN FAZLA TARİF VARSA GERİ BUTONUNU GÖSTER
    if (mealHistory.length > 1) {
        backBtn.classList.remove('hidden');
    } else {
        backBtn.classList.add('hidden');
    }

    const lang = langSelect.value;
    
    let mName = meal.strMeal;
    let mCategoryName = meal.strCategory;
    let mAreaName = meal.strArea;
    let mInst = meal.strInstructions;
    
    let ingredients = [];
    for (let i = 1; i <= 20; i++) {
        if (meal[`strIngredient${i}`]) {
            ingredients.push(`${meal[`strMeasure${i}`]} ${meal[`strIngredient${i}`]}`);
        } else {
            break;
        }
    }

    if (lang !== 'en') {
        try {
            [mName, mInst] = await Promise.all([
                translateText(mName, lang),
                translateText(mInst, lang)
            ]);

            // Kategori Çevirisi (Sözlükten veya Otomatik)
            if (lang === 'tr' && categoryTranslationsTR[mCategoryName]) {
                mCategoryName = categoryTranslationsTR[mCategoryName];
            } else {
                mCategoryName = await translateText(mCategoryName, lang);
            }

            // Ülke Çevirisi (Sözlükten veya Otomatik)
            if (lang === 'tr' && areaTranslationsTR[mAreaName]) {
                mAreaName = areaTranslationsTR[mAreaName];
            } else {
                mAreaName = await translateText(mAreaName, lang);
            }

            const ingPromises = ingredients.map(ing => translateText(ing, lang));
            ingredients = await Promise.all(ingPromises);
        } catch (e) {
            console.error("Metinler çevrilemedi", e);
        }
    }

    let mCatCombined = `${mCategoryName} / ${mAreaName}`;

    hideLoader();
    
    document.getElementById('mealImage').src = meal.strMealThumb;
    document.getElementById('mealName').textContent = mName;
    document.getElementById('mealCategory').textContent = mCatCombined;
    document.getElementById('mealInstructions').textContent = mInst;

    const ingredientsList = document.getElementById('mealIngredients');
    ingredientsList.innerHTML = '';
    
    ingredients.forEach(ing => {
        if (ing) {
            const li = document.createElement('li');
            li.className = "flex items-center gap-2";
            li.innerHTML = `<i class="fa-solid fa-check text-orange-400 text-xs"></i> <span>${ing}</span>`;
            ingredientsList.appendChild(li);
        }
    });

    checkIfSaved();
    resultContainer.classList.remove('hidden');
    errorMessage.classList.add('hidden');
}

function toggleSaveCurrentRecipe() {
    if (!currentMeal) return;

    const index = savedRecipes.findIndex(m => m.idMeal === currentMeal.idMeal);
    let isAdding = false;

    if (index > -1) {
        savedRecipes.splice(index, 1);
    } else {
        isAdding = true;
        savedRecipes.push({
            idMeal: currentMeal.idMeal,
            strMeal: currentMeal.strMeal,
            strMealThumb: currentMeal.strMealThumb,
            strCategory: currentMeal.strCategory,
            strArea: currentMeal.strArea 
        });
    }

    localStorage.setItem('savedMeals', JSON.stringify(savedRecipes));
    
    // Normal durumu kontrol et (text-rose-500 ekler)
    checkIfSaved(); 
    updateBookCount();
    renderSavedRecipes();

    // EĞER İLK DEFA EKLENİYORSA:
    if (isAdding) {
        // Sabit kırmızı rengi geçici olarak kaldır
        saveIcon.classList.remove('text-rose-500');
        
        // Zıplama ve Gradyan sınıflarını ekle
        saveIcon.classList.add('gradient-fill', 'animate-heart');

        // Pırıltıları fırlat
        createSparkles(saveBtn);

        // 800 milisaniye sonra gradyan efektini temizle, orijinal sabit renge (rose) geri dön
        setTimeout(() => {
            saveIcon.classList.remove('gradient-fill', 'animate-heart');
            saveIcon.classList.add('text-rose-500');
        }, 800);
    }
}

function checkIfSaved() {
    if (!currentMeal) return;
    const isSaved = savedRecipes.some(m => m.idMeal === currentMeal.idMeal);
    
    // DÜZELTME: fa-heart sınıfı buraya sabit olarak eklendi, böylece sembol hiç kaybolmayacak
    saveIcon.className = "fa-solid fa-heart text-xl transition-all duration-300"; 
    
    if (isSaved) {
        saveIcon.classList.add('text-rose-500', 'scale-100');
        saveIcon.classList.remove('text-slate-400', 'scale-95');
    } else {
        saveIcon.classList.add('text-slate-400', 'scale-95');
        saveIcon.classList.remove('text-rose-500', 'scale-100');
    }
}

function createSparkles(element) {
    for (let i = 0; i < 8; i++) {
        const sparkle = document.createElement('i');
        sparkle.className = 'fa-solid fa-heart sparkle';
        
        // Fırlama açısı ve mesafesi
        const angle = (i * 45) * (Math.PI / 180);
        const distance = 25 + Math.random() * 15;
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;

        // Sadece hedeflenen X ve Y'yi CSS'e gönderiyoruz
        // (Sol/Üst hizalamayı artık JS ile değil CSS left/top: 50% ile milimetrik yapıyoruz)
        sparkle.style.setProperty('--x', `${x}px`);
        sparkle.style.setProperty('--y', `${y}px`);

        element.appendChild(sparkle);

        // Animasyon bitince temizle
        setTimeout(() => sparkle.remove(), 600);
    }
}

function updateBookCount() {
    bookCount.textContent = savedRecipes.length;
}

function toggleRecipeBook() {
    const modal = document.getElementById('recipeBookModal');
    modal.classList.toggle('hidden');
}

window.removeRecipe = async function(idMeal) {
    savedRecipes = savedRecipes.filter(m => m.idMeal !== idMeal);
    localStorage.setItem('savedMeals', JSON.stringify(savedRecipes));
    
    if(currentMeal && currentMeal.idMeal === idMeal) checkIfSaved();
    
    updateBookCount();
    await renderSavedRecipes();
}

window.loadRecipeFromBook = async function(idMeal) {
    toggleRecipeBook();
    showLoader();
    try {
        const res = await fetch(`${API_BASE}/lookup.php?i=${idMeal}`);
        const data = await res.json();
        await displayMeal(data.meals[0]);
    } catch (error) {
        showError();
    }
}

async function renderSavedRecipes() {
    const lang = langSelect.value;
    
    if (savedRecipes.length === 0) {
        savedRecipesList.innerHTML = `<div class="text-center text-slate-500 mt-10 px-4"><i class="fa-solid fa-folder-open text-4xl mb-3 text-slate-300 block"></i>${translations[lang].emptyBook}</div>`;
        return;
    }

    let listHTML = '';
    
    for (const meal of savedRecipes) {
        let mName = meal.strMeal;
        let mCat = meal.strCategory;
        // Kaydedilen veride strArea geriye dönük uyumluluk için olmayabilir, kontrol edelim:
        let mArea = meal.strArea || "Unknown"; 
        
        if (lang !== 'en') {
            mName = await translateText(mName, lang);
            
            // Tarif defterindeki kategori kontrolü
            if (lang === 'tr' && categoryTranslationsTR[mCat]) {
                mCat = categoryTranslationsTR[mCat];
            } else {
                mCat = await translateText(mCat, lang);
            }
            
            if (lang === 'tr' && areaTranslationsTR[mArea]) {
                mArea = areaTranslationsTR[mArea];
            } else {
                mArea = await translateText(mArea, lang);
            }
        }

        let mCatCombined = mArea !== "Unknown" ? `${mCat} / ${mArea}` : mCat;

        listHTML += `
            <div class="flex items-center gap-4 bg-white p-3 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <img src="${meal.strMealThumb}/preview" alt="${mName}" class="w-16 h-16 rounded-lg object-cover cursor-pointer" onclick="loadRecipeFromBook('${meal.idMeal}')">
                <div class="flex-1 cursor-pointer" onclick="loadRecipeFromBook('${meal.idMeal}')">
                    <h4 class="font-bold text-slate-800 text-sm leading-tight">${mName}</h4>
                    <p class="text-xs text-orange-500 mt-1">${mCatCombined}</p>
                </div>
                <button onclick="removeRecipe('${meal.idMeal}')" class="w-8 h-8 flex items-center justify-center rounded-full bg-slate-50 text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </div>
        `;
    }
    
    savedRecipesList.innerHTML = listHTML;
}

function showLoader() {
    loader.classList.remove('hidden');
    loader.classList.add('flex');
    resultContainer.classList.add('hidden');
    errorMessage.classList.add('hidden');
}

function hideLoader() {
    loader.classList.add('hidden');
    loader.classList.remove('flex');
}

function showError() {
    hideLoader();
    errorMessage.classList.remove('hidden');
    resultContainer.classList.add('hidden');
}