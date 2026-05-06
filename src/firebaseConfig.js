// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyArT_DDhcZwhRadBvelinVg_ip2EYt2Sjo",
    authDomain: "certiprep-526a5.firebaseapp.com",
    projectId: "certiprep-526a5",
    storageBucket: "certiprep-526a5.firebasestorage.app",
    messagingSenderId: "144770149",
    appId: "1:144770149:web:1f53321b16bfef6348b28c",
    measurementId: "G-GQLDQG9JCW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const db = getFirestore(app);