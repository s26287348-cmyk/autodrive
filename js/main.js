
document.addEventListener('DOMContentLoaded', () => {
  const callbackButton = document.getElementById('callbackBtn');
  const headerContainer = document.querySelector('.header__container');
  const navigation = document.querySelector('.nav');
  const body = document.body;
  const slides = Array.from(document.querySelectorAll('.slide'));
  const nextSlideButton = document.getElementById('nextSlide');
  const prevSlideButton = document.getElementById('prevSlide');
  const catalogSection = document.getElementById('catalog');
  const catalogTriggers = document.querySelectorAll('[data-catalog-trigger]');
  const catalogSlides = Array.from(document.querySelectorAll('.catalog-slide'));
  const catalogPrevButton = document.querySelector('[data-catalog-prev]');
  const catalogNextButton = document.querySelector('[data-catalog-next]');
  const catalogDots = Array.from(document.querySelectorAll('.catalog-slider__dot'));
  const servicesGrid = document.getElementById('servicesGrid');
  const servicesDotsContainer = document.getElementById('servicesDots');
  const servicesCards = Array.from(document.querySelectorAll('.services__card'));
  const promoWrapper = document.getElementById('promoSliderWrapper');
  let currentSlide = Math.max(0, slides.findIndex(slide => slide.classList.contains('active')));
  let currentCatalogSlide = Math.max(0, catalogSlides.findIndex(slide => slide.classList.contains('is-active')));
  let currentServiceSlide = 0;
  let currentPromoSlide = 0;
  let heroTimer = null;
 
  if (callbackButton) {
    callbackButton.addEventListener('click', () => {
      alert('Форма замовлення дзвінка активується!');
    });
  }
 
  if (headerContainer && navigation && !document.querySelector('.burger-trigger')) {
    const burgerButton = document.createElement('button');
    burgerButton.className = 'burger-trigger';
    burgerButton.type = 'button';
    burgerButton.setAttribute('aria-label', 'Відкрити меню');
    burgerButton.innerHTML = '<span></span><span></span><span></span>';
    headerContainer.appendChild(burgerButton);
 
    const closeButton = document.createElement('button');
    closeButton.className = 'menu-close-trigger';
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Закрити меню');
    closeButton.textContent = '×';
    navigation.appendChild(closeButton);
 
    const closeMenu = () => {
      navigation.classList.remove('open');
      body.classList.remove('no-scroll');
    };
 
    burgerButton.addEventListener('click', () => {
      navigation.classList.add('open');
      body.classList.add('no-scroll');
    });
 
    closeButton.addEventListener('click', closeMenu);
    navigation.querySelectorAll('.nav__link').forEach(link => link.addEventListener('click', closeMenu));
  }
 
  const showHeroSlide = index => {
    if (!slides.length) return;
    slides[currentSlide].classList.remove('active');
    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
  };
 
  const startHeroSlider = () => {
    if (slides.length <= 1) return;
    heroTimer = window.setInterval(() => showHeroSlide(currentSlide + 1), 5000);
  };
 
  const restartHeroSlider = () => {
    if (!heroTimer) return;
    window.clearInterval(heroTimer);
    startHeroSlider();
  };
 
  nextSlideButton?.addEventListener('click', () => {
    showHeroSlide(currentSlide + 1);
    restartHeroSlider();
  });
 
  prevSlideButton?.addEventListener('click', () => {
    showHeroSlide(currentSlide - 1);
    restartHeroSlider();
  });
 
  catalogTriggers.forEach(trigger => {
    trigger.addEventListener('click', event => {
      event.preventDefault();
      catalogSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
 
  const showCatalogSlide = index => {
    if (!catalogSlides.length) return;
    catalogSlides[currentCatalogSlide].classList.remove('is-active');
    catalogDots[currentCatalogSlide]?.classList.remove('is-active');
    currentCatalogSlide = (index + catalogSlides.length) % catalogSlides.length;
    catalogSlides[currentCatalogSlide].classList.add('is-active');
    catalogDots[currentCatalogSlide]?.classList.add('is-active');
  };
 
  catalogPrevButton?.addEventListener('click', () => showCatalogSlide(currentCatalogSlide - 1));
  catalogNextButton?.addEventListener('click', () => showCatalogSlide(currentCatalogSlide + 1));
 
  const updateServiceSlider = index => {
    if (!servicesGrid || !servicesCards.length) return;
    if (window.innerWidth > 992) {
      servicesGrid.style.transform = 'none';
      return;
    }
    currentServiceSlide = (index + servicesCards.length) % servicesCards.length;
    servicesGrid.style.transform = `translateX(-${currentServiceSlide * 100}%)`;
    servicesDotsContainer?.querySelectorAll('.services-dot').forEach((dot, dotIndex) => {
      dot.classList.toggle('active', dotIndex === currentServiceSlide);
    });
  };
 
  if (servicesGrid && servicesDotsContainer && servicesCards.length) {
    servicesDotsContainer.innerHTML = '';
    servicesCards.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.className = `services-dot${index === 0 ? ' active' : ''}`;
      dot.type = 'button';
      dot.addEventListener('click', () => updateServiceSlider(index));
      servicesDotsContainer.appendChild(dot);
    });
 
    window.setInterval(() => {
      if (window.innerWidth <= 992) updateServiceSlider(currentServiceSlide + 1);
    }, 4000);
 
    window.addEventListener('resize', () => updateServiceSlider(currentServiceSlide));
  }
 
  if (promoWrapper) {
    const promoSlides = Array.from(promoWrapper.querySelectorAll('.promo-slide'));
    const showPromoSlide = index => {
      if (!promoSlides.length) return;
      promoSlides[currentPromoSlide].classList.remove('active');
      currentPromoSlide = (index + promoSlides.length) % promoSlides.length;
      promoSlides[currentPromoSlide].classList.add('active');
    };
 
    promoWrapper.addEventListener('click', event => {
      if (event.target.classList.contains('promo-next')) showPromoSlide(currentPromoSlide + 1);
      if (event.target.classList.contains('promo-prev')) showPromoSlide(currentPromoSlide - 1);
    });
  }
 
  initApiCatalog();
 
  document.querySelectorAll('form').forEach(form => {
    if (form.id === 'unsplashKeyForm') return;
    form.addEventListener('submit', event => {
      event.preventDefault();
      form.reset();
    });
  });
 
  startHeroSlider();
});
 
function initApiCatalog() {
  const nhtsaBaseUrl = 'https://vpic.nhtsa.dot.gov/api/vehicles';
  const unsplashBaseUrl = 'https://api.unsplash.com/search/photos';
  const fallbackImage = 'assets/images/audi6.jpg';
  const makes = ['Audi', 'BMW', 'Mercedes-Benz', 'Toyota', 'Lexus', 'Volkswagen', 'Honda', 'Ford', 'Porsche', 'Nissan', 'Hyundai', 'Kia'];
  const years = [2024, 2023, 2022, 2021, 2020];
  const showAllButton = document.getElementById('showAllCarsBtn');
  const status = document.getElementById('catalogStatus');
  const grid = document.getElementById('catalogGrid');
  const catalogLayout = document.getElementById('catalogLayout');
  const catalogPreview = document.getElementById('catalogPreview');
  const fullControls = document.getElementById('catalogFullControls');
  const sidebar = document.getElementById('catalogSidebar');
  const sidebarBackdrop = document.getElementById('catalogSidebarBackdrop');
  const sidebarClose = document.getElementById('catalogSidebarClose');
  const filterToggle = document.querySelector('.catalog__filter');
  const tabs = Array.from(document.querySelectorAll('#catalogLayout .catalog__tab'));
  const searchInput = document.getElementById('catalogSearch');
  const makeFilter = document.getElementById('catalogMakeFilter');
  const yearFilter = document.getElementById('catalogYearFilter');
  const minPriceInput = document.getElementById('catalogMinPrice');
  const maxPriceInput = document.getElementById('catalogMaxPrice');
  const sortSelect = document.getElementById('catalogSort');
  const resetButton = document.getElementById('catalogResetFilters');
  const sidebarBrandList = document.getElementById('sidebarBrandList');
  const sidebarBrandSearch = document.getElementById('sidebarBrandSearch');
  const sidebarFuelList = document.getElementById('sidebarFuelList');
  const sidebarReset = document.getElementById('sidebarResetFilters');
  const sidebarPriceMin = document.getElementById('sidebarPriceMin');
  const sidebarPriceMax = document.getElementById('sidebarPriceMax');
  const sidebarMinPrice = document.getElementById('sidebarMinPrice');
  const sidebarMaxPrice = document.getElementById('sidebarMaxPrice');
  const sidebarYearMin = document.getElementById('sidebarYearMin');
  const sidebarYearMax = document.getElementById('sidebarYearMax');
  const sidebarMinYear = document.getElementById('sidebarMinYear');
  const sidebarMaxYear = document.getElementById('sidebarMaxYear');
  const sidebarMileageMin = document.getElementById('sidebarMileageMin');
  const sidebarMileageMax = document.getElementById('sidebarMileageMax');
  const sidebarMinMileage = document.getElementById('sidebarMinMileage');
  const sidebarMaxMileage = document.getElementById('sidebarMaxMileage');
  const photoCache = new Map();
  const fallbackCars = [
    { make: 'BMW', model: 'M5', year: 2024, category: 'premium', image: 'assets/images/audi4.jpg' },
    { make: 'Mercedes-Benz', model: 'GLE 300d', year: 2023, category: 'premium', image: 'assets/images/audi5.jpg' },
    { make: 'Audi', model: 'Q7', year: 2024, category: 'new', image: 'assets/images/audi6.jpg' },
    { make: 'Toyota', model: 'Land Cruiser 300', year: 2022, category: 'used', image: 'assets/images/audi4.jpg' },
    { make: 'Lexus', model: 'RX 350', year: 2023, category: 'new', image: 'assets/images/audi5.jpg' },
    { make: 'Volkswagen', model: 'Touareg', year: 2021, category: 'used', image: 'assets/images/audi6.jpg' },
    { make: 'Tesla', model: 'Model Y', year: 2024, category: 'electric', image: 'assets/images/audi6.jpg' },
    { make: 'Honda', model: 'CR-V', year: 2022, category: 'used', image: 'assets/images/audi5.jpg' },
    { make: 'Audi', model: 'A6', year: 2023, category: 'premium', image: 'assets/images/audi4.jpg' },
    { make: 'Porsche', model: 'Cayenne', year: 2024, category: 'premium', image: 'assets/images/audi6.jpg' },
    { make: 'Nissan', model: 'Ariya', year: 2023, category: 'electric', image: 'assets/images/audi5.jpg' },
    { make: 'Hyundai', model: 'Ioniq 5', year: 2024, category: 'electric', image: 'assets/images/audi4.jpg' }
  ];
  
  // УВАГА: цей ключ Unsplash повертає 403 Forbidden (невалідний/відкликаний
  // або вичерпаний ліміт demo-застосунку). Прямі виклики Unsplash API з
  // браузера без схваленого додатку Unsplash завжди даватимуть 403, тож
  // фото вимкнено — використовуються локальні заглушки з assets/images.
  // Щоб знову увімкнути завантаження фото з Unsplash, вставте робочий
  // Access Key (https://unsplash.com/oauth/applications) та поставте
  // unsplashEnabled = true.
  const unsplashEnabled = false;
  const unsplashAccessKey = 'yhjI4WyjcpWFk2Q9p6mRuDfuTbq7DnLQov-7Sr63OT4';
  let unsplashUnavailable = !unsplashEnabled;
  
  let catalogCars = [];
  let activeCategory = 'all';
  let catalogLoaded = false;
 
  if (!showAllButton || !grid || !status || !catalogLayout) return;
 
  const showAllButtonDefaultHtml = showAllButton.innerHTML.trim();
  const showAllButtonHideText = showAllButton.dataset.hideLabel || 'Приховати всі авто';
 
  showAllButton.addEventListener('click', toggleFullCatalog);
  filterToggle?.addEventListener('click', () => toggleSidebar());
  sidebarClose?.addEventListener('click', () => toggleSidebar(false));
  sidebarBackdrop?.addEventListener('click', () => toggleSidebar(false));
 
  function toggleSidebar(open) {
    const shouldOpen = typeof open === 'boolean' ? open : !sidebar?.classList.contains('is-open');
    sidebar?.classList.toggle('is-open', shouldOpen);
    sidebarBackdrop?.classList.toggle('is-visible', shouldOpen);
    if (sidebarBackdrop) sidebarBackdrop.hidden = !shouldOpen;
  }
 
  async function toggleFullCatalog() {
    if (catalogLayout.hidden) {
      await openFullCatalog();
    } else {
      closeFullCatalog();
    }
  }
 
  function closeFullCatalog() {
    if (fullControls) fullControls.hidden = true;
    if (catalogLayout) catalogLayout.hidden = true;
    if (catalogPreview) catalogPreview.hidden = false;
    toggleSidebar(false);
    
    document.querySelector('.catalog-panel')?.classList.remove('catalog-panel--full');
    const catalogSectionEl = document.querySelector('.catalog-section') || document.querySelector('.catalog');
    catalogSectionEl?.classList.remove('catalog-section--full', 'active');
    grid.classList.remove('catalog__grid--loaded');
    grid.innerHTML = '';
    status.textContent = '';
    showAllButton.innerHTML = showAllButtonDefaultHtml;
    showAllButton.classList.remove('catalog__show-all--active');
    catalogSectionEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
 
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      activeCategory = tab.dataset.category || 'all';
      tabs.forEach(item => item.classList.toggle('catalog__tab--active', item === tab));
      renderFilteredCars();
    });
  });
 
  [searchInput, makeFilter, yearFilter, minPriceInput, maxPriceInput, sortSelect].forEach(control => {
    control?.addEventListener('input', renderFilteredCars);
    control?.addEventListener('change', renderFilteredCars);
  });
 
  resetButton?.addEventListener('click', resetAllFilters);
  sidebarReset?.addEventListener('click', resetAllFilters);
 
  function resetAllFilters() {
    if (searchInput) searchInput.value = '';
    if (makeFilter) makeFilter.value = 'all';
    if (yearFilter) yearFilter.value = 'all';
    if (minPriceInput) minPriceInput.value = '';
    if (maxPriceInput) maxPriceInput.value = '';
    if (sortSelect) sortSelect.value = 'default';
    if (sidebarBrandSearch) sidebarBrandSearch.value = '';
    sidebarBrandList?.querySelectorAll('input[type="checkbox"]').forEach(input => {
      input.checked = false;
    });
    sidebarFuelList?.querySelectorAll('input[type="checkbox"]').forEach(input => {
      input.checked = false;
    });
    resetSidebarRanges();
    activeCategory = 'all';
    tabs.forEach(tab => tab.classList.toggle('catalog__tab--active', tab.dataset.category === 'all'));
    filterBrandList('');
    renderFilteredCars();
  }
 
  function resetSidebarRanges() {
    if (sidebarPriceMin) sidebarPriceMin.value = sidebarPriceMin.min;
    if (sidebarPriceMax) sidebarPriceMax.value = sidebarPriceMax.max;
    if (sidebarMinPrice) sidebarMinPrice.value = '';
    if (sidebarMaxPrice) sidebarMaxPrice.value = '';
    if (sidebarYearMin) sidebarYearMin.value = sidebarYearMin.min;
    if (sidebarYearMax) sidebarYearMax.value = sidebarYearMax.max;
    if (sidebarMinYear) sidebarMinYear.value = '';
    if (sidebarMaxYear) sidebarMaxYear.value = '';
    if (sidebarMileageMin) sidebarMileageMin.value = sidebarMileageMin.min;
    if (sidebarMileageMax) sidebarMileageMax.value = sidebarMileageMax.max;
    if (sidebarMinMileage) sidebarMinMileage.value = '';
    if (sidebarMaxMileage) sidebarMaxMileage.value = '';
  }
 
  function bindRangePair(minRange, maxRange, minInput, maxInput, onChange) {
    const syncFromRanges = () => {
      let minValue = Number(minRange.value);
      let maxValue = Number(maxRange.value);
      if (minValue > maxValue) {
        [minValue, maxValue] = [maxValue, minValue];
        minRange.value = String(minValue);
        maxRange.value = String(maxValue);
      }
      if (minInput) minInput.value = minValue || '';
      if (maxInput) maxInput.value = maxValue || '';
      onChange?.();
    };
 
    const syncFromInputs = () => {
      const minValue = Number(minInput?.value || minRange.min);
      const maxValue = Number(maxInput?.value || maxRange.max);
      minRange.value = String(Math.min(minValue, maxValue));
      maxRange.value = String(Math.max(minValue, maxValue));
      onChange?.();
    };
 
    minRange?.addEventListener('input', syncFromRanges);
    maxRange?.addEventListener('input', syncFromRanges);
    minInput?.addEventListener('change', syncFromInputs);
    maxInput?.addEventListener('change', syncFromInputs);
  }
 
  bindRangePair(sidebarPriceMin, sidebarPriceMax, sidebarMinPrice, sidebarMaxPrice, renderFilteredCars);
  bindRangePair(sidebarYearMin, sidebarYearMax, sidebarMinYear, sidebarMaxYear, renderFilteredCars);
  bindRangePair(sidebarMileageMin, sidebarMileageMax, sidebarMinMileage, sidebarMaxMileage, renderFilteredCars);
 
  sidebarBrandList?.addEventListener('change', renderFilteredCars);
  sidebarFuelList?.addEventListener('change', renderFilteredCars);
  sidebarBrandSearch?.addEventListener('input', event => filterBrandList(event.target.value));
 
  function filterBrandList(query) {
    const value = String(query || '').trim().toLowerCase();
    sidebarBrandList?.querySelectorAll('.catalog-sidebar__check').forEach(label => {
      const brand = label.dataset.brand || label.textContent.trim();
      label.classList.toggle('is-hidden', Boolean(value) && !brand.toLowerCase().includes(value));
    });
  }
 
  function getCheckedValues(container) {
    if (!container) return [];
    return Array.from(container.querySelectorAll('input[type="checkbox"]:checked')).map(input => input.value);
  }
 
  async function openFullCatalog() {
    const catalogSectionEl = document.querySelector('.catalog-section') || document.querySelector('.catalog');
 
    if (fullControls) fullControls.hidden = false;
    if (catalogLayout) catalogLayout.hidden = false;
    if (catalogPreview) catalogPreview.hidden = true;
    
    const catalogPanel = document.querySelector('.catalog-panel') || document.getElementById('catalogPanel');
    if (catalogPanel) {
      catalogPanel.hidden = false;
      catalogPanel.classList.add('catalog-panel--full');
    }
    
    catalogSectionEl?.classList.add('catalog-section--full', 'active');
    catalogSectionEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    showAllButton.innerHTML = `${showAllButtonHideText} <span aria-hidden="true">←</span>`;
    showAllButton.classList.add('catalog__show-all--active');
 
    if (catalogLoaded) {
      renderFilteredCars();
      return;
    }
 
    showAllButton.disabled = true;
    status.textContent = 'Завантажуємо каталог...';
    grid.classList.add('catalog__grid--loaded');
    grid.innerHTML = '';
 
    try {
      catalogCars = await loadNhtsaCars();
      if (!catalogCars.length) catalogCars = createFallbackCars(254);
      if (catalogCars.length < 254) catalogCars = catalogCars.concat(createFallbackCars(254 - catalogCars.length));
      catalogLoaded = true;
      hydrateFilterOptions(catalogCars);
      renderFilteredCars();
      loadUnsplashPhotos(catalogCars);
    } catch (error) {
      catalogCars = createFallbackCars(254);
      catalogLoaded = true;
      hydrateFilterOptions(catalogCars);
      renderFilteredCars();
      status.textContent = 'API тимчасово недоступний, показано доступний каталог.';
    } finally {
      showAllButton.disabled = false;
    }
  }
 
  async function loadNhtsaCars() {
    const requests = [];
 
    years.forEach(year => {
      makes.forEach(make => {
        const url = `${nhtsaBaseUrl}/GetModelsForMakeYear/make/${encodeURIComponent(make)}/modelyear/${year}?format=json`;
        requests.push(fetch(url).then(response => {
          if (!response.ok) throw new Error('NHTSA network error');
          return response.json();
        }));
      });
    });
 
    const settledResponses = await Promise.allSettled(requests);
    const seen = new Set();
 
    const nhtsaCars = settledResponses.flatMap(response => {
      if (response.status !== 'fulfilled') return [];
      return Array.isArray(response.value.Results) ? response.value.Results : [];
    }).map(item => ({
      make: item.Make_Name,
      model: item.Model_Name,
      year: Number(item.ModelYear || item.Model_Year || years[0])
    })).filter(car => {
      if (!car.make || !car.model || !car.year) return false;
      const key = `${car.make}-${car.model}-${car.year}`.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 254);
 
    return nhtsaCars.map((car, index) => enrichCar(car, index));
  }
 
  async function loadUnsplashPhotos(cars) {
    const cards = Array.from(grid.querySelectorAll('[data-api-car]'));
    const batch = cars.slice(0, cards.length);
 
    for (let index = 0; index < batch.length; index += 1) {
      const car = batch[index];
      const card = cards[index];
      if (!card) continue;
 
      const carFallback = car.image || fallbackImage;
 
      if (unsplashUnavailable) {
        applyPhoto(card, car, null, carFallback);
        continue;
      }
 
      try {
        const photo = await fetchUnsplashPhoto(car);
        applyPhoto(card, car, photo, carFallback);
      } catch (error) {
        applyPhoto(card, car, null, carFallback);
      }
    }
  }
 
  async function fetchUnsplashPhoto(car) {
    if (!unsplashAccessKey || unsplashUnavailable) return null;
 
    const cacheKey = car.make.toLowerCase();
    if (photoCache.has(cacheKey)) return photoCache.get(cacheKey);
 
    try {
      const url = `${unsplashBaseUrl}?query=${encodeURIComponent(`${car.make} car`)}&per_page=1&orientation=landscape`;
      const response = await fetch(url, {
        headers: {
          Authorization: `Client-ID ${unsplashAccessKey}`
        }
      });
 
      if (response.status === 403 || response.status === 429) {
        unsplashUnavailable = true;
        status.textContent = 'Ліміт Unsplash вичерпано. Для всіх авто використано локальні заглушки.';
        photoCache.set(cacheKey, null);
        return null;
      }
 
      if (!response.ok) {
        photoCache.set(cacheKey, null);
        return null;
      }
 
      const data = await response.json();
      const photo = data.results?.[0];
 
      if (!photo) {
        photoCache.set(cacheKey, null);
        return null;
      }
 
      const result = {
        src: photo.urls?.regular || photo.urls?.small,
        userName: photo.user?.name || 'Unsplash photographer',
        userUrl: photo.user?.links?.html || 'https://unsplash.com'
      };
 
      photoCache.set(cacheKey, result);
      return result;
    } catch (e) {
      return null;
    }
  }
 
  function createCarCard(car, imageUrl) {
    const card = document.createElement('article');
    card.className = 'car-card catalog-slide is-active';
    card.dataset.apiCar = 'true';
    card.dataset.category = car.category;
    card.dataset.make = car.make;
    card.dataset.year = String(car.year);
    card.dataset.price = String(car.price);
    card.innerHTML = `
      <div class="car-card__image">
        <span class="car-card__badge">${escapeHtml(getCategoryLabel(car.category))}</span>
        <button class="car-card__favorite" type="button" aria-label="Додати в обране">♡</button>
        <img src="${imageUrl}" alt="${escapeHtml(`${car.make} ${car.model}`)}">
      </div>
      <div class="car-card__body">
        <p class="car-card__eyebrow">${escapeHtml(car.make)} · ${escapeHtml(String(car.year))}</p>
        <h3 class="car-card__name">${escapeHtml(car.model)}</h3>
        <p class="car-card__price">${formatPrice(car.price)}</p>
        <ul class="car-card__meta">
          <li>${escapeHtml(car.engine)}</li>
          <li>${escapeHtml(car.transmission)}</li>
          <li>${escapeHtml(car.drive)}</li>
        </ul>
        <button class="car-card__details" type="button">Детальніше</button>
        <p class="car-card__photo-credit">Фото: заглушка</p>
      </div>
    `;
    return card;
  }
 
  function applyPhoto(card, car, photo, fallbackUrl) {
    const image = card.querySelector('img');
    const credit = card.querySelector('.car-card__photo-credit');
 
    if (image) {
      image.src = photo?.src || fallbackUrl;
      image.alt = `${car.make} ${car.model}`;
    }
 
    if (!credit) return;
 
    if (!photo) {
      credit.textContent = 'Фото: заглушка';
      return;
    }
 
    car.image = photo.src;
    const authorUrl = `${photo.userUrl}?utm_source=autodrive&utm_medium=referral`;
    credit.innerHTML = `Фото: <a href="${authorUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(photo.userName)}</a> / <a href="https://unsplash.com/?utm_source=autodrive&utm_medium=referral" target="_blank" rel="noopener noreferrer">Unsplash</a>`;
  }
 
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    })[character]);
  }
 
  function renderFilteredCars() {
    if (!catalogCars.length) return;
 
    const search = (searchInput?.value || '').trim().toLowerCase();
    const selectedMake = makeFilter?.value || 'all';
    const selectedYear = yearFilter?.value || 'all';
    const topMinPrice = Number(minPriceInput?.value || 0);
    const topMaxPrice = Number(maxPriceInput?.value || Number.MAX_SAFE_INTEGER);
    const sidebarMinPriceValue = Number(sidebarMinPrice?.value || sidebarPriceMin?.value || 0);
    const sidebarMaxPriceValue = Number(sidebarMaxPrice?.value || sidebarPriceMax?.value || Number.MAX_SAFE_INTEGER);
    const minPrice = Math.max(topMinPrice, sidebarMinPriceValue);
    const maxPrice = Math.min(topMaxPrice, sidebarMaxPriceValue);
    const minYear = Number(sidebarMinYear?.value || sidebarYearMin?.value || 2020);
    const maxYear = Number(sidebarMaxYear?.value || sidebarYearMax?.value || 2024);
    const minMileage = Number(sidebarMinMileage?.value || sidebarMileageMin?.value || 0);
    const maxMileage = Number(sidebarMaxMileage?.value || sidebarMileageMax?.value || Number.MAX_SAFE_INTEGER);
    const selectedBrands = getCheckedValues(sidebarBrandList);
    const selectedFuels = getCheckedValues(sidebarFuelList);
    const sort = sortSelect?.value || 'default';
 
    let filteredCars = catalogCars.filter(car => {
      const matchesCategory = activeCategory === 'all' || car.category === activeCategory;
      const matchesTopMake = selectedMake === 'all' || car.make === selectedMake;
      const matchesSidebarMake = !selectedBrands.length || selectedBrands.includes(car.make);
      const matchesYearSelect = selectedYear === 'all' || String(car.year) === selectedYear;
      const matchesYearRange = car.year >= minYear && car.year <= maxYear;
      const matchesSearch = !search || `${car.make} ${car.model}`.toLowerCase().includes(search);
      const matchesPrice = car.price >= minPrice && car.price <= maxPrice;
      const matchesFuel = !selectedFuels.length || selectedFuels.includes(car.fuel);
      const matchesMileage = car.mileage >= minMileage && car.mileage <= maxMileage;
      return matchesCategory && matchesTopMake && matchesSidebarMake && matchesYearSelect && matchesYearRange && matchesSearch && matchesPrice && matchesFuel && matchesMileage;
    });
 
    if (sort === 'priceAsc') filteredCars = filteredCars.sort((a, b) => a.price - b.price);
    if (sort === 'priceDesc') filteredCars = filteredCars.sort((a, b) => b.price - a.price);
    if (sort === 'yearDesc') filteredCars = filteredCars.sort((a, b) => b.year - a.year);
 
    grid.innerHTML = '';
    const fragment = document.createDocumentFragment();
    filteredCars.forEach(car => fragment.appendChild(createCarCard(car, car.image || fallbackImage)));
    grid.appendChild(fragment);
    status.textContent = filteredCars.length ? `Показано ${filteredCars.length} авто` : 'За цими фільтрами авто не знайдено.';
  }
 
  function hydrateFilterOptions(cars) {
    if (makeFilter) {
      const makesList = [...new Set(cars.map(car => car.make))].sort();
      makeFilter.innerHTML = '<option value="all">Усі марки</option>';
      makesList.forEach(make => makeFilter.appendChild(new Option(make, make)));
    }
 
    if (yearFilter) {
      const yearsList = [...new Set(cars.map(car => car.year))].sort((a, b) => b - a);
      yearFilter.innerHTML = '<option value="all">Усі роки</option>';
      yearsList.forEach(year => yearFilter.appendChild(new Option(year, year)));
    }
 
    if (sidebarBrandList) {
      const makesList = [...new Set(cars.map(car => car.make))].sort();
      sidebarBrandList.innerHTML = '';
      makesList.forEach(make => {
        const label = document.createElement('label');
        label.className = 'catalog-sidebar__check';
        label.dataset.brand = make;
        label.innerHTML = `<input type="checkbox" value="${escapeHtml(make)}"> ${escapeHtml(make)}`;
        sidebarBrandList.appendChild(label);
      });
    }
 
    const prices = cars.map(car => car.price);
    const carYears = cars.map(car => car.year);
    const mileages = cars.map(car => car.mileage);
    const minCarPrice = Math.min(...prices);
    const maxCarPrice = Math.max(...prices);
    const minCarYear = Math.min(...carYears);
    const maxCarYear = Math.max(...carYears);
    const minCarMileage = Math.min(...mileages);
    const maxCarMileage = Math.max(...mileages);
 
    [sidebarPriceMin, sidebarPriceMax].forEach(input => {
      if (!input) return;
      input.min = String(minCarPrice);
      input.max = String(maxCarPrice);
      input.step = '50000';
    });
    if (sidebarPriceMin) sidebarPriceMin.value = String(minCarPrice);
    if (sidebarPriceMax) sidebarPriceMax.value = String(maxCarPrice);
 
    [sidebarYearMin, sidebarYearMax, sidebarMinYear, sidebarMaxYear].forEach(input => {
      if (!input) return;
      input.min = String(minCarYear);
      input.max = String(maxCarYear);
    });
    if (sidebarYearMin) sidebarYearMin.value = String(minCarYear);
    if (sidebarYearMax) sidebarYearMax.value = String(maxCarYear);
 
    [sidebarMileageMin, sidebarMileageMax].forEach(input => {
      if (!input) return;
      input.min = String(minCarMileage);
      input.max = String(maxCarMileage);
      input.step = '5000';
    });
    if (sidebarMileageMin) sidebarMileageMin.value = String(minCarMileage);
    if (sidebarMileageMax) sidebarMileageMax.value = String(maxCarMileage);
  }
 
  function createFallbackCars(count) {
    const cars = [];
 
    for (let index = 0; index < count; index += 1) {
      const base = fallbackCars[index % fallbackCars.length];
      cars.push(enrichCar({
        make: base.make,
        model: index < fallbackCars.length ? base.model : `${base.model} ${Math.floor(index / fallbackCars.length) + 1}`,
        year: Math.max(2020, base.year - (index % 5)),
        category: base.category,
        image: base.image
      }, index));
    }
 
    return cars;
  }
 
  function enrichCar(car, index) {
    const make = car.make;
    const model = car.model;
    const category = car.category || getCategory(make, model, car.year, index);
    const price = getPrice(make, model, car.year, category, index);
    const fuel = getFuel(category, index);
    const mileage = getMileage(category, index);
 
    return {
      make,
      model,
      year: Number(car.year),
      category,
      price,
      fuel,
      mileage,
      image: car.image || getFallbackImage(index),
      engine: category === 'electric' ? 'Електро' : `${[1.6, 2.0, 2.2, 3.0][index % 4]} л`,
      transmission: index % 3 === 0 ? 'Автомат' : 'Робот',
      drive: index % 4 === 0 ? 'Повний' : 'Передній'
    };
  }
 
  function getFuel(category, index) {
    if (category === 'electric') return 'electric';
    return ['gasoline', 'diesel', 'hybrid'][index % 3];
  }
 
  function getMileage(category, index) {
    if (category === 'new') return index % 4 === 0 ? 1200 : 0;
    return 8000 + (index % 20) * 12000;
  }
 
  function getCategory(make, model, year, index) {
    const value = `${make} ${model}`.toLowerCase();
    if (value.includes('tesla') || value.includes('ioniq') || value.includes('ariya') || value.includes('ev') || value.includes('electric')) return 'electric';
    if (['BMW', 'Mercedes-Benz', 'Porsche', 'Lexus', 'Audi'].includes(make) && index % 2 === 0) return 'premium';
    if (Number(year) >= 2023) return 'new';
    return 'used';
  }
 
  function getPrice(make, model, year, category, index) {
    const premiumMakes = ['BMW', 'Mercedes-Benz', 'Porsche', 'Lexus', 'Audi'];
    let price = 850000 + (Number(year) - 2020) * 180000 + (index % 12) * 65000;
    if (premiumMakes.includes(make)) price += 650000;
    if (category === 'electric') price += 420000;
    if (category === 'premium') price += 520000;
    if (category === 'used') price -= 260000;
    return Math.max(450000, Math.round(price / 10000) * 10000);
  }
 
  function getFallbackImage(index) {
    return ['assets/images/audi6.jpg', 'assets/images/audi5.jpg', 'assets/images/audi4.jpg'][index % 3];
  }
 
  function getCategoryLabel(category) {
    return {
      all: 'Авто',
      new: 'Нове',
      used: 'З пробігом',
      premium: 'Преміум',
      electric: 'Електро'
    }[category] || 'Авто';
  }
 
  function formatPrice(price) {
    return `${new Intl.NumberFormat('uk-UA').format(price)} грн`;
  }
}