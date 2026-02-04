import { initializeApp, getApps } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBvdNzF0U25f9ITLMAJkCUKj14ZCecN7J4",
  authDomain: "bionexsus-f0361.firebaseapp.com",
  projectId: "bionexsus-f0361",
  storageBucket: "bionexsus-f0361.appspot.com",
  messagingSenderId: "516541500650",
  appId: "1:516541500650:web:c6a15c158e51e8b4c49b93",
  measurementId: "G-L4FCZERH8J"
};

let app;
let auth: Auth;

if (typeof window !== "undefined") {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
}

export { app, auth };