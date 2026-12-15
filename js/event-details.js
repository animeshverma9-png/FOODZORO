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

  // Sync visual Delivery Slot Quick-Pill Buttons with #deliveryTime select
  const slotQuickBtns = document.querySelectorAll('.slot-quick-btn');
  function syncSlotQuickButtons() {
    if (!deliveryTimeSelect || slotQuickBtns.length === 0) return;
    slotQuickBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-slot-value') === deliveryTimeSelect.value);
    });
  }
  slotQuickBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!deliveryTimeSelect) return;
      deliveryTimeSelect.value = btn.getAttribute('data-slot-value') || deliveryTimeSelect.value;
      syncSlotQuickButtons();
    });
  });
  syncSlotQuickButtons();
  if (vegGuestsInput && currentPackage.initialQty) {
    vegGuestsInput.value = Math.max(MIN_PLANS, parseInt(currentPackage.initialQty, 10) || MIN_PLANS);
  }

  // =======================================================
  // 4. ADD-ONS DROPDOWN & LIVE QUOTE CALCULATOR
  // =======================================================
  const addonsStepCard = document.getElementById('addonsStepCard');
  const addonsDropdownToggle = document.getElementById('addonsDropdownToggle');
  const addonsDropdownDone = document.getElementById('addonsDropdownDone');
  const addonsDropdownBadge = document.getElementById('addonsDropdownBadge');
  const addonsDropdownSub = document.getElementById('addonsDropdownSub');
  const addonsSelectedPreview = document.getElementById('addonsSelectedPreview');

  function setAddonsDropdownOpen(isOpen) {
    if (!addonsStepCard || !addonsDropdownToggle) return;
    addonsStepCard.classList.toggle('is-open', isOpen);
    addonsDropdownToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  addonsDropdownToggle?.addEventListener('click', () => {
    const isCurrentlyOpen = addonsStepCard?.classList.contains('is-open');
    setAddonsDropdownOpen(!isCurrentlyOpen);
  });

  addonsDropdownDone?.addEventListener('click', () => {
    setAddonsDropdownOpen(false);
  });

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

    if (addonsDropdownBadge) {
      if (selectedAddons.length > 0) {
        addonsDropdownBadge.textContent = `${selectedAddons.length} Selected (+₹${addonsPerPlan.toLocaleString('en-IN')})`;
        addonsDropdownBadge.classList.add('has-selection');
      } else {
        addonsDropdownBadge.textContent = '5 Options';
        addonsDropdownBadge.classList.remove('has-selection');
      }
    }

    if (addonsDropdownSub) {
      addonsDropdownSub.textContent = selectedAddons.length > 0
        ? `${selectedAddons.length} add-on${selectedAddons.length > 1 ? 's' : ''} added • Tap to edit`
        : 'Optional monthly add-ons • Tap to view options';
    }

    if (addonsSelectedPreview) {
      addonsSelectedPreview.classList.toggle('has-items', selectedAddons.length > 0);
      addonsSelectedPreview.innerHTML = selectedAddons
        .map((a) => `<span class="addons-preview-chip"><i class="fa-solid fa-check"></i> ${a.name} (+₹${a.price})</span>`)
        .join('');
    }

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
  // 5. QUANTITY STEPPER CONTROLS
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
  // 6. FORM SUBMISSION -> WHATSAPP QUOTE
  // =======================================================
  if (eventDetailsForm) {
    eventDetailsForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const formData = new FormData(eventDetailsForm);
      const customerName = (formData.get('customerName') || '').toString().trim();
      const customerPhone = (formData.get('customerPhone') || '').toString().trim();
      const sectorSociety = (formData.get('sectorSociety') || '').toString().trim();
      const landmark = (formData.get('landmark') || '').toString().trim();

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

*CUSTOMER DETAILS*
Customer Name: ${customerName}
Mobile Number: ${customerPhone}

*DELIVERY ADDRESS*
Sector / Society: ${sectorSociety}
Land Mark: ${landmark}

*DELIVERY SCHEDULE*
Start Date: ${startDate}
Delivery Slot: ${deliveryTime}

*PLAN DETAILS*
Selected Plan: ${currentPackage.name}
Meals & Validity: ${mealsCount} Meals/Package • ${validityDays} Days Validity
Base Price: Rs. ${baseUnitPrice.toLocaleString('en-IN')} ${cycleLabel}
Subscriptions: ${totalPlans} Plan(s)
Delivery Fee: Rs. 0 (Delivered on time, every day)

*PLAN HIGHLIGHTS*
${planItemsList}

*SELECTED ADD-ONS*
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
