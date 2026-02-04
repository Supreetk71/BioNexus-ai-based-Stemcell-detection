// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBvdNzF0U25f9ITLMAJkCUKj14ZCecN7J4",
  authDomain: "bionexsus-f0361.firebaseapp.com",
  projectId: "bionexsus-f0361",
  storageBucket: "bionexsus-f0361.firebasestorage.app",
  messagingSenderId: "516541500650",
  appId: "1:516541500650:web:c6a15c158e51e8b4c49b93",
  measurementId: "G-L4FCZERH8J"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);