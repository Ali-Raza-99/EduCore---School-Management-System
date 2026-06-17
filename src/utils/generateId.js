// Auto Student ID generator
let counter = 1000;

export function generateStudentId(year = new Date().getFullYear()) {
  counter++;
  return `EDU-${year}-${String(counter).padStart(4, '0')}`;
}

export function generateApplicationId(year = new Date().getFullYear()) {
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `APP-${year}-${rand}`;
}
