// Banco de piadas em português
const JOKES_DATABASE = {
    'Any': [
        {
            type: 'single',
            joke: 'Por que os programadores preferem o modo escuro? Porque a luz atrai bugs!'
        },
        {
            type: 'twopart',
            setup: 'O que o pato disse para a pata?',
            delivery: 'Vem quá!'
        },
        {
            type: 'single',
            joke: 'Qual é o contrário de volátil? Vem cá sobrinho!'
        },
        {
            type: 'twopart',
            setup: 'Por que o livro de matemática se suicidou?',
            delivery: 'Porque tinha muitos problemas.'
        }
    ],
    'Programming': [
        {
            type: 'single',
            joke: 'Um programador foi ao supermercado. Sua esposa pediu: "Compra um pão. Se tiver ovos, compra uma dúzia." O programador voltou com 12 pães.'
        },
        {
            type: 'twopart',
            setup: 'Quantos programadores são necessários para trocar uma lâmpada?',
            delivery: 'Nenhum, é um problema de hardware!'
        },
        {
            type: 'single',
            joke: 'Por que os programadores sempre confundem o Natal com o Halloween? Porque Oct 31 = Dec 25.'
        },
        {
            type: 'twopart',
            setup: 'O que o Java disse para o C++?',
            delivery: 'Você não tem classe!'
        }
    ],
    'Misc': [
        {
            type: 'single',
            joke: 'Qual é a fórmula da água benta? H Deus O!'
        },
        {
            type: 'twopart',
            setup: 'Por que Napoleão sempre usava chapéu?',
            delivery: 'Porque ele era um grande general!'
        },
        {
            type: 'single',
            joke: 'O que um tijolo falou para o outro? Há um cimento entre nós!'
        },
        {
            type: 'twopart',
            setup: 'Qual é a fruta que anda de trem?',
            delivery: 'O kiwiiii!'
        }
    ],
    'Dark': [
        {
            type: 'single',
            joke: 'Por que o esqueleto não brigou com ninguém? Porque ele não tem estômago para isso!'
        },
        {
            type: 'twopart',
            setup: 'O que o cadáver disse para o médico legista?',
            delivery: 'Estou morto de rir!'
        }
    ],
    'Pun': [
        {
            type: 'single',
            joke: 'O que o pagodeiro foi fazer na igreja? Foi cantar Pá God!'
        },
        {
            type: 'twopart',
            setup: 'Por que a plantinha não foi atendida no hospital?',
            delivery: 'Porque só tinha médico de plantão!'
        }
    ],
    'Spooky': [
        {
            type: 'single',
            joke: 'Por que o fantasma é o melhor aluno da escola? Porque ele tem boas aparições!'
        },
        {
            type: 'twopart',
            setup: 'O que o vampiro falou para a vampira?',
            delivery: 'Estou morrendo de amor por você!'
        }
    ],
    'Christmas': [
        {
            type: 'single',
            joke: 'Qual é a nacionalidade do Papai Noel? Ele é norte-pólo!'
        },
        {
            type: 'twopart',
            setup: 'O que o Papai Noel disse para a Mamãe Noel?',
            delivery: 'Feliz Natal, meu amor!'
        }
    ]
};

// Global state
let currentJoke = null;
let favorites = JSON.parse(localStorage.getItem('favoriteJokes')) || [];
let jokeHistory = JSON.parse(localStorage.getItem('jokeHistory')) || [];

// DOM Elements
const elements = {
    jokeDisplay: document.getElementById('jokeDisplay'),
    favoriteIcon: document.getElementById('favoriteIcon'),
    categoryModal: document.getElementById('categoryModal'),
    toast: document.getElementById('toast'),
    jokeCount: document.getElementById('jokeCount')
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    updateJokeCount();
});

// Initialize application
function initializeApp() {
    try {
        getRandomJoke();
        setupScrollEffects();
        setupAnimations();
    } catch (error) {
        console.error('Erro ao inicializar aplicação:', error);
        showError('Erro ao carregar piadas. Tente novamente.');
    }
}

// Setup event listeners
function setupEventListeners() {
    // Mobile navigation toggle
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
        if (e.key === ' ' && !e.target.matches('input, textarea')) {
            e.preventDefault();
            getRandomJoke();
        }
        if (e.ctrlKey && e.key === 'c') {
            e.preventDefault();
            copyJoke();
        }
    });
    
    // Close modal when clicking outside
    elements.categoryModal.addEventListener('click', (e) => {
        if (e.target === elements.categoryModal) {
            closeModal();
        }
    });
}

// Get random joke
function getRandomJoke() {
    try {
        showLoading();
        
        // Get all categories
        const allCategories = Object.keys(JOKES_DATABASE);
        const randomCategory = allCategories[Math.floor(Math.random() * allCategories.length)];
        
        // Get random joke from the selected category
        const jokes = JOKES_DATABASE[randomCategory];
        const randomJoke = jokes[Math.floor(Math.random() * jokes.length)];
        
        // Add category to joke object
        randomJoke.category = randomCategory;
        randomJoke.id = generateJokeId(randomJoke);
        
        displayJoke(randomJoke);
        addToHistory(randomJoke);
    } catch (error) {
        console.error('Erro ao buscar piada aleatória:', error);
        showError('Não foi possível carregar uma piada. Tente novamente.');
    }
}

// Get joke by category
function getJokeByCategory() {
    openModal();
}

// Get jokes by specific category
function getJokesByCategory(category) {
    try {
        closeModal();
        showLoading();
        
        const jokes = JOKES_DATABASE[category];
        if (!jokes || jokes.length === 0) {
            throw new Error('Categoria sem piadas disponíveis');
        }
        
        const randomJoke = jokes[Math.floor(Math.random() * jokes.length)];
        randomJoke.category = category;
        randomJoke.id = generateJokeId(randomJoke);
        
        displayJoke(randomJoke);
        addToHistory(randomJoke);
        showToast(`Piada da categoria: ${getCategoryName(category)}`, 'success');
    } catch (error) {
        console.error(`Erro ao buscar piada da categoria ${category}:`, error);
        showError(`Não foi possível carregar piada da categoria ${getCategoryName(category)}.`);
    }
}

// Display joke in the UI
function displayJoke(joke) {
    currentJoke = joke;
    
    let jokeContent = '';
    
    if (joke.type === 'single') {
        jokeContent = `
            <div class="joke-content">
                <p class="joke-text">${joke.joke}</p>
                <div class="joke-category">${getCategoryName(joke.category)}</div>
            </div>
        `;
    } else if (joke.type === 'twopart') {
        jokeContent = `
            <div class="joke-content">
                <p class="joke-setup">${joke.setup}</p>
                <p class="joke-delivery">${joke.delivery}</p>
                <div class="joke-category">${getCategoryName(joke.category)}</div>
            </div>
        `;
    }
    
    elements.jokeDisplay.innerHTML = jokeContent;
    updateFavoriteIcon();
    
    // Add animation
    const jokeContentEl = elements.jokeDisplay.querySelector('.joke-content');
    if (jokeContentEl) {
        jokeContentEl.style.animation = 'none';
        jokeContentEl.offsetHeight; // Trigger reflow
        jokeContentEl.style.animation = 'fadeInUp 0.5s ease-out';
    }
}

// Show loading state
function showLoading() {
    elements.jokeDisplay.innerHTML = `
        <div class="loading-joke">
            <div class="loading-spinner"></div>
            <p>Carregando uma piada incrível...</p>
        </div>
    `;
}

// Show error state
function showError(message) {
    elements.jokeDisplay.innerHTML = `
        <div class="joke-content">
            <p class="joke-text" style="color: var(--primary-color);">
                <i class="fas fa-exclamation-triangle"></i>
                ${message}
            </p>
            <button class="btn btn-primary" onclick="getRandomJoke()" style="margin-top: 1rem;">
                <i class="fas fa-redo"></i>
                Tentar Novamente
            </button>
        </div>
    `;
}

// Get category display name
function getCategoryName(category) {
    const categoryNames = {
        'Any': 'Qualquer',
        'Programming': 'Programação',
        'Misc': 'Variadas',
        'Dark': 'Humor Negro',
        'Pun': 'Trocadilhos',
        'Spooky': 'Assombradas',
        'Christmas': 'Natal'
    };
    
    return categoryNames[category] || category;
}

// Share joke
async function shareJoke() {
    if (!currentJoke) {
        showToast('Nenhuma piada para compartilhar!', 'error');
        return;
    }
    
    let jokeText = '';
    if (currentJoke.type === 'single') {
        jokeText = currentJoke.joke;
    } else {
        jokeText = `${currentJoke.setup}\n\n${currentJoke.delivery}`;
    }
    
    const shareText = `${jokeText}\n\n#RisoMania #Piadas`;
    
    if (navigator.share) {
        try {
            await navigator.share({
                title: 'Piada do RisoMania',
                text: shareText,
                url: window.location.href
            });
            showToast('Piada compartilhada com sucesso!', 'success');
        } catch (error) {
            if (error.name !== 'AbortError') {
                copyToClipboard(shareText);
            }
        }
    } else {
        copyToClipboard(shareText);
    }
}

// Copy joke to clipboard
async function copyJoke() {
    if (!currentJoke) {
        showToast('Nenhuma piada para copiar!', 'error');
        return;
    }
    
    let jokeText = '';
    if (currentJoke.type === 'single') {
        jokeText = currentJoke.joke;
    } else {
        jokeText = `${currentJoke.setup}\n\n${currentJoke.delivery}`;
    }
    
    copyToClipboard(jokeText);
}

// Copy text to clipboard
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast('Piada copiada para a área de transferência!', 'success');
    } catch (error) {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        try {
            document.execCommand('copy');
            showToast('Piada copiada para a área de transferência!', 'success');
        } catch (err) {
            showToast('Erro ao copiar piada.', 'error');
        }
        document.body.removeChild(textArea);
    }
}

// Toggle favorite joke
function favoriteJoke() {
    if (!currentJoke) {
        showToast('Nenhuma piada para favoritar!', 'error');
        return;
    }
    
    const jokeId = currentJoke.id;
    const existingIndex = favorites.findIndex(fav => fav.id === jokeId);
    
    if (existingIndex >= 0) {
        favorites.splice(existingIndex, 1);
        showToast('Piada removida dos favoritos!', 'info');
    } else {
        favorites.push({
            id: jokeId,
            joke: currentJoke,
            timestamp: Date.now()
        });
        showToast('Piada adicionada aos favoritos!', 'success');
    }
    
    localStorage.setItem('favoriteJokes', JSON.stringify(favorites));
    updateFavoriteIcon();
}

// Generate unique ID for joke
function generateJokeId(joke) {
    const text = joke.type === 'single' ? joke.joke : `${joke.setup}${joke.delivery}`;
    return btoa(text).replace(/[^a-zA-Z0-9]/g, '').substring(0, 16);
}

// Update favorite icon
function updateFavoriteIcon() {
    if (!currentJoke || !elements.favoriteIcon) return;
    
    const jokeId = currentJoke.id;
    const isFavorite = favorites.some(fav => fav.id === jokeId);
    
    elements.favoriteIcon.className = isFavorite ? 'fas fa-heart' : 'far fa-heart';
    elements.favoriteIcon.style.color = isFavorite ? 'var(--primary-color)' : '';
}

// Add joke to history
function addToHistory(joke) {
    const jokeId = joke.id;
    
    // Remove if already exists
    jokeHistory = jokeHistory.filter(item => item.id !== jokeId);
    
    // Add to beginning
    jokeHistory.unshift({
        id: jokeId,
        joke: joke,
        timestamp: Date.now()
    });
    
    // Keep only last 50 jokes
    if (jokeHistory.length > 50) {
        jokeHistory = jokeHistory.slice(0, 50);
    }
    
    localStorage.setItem('jokeHistory', JSON.stringify(jokeHistory));
}

// Open modal
function openModal() {
    elements.categoryModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Close modal
function closeModal() {
    elements.categoryModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Show toast notification
function showToast(message, type = 'info') {
    const toast = elements.toast;
    const icon = toast.querySelector('.toast-icon');
    const messageEl = toast.querySelector('.toast-message');
    
    // Set icon based on type
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        info: 'fas fa-info-circle',
        warning: 'fas fa-exclamation-triangle'
    };
    
    icon.className = `toast-icon ${icons[type] || icons.info}`;
    messageEl.textContent = message;
    
    // Show toast
    toast.classList.add('show');
    
    // Hide after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Scroll to categories section
function scrollToCategories() {
    document.getElementById('categories').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Update joke count (animated counter)
function updateJokeCount() {
    if (!elements.jokeCount) return;
    
    const target = 1368;
    const duration = 2000;
    const start = 0;
    const increment = target / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        elements.jokeCount.textContent = Math.floor(current);
    }, 16);
}

// Setup scroll effects
function setupScrollEffects() {
    const header = document.querySelector('.header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
    
    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.category-card, .feature-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        observer.observe(el);
    });
}

// Setup additional animations
function setupAnimations() {
    // Parallax effect for hero section
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const parallax = document.querySelector('.floating-emojis');
        
        if (parallax) {
            const speed = scrolled * 0.5;
            parallax.style.transform = `translateY(${speed}px)`;
        }
    });
    
    // Random emoji animation
    setInterval(() => {
        const emojis = document.querySelectorAll('.emoji');
        emojis.forEach(emoji => {
            const randomDelay = Math.random() * 2;
            emoji.style.animationDelay = `${randomDelay}s`;
        });
    }, 5000);
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Performance optimizations
const debouncedResize = debounce(() => {
    // Handle resize events
    setupAnimations();
}, 250);

window.addEventListener('resize', debouncedResize);

// Error handling for unhandled promises
window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled promise rejection:', event.reason);
    showToast('Ops! Algo deu errado. Tente novamente.', 'error');
    event.preventDefault();
});

// Analytics and tracking (placeholder)
function trackEvent(eventName, properties = {}) {
    // Placeholder for analytics tracking
    console.log('Event tracked:', eventName, properties);
}

// Track joke interactions
function trackJokeInteraction(action, category = null) {
    trackEvent('joke_interaction', {
        action: action,
        category: category,
        timestamp: Date.now()
    });
}

// Accessibility improvements
function setupAccessibility() {
    // Add ARIA labels and roles
    document.querySelectorAll('.btn').forEach(btn => {
        if (!btn.getAttribute('aria-label')) {
            btn.setAttribute('aria-label', btn.textContent.trim());
        }
    });
    
    // Keyboard navigation for category cards
    document.querySelectorAll('.category-card').forEach(card => {
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.click();
            }
        });
    });
}

// Initialize accessibility features
document.addEventListener('DOMContentLoaded', setupAccessibility);

// Dark mode toggle (future enhancement)
function toggleDarkMode() {
    document.body.classList.toggle('light-mode');
    localStorage.setItem('darkMode', !document.body.classList.contains('light-mode'));
}

// Load saved preferences
function loadPreferences() {
    const darkMode = localStorage.getItem('darkMode');
    if (darkMode === 'false') {
        document.body.classList.add('light-mode');
    }
}

// Initialize preferences
document.addEventListener('DOMContentLoaded', loadPreferences);