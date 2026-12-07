<?php

namespace Database\Seeders;

use App\Models\User;
use Database\Factories\BangladeshAddressFactory;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Creating role
        $adminRole = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $customerRole = Role::firstOrCreate(['name' => 'customer', 'guard_name' => 'web']);

        // 2. Creating an admin user
        $admin = User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'System Administrator',
                'password' => 'Admin@123456',
                'email_verified_at' => now(),
            ],
        );

        $admin->assignRole($adminRole);

        // Demo customer for recruiters/visitors (no sign-up needed)
        $demoCustomer = User::firstOrCreate(
            ['email' => 'demo@ponnokini.com'],
            [
                'name' => 'Demo Customer',
                'password' => 'Demo@123456',
                'email_verified_at' => now(),
            ],
        );

        $demoCustomer->assignRole($customerRole);

        foreach (BangladeshAddressFactory::examples() as $index => $address) {
            $customer = User::firstOrCreate(
                ['email' => 'sample-customer-'.($index + 1).'@example.com'],
                [
                    'name' => 'Sample Customer '.($index + 1),
                    'password' => Str::random(48),
                    'email_verified_at' => now(),
                    'address' => $address,
                ],
            );
            $customer->assignRole($customerRole);
        }

        // 3. Seed the general mixed catalog after users and roles.
        $this->call([
            CategorySeeder::class,
            ProductSeeder::class,
        ]);
    }
}
