import mqtt, { MqttClient } from "mqtt";

let client: MqttClient | null = null;

export function getMqttClient(): MqttClient {
  if (client && client.connected) return client;

  const brokerUrl = process.env.MQTT_BROKER_URL || "mqtt://localhost:1883";

  client = mqtt.connect(brokerUrl, {
    clientId: `gateguard-backend-${Date.now()}`,
    username: process.env.MQTT_USERNAME,
    password: process.env.MQTT_PASSWORD,
    reconnectPeriod: 5000,
  });

  client.on("connect", () => {
    console.log("[MQTT] Connected to broker");
    client!.subscribe("gates/+/status", (err) => {
      if (!err) console.log("[MQTT] Subscribed to gates/+/status");
    });
  });

  client.on("error", (err) => {
    console.error("[MQTT] Error:", err.message);
  });

  return client;
}

export async function sendGateCommand(
  deviceMac: string,
  action: "OPEN" | "CLOSE" | "RESTART"
): Promise<void> {
  const mqttClient = getMqttClient();
  const topic = `gates/${deviceMac}/command`;
  const payload = JSON.stringify({
    action,
    timestamp: new Date().toISOString(),
  });

  return new Promise((resolve, reject) => {
    mqttClient.publish(topic, payload, { qos: 1 }, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

export function onDeviceStatus(
  callback: (deviceMac: string, status: Record<string, unknown>) => void
): void {
  const mqttClient = getMqttClient();

  mqttClient.on("message", (topic, message) => {
    const match = topic.match(/^gates\/(.+)\/status$/);
    if (match) {
      const deviceMac = match[1];
      const status = JSON.parse(message.toString());
      callback(deviceMac, status);
    }
  });
}
