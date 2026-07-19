// БАЗА ДАНИХ ДИСКІВ (DEFAULT_CDS). 
// Примітка: Коли ти додаєш диски в адмінці, натисни кнопку "Експорт каталогу", копіюй код і замінюй цей масив!
const DEFAULT_CDS = [
    {
        "id": "phx-1",
        "title": "Вогняне Відродження",
        "artist": "Phoenix Project",
        "price": 249,
        "coverType": "phoenix-fire",
        "tracklist": [
            "Резонанс",
            "Танець Іскри",
            "Попіл Минулого",
            "Світанок Вогню"
        ],
        "imagePath": "",
        "audioPath": ""
    },
    {
        "id": "phx-2",
        "title": "Кібернетичні Хвилі",
        "artist": "Сінсей",
        "price": 249,
        "coverType": "cyber-sunset",
        "tracklist": [
            "Останній Термінал",
            "Мережевий Дрифт",
            "Матриця Заходу"
        ],
        "imagePath": "",
        "audioPath": ""
    },
    {
        "id": "cd_1784453171656",
        "title": "GAJ",
        "artist": "KANYE WEST",
        "price": 249,
        "coverType": "deep-space",
        "tracklist": [
            "GAJ",
            "flamer"
        ],
        "imagePath": "assets/images/GAJ1.png",
        "audioPath": "assets/music/Boyfriend.mp3"
    }
];

// Допоміжна функція для отримання стилів обкладинок (виправляє помилку ініціалізації)
function getCoverStyles(coverType) {
    const styles = {
        'phoenix-fire': {
            bg: 'bg-gradient-to-br from-amber-600 via-orange-500 to-red-600',
            text: 'text-orange-100'
        },
        'cyber-sunset': {
            bg: 'bg-gradient-to-br from-indigo-900 via-purple-800 to-pink-600',
            text: 'text-pink-100'
        },
        'toxic-toxic': {
            bg: 'bg-gradient-to-br from-green-900 via-emerald-800 to-yellow-600',
            text: 'text-emerald-100'
        },
        'deep-space': {
            bg: 'bg-gradient-to-br from-slate-900 via-blue-950 to-violet-900',
            text: 'text-blue-100'
        }
    };
    return styles[coverType] || styles['phoenix-fire'];
}

// Допоміжна функція для красивих спливаючих сповіщень
function showNotification(msg, type = 'info') {
    const toast = document.getElementById("toast");
    const toastMsg = document.getElementById("toast-msg");
    const toastIconBg = document.getElementById("toast-icon-bg");
    const toastIcon = document.getElementById("toast-icon");

    toastMsg.innerText = msg;

    toastIconBg.className = "p-1 rounded-lg";
    if (type === 'success') {
        toastIconBg.classList.add("bg-emerald-500/20", "text-emerald-400");
        toastIcon.setAttribute("data-lucide", "check");
    } else if (type === 'error') {
        toastIconBg.classList.add("bg-red-500/20", "text-red-400");
        toastIcon.setAttribute("data-lucide", "x-circle");
    } else {
        toastIconBg.classList.add("bg-blue-500/20", "text-blue-400");
        toastIcon.setAttribute("data-lucide", "info");
    }

    lucide.createIcons();

    toast.classList.remove("translate-y-20", "opacity-0");
    toast.classList.add("translate-y-0", "opacity-100");

    setTimeout(() => {
        toast.classList.remove("translate-y-0", "opacity-100");
        toast.classList.add("translate-y-20", "opacity-0");
    }, 3000);
}

// Глобальний Стан Магазину
let cds = [];
let cart = [];
let selectedArtistFilter = "all";
let searchQuery = "";

let shopConfig = {
    web3FormsKey: "",
    telegramUser: "phoenixcdua",
    adminPassword: "phoenix2026"
};

// Стан плеєра
let isPlaying = false;
let isMuted = false;
let currentCdId = null;
let syntheticAudioInterval = null;
let activeSynthNodes = [];

let audioCtx = null;
const realAudio = document.getElementById("real-audio-element");

// Ініціалізація
window.onload = function () {
    loadShopData();
    renderCatalog();
    updateCartUI();
    lucide.createIcons();
    setupAudioListeners();
    setupHeroParticles();
    setupInteractiveScratch();
    setupVisualizerLoop();
    updateCustomPreview();
}

// Завантаження збережених даних
function loadShopData() {
    const savedCds = localStorage.getItem("phoenix_cd_items");
    if (savedCds) {
        cds = JSON.parse(savedCds);
    } else {
        cds = [...DEFAULT_CDS];
        localStorage.setItem("phoenix_cd_items", JSON.stringify(cds));
    }

    const savedConfig = localStorage.getItem("phoenix_shop_config");
    if (savedConfig) {
        shopConfig = JSON.parse(savedConfig);
        if (!shopConfig.adminPassword) {
            shopConfig.adminPassword = "phoenix2026";
        }
        if (!shopConfig.telegramUser) {
            shopConfig.telegramUser = "phoenixcdua";
        }
    } else {
        shopConfig = {
            web3FormsKey: "",
            telegramUser: "phoenixcdua",
            adminPassword: "phoenix2026"
        };
        localStorage.setItem("phoenix_shop_config", JSON.stringify(shopConfig));
    }

    // Налаштування полів відправки
    document.getElementById("form-web3forms-key").value = shopConfig.web3FormsKey;

    // Налаштування полів в адмінці
    document.getElementById("config-web3forms-key").value = shopConfig.web3FormsKey;
    document.getElementById("config-telegram-username").value = shopConfig.telegramUser;
    document.getElementById("config-admin-password").value = shopConfig.adminPassword;
}

function saveCdsToStorage() {
    localStorage.setItem("phoenix_cd_items", JSON.stringify(cds));
    renderCatalog();
    renderAdminCdsTable();
}

function saveShopConfiguration() {
    const keyInput = document.getElementById("config-web3forms-key").value.trim();
    const tgInput = document.getElementById("config-telegram-username").value.trim().replace('@', '');
    const passInput = document.getElementById("config-admin-password").value.trim();

    if (!passInput) {
        showNotification("Пароль адмінки не може бути порожнім!", "error");
        return;
    }

    shopConfig.web3FormsKey = keyInput;
    shopConfig.telegramUser = tgInput;
    shopConfig.adminPassword = passInput;

    localStorage.setItem("phoenix_shop_config", JSON.stringify(shopConfig));
    document.getElementById("form-web3forms-key").value = keyInput;

    showNotification("Параметри магазину оновлено!", "success");
}

// Пошук та фільтри
function handleSearchFilter() {
    searchQuery = document.getElementById("catalog-search").value.toLowerCase().trim();
    renderCatalog(false);
}

function setArtistFilter(artist) {
    selectedArtistFilter = artist;
    renderCatalog(false);
}

// Візуалізація каталогу товарів для покупців
function renderCatalog(rebuildPills = true) {
    const grid = document.getElementById("catalog-grid");
    const emptyState = document.getElementById("catalog-empty-state");
    const countBadge = document.getElementById("catalog-count-badge");

    // Побудова пігулок фільтрації за артистами
    if (rebuildPills) {
        const pillsContainer = document.getElementById("artist-filter-pills");
        const uniqueArtists = ["all", ...new Set(cds.map(c => c.artist))];
        pillsContainer.innerHTML = "";

        uniqueArtists.forEach(artist => {
            const isActive = selectedArtistFilter === artist;
            const displayLabel = artist === "all" ? "Всі релізи" : artist;
            const pillClass = isActive
                ? "px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-xl transition shadow-md shadow-primary/20"
                : "px-3 py-1.5 bg-stone-900 hover:bg-stone-850 border border-stone-800 text-stone-400 hover:text-stone-200 text-xs font-semibold rounded-xl transition";

            pillsContainer.insertAdjacentHTML("beforeend", `
                        <button onclick="setArtistFilter('${artist}')" class="${pillClass}">${displayLabel}</button>
                    `);
        });
    }

    // Фільтрація масиву
    const filteredCds = cds.filter(cd => {
        const matchesArtist = (selectedArtistFilter === "all" || cd.artist === selectedArtistFilter);
        const matchesSearch = (cd.title.toLowerCase().includes(searchQuery) || cd.artist.toLowerCase().includes(searchQuery));
        return matchesArtist && matchesSearch;
    });

    grid.innerHTML = "";
    countBadge.innerText = filteredCds.length;

    if (filteredCds.length === 0) {
        grid.classList.add("hidden");
        emptyState.classList.remove("hidden");

        if (cds.length > 0) {
            document.getElementById("catalog-empty-title").innerText = "Нічого не знайдено";
            document.getElementById("catalog-empty-desc").innerText = "Спробуйте змінити ключові слова у пошуку або обрати іншого артиста.";
            document.getElementById("catalog-empty-btn").classList.add("hidden");
        } else {
            document.getElementById("catalog-empty-title").innerText = "Каталог поки порожній";
            document.getElementById("catalog-empty-desc").innerText = "Перейдіть до панелі власника за допомогою пароля та додайте свої перші розкішні диски!";
            document.getElementById("catalog-empty-btn").classList.remove("hidden");
        }
        return;
    }

    grid.classList.remove("hidden");
    emptyState.classList.add("hidden");

    filteredCds.forEach(cd => {
        const coverStyle = getCoverStyles(cd.coverType);
        const tracksCount = cd.tracklist ? cd.tracklist.length : 0;

        const hasImage = cd.imagePath && cd.imagePath.trim() !== "";
        const imgStyle = hasImage ? `background-image: url('${cd.imagePath}'); background-size: cover; background-position: center;` : '';

        const cardHtml = `
                    <div onclick="openProductModal('${cd.id}', event)" class="group relative bg-stone-900 border border-stone-850 rounded-3xl p-5 hover:border-stone-750 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 flex flex-col justify-between space-y-4 overflow-hidden cursor-pointer">
                        
                        <!-- Дизайн обкладинки CD диска -->
                        <div class="relative w-full aspect-square rounded-2xl overflow-hidden flex items-center justify-center p-4 shadow-inner group-hover:-translate-y-1 transition duration-300 ${!hasImage ? coverStyle.bg : ''}" style="${imgStyle}">
                            
                            <!-- Відблиск скла Jewel Box -->
                            <div class="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none transform -skew-x-12"></div>

                            ${!hasImage ? `
                            <div class="absolute inset-4 border border-white/5 rounded-full"></div>
                            <div class="absolute inset-10 border border-white/5 rounded-full"></div>
                            <div class="relative w-full h-full bg-stone-950/40 backdrop-blur-xs border-2 border-white/10 rounded-full flex items-center justify-center shadow-2xl transition duration-500 transform group-hover:rotate-12">
                                <div class="w-1/3 h-1/3 rounded-full bg-stone-950 border-4 border-stone-800/80 flex items-center justify-center">
                                    <div class="w-4 h-4 rounded-full bg-stone-900 border border-white/10"></div>
                                </div>
                            </div>
                            ` : `
                            <!-- Диск виїжджає на ховері збоку -->
                            <div class="absolute right-[-40px] w-24 h-24 rounded-full bg-stone-950/90 border border-stone-850 flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:right-[-10px] transition-all duration-500 animate-spin-cd">
                                <div class="w-8 h-8 rounded-full bg-darkBg border border-stone-800"></div>
                            </div>
                            `}

                            <!-- Етикетка колекційного видання -->
                            <div class="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-[9px] font-mono text-white tracking-widest uppercase">
                                PHOENIX WAVE
                            </div>

                            <button onclick="playCdSample('${cd.id}'); event.stopPropagation();" class="absolute bottom-4 right-4 p-3 bg-white hover:bg-primary hover:text-white text-stone-950 rounded-full shadow-xl transition-all duration-300 transform scale-90 group-hover:scale-100 hover:scale-105" title="Прослухати демо">
                                <i data-lucide="play" class="w-5 h-5"></i>
                            </button>
                        </div>

                        <!-- Опис альбому -->
                        <div class="space-y-1">
                            <span class="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">${cd.artist}</span>
                            <h4 class="font-bold text-base text-stone-100 heading-font line-clamp-1">${cd.title}</h4>
                            <p class="text-xs text-stone-400 line-clamp-1">${tracksCount} треків: ${cd.tracklist ? cd.tracklist.join(', ') : ''}</p>
                        </div>

                        <!-- Ціна та Корзина -->
                        <div class="flex items-center justify-between pt-3 border-t border-stone-850">
                            <span class="text-lg font-black text-primary">${cd.price} грн</span>
                            
                            <button onclick="addToCart('${cd.id}'); event.stopPropagation();" class="px-3.5 py-2 bg-stone-950 hover:bg-stone-800 border border-stone-850 hover:border-stone-700 rounded-xl text-stone-300 font-semibold text-xs flex items-center gap-1.5 transition-all">
                                <i data-lucide="shopping-cart" class="w-3.5 h-3.5"></i>
                                <span>Додати</span>
                            </button>
                        </div>
                    </div>
                `;
        grid.insertAdjacentHTML("beforeend", cardHtml);
    });
    lucide.createIcons();
}

// Відкриття детального огляду
function openProductModal(id, event) {
    if (event && event.target.closest('button')) return;
    const cd = cds.find(item => item.id === id);
    if (!cd) return;

    document.getElementById("product-modal-artist").innerText = cd.artist;
    document.getElementById("product-modal-title").innerText = cd.title;
    document.getElementById("product-modal-price").innerText = `${cd.price} грн`;

    const coverBox = document.getElementById("product-modal-cover-box");
    const innerDisc = document.getElementById("product-modal-inner-disc");
    const coverStyle = getCoverStyles(cd.coverType);
    const hasImage = cd.imagePath && cd.imagePath.trim() !== "";

    coverBox.className = "aspect-square w-full rounded-2xl overflow-hidden border border-stone-800 flex items-center justify-center p-4 shadow-2xl relative " + (!hasImage ? coverStyle.bg : "");
    if (hasImage) {
        coverBox.style.backgroundImage = `url('${cd.imagePath}')`;
        coverBox.style.backgroundSize = "cover";
        coverBox.style.backgroundPosition = "center";
        innerDisc.classList.add("hidden");
    } else {
        coverBox.style.backgroundImage = "none";
        innerDisc.classList.remove("hidden");
    }

    const trackListContainer = document.getElementById("product-modal-tracklist");
    trackListContainer.innerHTML = "";
    cd.tracklist.forEach(track => {
        trackListContainer.insertAdjacentHTML("beforeend", `
                    <li class="hover:text-primary transition cursor-pointer">${track}</li>
                `);
    });

    document.getElementById("product-modal-play-btn").onclick = () => { playCdSample(cd.id); };
    document.getElementById("product-modal-cart-btn").onclick = () => { addToCart(cd.id); };

    document.getElementById("product-detail-modal").classList.remove("hidden");
}

function closeProductModal() {
    document.getElementById("product-detail-modal").classList.add("hidden");
}

// Експорт поточної бази у форматі JS для GitHub
function exportCatalogForGithub() {
    const textarea = document.getElementById("export-code-textarea");
    const box = document.getElementById("export-code-box");

    // Форматування бази даних в чистий JSON-код
    const codeString = JSON.stringify(cds, null, 4);
    textarea.value = `const DEFAULT_CDS = ${codeString};`;
    box.classList.remove("hidden");
    textarea.select();
    showNotification("Код для завантаження на GitHub згенеровано!", "success");
}

function toggleFaq(id) {
    const content = document.getElementById(`faq-content-${id}`);
    const icon = document.getElementById(`faq-icon-${id}`);
    if (content.classList.contains("hidden")) {
        content.classList.remove("hidden");
        icon.classList.add("rotate-180");
    } else {
        content.classList.add("hidden");
        icon.classList.remove("rotate-180");
    }
}

function openGalleryZoom(url) {
    const modal = document.getElementById("gallery-zoom-modal");
    const img = document.getElementById("gallery-zoom-img");
    img.src = url;
    modal.classList.remove("hidden");
}

function closeGalleryZoom() {
    document.getElementById("gallery-zoom-modal").classList.add("hidden");
}

function toggleCart() {
    const drawer = document.getElementById("cart-drawer");
    const backdrop = document.getElementById("cart-backdrop");

    if (drawer.classList.contains("translate-x-full")) {
        drawer.classList.remove("translate-x-full");
        backdrop.classList.remove("hidden");
    } else {
        drawer.classList.add("translate-x-full");
        backdrop.classList.add("hidden");
    }
}

function addToCart(id) {
    const cd = cds.find(item => item.id === id);
    if (!cd) return;

    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...cd, quantity: 1 });
    }

    updateCartUI();
    showNotification(`«${cd.title}» додано до замовлення!`, "success");
}

function updateQuantity(id, action) {
    const item = cart.find(x => x.id === id);
    if (!item) return;

    if (action === 'plus') {
        item.quantity += 1;
    } else if (action === 'minus') {
        item.quantity -= 1;
        if (item.quantity <= 0) {
            cart = cart.filter(x => x.id !== id);
        }
    }
    updateCartUI();
}

function removeCartItem(id) {
    cart = cart.filter(x => x.id !== id);
    updateCartUI();
    showNotification("Диск прибрано з кошика", "info");
}

function updateCartUI() {
    const counter = document.getElementById("cart-counter");
    const container = document.getElementById("cart-items-container");
    const checkoutBtn = document.getElementById("checkout-trigger-btn");

    const totalQty = cart.reduce((acc, x) => acc + x.quantity, 0);
    const totalPrice = cart.reduce((acc, x) => acc + (x.price * x.quantity), 0);

    if (totalQty > 0) {
        counter.innerText = totalQty;
        counter.classList.remove("hidden");
        checkoutBtn.removeAttribute("disabled");
    } else {
        counter.classList.add("hidden");
        checkoutBtn.setAttribute("disabled", "true");
    }

    document.getElementById("cart-summary-qty").innerText = `${totalQty} шт.`;
    document.getElementById("cart-summary-total").innerText = `${totalPrice} грн`;

    container.innerHTML = "";
    if (cart.length === 0) {
        container.innerHTML = `
                    <div class="flex flex-col items-center justify-center h-64 text-center space-y-3">
                        <i data-lucide="disc" class="w-10 h-10 text-stone-600 animate-pulse"></i>
                        <p class="text-stone-400 text-sm">Твій кошик порожній</p>
                    </div>
                `;
        lucide.createIcons();
        return;
    }

    cart.forEach(item => {
        const coverStyle = getCoverStyles(item.coverType);
        const hasImage = item.imagePath && item.imagePath.trim() !== "";
        const inlineStyle = hasImage ? `background-image: url('${item.imagePath}'); background-size: cover; background-position: center;` : '';

        const itemHtml = `
                    <div class="flex items-center justify-between gap-4 p-3 bg-stone-900 border border-stone-850 rounded-2xl">
                        <div class="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center flex-shrink-0 ${!hasImage ? coverStyle.bg : ''}" style="${inlineStyle}">
                            ${!hasImage ? `
                            <div class="w-6 h-6 rounded-full bg-stone-950/50 border border-white/10 flex items-center justify-center">
                                <div class="w-2 h-2 rounded-full bg-stone-900"></div>
                            </div>
                            ` : ''}
                        </div>
                        
                        <div class="flex-grow min-w-0">
                            <h5 class="text-xs font-bold text-stone-100 truncate">${item.title}</h5>
                            <span class="text-xs text-primary font-bold">${item.price} грн</span>
                            
                            <div class="flex items-center gap-2 mt-1">
                                <button onclick="updateQuantity('${item.id}', 'minus')" class="w-5 h-5 rounded-md bg-stone-800 hover:bg-stone-700 text-stone-300 flex items-center justify-center text-xs">-</button>
                                <span class="text-xs text-stone-200 font-semibold">${item.quantity}</span>
                                <button onclick="updateQuantity('${item.id}', 'plus')" class="w-5 h-5 rounded-md bg-stone-800 hover:bg-stone-700 text-stone-300 flex items-center justify-center text-xs">+</button>
                            </div>
                        </div>

                        <button onclick="removeCartItem('${item.id}')" class="p-2 bg-stone-800 hover:bg-red-950/50 text-stone-400 hover:text-red-400 rounded-xl transition flex-shrink-0">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </div>
                `;
        container.insertAdjacentHTML("beforeend", itemHtml);
    });
    lucide.createIcons();
}

function openCheckoutModal() {
    toggleCart();

    const modal = document.getElementById("checkout-modal");
    const preview = document.getElementById("checkout-items-preview");
    const totalVal = document.getElementById("checkout-total-val");

    const totalPrice = cart.reduce((acc, x) => acc + (x.price * x.quantity), 0);

    preview.innerHTML = "";
    let summaryString = "";

    cart.forEach(item => {
        const row = `<div class="flex justify-between text-stone-300 text-xs">
                    <span>${item.title} x${item.quantity}</span>
                    <span class="font-bold text-primary">${item.price * item.quantity} грн</span>
                </div>`;
        preview.insertAdjacentHTML("beforeend", row);
        summaryString += `* ${item.title} (Кількість: ${item.quantity}, Сума: ${item.price * item.quantity} грн)\n`;
    });

    document.getElementById("form-order-details").value = summaryString;
    document.getElementById("form-order-total").value = `${totalPrice} грн`;

    totalVal.innerText = `${totalPrice} грн`;
    modal.classList.remove("hidden");
}

function closeCheckoutModal() {
    document.getElementById("checkout-modal").classList.add("hidden");
}

function handleOrderSubmit(event) {
    event.preventDefault();

    const form = document.getElementById("order-form");
    const btn = document.getElementById("submit-order-api-btn");
    const origText = btn.innerHTML;

    btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Надсилання...</span>`;
    btn.setAttribute("disabled", "true");
    lucide.createIcons();

    const formData = new FormData(form);

    fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData
    })
        .then(async (response) => {
            let json = await response.json();
            if (response.status == 200) {
                showNotification("Ваше замовлення успішно відправлено!", "success");
                cart = [];
                updateCartUI();
                closeCheckoutModal();
                form.reset();
            } else {
                showNotification("Помилка відправки! Спробуйте написати нам у Telegram.", "error");
            }
        })
        .catch(error => {
            showNotification("Помилка мережі! Надішліть замовлення через Telegram.", "error");
        })
        .finally(() => {
            btn.innerHTML = origText;
            btn.removeAttribute("disabled");
            lucide.createIcons();
        });
}

function sendOrderViaTelegram(mode) {
    let orderText = "";

    if (mode === 'general') {
        const name = document.querySelector('input[name="customer_name"]').value || "Не вказано";
        const contact = document.querySelector('input[name="customer_contact"]').value || "Не вказано";
        const email = document.querySelector('input[name="customer_email"]').value || "Не вказано";
        const address = document.querySelector('textarea[name="customer_address"]').value || "Не вказано";

        if (!name || !contact) {
            showNotification("Будь ласка, заповніть ім'я та контакти у формі!", "error");
            return;
        }

        orderText = `💿 НОВЕ ЗАМОВЛЕННЯ PHOENIX CD 💿\n\n`;
        orderText += `👤 Покупець: ${name}\n`;
        orderText += `💬 Контакти: ${contact}\n`;
        orderText += `📧 Email: ${email}\n`;
        orderText += `📍 Адреса доставки: ${address}\n\n`;
        orderText += `📦 Замовлені CD:\n`;

        cart.forEach(item => {
            orderText += `- ${item.title} x${item.quantity} (${item.price * item.quantity} грн)\n`;
        });

        const totalPrice = cart.reduce((acc, x) => acc + (x.price * x.quantity), 0);
        orderText += `\n💰 Разом до сплати: ${totalPrice} грн`;
    }

    const encodedText = encodeURIComponent(orderText);
    const tgNickname = shopConfig.telegramUser || "phoenixcdua";

    const telegramUrl = `https://t.me/${tgNickname}?text=${encodedText}`;
    window.open(telegramUrl, '_blank');

    if (mode === 'general') {
        cart = [];
        updateCartUI();
        closeCheckoutModal();
    }
}

function updateCustomPreview() {
    const boxVal = document.querySelector('input[name="custom-box"]:checked').value;
    const titleVal = document.getElementById("custom-title-input").value.trim() || "Мій Альбом";
    const artistVal = document.getElementById("custom-artist-input").value.trim() || "Артист";

    document.getElementById("preview-title").innerText = titleVal;
    document.getElementById("preview-artist").innerText = artistVal;
    document.getElementById("preview-box-type").innerText = boxVal;
}

function orderCustomCd(method) {
    const boxType = document.querySelector('input[name="custom-box"]:checked').value;
    const title = document.getElementById("custom-title-input").value.trim() || "Мій Альбом";
    const artist = document.getElementById("custom-artist-input").value.trim() || "Артист";
    const design = document.getElementById("custom-design-desc").value.trim() || "Не вказано";
    const tracks = document.getElementById("custom-tracks-desc").value.trim() || "Не вказано";

    let customOrderText = `💿 НОВЕ КАСТОМНЕ ЗАМОВЛЕННЯ 💿\n\n`;
    customOrderText += `🔥 Альбом: "${title}"\n`;
    customOrderText += `👤 Артист: ${artist}\n`;
    customOrderText += `📦 Тип боксу: ${boxType}\n\n`;
    customOrderText += `🎨 Опис дизайну:\n${design}\n\n`;
    customOrderText += `🎶 Трекліст / Посилання:\n${tracks}\n\n`;
    customOrderText += `⚠️ (Макет буде узгоджено перед друком!)`;

    if (method === 'telegram') {
        const encodedText = encodeURIComponent(customOrderText);
        const tgNickname = "phoenixcdua";
        window.open(`https://t.me/${tgNickname}?text=${encodedText}`, '_blank');
        showNotification("Замовлення відкрите в Telegram!", "success");
    } else {
        cart = [{
            id: "custom-release",
            title: `Кастомний диск: "${title}" (${boxType})`,
            artist: artist,
            price: 269,
            coverType: "phoenix-fire",
            quantity: 1
        }];
        updateCartUI();
        openCheckoutModal();
        document.getElementById("form-order-details").value = customOrderText;
        document.getElementById("form-order-total").value = "269 грн + додаткові послуги";
    }
}

function requestAdminAccess() {
    const modal = document.getElementById("password-modal");
    document.getElementById("admin-pass-input").value = "";
    modal.classList.remove("hidden");
    document.getElementById("admin-pass-input").focus();
}

function closePasswordModal() {
    document.getElementById("password-modal").classList.add("hidden");
}

function verifyAdminPassword() {
    const inputVal = document.getElementById("admin-pass-input").value;
    if (inputVal === shopConfig.adminPassword) {
        closePasswordModal();
        toggleAdminPanel();
        showNotification("Авторизація успішна!", "success");
    } else {
        showNotification("Невірний пароль власника!", "error");
    }
}

function toggleAdminPanel() {
    const panel = document.getElementById("admin-panel");
    if (panel.classList.contains("hidden")) {
        panel.classList.remove("hidden");
        renderAdminCdsTable();
    } else {
        panel.classList.add("hidden");
        document.getElementById("export-code-box").classList.add("hidden");
    }
}

function renderAdminCdsTable() {
    const tbody = document.getElementById("admin-cds-tbody");
    tbody.innerHTML = "";

    if (cds.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="p-4 text-center text-stone-500">Дисків немає</td></tr>`;
        return;
    }

    cds.forEach(cd => {
        const coverStyle = getCoverStyles(cd.coverType);
        const hasImage = cd.imagePath && cd.imagePath.trim() !== "";
        const imgStyle = hasImage ? `background-image: url('${cd.imagePath}'); background-size: cover; background-position: center;` : '';

        const row = `
                    <tr class="hover:bg-stone-900/60 transition-colors">
                        <td class="p-4">
                            <div class="w-10 h-10 rounded-lg border border-stone-800 flex items-center justify-center overflow-hidden ${!hasImage ? coverStyle.bg : ''}" style="${imgStyle}">
                                ${!hasImage ? `<i data-lucide="image" class="w-4 h-4 text-white/50"></i>` : ''}
                            </div>
                        </td>
                        <td class="p-4">
                            <div class="font-bold text-stone-200">${cd.title}</div>
                            <div class="text-[11px] text-stone-500">${cd.artist}</div>
                        </td>
                        <td class="p-4 font-bold text-primary">${cd.price} грн</td>
                        <td class="p-4 text-right space-x-1">
                            <button onclick="editCdItem('${cd.id}')" class="p-1.5 bg-stone-900 hover:bg-stone-800 rounded-lg text-stone-400 hover:text-white transition inline-flex items-center">
                                <i data-lucide="edit" class="w-3.5 h-3.5"></i>
                            </button>
                            <button onclick="requestDeleteCd('${cd.id}')" class="p-1.5 bg-stone-900 hover:bg-red-950/50 rounded-lg text-stone-400 hover:text-red-400 transition inline-flex items-center">
                                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                            </button>
                        </td>
                    </tr>
                `;
        tbody.insertAdjacentHTML("beforeend", row);
    });
    lucide.createIcons();
}

function openAddCdModal() {
    document.getElementById("add-cd-modal-title").innerText = "Додати новий CD диск";
    document.getElementById("cd-form-id").value = "";
    document.getElementById("cd-item-form").reset();
    document.getElementById("add-cd-modal").classList.remove("hidden");
}

function closeAddCdModal() {
    document.getElementById("add-cd-modal").classList.add("hidden");
}

function editCdItem(id) {
    const cd = cds.find(item => item.id === id);
    if (!cd) return;

    document.getElementById("add-cd-modal-title").innerText = "Редагувати CD диск";
    document.getElementById("cd-form-id").value = cd.id;
    document.getElementById("cd-form-title").value = cd.title;
    document.getElementById("cd-form-artist").value = cd.artist;
    document.getElementById("cd-form-price").value = cd.price;
    document.getElementById("cd-form-cover").value = cd.coverType;
    document.getElementById("cd-form-image-path").value = cd.imagePath || "";
    document.getElementById("cd-form-audio-path").value = cd.audioPath || "";
    document.getElementById("cd-form-tracklist").value = cd.tracklist ? cd.tracklist.join(', ') : "";

    document.getElementById("add-cd-modal").classList.remove("hidden");
}

function saveCdItem(event) {
    event.preventDefault();

    const formId = document.getElementById("cd-form-id").value;
    const title = document.getElementById("cd-form-title").value.trim();
    const artist = document.getElementById("cd-form-artist").value.trim();
    const price = parseInt(document.getElementById("cd-form-price").value, 10);
    const coverType = document.getElementById("cd-form-cover").value;
    const imagePath = document.getElementById("cd-form-image-path").value.trim();
    const audioPath = document.getElementById("cd-form-audio-path").value.trim();
    const tracklistRaw = document.getElementById("cd-form-tracklist").value;

    const tracklist = tracklistRaw.split(',').map(item => item.trim()).filter(item => item !== "");

    if (formId) {
        const cdIndex = cds.findIndex(x => x.id === formId);
        if (cdIndex !== -1) {
            cds[cdIndex] = { id: formId, title, artist, price, coverType, tracklist, imagePath, audioPath };
            showNotification("Музичний диск оновлено", "success");
        }
    } else {
        const newCd = {
            id: 'cd_' + Date.now(),
            title,
            artist,
            price,
            coverType,
            tracklist,
            imagePath,
            audioPath
        };
        cds.push(newCd);
        showNotification("Новий диск додано до каталогу!", "success");
    }

    saveCdsToStorage();
    closeAddCdModal();
}

let deleteCandidateId = null;
function requestDeleteCd(id) {
    const cd = cds.find(x => x.id === id);
    if (!cd) return;

    deleteCandidateId = id;
    document.getElementById("confirm-modal-text").innerText = `Ви впевнені, що хочете остаточно видалити CD «${cd.title}» з каталогу?`;

    const yesBtn = document.getElementById("confirm-yes-btn");
    yesBtn.onclick = executeDeleteCd;

    document.getElementById("confirm-modal").classList.remove("hidden");
}

function executeDeleteCd() {
    if (deleteCandidateId) {
        cds = cds.filter(x => x.id !== deleteCandidateId);
        saveCdsToStorage();
        showNotification("Диск видалено з продажу", "info");
    }
    closeConfirmModal();
}

function closeConfirmModal() {
    document.getElementById("confirm-modal").classList.add("hidden");
    deleteCandidateId = null;
}

function setupAudioListeners() {
    realAudio.addEventListener('timeupdate', () => {
        if (currentCdId) {
            const progress = (realAudio.currentTime / realAudio.duration) * 100 || 0;
            document.getElementById("player-progress-bar").style.width = `${progress}%`;
            document.getElementById("player-current-time").innerText = formatTime(realAudio.currentTime);
            if (realAudio.duration) {
                document.getElementById("player-total-time").innerText = formatTime(realAudio.duration);
            }
        }
    });

    realAudio.addEventListener('ended', () => {
        stopPlaybackState();
    });
}

function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

function initAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

function playCdSample(id) {
    const cd = cds.find(x => x.id === id);
    if (!cd) return;

    initAudioContext();
    stopPlaybackState();

    currentCdId = id;
    isPlaying = true;

    document.getElementById("player-track-title").innerText = cd.tracklist && cd.tracklist.length > 0 ? cd.tracklist[0] : "Intro Theme";
    document.getElementById("player-cd-title").innerText = `${cd.artist} — ${cd.title}`;

    document.getElementById("ambient-player").classList.remove("translate-y-full");
    document.getElementById("player-play-btn").innerHTML = `<i data-lucide="pause" class="w-5 h-5"></i>`;
    document.getElementById("player-cd-disc").classList.remove("animate-spin-paused");
    lucide.createIcons();

    if (cd.audioPath && cd.audioPath.trim() !== "") {
        realAudio.src = cd.audioPath;
        realAudio.muted = isMuted;

        realAudio.play().then(() => {
            showNotification("Програвання аудіо-демо...", "info");
        }).catch(err => {
            console.log("Помилка відтворення файлу, перемикання на синтезатор:", err);
            startSyntheticAudio(cd);
        });
    } else {
        startSyntheticAudio(cd);
    }
}

let synthProgress = 0;
function startSyntheticAudio(cd) {
    showNotification("Файлу немає. Синтезуємо ембієнт в реальному часі!", "info");
    synthProgress = 0;
    document.getElementById("player-total-time").innerText = "0:30";

    if (syntheticAudioInterval) clearInterval(syntheticAudioInterval);

    syntheticAudioInterval = setInterval(() => {
        if (isPlaying) {
            synthProgress += 0.5;
            const percent = (synthProgress / 30) * 100;
            document.getElementById("player-progress-bar").style.width = `${percent}%`;
            document.getElementById("player-current-time").innerText = formatTime(synthProgress);

            if (Math.floor(synthProgress) % 3 === 0 && (synthProgress % 1 === 0)) {
                playSynthAmbientChord();
            }

            if (synthProgress >= 30) {
                stopPlaybackState();
            }
        }
    }, 500);

    playSynthAmbientChord();
}

function playSynthAmbientChord() {
    if (!audioCtx || audioCtx.state === 'suspended' || isMuted) return;
    try {
        const notes = [146.83, 220.00, 293.66, 370.01];

        notes.forEach((freq, index) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.type = index % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

            gain.gain.setValueAtTime(0, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 0.8);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 3.5);

            osc.start();
            osc.stop(audioCtx.currentTime + 3.6);

            activeSynthNodes.push({ osc, gain });
        });
    } catch (e) {
        console.log(e);
    }
}

function togglePlayback() {
    if (isPlaying) {
        isPlaying = false;
        realAudio.pause();
        document.getElementById("player-play-btn").innerHTML = `<i data-lucide="play" class="w-5 h-5"></i>`;
        document.getElementById("player-cd-disc").classList.add("animate-spin-paused");
    } else {
        isPlaying = true;
        if (realAudio.src) {
            realAudio.play().catch(() => { });
        }
        document.getElementById("player-play-btn").innerHTML = `<i data-lucide="pause" class="w-5 h-5"></i>`;
        document.getElementById("player-cd-disc").classList.remove("animate-spin-paused");
    }
    lucide.createIcons();
}

function toggleMute() {
    const icon = document.getElementById("player-sound-icon");
    if (isMuted) {
        isMuted = false;
        realAudio.muted = false;
        icon.innerHTML = `<i data-lucide="volume-2" class="w-5 h-5"></i>`;
    } else {
        isMuted = true;
        realAudio.muted = true;
        icon.innerHTML = `<i data-lucide="volume-x" class="w-5 h-5"></i>`;
    }
    lucide.createIcons();
}

function stopPlaybackState() {
    isPlaying = false;
    realAudio.pause();
    realAudio.src = "";

    if (syntheticAudioInterval) clearInterval(syntheticAudioInterval);

    activeSynthNodes.forEach(node => {
        try { node.osc.stop(); } catch (e) { }
    });
    activeSynthNodes = [];

    document.getElementById("player-progress-bar").style.width = `0%`;
    document.getElementById("player-current-time").innerText = `0:00`;
    document.getElementById("player-play-btn").innerHTML = `<i data-lucide="play" class="w-5 h-5"></i>`;
    document.getElementById("player-cd-disc").classList.add("animate-spin-paused");
    lucide.createIcons();
}

function seekTrack(event) {
    const container = event.currentTarget;
    const percentage = event.offsetX / container.offsetWidth;

    if (realAudio.src && realAudio.duration) {
        realAudio.currentTime = percentage * realAudio.duration;
    } else {
        synthProgress = percentage * 30;
        playSynthAmbientChord();
    }
}

function closeAmbientPlayer() {
    stopPlaybackState();
    document.getElementById("ambient-player").classList.add("translate-y-full");
    currentCdId = null;
}

function setupHeroParticles() {
    const canvas = document.getElementById("hero-fire-canvas");
    const ctx = canvas.getContext("2d");

    let particles = [];
    const maxParticles = 40;

    function resize() {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    class Spark {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + Math.random() * 50;
            this.size = Math.random() * 2 + 0.5;
            this.speedY = Math.random() * 1.5 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.alpha = 1;
            this.decay = Math.random() * 0.015 + 0.005;
            this.color = Math.random() > 0.4 ? '#f97316' : '#ef4444';
        }
        update() {
            this.y -= this.speedY;
            this.x += this.speedX;
            this.alpha -= this.decay;
            if (this.alpha <= 0 || this.y < 0) {
                this.reset();
            }
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.shadowBlur = 8;
            ctx.shadowColor = this.color;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    for (let i = 0; i < maxParticles; i++) {
        particles.push(new Spark());
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }
    animate();
}

function setupInteractiveScratch() {
    const disc = document.getElementById("scratch-disc-container");
    let isDragging = false;
    let startAngle = 0;
    let currentRotation = 0;
    let lastScratchTime = 0;

    function getAngle(x, y) {
        const rect = disc.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        return Math.atan2(y - centerY, x - centerX);
    }

    function handleStart(e) {
        initAudioContext();
        isDragging = true;
        const clientX = e.clientX || e.touches[0].clientX;
        const clientY = e.clientY || e.touches[0].clientY;
        startAngle = getAngle(clientX, clientY) - currentRotation;
        disc.style.transition = "none";
    }

    function handleMove(e) {
        if (!isDragging) return;
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        if (!clientX || !clientY) return;

        const angle = getAngle(clientX, clientY);
        const newRotation = angle - startAngle;
        const delta = Math.abs(newRotation - currentRotation);

        currentRotation = newRotation;
        disc.style.transform = `rotate(${currentRotation * (180 / Math.PI)}deg)`;

        const now = Date.now();
        if (delta > 0.05 && now - lastScratchTime > 70) {
            playScratchSynthSound(delta);
            lastScratchTime = now;
        }
    }

    function handleEnd() {
        isDragging = false;
        disc.style.transition = "transform 0.5s ease-out";
    }

    disc.addEventListener('mousedown', handleStart);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);

    disc.addEventListener('touchstart', handleStart, { passive: true });
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('touchend', handleEnd);
}

function playScratchSynthSound(intensity) {
    if (!audioCtx || audioCtx.state === 'suspended') return;
    try {
        const osc = audioCtx.createOscillator();
        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);

        osc.type = "sawtooth";
        const baseFreq = 80 + (intensity * 200);
        osc.frequency.setValueAtTime(baseFreq, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 0.15);

        filter.type = "bandpass";
        filter.frequency.setValueAtTime(400, audioCtx.currentTime);
        filter.Q.setValueAtTime(5, audioCtx.currentTime);

        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.14);

        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
        console.log(e);
    }
}

function setupVisualizerLoop() {
    const canvas = document.getElementById("audio-wave-canvas");
    const ctx = canvas.getContext("2d");
    let phase = 0;

    function drawWave() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.beginPath();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 6;
        ctx.shadowColor = '#f97316';

        const amplitude = isPlaying ? 6 : 1;
        const frequency = isPlaying ? 0.25 : 0.08;

        for (let x = 0; x < canvas.width; x++) {
            const y = (canvas.height / 2) + Math.sin(x * frequency + phase) * amplitude;
            if (x === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.5;
        ctx.shadowColor = '#ef4444';
        for (let x = 0; x < canvas.width; x++) {
            const y = (canvas.height / 2) + Math.cos(x * (frequency * 0.8) - phase) * (amplitude * 0.8);
            if (x === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();

        phase += isPlaying ? 0.15 : 0.02;
        requestAnimationFrame(drawWave);
    }
    drawWave();
}
