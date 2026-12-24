// Copie os dados do app Web em Firebase Console > Configurações do projeto > Seus apps.
// Esta configuração do cliente é pública por natureza. Nunca coloque aqui uma chave privada,
// uma chave de conta de serviço ou credenciais administrativas.
export const firebaseConfig = {
  apiKey: "AIzaSyApcQ764V2ZVnD1_qYxemcRsm61Ha0XdDw",
  authDomain: "tecla-1639a.firebaseapp.com",
  projectId: "tecla-1639a",
  storageBucket: "tecla-1639a.firebasestorage.app",
  messagingSenderId: "G-JH88ET5ZRD",
  appId: "1:525624584491:web:106d2ff9f4c81b3ff23d6e"
};

export const isFirebaseConfigured = Object.values(firebaseConfig).every(
  (value) => value && !String(value).includes("COLE_") && !String(value).includes("SEU_")
);
