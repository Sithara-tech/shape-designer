const BASE_URL = "http://localhost:8080/api/shapes";

export async function fetchShapes() {
  const res = await fetch(BASE_URL);
  if (!res.ok) throw new Error("Failed to fetch shapes");
  return res.json();
}

export async function createShape(payload) {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to create shape");
  return res.json();
}

export async function updateShape(id, payload) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to update shape");
  return res.json();
}

export async function deleteShape(id) {
  const res = await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete shape");
}

