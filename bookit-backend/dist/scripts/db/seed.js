"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("../../src/app.module");
const experiences_service_1 = require("../../src/experiences/experiences.service");
const users_service_1 = require("../../src/users/users.service");
const user_schema_1 = require("../../src/users/schemas/user.schema");
async function bootstrap() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const experiencesService = app.get(experiences_service_1.ExperiencesService);
    const usersService = app.get(users_service_1.UsersService);
    console.log('🌱 Starting database seeding...');
    try {
        console.log('👤 Creating admin user...');
        const adminUser = {
            email: 'admin@bookit.com',
            password: 'admin123',
            name: 'Admin User',
            role: user_schema_1.UserRole.ADMIN,
        };
        await usersService.create(adminUser);
        console.log('👤 Creating test user...');
        const testUser = {
            email: 'user@bookit.com',
            password: 'user123',
            name: 'Test User',
        };
        await usersService.create(testUser);
        const sampleExperiences = [
            {
                title: 'Mountain Hiking Adventure',
                description: 'Experience breathtaking views on this guided mountain hiking tour through the Rocky Mountains.',
                duration: 4,
                category: 'Adventure',
                highlights: [
                    'Panoramic mountain views',
                    'Professional guide',
                    'Small group experience',
                    'Photo opportunities'
                ],
                included: [
                    'Professional guide',
                    'Hiking poles',
                    'Snacks and water',
                    'First aid kit'
                ],
                toBring: [
                    'Sturdy hiking shoes',
                    'Weather-appropriate clothing',
                    'Sunscreen',
                    'Camera'
                ],
                images: [
                    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
                ],
                location: {
                    address: 'Rocky Mountain National Park',
                    city: 'Estes Park',
                    country: 'USA',
                    coordinates: {
                        lat: 40.3428,
                        lng: -105.6836
                    }
                },
                availableDates: [
                    new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
                    new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
                ],
                slots: [
                    {
                        startTime: '09:00',
                        endTime: '13:00',
                        availableSeats: 10,
                        price: 99.99,
                    },
                    {
                        startTime: '14:00',
                        endTime: '18:00',
                        availableSeats: 10,
                        price: 99.99,
                    },
                ],
                isActive: true,
            },
        ];
        console.log('🏞️ Creating sample experiences...');
        for (const exp of sampleExperiences) {
            await experiencesService.create(exp);
        }
        console.log('✅ Database seeding completed successfully!');
    }
    catch (error) {
        console.error('❌ Error seeding database:', error);
    }
    finally {
        await app.close();
        process.exit(0);
    }
}
bootstrap().catch(err => {
    console.error('Error during database seeding:', err);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map