// Firebase Authentication & Firestore Functions

console.log('firebase-auth.js loaded');

// Verificar se Firebase está disponível
if (typeof firebase === 'undefined') {
  console.error('Firebase not loaded!');
  alert('Erro: Firebase não foi carregado. Verifique sua conexão com a internet.');
} else {
  console.log('Firebase is available');
}

function showAuthUI() {
  console.log('Showing auth UI');
  document.getElementById('auth-container').style.display = 'flex';
  document.getElementById('app-container').style.display = 'none';
}

function showAppUI() {
  console.log('Showing app UI');
  document.getElementById('auth-container').style.display = 'none';
  document.getElementById('app-container').style.display = 'block';
  updateUserDisplay();
}

function updateUserDisplay() {
  const user = firebase.auth().currentUser;
  if (user) {
    document.getElementById('user-email').textContent = user.email;
  }
}

// Login com email e senha
function loginUser(email, password) {
  console.log('Attempting login for:', email);
  firebase.auth().signInWithEmailAndPassword(email, password)
    .then((userCredential) => {
      console.log('Login bem-sucedido:', userCredential.user.email);
      showAppUI();
    })
    .catch((error) => {
      console.error('Login error:', error);
      alert('Erro ao fazer login: ' + error.message);
    });
}

// Registrar novo usuário
function registerUser(email, password) {
  console.log('Attempting registration for:', email);
  firebase.auth().createUserWithEmailAndPassword(email, password)
    .then((userCredential) => {
      console.log('Usuário registrado:', userCredential.user.email);
      showAppUI();
    })
    .catch((error) => {
      console.error('Registration error:', error);
      alert('Erro ao registrar: ' + error.message);
    });
}

// Logout
function logoutUser() {
  firebase.auth().signOut()
    .then(() => {
      console.log('Logout bem-sucedido');
      showAuthUI();
      document.getElementById('login-form').reset();
    })
    .catch((error) => {
      alert('Erro ao fazer logout: ' + error.message);
    });
}

// Salvar senha no Firestore
async function savePaswordToFirestore(password, length, hasUpper, hasLower, hasNumber, hasSymbol, enterpriseName) {
  const user = firebase.auth().currentUser;
  
  if (!user) {
    alert('Você precisa estar logado para salvar o histórico');
    return;
  }

  try {
    await firebase.firestore().collection('users').doc(user.uid).collection('passwords').add({
      password: password,
      length: length,
      uppercase: hasUpper,
      lowercase: hasLower,
      numbers: hasNumber,
      symbols: hasSymbol,
      enterpriseName: enterpriseName || 'Sem empresa',
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      timestamp: new Date().toLocaleString('pt-BR')
    });
    
    console.log('Senha salva no histórico');
  } catch (error) {
    console.error('Erro ao salvar senha:', error);
  }
}

// Carregar histórico de senhas
async function loadPasswordHistory() {
  const user = firebase.auth().currentUser;
  
  if (!user) return [];

  try {
    const snapshot = await firebase.firestore()
      .collection('users')
      .doc(user.uid)
      .collection('passwords')
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get();

    const passwords = [];
    snapshot.forEach((doc) => {
      passwords.push({
        id: doc.id,
        ...doc.data()
      });
    });

    return passwords;
  } catch (error) {
    console.error('Erro ao carregar histórico:', error);
    return [];
  }
}

// Exibir histórico de senhas
async function displayPasswordHistory() {
  const historyContainer = document.getElementById('password-history');
  const passwords = await loadPasswordHistory();

  if (passwords.length === 0) {
    historyContainer.innerHTML = '<p style="color: #aaa; text-align: center;">Nenhuma senha no histórico ainda.</p>';
    return;
  }

  let html = '<table style="width: 100%; font-size: 12px; border-collapse: collapse;">';
  html += '<tr style="border-bottom: 1px solid #555;"><th style="text-align: left; padding: 5px;">Senha</th><th style="text-align: left; padding: 5px;">Empresa</th><th style="text-align: left; padding: 5px;">Data</th><th style="text-align: left; padding: 5px;">Config</th></tr>';

  passwords.forEach((pwd) => {
    const config = `U:${pwd.uppercase ? 'S' : 'N'} L:${pwd.lowercase ? 'S' : 'N'} N:${pwd.numbers ? 'S' : 'N'} S:${pwd.symbols ? 'S' : 'N'}`;
    html += `<tr style="border-bottom: 1px solid #333;">
              <td style="padding: 5px; font-family: monospace; word-break: break-all;">${pwd.password}</td>
              <td style="padding: 5px;">${pwd.enterpriseName}</td>
              <td style="padding: 5px; white-space: nowrap;">${pwd.timestamp}</td>
              <td style="padding: 5px; font-size: 10px;">${config}</td>
            </tr>`;
  });

  html += '</table>';
  historyContainer.innerHTML = html;
}

// Monitorar autenticação
console.log('Setting up auth state listener...');
try {
  firebase.auth().onAuthStateChanged((user) => {
    console.log('Auth state changed:', user ? 'logged in' : 'logged out');
    if (user) {
      console.log('User logged in:', user.email);
      showAppUI();
      displayPasswordHistory();
    } else {
      console.log('No user, showing auth UI');
      showAuthUI();
    }
  });
} catch (error) {
  console.error('Error setting up auth listener:', error);
  alert('Erro ao configurar autenticação: ' + error.message);
}
