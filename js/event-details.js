document.addEventListener('DOMContentLoaded', () => {
  // 1. DOM Elements
  const savedPackageRaw = localStorage.getItem('current_selected_package');
  const displayRibbonBadge = document.getElementById('displayRibbonBadge');
  const displayPackageName = document.getElementById('displayPackageName');
  const displayRibbonPrice = document.getElementById('displayRibbonPrice');
  const billSummaryPackage = document.getElementById('billSummaryPackage');
  const billSummaryValidity = document.getElementById('billSummaryValidity');
  const billTaxNote = document.getElementById('billTaxNote');
  const billBasePrice = document.getElementById('billBasePrice');
  const billAddonsTotal = document.getElementById('billAddonsTotal');
  const summaryAddonsList = document.getElementById('summaryAddonsList');
  const billTotalPrice = document.getElementById('billTotalPrice');
  const billPinStatus = document.getElementById('billPinStatus');
  const vegGuestsInput = document.getElementById('vegGuests');
  const totalGuestCount = document.getElementById('totalGuestCount');
  const deliveryTimeSelect = document.getElementById('deliveryTime');
  const eventDetailsForm = document.getElementById('eventDetailsForm');
  const eventDateInput = document.getElementById('eventDate');

  const MIN_PLANS = 1;

  // 2. Prevent past dates
  if (eventDateInput) {
    const today = new Date().toISOString().split('T')[0];
    eventDateInput.setAttribute('min', today);
    if (!eventDateInput.value) {
      eventDateInput.value = today;
    }
  }

  // 3. Default Fallback Plan (Zoro Flex with Flat ₹500 OFF)
  let currentPackage = {
    id: 'zoro-flex',
    name: 'Zoro Flex (26 Meals • 40 Days)',
    badge: 'MOST POPULAR • FLAT ₹500 OFF',
    price: 2799,
    billingCycle: '/ 40 Days',
    validityDays: 40,
    mealsCount: 26,
    deliverySlot: 'Slot 1: 7:30 PM - 8:15 PM (Early Dinner)',
    initialQty: 1,
    isVeg: true,
    items: [
      '26 Meals Included • 40 Days Validity',
      'Full Comfort Combo: Both Sabzi AND Dal Daily',
      '1 Dry Sabzi + 1 Rich Dal',
      '4 Butter Chapatis + Steamed Rice',
      'Fresh Kuchumber Salad Included'
    ]
  };

  if (savedPackageRaw) {
    try {
      const parsed = JSON.parse(savedPackageRaw);
      if (parsed && parsed.name) {
        currentPackage = { ...currentPackage, ...parsed };
      }
    } catch (err) {
      console.error('Error parsing selected package:', err);
    }
  }

  // Populate UI from selected package
  const validityDays = Number(currentPackage.validityDays) || (currentPackage.id === 'zoro-saver' ? 30 : 40);
  const mealsCount = Number(currentPackage.mealsCount) || 26;
  const cycleLabel = currentPackage.billingCycle || `/ ${validityDays} Days`;

  if (displayRibbonBadge) {
    displayRibbonBadge.innerHTML = `<i class="fa-solid fa-fire"></i> ${currentPackage.badge || 'SELECTED DINNER PLAN'}`;
  }
  if (displayPackageName) displayPackageName.textContent = currentPackage.name;
  if (displayRibbonPrice) {
    displayRibbonPrice.textContent = `₹${Number(currentPackage.price).toLocaleString('en-IN')} ${cycleLabel}`;
  }
  if (billSummaryPackage) billSummaryPackage.textContent = currentPackage.name;
  if (billSummaryValidity) {
    billSummaryValidity.textContent = `${mealsCount} Meals • ${validityDays} Days Validity`;
  }
  if (billTaxNote) {
    billTaxNote.textContent = `${mealsCount} meals per package • ${validityDays} days validity`;
  }
  if (billBasePrice) {
    billBasePrice.textContent = `₹${Number(currentPackage.price).toLocaleString('en-IN')} ${cycleLabel}`;
  }
  if (deliveryTimeSelect && currentPackage.deliverySlot) {
    deliveryTimeSelect.value = currentPackage.deliverySlot;
  }
  if (vegGuestsInput && currentPackage.initialQty) {
    vegGuestsInput.value = Math.max(MIN_PLANS, parseInt(currentPackage.initialQty, 10) || MIN_PLANS);
  }

  // =======================================================
  // 4. INTERACTIVE LOCATION PICKER & GOOGLE MAPS LINK ENGINE
  // =======================================================
  let pinnedLat = 28.474400; // Greater Noida default center
  let pinnedLng = 77.504000;

  const coordsDisplayText = document.getElementById('coordsDisplayText');
  const googleMapsPreviewLink = document.getElementById('googleMapsPreviewLink');
  const mapCoordsLinkInput = document.getElementById('mapCoordsLink');
  const mapStatusNote = document.getElementById('mapStatusNote');
  const btnLocateMe = document.getElementById('btnLocateMe');
  const mapSearchInput = document.getElementById('mapSearchInput');
  const btnMapSearch = document.getElementById('btnMapSearch');
  const eventSectorInput = document.getElementById('eventSector');

  function updateCoordinates(lat, lng, statusMessage) {
    pinnedLat = Number(lat).toFixed(6);
    pinnedLng = Number(lng).toFixed(6);

    const gmapsUrl = `https://www.google.com/maps?q=${pinnedLat},${pinnedLng}`;

    if (coordsDisplayText) {
      coordsDisplayText.textContent = `${pinnedLat}, ${pinnedLng}`;
    }
    if (googleMapsPreviewLink) {
      googleMapsPreviewLink.href = gmapsUrl;
    }
    if (mapCoordsLinkInput) {
      mapCoordsLinkInput.value = gmapsUrl;
    }
    if (billPinStatus) {
      billPinStatus.textContent = 'Pinned';
    }
    if (statusMessage && mapStatusNote) {
      mapStatusNote.innerHTML = `<i class="fa-solid fa-circle-check" style="color:#16A34A;"></i> ${statusMessage}`;
    }
  }

  // Initialize Leaflet Map
  const mapContainer = document.getElementById('googleMapPicker');
  let mapInstance = null;
  let pinMarker = null;

  if (mapContainer && typeof L !== 'undefined') {
    mapInstance = L.map('googleMapPicker').setView([pinnedLat, pinnedLng], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(mapInstance);

    pinMarker = L.marker([pinnedLat, pinnedLng], { draggable: true }).addTo(mapInstance);
    pinMarker.bindPopup('<strong>FOODZORO Delivery Pin</strong><br>Drag me to your gate!').openPopup();

    // Drag pin event
    pinMarker.on('dragend', () => {
      const pos = pinMarker.getLatLng();
      updateCoordinates(pos.lat, pos.lng, 'Pin updated! Google Maps link ready.');
    });

    // Click anywhere on map to drop pin
    mapInstance.on('click', (e) => {
      pinMarker.setLatLng(e.latlng);
      updateCoordinates(e.latlng.lat, e.latlng.lng, 'Location pinned! Google Maps link updated.');
    });

    // Fix partial tile rendering on mobile/grid load
    setTimeout(() => {
      mapInstance.invalidateSize();
    }, 300);
  }

  // Search Sector / Society on Map
  async function searchLocationOnMap() {
    const queryRaw = (mapSearchInput?.value || eventSectorInput?.value || '').trim();
    if (!queryRaw) {
      if (mapStatusNote) {
        mapStatusNote.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Enter a Sector, Society, or Landmark to search.';
      }
      return;
    }

    if (btnMapSearch) {
      btnMapSearch.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
      btnMapSearch.disabled = true;
    }

    try {
      const searchQuery = encodeURIComponent(`${queryRaw}, Greater Noida, Uttar Pradesh, India`);
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${searchQuery}`);
      const results = await response.json();

      if (results && results.length > 0) {
        const hit = results[0];
        const lat = parseFloat(hit.lat);
        const lon = parseFloat(hit.lon);

        if (mapInstance && pinMarker) {
          mapInstance.setView([lat, lon], 16);
          pinMarker.setLatLng([lat, lon]);
        }
        updateCoordinates(lat, lon, `Found: ${hit.display_name.split(',').slice(0, 2).join(', ')}`);
      } else if (mapStatusNote) {
        mapStatusNote.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Exact match not found—tap directly on the map to drop your pin.';
      }
    } catch (err) {
      if (mapStatusNote) {
        mapStatusNote.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Search unavailable—tap directly on the map to drop your pin.';
      }
    } finally {
      if (btnMapSearch) {
        btnMapSearch.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i> Find';
        btnMapSearch.disabled = false;
      }
    }
  }

  btnMapSearch?.addEventListener('click', searchLocationOnMap);
  mapSearchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchLocationOnMap();
    }
  });

  // Auto-sync Sector input into Map search bar if search bar is empty
  eventSectorInput?.addEventListener('blur', () => {
    if (mapSearchInput && !mapSearchInput.value.trim() && eventSectorInput.value.trim()) {
      mapSearchInput.value = eventSectorInput.value.trim();
    }
  });

  // Use Current GPS Location
  btnLocateMe?.addEventListener('click', () => {
    if (!navigator.geolocation) {
      if (mapStatusNote) {
        mapStatusNote.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> GPS not supported—tap directly on the map to drop your pin.';
      }
      return;
    }

    btnLocateMe.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Locating...</span>';
    btnLocateMe.disabled = true;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        if (mapInstance && pinMarker) {
          mapInstance.setView([lat, lng], 17);
          pinMarker.setLatLng([lat, lng]);
        }
        updateCoordinates(lat, lng, 'GPS location locked! Google Maps link ready.');
        btnLocateMe.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> <span>Use My GPS</span>';
        btnLocateMe.disabled = false;
      },
      () => {
        if (mapStatusNote) {
          mapStatusNote.innerHTML = '<i class="fa-solid fa-circle-info"></i> GPS permission blocked by browser—search your society above or drag the pin on the map.';
        }
        btnLocateMe.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> <span>Use My GPS</span>';
        btnLocateMe.disabled = false;
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  });

  // =======================================================
  // 5. ADD-ONS STATE & LIVE QUOTE CALCULATOR
  // =======================================================
  function getSelectedAddons() {
    const selected = [];
    document.querySelectorAll('.addon-checkbox').forEach((chk) => {
      const card = chk.closest('.addon-option-card');
      if (card) card.classList.toggle('selected', chk.checked);

      if (chk.checked) {
        selected.push({
          name: chk.getAttribute('data-addon-name'),
          price: Number(chk.getAttribute('data-addon-price')) || 0
        });
      }
    });
    return selected;
  }

  function updateFinalQuote() {
    let count = parseInt(vegGuestsInput ? vegGuestsInput.value : `${MIN_PLANS}`, 10) || MIN_PLANS;
    if (count < MIN_PLANS) {
      count = MIN_PLANS;
      if (vegGuestsInput) vegGuestsInput.value = MIN_PLANS;
    }

    if (totalGuestCount) {
      totalGuestCount.textContent = `${count} Plan${count > 1 ? 's' : ''}`;
    }

    const baseUnitPrice = Number(currentPackage.price) || 2799;
    const selectedAddons = getSelectedAddons();
    const addonsPerPlan = selectedAddons.reduce((sum, item) => sum + item.price, 0);
    const totalAddonsAmount = addonsPerPlan * count;
    const grandTotal = (baseUnitPrice + addonsPerPlan) * count;

    if (billAddonsTotal) {
      billAddonsTotal.textContent = totalAddonsAmount > 0
        ? `+₹${totalAddonsAmount.toLocaleString('en-IN')}`
        : '₹0';
    }

    if (summaryAddonsList) {
      summaryAddonsList.innerHTML = selectedAddons
        .map(a => `<span class="summary-addon-chip">+ ${a.name} (₹${a.price})</span>`)
        .join('');
    }

    if (billTotalPrice) {
      billTotalPrice.textContent = `₹${grandTotal.toLocaleString('en-IN')}`;
    }
  }

  document.querySelectorAll('.addon-checkbox').forEach((chk) => {
    chk.addEventListener('change', updateFinalQuote);
  });

  // =======================================================
  // 6. QUANTITY STEPPER CONTROLS
  // =======================================================
  document.querySelectorAll('.btn-step').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (!input) return;

      let currentVal = parseInt(input.value || `${MIN_PLANS}`, 10);
      const min = parseInt(input.getAttribute('min') || `${MIN_PLANS}`, 10);
      const max = parseInt(input.getAttribute('max') || '50', 10);

      if (btn.classList.contains('inc') && currentVal < max) {
        input.value = currentVal + 1;
      } else if (btn.classList.contains('dec')) {
        input.value = Math.max(min, currentVal - 1);
      }

      updateFinalQuote();
    });
  });

  if (vegGuestsInput) {
    vegGuestsInput.addEventListener('input', updateFinalQuote);
    vegGuestsInput.addEventListener('change', updateFinalQuote);
  }

  updateFinalQuote();

  // =======================================================
  // 7. FORM SUBMISSION -> WHATSAPP QUOTE WITH GOOGLE MAPS LINK
  // =======================================================
  if (eventDetailsForm) {
    eventDetailsForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const formData = new FormData(eventDetailsForm);
      const customerName = (formData.get('customerName') || '').toString().trim();
      const customerPhone = (formData.get('customerPhone') || '').toString().trim();
      const sectorSociety = (formData.get('sectorSociety') || '').toString().trim();
      const landmark = (formData.get('landmark') || '').toString().trim();
      const googleMapsLink = mapCoordsLinkInput?.value || `https://www.google.com/maps?q=${pinnedLat},${pinnedLng}`;

      const startDate = formData.get('eventDate');
      const deliveryTime = formData.get('deliveryTime');
      const totalPlans = Math.max(MIN_PLANS, parseInt(vegGuestsInput ? vegGuestsInput.value : `${MIN_PLANS}`, 10) || MIN_PLANS);

      const baseUnitPrice = Number(currentPackage.price) || 2799;
      const selectedAddons = getSelectedAddons();
      const addonsPerPlan = selectedAddons.reduce((sum, item) => sum + item.price, 0);
      const grandTotal = (baseUnitPrice + addonsPerPlan) * totalPlans;

      const planItemsList = (currentPackage.items && currentPackage.items.length > 0)
        ? currentPackage.items.map(item => `- ${item}`).join('\n')
        : '- Standard Monthly Dinner Plan';

      const addonsReceiptSection = selectedAddons.length > 0
        ? selectedAddons.map(a => `- ${a.name} (+Rs. ${a.price}/mo)`).join('\n')
        : '- None';

      const message =
`*FOODZORO — DINNER PLAN QUOTE*
----------------------------------------

[CUSTOMER DETAILS]
Customer Name: ${customerName}
Mobile Number: ${customerPhone}

[DELIVERY ADDRESS & GOOGLE MAPS]
Sector / Society: ${sectorSociety}
Land Mark: ${landmark}
Google Maps Location: ${googleMapsLink}

[DELIVERY SCHEDULE]
Start Date: ${startDate}
Delivery Slot: ${deliveryTime}

[PLAN DETAILS]
Selected Plan: ${currentPackage.name}
Meals & Validity: ${mealsCount} Meals/Package • ${validityDays} Days Validity
Base Price: Rs. ${baseUnitPrice.toLocaleString('en-IN')} ${cycleLabel}
Subscriptions: ${totalPlans} Plan(s)
Delivery Fee: Rs. 0 (Delivered on time, every day)

[PLAN HIGHLIGHTS]
${planItemsList}

[SELECTED ADD-ONS]
${addonsReceiptSection}

----------------------------------------
*FINAL QUOTE TOTAL: Rs. ${grandTotal.toLocaleString('en-IN')} ${cycleLabel}*
_14-Day Zero-Repeat Guarantee | 100% Pure Veg_`;

      const encodedMessage = encodeURIComponent(message);
      const zoroWhatsAppNumber = '919810788986';

      const submitBtn = document.querySelector('.btn-customize-menu');
      if (submitBtn) {
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Opening WhatsApp...</span>';
        submitBtn.disabled = true;
      }

      setTimeout(() => {
        window.location.href = `https://wa.me/${zoroWhatsAppNumber}?text=${encodedMessage}`;
        if (submitBtn) {
          setTimeout(() => {
            submitBtn.innerHTML = '<span>Confirm Quote on WhatsApp</span> <i class="fa-brands fa-whatsapp"></i>';
            submitBtn.disabled = false;
          }, 1200);
        }
      }, 350);
    });
  }
});