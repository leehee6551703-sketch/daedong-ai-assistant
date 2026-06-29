import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// 사장님이 발급받으신 대동테크 AI 전용 진짜 파이어베이스 설정 세트
const firebaseConfig = {
  apiKey: "AIzaSyAPzuSQz4iCe7cv5D5eboo8t4QniJjK5a0",
  authDomain: "daedongtech-ai.firebaseapp.com",
  projectId: "daedongtech-ai",
  storageBucket: "daedongtech-ai.firebasestorage.app",
  messagingSenderId: "242611923595",
  appId: "1:242611923595:web:7c557a9617a9d09560828e",
  measurementId: "G-NVC6SD34T7"
};

// 파이어베이스 시작하기
const app = initializeApp(firebaseConfig);

// 전화(SMS) 인증 기능을 로그인 화면에서 쓸 수 있도록 내보내기
export const auth = getAuth(app);