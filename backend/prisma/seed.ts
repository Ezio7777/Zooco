import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Reference data. Add more pets/categories here and re-run `npm run prisma:seed` —
// no frontend changes are ever required since the UI fetches these via the API.
const PETS = [
  { name: "Browny", species: "Dog", emoji: "🐶" },
  { name: "Luna", species: "Cat", emoji: "🐱" },
  { name: "Kiwi", species: "Bird", emoji: "🦜" },
  { name: "Milo", species: "Dog", emoji: "🐕" },
];

const CATEGORIES = [
  { name: "General", icon: "sparkles", colorToken: "slate" },
  { name: "Walk", icon: "footprints", colorToken: "emerald" },
  { name: "Food", icon: "bone", colorToken: "amber" },
  { name: "Health", icon: "heart-pulse", colorToken: "rose" },
  { name: "Grooming", icon: "scissors", colorToken: "sky" },
];

async function main() {
  console.log("Seeding pets...");
  const pets = [];
  for (const p of PETS) {
    const pet = await prisma.pet.create({ data: p });
    pets.push(pet);
  }

  console.log("Seeding categories...");
  const categories = [];
  for (const c of CATEGORIES) {
    const cat = await prisma.category.create({ data: c });
    categories.push(cat);
  }

  const browny = pets.find((p) => p.name === "Browny")!;
  const luna = pets.find((p) => p.name === "Luna")!;
  const walk = categories.find((c) => c.name === "Walk")!;
  const food = categories.find((c) => c.name === "Food")!;
  const health = categories.find((c) => c.name === "Health")!;

  console.log("Seeding sample reminders...");
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const sampleReminders = [
    { petId: browny.id, categoryId: walk.id, title: "Morning Walk", reminderTime: "08:00", frequency: "DAILY" },
    { petId: browny.id, categoryId: walk.id, title: "Evening Walk", reminderTime: "18:00", frequency: "DAILY" },
    { petId: browny.id, categoryId: food.id, title: "Breakfast", reminderTime: "08:30", frequency: "DAILY" },
    { petId: luna.id, categoryId: food.id, title: "Lunch", reminderTime: "13:00", frequency: "DAILY" },
    { petId: luna.id, categoryId: health.id, title: "Vet visit", reminderTime: "14:00", frequency: "WEEKLY", notes: "Annual checkup" },
  ];

  for (const r of sampleReminders) {
    await prisma.reminder.create({
      data: { ...r, startDate: today },
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
