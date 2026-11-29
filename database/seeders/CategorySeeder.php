<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class CategorySeeder extends Seeder
{
    /**
     * Fixed IDs keep existing /products?category_id=N links valid.
     */
    private const CATEGORIES = [
        ['id' => 1, 'name' => 'Electronics', 'slug' => 'electronics'],
        ['id' => 2, 'name' => 'Home & Kitchen', 'slug' => 'home-kitchen'],
        ['id' => 3, 'name' => 'Beauty & Personal Care', 'slug' => 'beauty-personal-care'],
        ['id' => 4, 'name' => 'Books & Stationery', 'slug' => 'books-stationery'],
        ['id' => 5, 'name' => 'Sports & Outdoors', 'slug' => 'sports-outdoors'],
    ];

    public function run(): void
    {
        DB::transaction(function () {
            foreach (self::CATEGORIES as $category) {
                Category::updateOrCreate(
                    ['id' => $category['id']],
                    [
                        'name' => $category['name'],
                        'slug' => $category['slug'],
                    ],
                );
            }
        });

        $this->clearCategoryCache();
    }

    /**
     * The storefront caches the category list for 24 hours. Seeding must
     * invalidate it so a freshly seeded catalog appears immediately.
     */
    private function clearCategoryCache(): void
    {
        Cache::forget('categories.all');
        Cache::forget('categories.all.v2');

        foreach (self::CATEGORIES as $category) {
            Cache::forget("categories.show.{$category['id']}");
            Cache::forget("categories.show.v2.{$category['id']}");
        }
    }
}
