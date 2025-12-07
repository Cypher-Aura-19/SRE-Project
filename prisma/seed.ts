import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.return.deleteMany();
  await prisma.rentalItem.deleteMany();
  await prisma.rental.deleteMany();
  await prisma.saleItem.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.employeeLog.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.item.deleteMany();
  await prisma.employee.deleteMany();

  // Seed employees matching legacy employeeDatabase.txt format
  // Legacy format: ID Position FirstName LastName Password
  const employees = [
    { username: '110001', password: '1', name: 'Harry Larry', position: 'Admin' },
    { username: '110002', password: 'lehigh2016', name: 'Debra Cooper', position: 'Cashier' },
    { username: '110003', password: 'lehigh2017', name: 'Clayton Watson', position: 'Admin' },
    { username: '110004', password: 'lehigh2018', name: 'Seth Moss', position: 'Cashier' },
    { username: '110005', password: '110', name: 'Amy Adams', position: 'Admin' },
    { username: '110006', password: 'lehigh', name: 'Mike Spears', position: 'Cashier' },
    { username: '110009', password: 'candles', name: 'John Candle', position: 'Admin' },
    { username: '110011', password: 'theman', name: 'Anthony Hopkins', position: 'Cashier' },
    { username: '110012', password: 'huehue', name: 'Robert Lek', position: 'Cashier' },
    { username: '110013', password: 'mortalkombat', name: 'Johnny Cage', position: 'Cashier' },
    { username: '110014', password: 'cowboybebop', name: 'Eim Lou', position: 'Cashier' },
    { username: '110015', password: 'thatswhatshesaid', name: 'Michael Scott', position: 'Cashier' },
  ];

  for (const emp of employees) {
    const hashedPassword = await bcrypt.hash(emp.password, 12);
    await prisma.employee.create({
      data: {
        username: emp.username,
        password: hashedPassword,
        name: emp.name,
        position: emp.position,
      },
    });
  }
  console.log('✅ Employees created');


  // Seed inventory - Sale Items (matching legacy itemDatabase.txt format)
  // Legacy format: ID Name Price Quantity
  const saleItems = [
    { name: 'Potato', price: 1.0, quantity: 249, isRental: false },
    { name: 'PlasticCup', price: 0.5, quantity: 376, isRental: false },
    { name: 'SkirtSteak', price: 15.0, quantity: 1055, isRental: false },
    { name: 'PotatoChips', price: 1.2, quantity: 168, isRental: false },
    { name: 'Curry', price: 2.3, quantity: 500, isRental: false },
    { name: 'Tomato', price: 0.8, quantity: 150, isRental: false },
    { name: 'Pineapple', price: 2.0, quantity: 201, isRental: false },
    { name: 'Apple', price: 0.6, quantity: 200, isRental: false },
    { name: 'Pumpkin', price: 1.5, quantity: 200, isRental: false },
    { name: 'GreenApple', price: 0.7, quantity: 250, isRental: false },
    { name: 'Applesauce', price: 2.5, quantity: 100, isRental: false },
    { name: 'Corn', price: 2.0, quantity: 499, isRental: false },
    { name: 'CornMeal', price: 1.1, quantity: 200, isRental: false },
    { name: 'Molasses', price: 6.5, quantity: 10, isRental: false },
    { name: 'Muffins', price: 2.0, quantity: 500, isRental: false },
    { name: 'Sauerkraut', price: 3.2, quantity: 100, isRental: false },
    { name: 'Sausage', price: 2.0, quantity: 400, isRental: false },
    { name: 'BabyFood', price: 4.5, quantity: 50, isRental: false },
    { name: 'Mushrooms', price: 2.0, quantity: 100, isRental: false },
    { name: 'Seafood', price: 10.0, quantity: 52, isRental: false },
    { name: 'BabyFormula', price: 2.2, quantity: 500, isRental: false },
    { name: 'CornSyrup', price: 1.0, quantity: 401, isRental: false },
    { name: 'Mustard', price: 1.1, quantity: 400, isRental: false },
    { name: 'SeasoningMix', price: 8.8, quantity: 11, isRental: false },
    { name: 'Bacon', price: 5.5, quantity: 9001, isRental: false },
    { name: 'Crackers', price: 0.5, quantity: 600, isRental: false },
    { name: 'Noodles', price: 2.0, quantity: 100, isRental: false },
    { name: 'Pasta', price: 1.5, quantity: 100, isRental: false },
    { name: 'Bagels', price: 2.5, quantity: 20, isRental: false },
    { name: 'CreamCheese', price: 1.0, quantity: 30, isRental: false },
    { name: 'NoodleMix', price: 0.5, quantity: 200, isRental: false },
    { name: 'Soda', price: 0.35, quantity: 500, isRental: false },
    { name: 'BakeryGoods', price: 6.0, quantity: 100, isRental: false },
    { name: 'Cream', price: 1.2, quantity: 200, isRental: false },
    { name: 'Nuts', price: 3.4, quantity: 200, isRental: false },
    { name: 'CannedSoup', price: 1.5, quantity: 200, isRental: false },
    { name: 'WhippedCream', price: 6.0, quantity: 10, isRental: false },
    { name: 'BakingSoda', price: 1.0, quantity: 200, isRental: false },
    { name: 'Oatmeal', price: 1.1, quantity: 500, isRental: false },
    { name: 'Croutons', price: 5.6, quantity: 10, isRental: false },
    { name: 'Oil', price: 2.0, quantity: 20, isRental: false },
    { name: 'SourCream', price: 3.0, quantity: 20, isRental: false },
    { name: 'Beans', price: 2.0, quantity: 100, isRental: false },
    { name: 'Olives', price: 1.0, quantity: 540, isRental: false },
    { name: 'Spaghetti', price: 2.3, quantity: 102, isRental: false },
    { name: 'Cucumber', price: 1.2, quantity: 404, isRental: false },
    { name: 'Dessert', price: 3.4, quantity: 40, isRental: false },
    { name: 'Onion', price: 2.0, quantity: 40, isRental: false },
    { name: 'Spices', price: 8.0, quantity: 80, isRental: false },
    { name: 'Beans2', price: 1.0, quantity: 80, isRental: false },
    { name: 'OnionRings', price: 0.5, quantity: 100, isRental: false },
    { name: 'Eggs', price: 12.0, quantity: 100, isRental: false },
    { name: 'BeefJerky', price: 6.0, quantity: 10, isRental: false },
    { name: 'DrinkMix', price: 2.0, quantity: 100, isRental: false },
    { name: 'Oranges', price: 1.0, quantity: 200, isRental: false },
    { name: 'Stuffing', price: 0.75, quantity: 50, isRental: false },
    { name: 'WhyAreYouReadingThese', price: 1.0, quantity: 60, isRental: false },
    { name: 'PancakeMix', price: 0.3, quantity: 50, isRental: false },
    { name: 'BrownSugar', price: 1.5, quantity: 100, isRental: false },
    { name: 'RoastBeef', price: 5.25, quantity: 50, isRental: false },
    { name: 'Steak', price: 10.5, quantity: 6, isRental: false },
    { name: 'EvaporatedMilk', price: 0.6, quantity: 10, isRental: false },
    { name: 'Peaches', price: 2.1, quantity: 10, isRental: false },
    { name: 'Sugar', price: 2.0, quantity: 10, isRental: false },
    { name: 'Fish', price: 6.5, quantity: 20, isRental: false },
    { name: 'PeanutButter', price: 4.5, quantity: 10, isRental: false },
    { name: 'Beer', price: 999.0, quantity: 1, isRental: false },
    { name: 'Pears', price: 2.0, quantity: 50, isRental: false },
    { name: 'Flour', price: 1.0, quantity: 10, isRental: false },
    { name: 'Syrup', price: 1.25, quantity: 20, isRental: false },
    { name: 'CannedFruit', price: 2.0, quantity: 20, isRental: false },
    { name: 'Biscuits', price: 1.75, quantity: 100, isRental: false },
    { name: 'Pickles', price: 2.5, quantity: 50, isRental: false },
    { name: 'TomatoSauce', price: 0.75, quantity: 30, isRental: false },
    { name: 'Tea', price: 4.5, quantity: 100, isRental: false },
    { name: 'Pease', price: 1.0, quantity: 500, isRental: false },
    { name: 'Tortillas', price: 1.0, quantity: 100, isRental: false },
    { name: 'Gelatin', price: 0.75, quantity: 10, isRental: false },
    { name: 'GrahmCrackers', price: 2.2, quantity: 50, isRental: false },
    { name: 'Pineapple2', price: 1.0, quantity: 50, isRental: false },
    { name: 'Tuna', price: 7.0, quantity: 4, isRental: false },
    { name: 'PizzaDough', price: 2.0, quantity: 20, isRental: false },
    { name: 'Turkey', price: 6.7, quantity: 10, isRental: false },
    { name: 'GranolaBars', price: 1.0, quantity: 20, isRental: false },
    { name: 'PizzaSauce', price: 4.0, quantity: 50, isRental: false },
    { name: 'Vanilla', price: 1.0, quantity: 50, isRental: false },
    { name: 'Butter', price: 0.5, quantity: 100, isRental: false },
    { name: 'VegetablesFrozen', price: 4.5, quantity: 47, isRental: false },
    { name: 'VegetablesCanned', price: 4.5, quantity: 50, isRental: false },
    { name: 'Plums', price: 1.25, quantity: 10, isRental: false },
    { name: 'Vinegar', price: 3.67, quantity: 60, isRental: false },
    { name: 'Cabbage', price: 2.34, quantity: 50, isRental: false },
    { name: 'GreenPepper', price: 4.5, quantity: 50, isRental: false },
    { name: 'Cake', price: 10.5, quantity: 10, isRental: false },
    { name: 'Ham', price: 11.5, quantity: 10, isRental: false },
    { name: 'WafflesFrozen', price: 6.7, quantity: 10, isRental: false },
    { name: 'Honey', price: 2.35, quantity: 50, isRental: false },
    { name: 'Candy', price: 1.65, quantity: 50, isRental: false },
    { name: 'PorkAndBeans', price: 4.5, quantity: 50, isRental: false },
    { name: 'Water', price: 1.75, quantity: 100, isRental: false },
    { name: 'IceCreamToppings', price: 6.7, quantity: 100, isRental: false },
  ];


  // Seed rental items (matching legacy rentalDatabase.txt format)
  // Legacy format: ID Name Price Quantity (movies/books for rental)
  const rentalItems = [
    { name: 'TheoryOfEverything', price: 30.0, quantity: 249, isRental: true },
    { name: 'AdventuresOfTomSawyer', price: 40.5, quantity: 391, isRental: true },
    { name: 'PrideAndPrejudice', price: 30.0, quantity: 995, isRental: true },
    { name: 'MarleyAndMe', price: 35.0, quantity: 199, isRental: true },
    { name: 'TheMummy', price: 30.0, quantity: 98, isRental: true },
    { name: 'TheInterview', price: 20.0, quantity: 200, isRental: true },
    { name: 'Aladdin', price: 15.0, quantity: 200, isRental: true },
    { name: 'HarvestMoon', price: 45.0, quantity: 200, isRental: true },
    { name: 'ParksAndRecSeason1', price: 20.0, quantity: 200, isRental: true },
    { name: 'ParksAndRecSeason2', price: 20.0, quantity: 200, isRental: true },
    { name: 'ParksAndRecSeason3', price: 20.0, quantity: 199, isRental: true },
    { name: 'ParksAndRecSeason4', price: 20.0, quantity: 198, isRental: true },
    { name: 'ParksAndRecSeason5', price: 20.0, quantity: 200, isRental: true },
    { name: 'ParksAndRecSeason6', price: 20.0, quantity: 195, isRental: true },
    { name: 'ParksAndRecSeason7', price: 20.0, quantity: 200, isRental: true },
    { name: 'ArrowSeason1', price: 15.0, quantity: 300, isRental: true },
    { name: 'ArrowSeason2', price: 15.0, quantity: 300, isRental: true },
    { name: 'ArrowSeason3', price: 15.0, quantity: 300, isRental: true },
    { name: 'ArrowSeason4', price: 15.0, quantity: 300, isRental: true },
    { name: 'TheIllusionist', price: 40.0, quantity: 200, isRental: true },
    { name: 'IllusionistsLive', price: 20.0, quantity: 100, isRental: true },
    { name: 'KissFromTheRose', price: 5.0, quantity: 400, isRental: true },
    { name: 'TheHulk', price: 20.0, quantity: 200, isRental: true },
    { name: 'Avengers', price: 30.0, quantity: 399, isRental: true },
  ];

  for (const item of [...saleItems, ...rentalItems]) {
    await prisma.item.create({ data: item });
  }
  console.log('✅ Inventory items created');

  // Seed coupons - matching legacy system format (C001-C200 with fixed 10% discount)
  const couponCodes: string[] = [];
  for (let i = 1; i <= 200; i++) {
    couponCodes.push(`C${i.toString().padStart(3, '0')}`);
  }

  for (const code of couponCodes) {
    await prisma.coupon.create({ 
      data: { 
        code, 
        discount: 0.10, // Fixed 10% discount matching legacy
        active: true 
      } 
    });
  }
  console.log('✅ Coupons created (C001-C200 with 10% discount)');

  // Seed customers from legacy userDatabase.txt
  const customers = [
    { phone: '6096515668' },
    { phone: '7282941912' },
    { phone: '4801239021' },
    { phone: '5893013292' },
    { phone: '3948219384' },
    { phone: '6096515662' },
    { phone: '9948069922' },
    { phone: '9994806991' },
    { phone: '1111112222' },
    { phone: '1112223334' },
    { phone: '883456893' },
    { phone: '993456893' },
    { phone: '1234567893' },
  ];

  for (const customer of customers) {
    await prisma.customer.create({ data: customer });
  }
  console.log('✅ Customers created');

  console.log('');
  console.log('🎉 Database seeded successfully!');
  console.log('');
  console.log('📋 Login Credentials (matching legacy system):');
  console.log('─────────────────────────────────────────');
  console.log('Admin Accounts:');
  console.log('  Username: 110001    Password: 1');
  console.log('  Username: 110003    Password: lehigh2017');
  console.log('  Username: 110005    Password: 110');
  console.log('  Username: 110009    Password: candles');
  console.log('');
  console.log('Cashier Accounts:');
  console.log('  Username: 110002    Password: lehigh2016');
  console.log('  Username: 110004    Password: lehigh2018');
  console.log('  Username: 110006    Password: lehigh');
  console.log('  Username: 110011    Password: theman');
  console.log('  Username: 110012    Password: huehue');
  console.log('  Username: 110013    Password: mortalkombat');
  console.log('  Username: 110014    Password: cowboybebop');
  console.log('  Username: 110015    Password: thatswhatshesaid');
  console.log('─────────────────────────────────────────');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
