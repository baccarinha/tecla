// Copie os dados do app Web em Firebase Console > Configurações do projeto > Seus apps.
// Esta configuração do cliente é pública por natureza. Nunca coloque aqui uma chave privada,
// uma chave de conta de serviço ou credenciais administrativas.
export const firebaseConfig = {
  apiKey: "COLE_SUA_API_KEY",
  authDomain: "SEU_PROJECT_ID.firebaseapp.com",
  projectId: "SEU_PROJECT_ID",
  storageBucket: "SEU_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "SEU_MESSAGING_SENDER_ID",
  appId: "SEU_APP_ID"
};

export const isFirebaseConfigured = Object.values(firebaseConfig).every(
  (value) => value && !String(value).includes("COLE_") && !String(value).includes("SEU_")
);
