<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class ProductSeeder extends Seeder
{
    /**
     * Six products per category, keyed by category slug.
     * Names are generic or use clearly fictional brands; no real trademarks,
     * certifications, medical claims, SKUs, variants or ratings are invented.
     */
    private const PRODUCTS = [
        'electronics' => [
            [
                'slug' => 'wireless-bluetooth-earbuds',
                'name' => 'Wireless Bluetooth Earbuds',
                'short' => 'NovaEdge in-ear earbuds with a comfortable fit and dependable wireless audio for commuting and desk use.',
                'features' => [
                    'Bluetooth 5.3 pairing with touch controls for calls and music',
                    'Up to 6 hours per charge and about 24 hours with the pocket case',
                    'Three ear-tip sizes and a splash-resistant housing',
                ],
                'price' => 2490,
                'discount_price' => 1990,
                'stock' => 18,
            ],
            [
                'slug' => '20000mah-power-bank',
                'name' => '20000mAh Power Bank',
                'short' => 'A high-capacity NovaEdge power bank for keeping phones and accessories charged through a long day out.',
                'features' => [
                    '20000mAh battery with USB-C and USB-A outputs',
                    'Charges two devices at once with an 18W fast-output port',
                    'Digital charge indicator and built-in short-circuit protection',
                ],
                'price' => 3290,
                'discount_price' => 2790,
                'stock' => 25,
            ],
            [
                'slug' => 'smart-fitness-band',
                'name' => 'Smart Fitness Band',
                'short' => 'A lightweight activity band from NovaEdge for tracking daily steps, sleep and workouts without a bulky watch.',
                'features' => [
                    'Step, distance, calorie and sleep tracking',
                    'Up to 7 days of use between charges',
                    'Slim interchangeable strap and a sunlight-readable display',
                ],
                'price' => 2190,
                'discount_price' => null,
                'stock' => 30,
            ],
            [
                'slug' => 'portable-bluetooth-speaker',
                'name' => 'Portable Bluetooth Speaker',
                'short' => 'A compact NovaEdge speaker that brings clear, room-filling sound to picnics, study sessions and small gatherings.',
                'features' => [
                    'Bluetooth 5.2 pairing with a 10 m practical range',
                    'Around 8 hours of playback at moderate volume',
                    'Splash-resistant body with a built-in carry strap',
                ],
                'price' => 3890,
                'discount_price' => 3290,
                'stock' => 12,
            ],
            [
                'slug' => '65w-usb-c-fast-charger',
                'name' => '65W USB-C Fast Charger',
                'short' => 'A single-port NovaEdge wall charger that powers laptops, tablets and phones from one compact adapter.',
                'features' => [
                    '65W USB-C Power Delivery output',
                    'Foldable plug pins for travel and desk use',
                    'Built-in temperature, over-current and over-voltage protection',
                ],
                'price' => 1850,
                'discount_price' => null,
                'stock' => 40,
            ],
            [
                'slug' => 'wireless-mouse',
                'name' => 'Wireless Mouse',
                'short' => 'A comfortable NovaEdge wireless mouse that keeps a desk tidy while giving precise cursor control for work and study.',
                'features' => [
                    '2.4 GHz wireless connection with a USB receiver',
                    'Six buttons including a clickable scroll wheel',
                    'Up to 12 months of battery life with an auto-sleep mode',
                ],
                'price' => 1290,
                'discount_price' => null,
                'stock' => 35,
            ],
        ],
        'home-kitchen' => [
            [
                'slug' => 'non-stick-frying-pan',
                'name' => 'Non-Stick Frying Pan',
                'short' => 'An Aurora Home everyday frying pan for eggs, stir-fries and quick weeknight meals with easy cleanup.',
                'features' => [
                    '24 cm aluminium pan with a non-stick coating',
                    'Heat-resistant handle with a hanging hole',
                    'Suitable for gas, electric and ceramic hob surfaces',
                ],
                'price' => 1650,
                'discount_price' => null,
                'stock' => 22,
            ],
            [
                'slug' => 'electric-kettle-1-8l',
                'name' => 'Electric Kettle 1.8L',
                'short' => 'A fast-boiling Aurora Home kettle sized for tea, coffee and cooking water for a small household.',
                'features' => [
                    '1.8 L capacity with a visible water-level window',
                    'Auto shut-off and boil-dry protection',
                    'Concealed heating element for easier wiping clean',
                ],
                'price' => 2790,
                'discount_price' => 2390,
                'stock' => 16,
            ],
            [
                'slug' => 'stainless-steel-water-bottle',
                'name' => 'Stainless Steel Water Bottle',
                'short' => 'A simple Aurora Home reusable bottle for water at the desk, gym or on the bus.',
                'features' => [
                    '750 ml stainless-steel body',
                    'Leak-resistant screw cap with a wide drinking opening',
                    'Brushed finish that resists everyday scratches',
                ],
                'price' => 890,
                'discount_price' => null,
                'stock' => 50,
            ],
            [
                'slug' => 'glass-food-storage-set',
                'name' => 'Glass Food Storage Set',
                'short' => 'A three-container Aurora Home set for packing leftovers and lunches without plastic odours.',
                'features' => [
                    'Three borosilicate glass containers in mixed sizes',
                    'Snap-on lids with silicone seals',
                    'Stackable design for fridge and pantry shelves',
                ],
                'price' => 2190,
                'discount_price' => 1890,
                'stock' => 14,
            ],
            [
                'slug' => 'cotton-bedsheet-set',
                'name' => 'Cotton Bedsheet Set',
                'short' => 'A breathable Aurora Home cotton sheet set that gives a bedroom a clean, simple look.',
                'features' => [
                    'Includes one double bedsheet and two pillowcases',
                    'Plain-weave cotton with a soft hand feel',
                    'Machine washable with a colourfast printed border',
                ],
                'price' => 2450,
                'discount_price' => 1990,
                'stock' => 8,
            ],
            [
                'slug' => 'hand-blender',
                'name' => 'Hand Blender',
                'short' => 'An Aurora Home stick blender for soups, smoothies and sauces straight in the pot or jug.',
                'features' => [
                    '300W motor with a two-speed control',
                    'Detachable stainless-steel blending shaft',
                    'Includes a small chopping bowl and whisk attachment',
                ],
                'price' => 3490,
                'discount_price' => null,
                'stock' => 10,
            ],
        ],
        'beauty-personal-care' => [
            [
                'slug' => 'vitamin-c-face-serum',
                'name' => 'Vitamin C Face Serum',
                'short' => 'A lightweight Botanica daily serum that leaves skin feeling fresh and hydrated under moisturiser or sunscreen.',
                'features' => [
                    '30 ml bottle with a vitamin C derivative and glycerin',
                    'Lightweight, fast-absorbing texture for morning routines',
                    'Fragrance-free formula in an amber glass bottle',
                ],
                'price' => 1290,
                'discount_price' => 1090,
                'stock' => 28,
            ],
            [
                'slug' => 'sunscreen-spf-50',
                'name' => 'Sunscreen SPF 50',
                'short' => 'A Botanica broad-spectrum daily sunscreen that layers easily under makeup for ordinary outdoor exposure.',
                'features' => [
                    'SPF 50 broad-spectrum UVA/UVB protection',
                    '50 ml lotion with a non-greasy finish',
                    'Reapply as needed, especially after swimming or sweating',
                ],
                'price' => 990,
                'discount_price' => null,
                'stock' => 45,
            ],
            [
                'slug' => 'herbal-shampoo',
                'name' => 'Herbal Shampoo',
                'short' => 'A gentle Botanica shampoo with herbal extracts for regular washing and a clean, comfortable scalp feel.',
                'features' => [
                    '250 ml bottle for everyday use',
                    'Mild cleansing base with glycerin and plant extracts',
                    'Sulphate-free formula suitable for colour-treated hair',
                ],
                'price' => 650,
                'discount_price' => null,
                'stock' => 60,
            ],
            [
                'slug' => 'moisturizing-cream',
                'name' => 'Moisturizing Cream',
                'short' => 'A soft Botanica face cream that helps keep skin comfortable through dry office days and breezy evenings.',
                'features' => [
                    '50 ml jar with glycerin and skin-conditioning emollients',
                    'Rich but non-sticky texture for day or night use',
                    'Unscented and suitable for layering over serum',
                ],
                'price' => 890,
                'discount_price' => 740,
                'stock' => 33,
            ],
            [
                'slug' => 'electric-beard-trimmer',
                'name' => 'Electric Beard Trimmer',
                'short' => 'A cordless Botanica groomer for tidying beards, sideburns and short hair at home or while travelling.',
                'features' => [
                    'Adjustable cutting lengths with three guide combs',
                    'USB-rechargeable battery and washable blade head',
                    'Quiet motor with a slim grip for precise edging',
                ],
                'price' => 2390,
                'discount_price' => null,
                'stock' => 7,
            ],
            [
                'slug' => 'hair-dryer',
                'name' => 'Hair Dryer',
                'short' => 'A compact Botanica hair dryer that dries and styles hair without taking over the whole bathroom shelf.',
                'features' => [
                    'Two heat settings and a cool-shot button',
                    'Foldable handle with a removable lint filter',
                    'Includes a concentrator nozzle for smoother styling',
                ],
                'price' => 3290,
                'discount_price' => null,
                'stock' => 5,
            ],
        ],
        'books-stationery' => [
            [
                'slug' => 'a5-dotted-journal',
                'name' => 'A5 Dotted Journal',
                'short' => 'A Papertrail dotted notebook for daily planning, bullet journaling and quick sketches in a bag-friendly size.',
                'features' => [
                    'A5 size with 160 dotted pages',
                    '100 gsm paper that handles fountain and gel pens well',
                    'Lay-flat binding, inner pocket and elastic closure',
                ],
                'price' => 450,
                'discount_price' => null,
                'stock' => 40,
            ],
            [
                'slug' => 'gel-pen-set-12-pcs',
                'name' => 'Gel Pen Set (12 pcs)',
                'short' => 'A Papertrail set of smooth gel pens for notes, journaling and colour-coded study notes.',
                'features' => [
                    'Twelve pens in assorted ink colours',
                    '0.5 mm tips with quick-drying gel ink',
                    'Comfortable rubber grips and replaceable refills',
                ],
                'price' => 320,
                'discount_price' => null,
                'stock' => 55,
            ],
            [
                'slug' => 'a4-sketchbook',
                'name' => 'A4 Sketchbook',
                'short' => 'A Papertrail sketchbook with sturdy pages for pencil, ink and light watercolour practice.',
                'features' => [
                    'A4 landscape format with 60 sheets',
                    '120 gsm acid-free paper',
                    'Glued binding with a fold-over cover',
                ],
                'price' => 520,
                'discount_price' => null,
                'stock' => 30,
            ],
            [
                'slug' => 'highlighter-set',
                'name' => 'Highlighter Set',
                'short' => 'A Papertrail pastel highlighter pack for marking textbooks and documents without heavy ink build-up.',
                'features' => [
                    'Six pastel colours with chisel tips',
                    'Translucent ink that keeps text readable',
                    'Slim barrels with pocket clips',
                ],
                'price' => 280,
                'discount_price' => 230,
                'stock' => 42,
            ],
            [
                'slug' => 'scientific-calculator',
                'name' => 'Scientific Calculator',
                'short' => 'A Papertrail scientific calculator for school, college and everyday numerical work.',
                'features' => [
                    'Two-line display with over 200 built-in functions',
                    'Statistics, trigonometry and fraction calculations',
                    'Battery powered with a slide-on protective cover',
                ],
                'price' => 1450,
                'discount_price' => null,
                'stock' => 11,
            ],
            [
                'slug' => 'desk-organizer',
                'name' => 'Desk Organizer',
                'short' => 'A Papertrail desk tidy that keeps pens, cards and small notes within reach on a busy study table.',
                'features' => [
                    'Five compartments in a compact footprint',
                    'Matte finish that resists light scuffs',
                    'Non-slip base for everyday desk use',
                ],
                'price' => 980,
                'discount_price' => null,
                'stock' => 9,
            ],
        ],
        'sports-outdoors' => [
            [
                'slug' => 'yoga-mat',
                'name' => 'Yoga Mat',
                'short' => 'A TrailPeak exercise mat with steady grip for yoga, stretching and home workouts on hard floors.',
                'features' => [
                    '4 mm cushioned TPE surface',
                    'Textured finish for hand and foot grip',
                    'Includes a simple carry strap; wipe clean after use',
                ],
                'price' => 1890,
                'discount_price' => 1590,
                'stock' => 20,
            ],
            [
                'slug' => 'adjustable-dumbbell-set',
                'name' => 'Adjustable Dumbbell Set',
                'short' => 'A space-saving TrailPeak dumbbell pair for home strength sessions with quick weight changes.',
                'features' => [
                    'Two dumbbells with selectable weight plates',
                    'Knurled metal handles with secure collars',
                    'Compact storage tray included',
                ],
                'price' => 5490,
                'discount_price' => 4790,
                'stock' => 6,
            ],
            [
                'slug' => 'skipping-rope',
                'name' => 'Skipping Rope',
                'short' => 'A light TrailPeak skipping rope for warm-ups, cardio sessions and outdoor fitness breaks.',
                'features' => [
                    'Adjustable 2.8 m rope with ball-bearing handles',
                    'Soft PVC cord that stays supple in cool weather',
                    'Comfortable foam grips and a travel pouch',
                ],
                'price' => 390,
                'discount_price' => null,
                'stock' => 50,
            ],
            [
                'slug' => 'resistance-bands-set',
                'name' => 'Resistance Bands Set',
                'short' => 'A TrailPeak set of flat resistance bands for mobility drills, stretching and light strength work.',
                'features' => [
                    'Five bands with different resistance levels',
                    'Latex-free flat loops with a printed level guide',
                    'Includes a mesh carry pouch',
                ],
                'price' => 790,
                'discount_price' => null,
                'stock' => 0,
            ],
            [
                'slug' => 'camping-backpack-40l',
                'name' => 'Camping Backpack 40L',
                'short' => 'A TrailPeak 40 litre pack for overnight trips, day hikes and carrying gear to the ground.',
                'features' => [
                    '40 L main compartment with a separate lower section',
                    'Padded shoulder straps and a breathable back panel',
                    'Rain cover and multiple compression straps included',
                ],
                'price' => 3290,
                'discount_price' => null,
                'stock' => 13,
            ],
            [
                'slug' => 'badminton-racket-set',
                'name' => 'Badminton Racket Set',
                'short' => 'A TrailPeak two-racket set for casual games in the yard, at the club or on a weekend trip.',
                'features' => [
                    'Two aluminium rackets with comfortable grips',
                    'Three shuttlecocks and a half-cover included',
                    'Balanced frame suited to recreational play',
                ],
                'price' => 2590,
                'discount_price' => null,
                'stock' => 0,
            ],
        ],
    ];

    public function run(): void
    {
        DB::transaction(function () {
            foreach (self::PRODUCTS as $categorySlug => $products) {
                $category = Category::where('slug', $categorySlug)->firstOrFail();

                foreach ($products as $product) {
                    $attributes = [
                        'category_id' => $category->id,
                        'name' => $product['name'],
                        'description' => $this->description($product),
                        'price' => $product['price'],
                        'discount_price' => $product['discount_price'] ?? null,
                        'stock' => $product['stock'],
                    ];

                    $model = Product::firstOrCreate(
                        ['slug' => $product['slug']],
                        // New rows start without an image; the storefront shows its built-in icon.
                        $attributes + ['image_path' => null],
                    );

                    if (! $model->wasRecentlyCreated) {
                        // Keep any real Cloudinary public_id already attached to the product.
                        $model->update($attributes);
                    }
                }
            }
        });

        $this->clearProductCache();
    }

    /**
     * Bumping this version invalidates every cached product list at once,
     * so the storefront immediately sees the seeded catalog.
     */
    private function clearProductCache(): void
    {
        Cache::forever(
            'products.list.version',
            (int) Cache::get('products.list.version', 1) + 1,
        );
    }

    private function description(array $product): string
    {
        $features = array_map(
            fn (string $feature) => '- '.$feature,
            $product['features'],
        );

        return $product['short']."\n\nKey features:\n".implode("\n", $features);
    }
}
