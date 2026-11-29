<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    /**
     * Names available per category. Keys must match CategoryFactory exactly.
     */
    private const CATALOG = [
        'Electronics' => [
            'Wireless Bluetooth Earbuds',
            '20000mAh Power Bank',
            'Smart Fitness Band',
            'Portable Bluetooth Speaker',
            '65W USB-C Fast Charger',
            'Wireless Mouse',
        ],
        'Home & Kitchen' => [
            'Non-Stick Frying Pan',
            'Electric Kettle 1.8L',
            'Stainless Steel Water Bottle',
            'Glass Food Storage Set',
            'Cotton Bedsheet Set',
            'Hand Blender',
        ],
        'Beauty & Personal Care' => [
            'Vitamin C Face Serum',
            'Sunscreen SPF 50',
            'Herbal Shampoo',
            'Moisturizing Cream',
            'Electric Beard Trimmer',
            'Hair Dryer',
        ],
        'Books & Stationery' => [
            'A5 Dotted Journal',
            'Gel Pen Set (12 pcs)',
            'A4 Sketchbook',
            'Highlighter Set',
            'Scientific Calculator',
            'Desk Organizer',
        ],
        'Sports & Outdoors' => [
            'Yoga Mat',
            'Adjustable Dumbbell Set',
            'Skipping Rope',
            'Resistance Bands Set',
            'Camping Backpack 40L',
            'Badminton Racket Set',
        ],
    ];

    private const VARIANTS = ['', '', 'Pro', 'Mini', 'Plus', 'Lite'];

    /**
     * Default: attach to a random existing category (or create one),
     * with a name that matches it.
     */
    public function definition(): array
    {
        $category = Category::inRandomOrder()->first() ?? Category::factory()->create();

        return array_merge($this->attributesFor($category), [
            'price' => fake()->numberBetween(10, 15000),
            'stock' => 3,
        ]);
    }

    /**
     * Use this when seeding so the product belongs to a specific category.
     */
    public function forCategory(Category $category): static
    {
        return $this->state(fn () => $this->attributesFor($category));
    }

    private function attributesFor(Category $category): array
    {
        $names = self::CATALOG[$category->name] ?? null;

        // Fallback for custom categories that aren't in the catalog above
        $base = $names ? fake()->randomElement($names) : ucfirst(fake()->words(2, true));
        $name = trim($base.' '.fake()->randomElement(self::VARIANTS));

        return [
            'category_id' => $category->id,
            'name' => $name,
            // random suffix keeps the unique slug from colliding on repeated names
            'slug' => Str::slug($name).'-'.Str::lower(Str::random(5)),
            'description' => "A dependable {$name} from our {$category->name} collection. Built for everyday use and listed with clear pricing and stock information.",
            'image_path' => null,
        ];
    }
}
