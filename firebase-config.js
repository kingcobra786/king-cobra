import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    doc, 
    query, 
    where, 
    onSnapshot, 
    getDocs, 
    getDoc, 
    updateDoc, 
    setDoc, 
    addDoc, 
    deleteDoc,
    increment,
    arrayUnion,
    arrayRemove,
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyCeqLtfYkua25PFtBCHcWmv_Qvx137meT0",
    authDomain: "digital-empire-ccb77.firebaseapp.com",
    projectId: "digital-empire-ccb77",
    storageBucket: "digital-empire-ccb77.firebasestorage.app",
    messagingSenderId: "1093877817409",
    appId: "1:1093877817409:web:74613035f00f09fea766c0",
    measurementId: "G-KDSL2JVDBT"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Yahan sab kuch export kar diya gaya hai
export { 
    db, 
    auth, 
    collection, 
    doc, 
    query, 
    where, 
    onSnapshot, 
    getDocs, 
    getDoc, 
    updateDoc, 
    setDoc, 
    addDoc, 
    deleteDoc,
    increment,
    arrayUnion,
    arrayRemove,
    serverTimestamp,
    onAuthStateChanged
};