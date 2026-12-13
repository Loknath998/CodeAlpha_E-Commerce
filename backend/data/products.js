const sampleProducts = [
  // Audio (3)
  {
    name: 'Wireless Noise-Canceling Headphones',
    description:
      'Over-ear studio-grade Bluetooth headphones featuring active noise cancellation, 35-hour battery life, plush memory-foam ear cushions, and USB-C fast charging.',
    price: 149.99,
    originalPrice: 199.99,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    stock: 25,
    category: 'Audio',
    badge: 'Sale',
    rating: 4.9,
    reviewCount: 312,
  },
  {
    name: 'True Wireless ANC Earbuds',
    description:
      'Pocket-sized wireless earbuds with adaptive transparency mode, spatial audio tuning, IPX5 sweat resistance, and a 28-hour wireless charging case.',
    price: 94.0,
    imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80',
    stock: 32,
    category: 'Audio',
    badge: 'New',
    rating: 4.7,
    reviewCount: 184,
  },
  {
    name: 'Portable Waterproof Bluetooth Speaker',
    description:
      '360-degree rich bass wireless speaker wrapped in woven acoustic fabric with IP67 dust/water protection and 18 hours of continuous playback.',
    price: 69.99,
    originalPrice: 89.99,
    imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80',
    stock: 28,
    category: 'Audio',
    badge: 'Sale',
    rating: 4.8,
    reviewCount: 229,
  },

  // Peripherals (3)
  {
    name: 'Minimalist Mechanical Keyboard',
    description:
      'Compact 75% hot-swappable mechanical keyboard with tactile brown switches, anodized aluminum frame, PBT keycaps, and dual wired/Bluetooth connectivity.',
    price: 119.0,
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
    stock: 18,
    category: 'Peripherals',
    badge: 'New',
    rating: 4.9,
    reviewCount: 245,
  },
  {
    name: 'Ergonomic Wireless Mouse',
    description:
      'Sculpted wireless mouse with precision 4000 DPI optical sensor, silent click switches, magnetic thumb rest, and multi-device pairing.',
    price: 59.5,
    imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=600&q=80',
    stock: 40,
    category: 'Peripherals',
    badge: null,
    rating: 4.6,
    reviewCount: 152,
  },
  {
    name: 'Studio Monitor Desk Speakers',
    description:
      'Compact dual bookshelf studio speakers with silk-dome tweeters, optical and USB-C inputs, and warm balanced acoustic clarity for creators.',
    price: 164.0,
    originalPrice: 195.0,
    imageUrl: 'https://images.unsplash.com/photo-1615750276502-8ca3e17eee1f?auto=format&fit=crop&w=600&q=80',
    stock: 14,
    category: 'Peripherals',
    badge: 'Sale',
    rating: 4.8,
    reviewCount: 97,
  },

  // Accessories (3)
  {
    name: '4K USB-C Smart Webcam',
    description:
      'Ultra-HD 4K webcam with auto-framing, low-light correction, dual noise-reducing microphones, and an integrated magnetic privacy shutter.',
    price: 89.0,
    imageUrl: 'https://images.unsplash.com/photo-1760348213920-d2a90ed705fd?auto=format&fit=crop&w=600&q=80',
    stock: 15,
    category: 'Accessories',
    badge: null,
    rating: 4.7,
    reviewCount: 118,
  },
  {
    name: 'Aluminum Laptop Stand',
    description:
      'Precision-machined aluminum riser that elevates your laptop by 6 inches for healthier posture, featuring open-air ventilation and non-slip silicone pads.',
    price: 44.99,
    imageUrl: 'https://images.unsplash.com/photo-1787366682095-88935935eaf4?auto=format&fit=crop&w=600&q=80',
    stock: 35,
    category: 'Accessories',
    badge: null,
    rating: 4.8,
    reviewCount: 204,
  },
  {
    name: '8-in-1 USB-C Pro Hub',
    description:
      'Braided aluminum USB-C hub with 4K 60Hz HDMI, 100W Power Delivery pass-through, Gigabit Ethernet, SD/TF card readers, and dual USB-A 3.2 ports.',
    price: 49.0,
    imageUrl: 'https://images.unsplash.com/photo-1760376789487-994070337c76?auto=format&fit=crop&w=600&q=80',
    stock: 42,
    category: 'Accessories',
    badge: 'New',
    rating: 4.6,
    reviewCount: 143,
  },

  // Lifestyle (3)
  {
    name: 'Insulated Stainless Tumbler',
    description:
      'Double-wall vacuum-insulated 20 oz tumbler crafted from 18/8 stainless steel. Keeps beverages cold for 24 hours or hot for 12 hours with a leak-resistant lid.',
    price: 29.99,
    imageUrl: 'https://images.unsplash.com/photo-1589365278144-c9e705f843ba?auto=format&fit=crop&w=600&q=80',
    stock: 60,
    category: 'Lifestyle',
    badge: null,
    rating: 4.8,
    reviewCount: 276,
  },
  {
    name: 'Architect LED Desk Lamp',
    description:
      'Flicker-free asymmetric desk lamp with stepless dimming, adjustable warm-to-daylight color temperature (2700K–6500K), and touch memory controls.',
    price: 64.0,
    originalPrice: 79.0,
    imageUrl: 'https://images.unsplash.com/photo-1580477667995-2b94f01c9516?auto=format&fit=crop&w=600&q=80',
    stock: 21,
    category: 'Lifestyle',
    badge: 'Sale',
    rating: 4.7,
    reviewCount: 131,
  },
  {
    name: 'Artisan Ceramic Coffee Mug',
    description:
      'Hand-glazed 12 oz matte stoneware mug with an ergonomic handle and heat-retaining base built for long coding and focus sessions.',
    price: 24.0,
    imageUrl: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=600&q=80',
    stock: 50,
    category: 'Lifestyle',
    badge: null,
    rating: 4.9,
    reviewCount: 89,
  },

  // Bags (3)
  {
    name: 'Everyday Tech Backpack',
    description:
      'Water-resistant minimalist commuter backpack with a padded 16-inch laptop compartment, hidden anti-theft pocket, and luggage pass-through strap.',
    price: 79.0,
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
    stock: 22,
    category: 'Bags',
    badge: null,
    rating: 4.8,
    reviewCount: 194,
  },
  {
    name: 'Crossbody Urban Sling Bag',
    description:
      'Weatherproof ballistic nylon sling pack featuring magnetic quick-release buckle, internal cable organizer, and microfiber-lined sunglasses sleeve.',
    price: 54.0,
    imageUrl: 'https://images.unsplash.com/photo-1620786514684-ff35b5aae55e?auto=format&fit=crop&w=600&q=80',
    stock: 30,
    category: 'Bags',
    badge: 'New',
    rating: 4.7,
    reviewCount: 112,
  },
  {
    name: 'Padded Commuter Laptop Brief',
    description:
      'Slim structured laptop bag with 360-degree impact cushioning, detachable shoulder strap, and quick-access front pocket for chargers and notebooks.',
    price: 68.0,
    originalPrice: 85.0,
    imageUrl: 'https://images.unsplash.com/photo-1632822468982-8e41b7af69c1?auto=format&fit=crop&w=600&q=80',
    stock: 19,
    category: 'Bags',
    badge: 'Sale',
    rating: 4.6,
    reviewCount: 74,
  },

  // Wearables (3)
  {
    name: 'Smart Fitness Watch',
    description:
      'AMOLED touchscreen smartwatch with continuous heart-rate monitoring, built-in GPS, sleep tracking, 5ATM water resistance, and 10-day battery life.',
    price: 179.0,
    originalPrice: 219.0,
    imageUrl: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=600&q=80',
    stock: 12,
    category: 'Wearables',
    badge: 'Sale',
    rating: 4.8,
    reviewCount: 263,
  },
  {
    name: 'Pulse Slim Activity Band',
    description:
      'Featherlight fitness tracker band with 14-day battery, automatic workout detection, blood-oxygen insights, and call/message vibration alerts.',
    price: 49.99,
    imageUrl: 'https://images.unsplash.com/photo-1576243345690-4e4b79b63288?auto=format&fit=crop&w=600&q=80',
    stock: 34,
    category: 'Wearables',
    badge: null,
    rating: 4.5,
    reviewCount: 168,
  },
  {
    name: 'Aero Sport Chrono Band',
    description:
      'Breathable fluoroelastomer wearable tracker designed for runners and cyclists with high-contrast outdoor OLED display and pace coaching.',
    price: 89.0,
    imageUrl: 'https://images.unsplash.com/photo-1532288922150-c04819be02b4?auto=format&fit=crop&w=600&q=80',
    stock: 16,
    category: 'Wearables',
    badge: 'New',
    rating: 4.7,
    reviewCount: 91,
  },

  // Gaming (3)
  {
    name: 'Pro Wireless Game Controller',
    description:
      'Low-latency Bluetooth & 2.4GHz wireless gamepad with Hall-effect analog sticks, textured micro-grip triggers, and 30-hour rechargeable battery.',
    price: 69.0,
    imageUrl: 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=600&q=80',
    stock: 27,
    category: 'Gaming',
    badge: 'New',
    rating: 4.9,
    reviewCount: 287,
  },
  {
    name: 'Dual-Mode Console Gamepad',
    description:
      'Precision-balanced wireless controller with programmable rear paddles, responsive haptic feedback, and instant PC/console profile switching.',
    price: 58.0,
    originalPrice: 74.0,
    imageUrl: 'https://images.unsplash.com/photo-1606318801954-d46d46d3360a?auto=format&fit=crop&w=600&q=80',
    stock: 20,
    category: 'Gaming',
    badge: 'Sale',
    rating: 4.7,
    reviewCount: 139,
  },
  {
    name: 'RGB Mechanical Gaming Rig Bundle',
    description:
      'Tournament-ready backlit gaming peripheral combo featuring anti-ghosting tactile switches, braided cable, and wide micro-weave control surface.',
    price: 134.0,
    imageUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80',
    stock: 11,
    category: 'Gaming',
    badge: null,
    rating: 4.8,
    reviewCount: 175,
  },

  // Smart Home (3)
  {
    name: 'Voice Smart Home Speaker',
    description:
      'Compact smart assistant speaker with far-field microphone array, room-filling acoustic driver, and effortless Matter/Wi-Fi smart device control.',
    price: 59.0,
    originalPrice: 79.0,
    imageUrl: 'https://images.unsplash.com/photo-1594917410061-764dd057717a?auto=format&fit=crop&w=600&q=80',
    stock: 29,
    category: 'Smart Home',
    badge: 'Sale',
    rating: 4.6,
    reviewCount: 215,
  },
  {
    name: 'Smart Wi-Fi Ambient Light Bulb',
    description:
      '16-million-color smart LED bulb with sunrise automation, voice assistant integration, and energy-saving 9W 800-lumen output (no hub required).',
    price: 22.99,
    imageUrl: 'https://images.unsplash.com/photo-1736488517606-ff7b014c07a6?auto=format&fit=crop&w=600&q=80',
    stock: 55,
    category: 'Smart Home',
    badge: 'New',
    rating: 4.7,
    reviewCount: 148,
  },
  {
    name: 'Connected Desk Hub & Speaker Dock',
    description:
      'Minimalist smart desk hub combining wireless audio, automated room routines, and crisp multi-device charging in one compact footprint.',
    price: 109.0,
    imageUrl: 'https://images.unsplash.com/photo-1611734828917-718f25babb2b?auto=format&fit=crop&w=600&q=80',
    stock: 17,
    category: 'Smart Home',
    badge: null,
    rating: 4.8,
    reviewCount: 83,
  },
];

module.exports = sampleProducts;
