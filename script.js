import { db, auth } from './firebase-config.js';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// =========================================================
// 🚀 AUTO-LOGIN GUARD (Agar user pehle se login hai)
// =========================================================
const checkUserSession = () => {
    const storedUser = localStorage.getItem('kingcobra_current');
    if (storedUser) {
        try {
            const userData = JSON.parse(storedUser);
            if (userData && userData.email) {
                window.location.replace("dashboard.html");
                return true;
            }
        } catch (e) { localStorage.removeItem('kingcobra_current'); }
    }
    return false;
};

window.addEventListener('pageshow', function(event) {
    if (event.persisted) { checkUserSession(); }
});

if (checkUserSession()) {
    throw new Error("Redirecting to dashboard...");
}

document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const forgotForm = document.getElementById('forgotForm');
    
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const authToggle = document.getElementById('authToggle');

    // =========================================================
    // 🔥 NAYA CODE: Referral Link se aane wala user detect karo
    // =========================================================
    const urlParams = new URLSearchParams(window.location.search);
    const refFromURL = urlParams.get('ref');

    if (refFromURL) {
        // URL se aaya referral code clean karein
        var cleanReferral = decodeURIComponent(refFromURL).trim().toLowerCase();
        
        // 1. Referral input mein set karein
        const referralInput = document.getElementById('signupReferral');
        if(referralInput) {
            referralInput.value = cleanReferral;
        }

        // 2. Direct Signup tab kholo
        setTimeout(() => {
            switchForm('signup');
        }, 100);
    }

    // HTML Validation hatao
    document.querySelectorAll('input').forEach(input => {
        input.removeAttribute('required');
    });

    // Toast Function
    function showToast(message, type) {
        const container = document.getElementById("toast-container");
        if(!container) return;
        
        const toast = document.createElement("div");
        toast.className = `toast ${type}`;
        let iconClass = type === 'error' ? 'fa-face-sad-tear' : 'fa-face-laugh-beam';
        
        toast.innerHTML = `<i class="fa-solid ${iconClass}"></i><span>${message}</span>`;
        container.appendChild(toast);
        
        setTimeout(() => toast.classList.add("show"), 10);
        setTimeout(() => {
            toast.classList.remove("show");
            setTimeout(() => toast.remove(), 400);
        }, 3500);
    }

    // Switch Forms
    function switchForm(type) {
        loginForm.classList.add('hidden'); signupForm.classList.add('hidden'); forgotForm.classList.add('hidden');
        loginBtn.classList.remove('active'); signupBtn.classList.remove('active');

        if(type === 'login') { loginForm.classList.remove('hidden'); loginBtn.classList.add('active'); authToggle.style.display = 'flex'; }
        else if(type === 'signup') { signupForm.classList.remove('hidden'); signupBtn.classList.add('active'); authToggle.style.display = 'flex'; }
        else if(type === 'forgot') { forgotForm.classList.remove('hidden'); authToggle.style.display = 'none'; }
    }

    loginBtn.addEventListener('click', () => switchForm('login'));
    signupBtn.addEventListener('click', () => switchForm('signup'));
    document.getElementById('forgotLink').addEventListener('click', (e) => { e.preventDefault(); switchForm('forgot'); });
    document.getElementById('goToSignup').addEventListener('click', (e) => { e.preventDefault(); switchForm('signup'); });
    document.getElementById('goToLogin').addEventListener('click', (e) => { e.preventDefault(); switchForm('login'); });
    document.getElementById('backToLogin').addEventListener('click', (e) => { e.preventDefault(); switchForm('login'); });

    // Password Show/Hide
    document.querySelectorAll('.toggle-password').forEach(icon => {
        icon.addEventListener('click', () => {
            const input = icon.previousElementSibling;
            if (input.type === 'password') { input.type = 'text'; icon.classList.replace('fa-eye-slash', 'fa-eye'); } 
            else { input.type = 'password'; icon.classList.replace('fa-eye', 'fa-eye-slash'); }
        });
    });

    // =========================================================
    // 4. SIGNUP LOGIC
    // =========================================================
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById("signupName").value.trim();
        const email = document.getElementById("signupEmail").value.trim();
        const password = document.getElementById("signupPassword").value.trim();
        const btn = document.getElementById("signupSubmitBtn");
        
        // Referral code uthao (Agar URL se aaya hai to wohi, warna box mein jo likha hai)
        var referral = document.getElementById("signupReferral").value.trim() || "None";

        if (!name || !email || !password) { showToast("Please fill all details!", "error"); return; }
        if (password.length < 6) { showToast("Password must be 6+ characters.", "error"); return; }

        btn.textContent = "Creating..."; btn.disabled = true;

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Khud ka referral code ghalat na ho isliye check
            if (referral.toLowerCase() === email.toLowerCase()) { referral = "None"; }

            await setDoc(doc(db, "users", user.uid), {
                fullName: name, 
                email: email, 
                referral: referral, 
                referralCode: referral, 
                status: "active", 
                balance: 0, 
                totalDeposit: 0, 
                totalWithdraw: 0, 
                totalInvest: 0,
                createdAt: new Date().toISOString()
            });

            localStorage.setItem('kingcobra_current', JSON.stringify({ name: name, email: email, referral: referral }));
            showToast("Account Created Successfully!", "success");
            setTimeout(() => window.location.replace("dashboard.html"), 1500);

        } catch (error) {
            showToast("Email already registered.", "error");
            btn.textContent = "Sign Up"; btn.disabled = false;
        }
    });

    // =========================================================
    // 5. LOGIN LOGIC
    // =========================================================
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value.trim();
        const btn = document.getElementById("loginSubmitBtn");

        if (!email || !password) { showToast("Please enter Email and Password!", "error"); return; }

        btn.textContent = "Checking..."; btn.disabled = true;

        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            const userDocSnap = await getDoc(doc(db, "users", user.uid));

            let name = "User";
            let refCode = "None";

            if (userDocSnap.exists()) {
                const userData = userDocSnap.data();
                if (userData.status === 'blocked' || userData.blocked === true) {
                    await signOut(auth);
                    showToast("Account Blocked by Admin!", "error");
                    btn.textContent = "Log In"; btn.disabled = false;
                    return;
                }
                name = userData.fullName || userData.name || "User";
                refCode = userData.referral || userData.referralCode || "None";
            }

            localStorage.setItem('kingcobra_current', JSON.stringify({ name: name, email: email, referral: refCode }));
            showToast("Login Successful!", "success");
            setTimeout(() => window.location.replace("dashboard.html"), 800);

        } catch (error) {
            showToast("Invalid Email or Password!", "error");
            btn.textContent = "Log In"; btn.disabled = false;
        }
    });

    // =========================================================
    // 6. FORGOT PASSWORD LOGIC
    // =========================================================
    forgotForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById("forgotEmail").value.trim();
        if (!email) { showToast("Please enter your email!", "error"); return; }
        try {
            await sendPasswordResetEmail(auth, email);
            showToast("Reset link sent to Gmail!", "success");
            setTimeout(() => switchForm('login'), 3000);
        } catch (error) { 
            showToast("Email not found!", "error"); 
        }
    });
});