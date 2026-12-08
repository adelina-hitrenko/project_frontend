export async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Не вдалося виконати запит.");
  return data;
}
export const send = (url, data, method = "POST") =>
  api(url, { method, body: JSON.stringify(data) });
