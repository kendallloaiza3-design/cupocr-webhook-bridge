export default async function handler(req, res) {
  const VERIFY_TOKEN = process.env.VERIFY_TOKEN || "cupocr_verify_2026";
  const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;

  if (req.method === "GET") {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode === "subscribe" && token === VERIFY_TOKEN && challenge) {
      return res.status(200).send(challenge);
    }
    return res.status(403).send("Verificacion invalida");
  }

  if (req.method === "POST") {
    try {
      console.log("Webhook POST recibido:", JSON.stringify(req.body));

      if (APPS_SCRIPT_URL) {
        const response = await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(req.body)
        });
        const text = await response.text();
        console.log("Respuesta Apps Script:", response.status, text);
      }

      return res.status(200).send("EVENT_RECEIVED");
    } catch (err) {
      console.error("Error en puente Vercel:", err);
      return res.status(500).send("Error interno");
    }
  }

  return res.status(405).send("Method Not Allowed");
}
