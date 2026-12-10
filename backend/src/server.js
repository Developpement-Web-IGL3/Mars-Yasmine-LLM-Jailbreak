import { createApp } from './app.js';
import { config } from './config.js';
import { initDatabase } from './db/init.js';

// Point d'entrée : prépare la base puis démarre le serveur HTTP.
await initDatabase();

createApp().listen(config.port, () => {
  console.log(`API démarrée sur http://localhost:${config.port}`);
  console.log(`Swagger UI : http://localhost:${config.port}/api-docs`);
});
