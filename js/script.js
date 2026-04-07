import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyDoMpVTZCVDDjxeeJLsxjXu6NfcgDusONE',
  authDomain: 'salvasenha.firebaseapp.com',
  projectId: 'salvasenha',
  storageBucket: 'salvasenha.firebasestorage.app',
  messagingSenderId: '694639989219',
  appId: '1:694639989219:web:f7d4625b645607292b50d6',
  measurementId: 'G-RRVS835FBT'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

console.log('Firebase initialized', firebaseConfig);

const resultEl = document.getElementById('result');
const lengthEl = document.getElementById('length');
const uppercaseEl = document.getElementById('uppercase');
const lowercaseEl = document.getElementById('lowercase');
const numbersEl = document.getElementById('numbers');
const symbolsEl = document.getElementById('symbols');
const generateEl = document.getElementById('generate');
const clipboardEl = document.getElementById('clipboard');
const generatePdfEl = document.getElementById('generate-pdf');
const enterpriseNameEl = document.getElementById('enterpriseName');
const categoryEl = document.getElementById('category');
const enterpriseLogoEl = document.getElementById('enterpriseLogo');
const batchCountEl = document.getElementById('batchCount');
const generateBatchEl = document.getElementById('generate-batch');
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const logoutBtn = document.getElementById('logout-btn');
const authErrorEl = document.getElementById('auth-error');
const loginFormEl = document.getElementById('login-form');

function generatePassword(lower, upper, number, symbol, length) {
  let generatedPassword = '';
  const typesCount = lower + upper + number + symbol;
  const typesArr = [{ lower }, { upper }, { number }, { symbol }].filter((item) => Object.values(item)[0]);
  let guaranteedChars = [];
  let availableChars = '';
  const allSymbols = '!@#$%^&*(){}[]=<>/,';

  if (typesCount === 0) {
  if (lower) {
    guaranteedChars.push(getRandomLower());
    availableChars += 'abcdefghijklmnopqrstuvwxyz';
  }
  if (upper) {
    guaranteedChars.push(getRandomUpper());
    availableChars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  }
  if (number) {
    guaranteedChars.push(getRandomNumber());
    availableChars += '0123456789';
  }
  if (symbol) {
    guaranteedChars.push(getRandomSymbol());
    availableChars += allSymbols;
  }

  if (availableChars === '') {
    return '';
  }

  for (let i = 0; i < length; i += typesCount) {
    typesArr.forEach((type) => {
      const funcName = Object.keys(type)[0];
      generatedPassword += randomFunc[funcName]();
    });
  const remainingLength = Math.max(0, length - guaranteedChars.length);
  const randomChars = Array.from({ length: remainingLength }, () => availableChars[Math.floor(Math.random() * availableChars.length)]);

  let passwordArray = [...guaranteedChars, ...randomChars];
  
  // Fisher-Yates shuffle
  for (let i = passwordArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [passwordArray[i], passwordArray[j]] = [passwordArray[j], passwordArray[i]];
  }

  return generatedPassword.slice(0, length);
  return passwordArray.join('').slice(0, length);
}

function getRandomLower() {
  return String.fromCharCode(Math.floor(Math.random() * 26) + 97);
}

function getRandomUpper() {
  return String.fromCharCode(Math.floor(Math.random() * 26) + 65);
}

function getRandomNumber() {
  return String.fromCharCode(Math.floor(Math.random() * 10) + 48);
}

function getRandomSymbol() {
  const symbols = '!@#$%^&*(){}[]=<>/,';
  const symbols = '!@#$%^&*(){}[]=<>/,'; // This string is the source of truth for symbols
  return symbols[Math.floor(Math.random() * symbols.length)];
}

const randomFunc = {
  lower: getRandomLower,
  upper: getRandomUpper,
  number: getRandomNumber,
  symbol: getRandomSymbol
};

clipboardEl.addEventListener('click', () => {
  const password = resultEl.innerText;
  if (!password) return;
  navigator.clipboard.writeText(password);
  alert('Senha copiada para a área de transferência!');
});

if (enterpriseNameEl) {
  enterpriseNameEl.addEventListener('input', (e) => {
    const up = e.target.value.toUpperCase();
    if (e.target.value !== up) e.target.value = up;
  });
}

function readImageInputAsDataURL(inputEl) {
  return new Promise((resolve) => {
    if (!inputEl || !inputEl.files || inputEl.files.length === 0) return resolve(null);
    const file = inputEl.files[0];
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

function showAuthUI() {
  document.getElementById('auth-container').style.display = 'flex';
  document.getElementById('app-container').style.display = 'none';
  setAuthError('');
  if (loginFormEl) {
    loginFormEl.reset();
  }
}

function showAppUI() {
  document.getElementById('auth-container').style.display = 'none';
  document.getElementById('app-container').style.display = 'block';
  updateUserDisplay();
  displayPasswordHistory();
}

function updateUserDisplay() {
  const user = auth.currentUser;
  if (user) document.getElementById('user-email').textContent = user.email;
}

function setAuthError(message) {
  if (!authErrorEl) return;
  authErrorEl.textContent = message || '';
}

async function loginUser(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log('Login bem-sucedido:', userCredential.user.email);
    setAuthError('');
    showAppUI();
    displayPasswordHistory();
  } catch (error) {
    console.error('Login error:', error);
    let message = error.message;
    if (error.code === 'auth/configuration-not-found') {
      message = 'O provedor Email/Senha não está ativado no Firebase. Ative em Authentication > Sign-in method.';
    }
    setAuthError('Erro ao fazer login: ' + message);
  }
}

async function registerUser(email, password) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    console.log('Usuário registrado:', userCredential.user.email);
    setAuthError('');
    showAppUI();
    displayPasswordHistory();
  } catch (error) {
    console.error('Registration error:', error);
    let message = error.message;
    if (error.code === 'auth/email-already-in-use') {
      message = 'Este email já existe. Tente entrar ou use outro email.';
    } else if (error.code === 'auth/invalid-email') {
      message = 'Email inválido. Use o formato nome@dominio.com.';
    } else if (error.code === 'auth/weak-password') {
      message = 'Senha muito fraca. Use pelo menos 6 caracteres.';
    } else if (error.code === 'auth/configuration-not-found') {
      message = 'O provedor Email/Senha não está ativado no Firebase. Ative em Authentication > Sign-in method.';
    }
    setAuthError('Erro ao registrar: ' + message);
  }
}

async function logoutUser() {
  try {
    await signOut(auth);
    console.log('Logout bem-sucedido');
    showAuthUI();
  } catch (error) {
    alert('Erro ao fazer logout: ' + error.message);
  }
}

async function savePaswordToFirestore(password, length, hasUpper, hasLower, hasNumber, hasSymbol, enterpriseName, category) {
  const user = auth.currentUser;
  console.log('savePaswordToFirestore start', {
    userId: user ? user.uid : null,
    email: user ? user.email : null,
    password,
    length,
    hasUpper,
    hasLower,
    hasNumber,
    hasSymbol,
    enterpriseName,
    category
  });
  if (!user) {
    alert('Você precisa estar logado para salvar o histórico');
    return false;
  }

  try {
    const passwordsRef = collection(db, 'passwords');
    const docRef = await addDoc(passwordsRef, {
      uid: user.uid,
      email: user.email,
      password,
      length,
      uppercase: hasUpper,
      lowercase: hasLower,
      numbers: hasNumber,
      symbols: hasSymbol,
      enterpriseName: enterpriseName || 'Sem empresa',
      category: category || 'Sem categoria',
      createdAt: serverTimestamp(),
      timestamp: new Date().toLocaleString('pt-BR')
    });
    console.log('Senha salva no histórico', docRef.id);
    return true;
  } catch (error) {
    console.error('Erro ao salvar senha:', error);
    alert('Erro ao salvar senha no histórico: ' + error.message);
    return false;
  }
}

async function loadPasswordHistory() {
  const user = auth.currentUser;
  if (!user) return [];

  try {
    const passwordsQuery = query(
      collection(db, 'passwords'),
      where('uid', '==', user.uid),
      limit(50)
    );
    const snapshot = await getDocs(passwordsQuery);
    const passwords = [];
    snapshot.forEach((docSnap) => passwords.push({ id: docSnap.id, ...docSnap.data() }));
    console.log('Histórico carregado:', passwords.length, passwords);
    passwords.sort((a, b) => {
      const aTime = a.createdAt?.seconds || 0;
      const bTime = b.createdAt?.seconds || 0;
      return bTime - aTime;
    });
    return passwords;
  } catch (error) {
    console.error('Erro ao carregar histórico:', error);
    alert('Erro ao carregar histórico: ' + error.message);
    return [];
  }
}

async function displayPasswordHistory() {
  const historyContainer = document.getElementById('password-history');
  try {
    const passwords = await loadPasswordHistory();

    if (passwords.length === 0) {
      historyContainer.innerHTML = '<p style="color: #aaa; text-align: center;">Nenhuma senha no histórico ainda.</p>';
      return;
    }

    let html = '<table style="width: 100%; font-size: 12px; border-collapse: collapse;">';
    html += '<tr style="border-bottom: 1px solid #555;"><th style="text-align: left; padding: 5px;">Senha</th><th style="text-align: left; padding: 5px;">Categoria</th><th style="text-align: left; padding: 5px;">Empresa</th><th style="text-align: left; padding: 5px;">Data</th><th style="text-align: left; padding: 5px;">Config</th></tr>';

    passwords.forEach((pwd) => {
      const config = `U:${pwd.uppercase ? 'S' : 'N'} L:${pwd.lowercase ? 'S' : 'N'} N:${pwd.numbers ? 'S' : 'N'} S:${pwd.symbols ? 'S' : 'N'}`;
      html += `<tr style="border-bottom: 1px solid #333;">
                <td style="padding: 5px; font-family: monospace; word-break: break-all;">${pwd.password}</td>
                <td style="padding: 5px;">${pwd.category || 'Sem categoria'}</td>
                <td style="padding: 5px;">${pwd.enterpriseName}</td>
                <td style="padding: 5px; white-space: nowrap;">${pwd.timestamp}</td>
                <td style="padding: 5px; font-size: 10px;">${config}</td>
              </tr>`;
    });

    html += '</table>';
    historyContainer.innerHTML = html;
  } catch (error) {
    console.error('Erro ao exibir histórico:', error);
    historyContainer.innerHTML = `<p style="color: #f88; text-align: center;">Erro ao carregar histórico: ${error.message}</p>`;
  }
}

function printPasswords(passwords, enterpriseName = '', enterpriseLogoDataUrl = null) {
  enterpriseName = (enterpriseName || '').toUpperCase();

  if (!passwords || passwords.length === 0) {
    alert('No passwords to print.');
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const labelW = 90;
  const labelH = 40;
  const margin = 10;
  const gap = 6;
  const innerPad = 4;
  const barcodeHeight = 22;

  function drawLabelAt(x, y, pwd) {
    const barcodeCanvas = document.createElement('canvas');
    JsBarcode(barcodeCanvas, pwd, { format: 'CODE128', displayValue: false, width: 1.6, height: 60 });
    const barcodeImage = barcodeCanvas.toDataURL('image/jpeg');

    doc.setFillColor(255, 0, 0);
    doc.rect(x, y, labelW, labelH, 'F');

    const innerX = x + innerPad;
    const innerY = y + innerPad;
    const innerW = labelW - innerPad * 2;
    const innerH = labelH - innerPad * 2;
    doc.setFillColor(255, 255, 255);
    doc.rect(innerX, innerY, innerW, innerH, 'F');

    doc.setTextColor(0, 0, 0);
    try {
      const fontList = doc.getFontList ? doc.getFontList() : {};
      doc.setFont(Object.keys(fontList).includes('FiraCode') ? 'FiraCode' : 'courier', 'normal');
    } catch (e) {
      doc.setFont('courier', 'normal');
    }
    doc.setFontSize(10);
    const logoW = 10;
    const logoH = 10;
    let nameX = innerX + 3;
    const nameY = innerY + 6;
    if (enterpriseLogoDataUrl) {
      const mime = enterpriseLogoDataUrl.startsWith('data:image/png') ? 'PNG' : 'JPEG';
      doc.addImage(enterpriseLogoDataUrl, mime, innerX + 3, innerY + 1, logoW, logoH);
      nameX = innerX + 3 + logoW + 4;
    }
    const nameText = enterpriseName ? `EMPRESA: ${enterpriseName}` : '';
    if (nameText) doc.text(nameText, nameX, nameY);

    const barcodeW = innerW - 8;
    const imgX = innerX + (innerW - barcodeW) / 2;
    const imgY = innerY + 10;
    doc.addImage(barcodeImage, 'JPEG', imgX, imgY, barcodeW, barcodeHeight);
  }

  const pageW = doc.internal.pageSize.getWidth();
  const usableW = pageW - margin * 2;
  const cols = Math.max(1, Math.floor((usableW + gap) / (labelW + gap)));
  let col = 0;
  let row = 0;
  const startX = margin;
  const startY = 10;

  for (let i = 0; i < passwords.length; i++) {
    const x = startX + col * (labelW + gap);
    const y = startY + row * (labelH + gap);
    const pageH = doc.internal.pageSize.getHeight();
    if (y + labelH + margin > pageH) {
      doc.addPage();
      col = 0;
      row = 0;
    }
    drawLabelAt(x, y, passwords[i]);

    col++;
    if (col >= cols) {
      col = 0;
      row++;
    }
  }

  doc.save('password-barcode.pdf');
}

generatePdfEl.addEventListener('click', async () => {
  const raw = resultEl.innerText;
  if (!raw) {
    alert('Generate a password first!');
    return;
  }
  const enterpriseName = enterpriseNameEl ? enterpriseNameEl.value || '' : '';
  const enterpriseLogoDataUrl = await readImageInputAsDataURL(enterpriseLogoEl);
  const passwords = raw.split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean);
  printPasswords(passwords, enterpriseName, enterpriseLogoDataUrl);
});

generateBatchEl.addEventListener('click', async () => {
  const n = parseInt(batchCountEl.value, 10) || 0;
  if (n <= 0) {
    alert('Digite uma quantidade válida (N > 0).');
    return;
  }

  const length = +lengthEl.value;
  const hasLower = lowercaseEl.checked;
  const hasUpper = uppercaseEl.checked;
  const hasNumber = numbersEl.checked;
  const hasSymbol = symbolsEl.checked;
  const enterpriseName = enterpriseNameEl ? enterpriseNameEl.value || '' : '';
  const category = categoryEl ? categoryEl.value || '' : '';

  const passwords = [];
  let anySaved = false;

  for (let i = 0; i < n; i++) {
    const pwd = generatePassword(hasLower, hasUpper, hasNumber, hasSymbol, length);
    passwords.push(pwd);
    const saved = await savePaswordToFirestore(pwd, length, hasUpper, hasLower, hasNumber, hasSymbol, enterpriseName, category);
    if (saved) anySaved = true;
  }

  resultEl.innerText = passwords.join('\n');
  const enterpriseLogoDataUrl = await readImageInputAsDataURL(enterpriseLogoEl);
  printPasswords(passwords, enterpriseName, enterpriseLogoDataUrl);
  if (anySaved) displayPasswordHistory();
});

generateEl.addEventListener('click', async () => {
  const length = Math.max(4, Math.min(20, +lengthEl.value || 10));
  const hasLower = lowercaseEl.checked;
  const hasUpper = uppercaseEl.checked;
  const hasNumber = numbersEl.checked;
  const hasSymbol = symbolsEl.checked;

  if (!hasLower && !hasUpper && !hasNumber && !hasSymbol) {
    alert('Selecione ao menos um tipo de caractere.');
    return;
  }

  const pwd = generatePassword(hasLower, hasUpper, hasNumber, hasSymbol, length);
  resultEl.innerText = pwd;

  const enterpriseName = enterpriseNameEl ? enterpriseNameEl.value || '' : '';
  const category = categoryEl ? categoryEl.value || '' : '';
  const saved = await savePaswordToFirestore(pwd, length, hasUpper, hasLower, hasNumber, hasSymbol, enterpriseName, category);
  if (saved) {
    displayPasswordHistory();
  }
});

if (loginBtn) {
  loginBtn.addEventListener('click', () => {
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;
    if (!email || !password) {
      setAuthError('Preencha email e senha');
      return;
    }
    loginUser(email, password);
  });
}

if (registerBtn) {
  registerBtn.addEventListener('click', () => {
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;
    if (!email || !password) {
      setAuthError('Preencha email e senha');
      return;
    }
    if (password.length < 6) {
      setAuthError('A senha deve ter pelo menos 6 caracteres');
      return;
    }
    registerUser(email, password);
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener('click', logoutUser);
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    showAppUI();
    displayPasswordHistory();
  } else {
    showAuthUI();
  }
});