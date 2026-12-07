export default async function handler(req, res) {
  if (req.method === "GET") {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    }
    return res.status(403).send("Forbidden");
  }

  if (req.method === "POST") {
    const targetUrl =
      process.env.APPS_SCRIPT_WEBHOOK_URL ||
      "https://script.google.com/macros/s/AKfycbww-Y5GZiRsGVRzRdWwWEYvZqdn-juRkkzouYoTJQ36iupTQmZpN_KEshikGB-O_uLGkw/exec";

    if (!targetUrl || targetUrl.startsWith("TU_URL_EXEC")) {
      return res.status(500).send("Falta APPS_SCRIPT_WEBHOOK_URL");
    }

    const forwardRes = await fetch(targetUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
      redirect: "follow",
    });

    const text = await forwardRes.text();
    console.log("Respuesta Apps Script:", forwardRes.status, text);
    return res.status(200).send(text || "OK");
  }

  return res.status(405).send("Method Not Allowed");
}
