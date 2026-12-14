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
  // 2. DELIVERY SLOT PILL SELECTION
  // =======================================================
  let selectedSlot = 'Slot 1: 7:30 PM - 8:15 PM (Early Dinner)';
  const slotButtons = document.querySelectorAll('.slot-pill-btn');

  slotButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      slotButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedSlot = btn.getAttribute('data-slot') || selectedSlot;
    });
  });

  // =======================================================
  // 3. DIRECT PACKAGE SELECTION -> FINAL QUOTE & ADD-ONS
  // =======================================================
  document.querySelectorAll('.poster-plan-card').forEach((card) => {
    const pkgId = card.getAttribute('data-package-id');
    const plan = DINNER_PLANS[pkgId];
    const chooseBtn = card.querySelector('.btn-choose-plan');

    if (!plan || !chooseBtn) return;

    chooseBtn.addEventListener('click', (e) => {
      e.preventDefault();

      const payload = {
        ...plan,
        deliverySlot: selectedSlot
      };

      localStorage.setItem('current_selected_package', JSON.stringify(payload));

      chooseBtn.innerHTML = '<span>Proceeding to Quote...</span> <i class="fa-solid fa-spinner fa-spin"></i>';
      chooseBtn.disabled = true;

      setTimeout(() => {
        window.location.href = 'event-details.html';
      }, 280);
    });
  });
});