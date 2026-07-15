const base = (process.env.TEST_BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const failures = [];

async function check(path, status, location) {
  const response = await fetch(`${base}${path}`, { redirect: "manual" });
  if (response.status !== status) failures.push(`${path}: expected ${status}, received ${response.status}`);
  if (location && response.headers.get("location") !== location) {
    failures.push(`${path}: expected Location ${location}, received ${response.headers.get("location")}`);
  }
  return response;
}

const home = await check("/", 200);
const html = await home.text();
for (const marker of [
  "<title>Легалита</title>",
  'rel="canonical" href="https://legalita.ru"',
  "Наш спектр услуг",
  "Бадалян Цагик Аршалуйсовна",
]) {
  if (!html.includes(marker)) failures.push(`home HTML does not contain: ${marker}`);
}

await check("/page39572984.html", 200);
await check("/page39563705.html", 308, "/");
await check("/politika.html", 308, "/page39572984.html");
await check("/page39572984.html/", 404);
await check("/does-not-exist", 404);
await check("/robots.txt", 200);
await check("/sitemap.xml", 200);

const www = await fetch(`${base}/?utm_source=test`, {
  redirect: "manual",
  headers: { "x-forwarded-host": "www.legalita.ru", "x-forwarded-proto": "https" },
});
if (www.status !== 308 || www.headers.get("location") !== "https://legalita.ru/?utm_source=test") {
  failures.push(`www redirect mismatch: ${www.status} ${www.headers.get("location")}`);
}

if (failures.length) {
  console.error(`URL matrix failed:\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log("URL matrix passed.");
