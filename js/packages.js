document.addEventListener('DOMContentLoaded', () => {
  // =======================================================
  // 1. DINNER PLAN PACKAGES DATABASE
  // =======================================================
  const DINNER_PLANS = {
    'zoro-saver': {
      id: 'zoro-saver',
      name: 'Zoro Saver (26 Meals • 30 Days)',
      badge: 'THE BUDGET HERO',
      price: 2199,
      billingCycle: '/ 30 Days',
      validityDays: 30,
      mealsCount: 26,
      idealFor: 'Students & Solo Dinner Seekers',
      initialQty: 1,
      isVeg: true,
      items: [
        '26 Meals Included • 30 Days Validity',
        'Odd Days: Roti + Sabzi | Even Days: Dal + Rice',
        '1 Main Dish Daily (Sabzi OR Dal)',
        '4 Whole-Wheat Rotis OR Steamed Rice',
        'Zero-Compromise Homestyle Taste'
      ]
    },
    'zoro-flex': {
      id: 'zoro-flex',
      name: 'Zoro Flex (26 Meals • 40 Days)',
      badge: 'MOST POPULAR • FLAT ₹500 OFF',
      price: 2799,
      originalPrice: 3299,
      discountAmount: 500,
      billingCycle: '/ 40 Days',
      validityDays: 40,
      mealsCount: 26,
      idealFor: 'Professionals & Families',
      initialQty: 1,
      isVeg: true,
      items: [
        '26 Meals Included • 40 Days Validity',
        'Full Comfort Combo: Both Sabzi AND Dal Daily',
        '1 Dry Sabzi + 1 Rich Dal',
        '4 Butter Chapatis + Steamed Rice',
        'Fresh Kuchumber Salad Included'
      ]
    },
    'zoro-fuel': {
      id: 'zoro-fuel',
      name: 'Zoro Fuel (26 Meals • 40 Days)',
      badge: 'HIGH-PROTEIN • ENERGY PACK',
      price: 4199,
      billingCycle: '/ 40 Days',
      validityDays: 40,
      mealsCount: 26,
      idealFor: 'Gym-Goers & Active Lifestyles',
      initialQty: 1,
      isVeg: true,
      items: [
        '26 Meals Included • 40 Days Validity',
        'Odd Days: Dal + Paneer Sabzi | Even Days: Dal + Soya, Paneer & Broccoli',
        '1 Rich Dal + 1 Alternating Protein Sabzi Daily',
        '5 Ghee Chapatis + Jeera Rice',
        'Daily High-Protein Sprouts Included'
      ]
    }
  };

  // =======================================================
  // 2. STEP 1 (PACKAGE) + STEP 2 (SLOT) + STEP 3 (GET QUOTE)
  // =======================================================
  let selectedPackageId = 'zoro-flex';
  let selectedSlot = 'Slot 1: 7:30 PM - 8:15 PM (Early Dinner)';

  const planCards = document.querySelectorAll('.poster-plan-card');
  const slotButtons = document.querySelectorAll('.slot-pill-btn');
  const deliverySlotSection = document.getElementById('deliverySlotSection');
  const selectedPlanRecap = document.getElementById('selectedPlanRecap');
  const selectedSlotRecap = document.getElementById('selectedSlotRecap');
  const btnGetQuote = document.getElementById('btnPackagesGetQuote');

  const SHORT_LABELS = {
    'zoro-saver': 'Zoro Saver',
    'zoro-flex': 'Zoro Flex',
    'zoro-fuel': 'Zoro Fuel'
  };

  function renderSelectedState() {
    const plan = DINNER_PLANS[selectedPackageId] || DINNER_PLANS['zoro-flex'];

    planCards.forEach((card) => {
      const cardId = card.getAttribute('data-package-id');
      const isSelected = cardId === selectedPackageId;
      card.classList.toggle('is-selected-plan', isSelected);

      const btn = card.querySelector('.btn-choose-plan');
      if (btn) {
        const label = SHORT_LABELS[cardId] || 'Plan';
        btn.innerHTML = isSelected
          ? `<i class="fa-solid fa-circle-check"></i> <span>Selected: ${label}</span>`
          : `<span>Select ${label}</span> <i class="fa-solid fa-arrow-right"></i>`;
      }
    });

    if (selectedPlanRecap && plan) {
      selectedPlanRecap.textContent = `${SHORT_LABELS[selectedPackageId]} (₹${Number(plan.price).toLocaleString('en-IN')} ${plan.billingCycle})`;
    }
    if (selectedSlotRecap) {
      selectedSlotRecap.textContent = selectedSlot;
    }
  }

  // Step 1: Select Package -> highlight & guide smoothly to Step 2
  planCards.forEach((card) => {
    const pkgId = card.getAttribute('data-package-id');
    const chooseBtn = card.querySelector('.btn-choose-plan');
    if (!pkgId || !DINNER_PLANS[pkgId] || !chooseBtn) return;

    chooseBtn.addEventListener('click', (e) => {
      e.preventDefault();
      selectedPackageId = pkgId;
      renderSelectedState();

      if (deliverySlotSection) {
        deliverySlotSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  // Step 2: Delivery Slot Pill Selection
  slotButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      slotButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedSlot = btn.getAttribute('data-slot') || selectedSlot;
      renderSelectedState();
    });
  });

  // Step 3: Get Quote Button at End of Packages Page -> Final Quote Page
  if (btnGetQuote) {
    btnGetQuote.addEventListener('click', (e) => {
      e.preventDefault();
      const chosenPlan = DINNER_PLANS[selectedPackageId] || DINNER_PLANS['zoro-flex'];
      const payload = {
        ...chosenPlan,
        deliverySlot: selectedSlot
      };

      localStorage.setItem('current_selected_package', JSON.stringify(payload));

      btnGetQuote.innerHTML = '<span>Opening Quote...</span> <i class="fa-solid fa-spinner fa-spin"></i>';
      btnGetQuote.disabled = true;

      setTimeout(() => {
        window.location.href = 'event-details.html';
      }, 280);
    });
  }

  renderSelectedState();
});