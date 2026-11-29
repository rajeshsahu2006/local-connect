// Turns "2026-12-05" or "2026-12-05T00:00:00.000Z" into "05 Dec 2026"
export const formatDate = (dateValue) => {
  const datePart = String(dateValue).slice(0, 10);
  const date = new Date(`${datePart}T00:00:00`);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};