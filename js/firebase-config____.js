// Firebase Configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDoMpVTZCVDDjxeeJLsxjXu6NfcgDusONE",
  authDomain: "salvasenha.firebaseapp.com",
  projectId: "salvasenha",
  storageBucket: "salvasenha.firebasestorage.app",
  messagingSenderId: "694639989219",
  appId: "1:694639989219:web:f7d4625b645607292b50d6",
  measurementId: "G-RRVS835FBT"
};
// Initialize Firebase
console.log('Initializing Firebase...', firebaseConfig);
try {
  firebase.initializeApp(firebaseConfig);
  console.log('Firebase initialized successfully');
  console.log('Firebase app name:', firebase.app().name);  console.log('Firebase app options:', firebase.app().options);  console.log('Firebase apiKey loaded:', firebaseConfig.apiKey);
  console.log('Firebase authDomain loaded:', firebaseConfig.authDomain);
} catch (error) {
  console.error('Error initializing Firebase:', error);
  alert('Erro ao inicializar Firebase: ' + error.message);
}

// Initialize services
const auth = firebase.auth();
const db = firebase.firestore();

console.log('Firebase services initialized:', { auth: !!auth, db: !!db });

// Export for use in other scripts
window.firebaseServices = {
  auth,
  db,
  firebaseConfig
};
