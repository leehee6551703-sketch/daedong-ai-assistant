import React, { useState, useEffect } from "react";
import { Home } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { cn } from "../lib/utils";

export function Auth() {
  const [tab, setTab] = useState<"login" | "signup">("login");

  // Login State
  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [autoLogin, setAutoLogin] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Signup State
  const [signupName, setSignupName] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupCode, setSignupCode] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupStep, setSignupStep] = useState<1 | 2>(1); // 1: Before code request, 2: Code requested
  const [timer, setTimer] = useState(0);
  const [signupError, setSignupError] = useState("");

  // Global State
  const [toastMessage, setToastMessage] = useState("");
  const [isToastFading, setIsToastFading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setIsToastFading(false);
    setTimeout(() => {
      setIsToastFading(true);
      setTimeout(() => setToastMessage(""), 300);
    }, 2000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginPhone.replace(/[^0-9]/g, "").length < 10 || !loginPassword) {
      setLoginError("입력 정보를 다시 한번 확인해 주세요");
      return;
    }
    setLoginError("");
    navigate("/", {
      state: { toast: "환영합니다! 오늘 하루도 소 대박 나세요!" },
    });
  };

  const handleRequestCode = () => {
    if (signupPhone.replace(/[^0-9]/g, "").length < 10) {
      setSignupError("휴대폰 번호를 다시 한번 확인해 주세요");
      return;
    }
    setSignupError("");
    setSignupStep(2);
    setTimer(180); // 3 minutes
    showToast("인증번호를 발송했습니다. 문자 메시지를 확인해 주세요.");
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !signupName ||
      signupCode.replace(/[^0-9]/g, "").length !== 6 ||
      !signupPassword
    ) {
      setSignupError("입력 정보를 다시 한번 확인해 주세요");
      return;
    }
    setSignupError("");
    showToast("회원가입이 완료되었습니다. 로그인해 주세요.");

    // Switch to login tab and clear signup form
    setTab("login");
    setLoginPhone(signupPhone);
    setSignupName("");
    setSignupPhone("");
    setSignupCode("");
    setSignupPassword("");
    setSignupStep(1);
    setTimer(0);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const inputClasses = (error: boolean) =>
    cn(
      "bg-slate-50 dark:bg-slate-800 border-2 rounded-2xl px-5 py-4 text-[16px] md:text-[18px] outline-none transition-all dark:text-white placeholder:dark:text-slate-400 font-bold",
      error
        ? "border-red-500 focus:bg-white dark:focus:bg-slate-700"
        : "border-slate-200 dark:border-slate-600 focus:border-main-deep focus:bg-white dark:focus:bg-slate-700",
    );

  return (
    <div className="flex flex-col flex-1 bg-slate-50 dark:bg-[#111827] min-h-full overflow-y-auto p-5 relative">
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-main-deep/5 dark:bg-main-deep/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 rounded-full bg-point-accent/5 dark:bg-point-accent/10 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md flex flex-col z-10 py-6 md:py-12 m-auto">
        <div className="w-full h-auto min-h-[500px] bg-white dark:bg-[#1F2937] p-6 md:p-10 rounded-[2.5rem] shadow-[0_8px_40px_rgb(0,0,0,0.06)] dark:shadow-none border border-gray-100 dark:border-slate-700 shrink-0 flex flex-col">
          {/* Tabs */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl mb-8 shrink-0">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setSignupError("");
                setLoginError("");
              }}
              className={cn(
                "flex-1 py-3.5 text-[16px] md:text-[18px] font-black rounded-xl transition-all min-h-[48px]",
                tab === "login"
                  ? "bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300",
              )}
            >
              로그인
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("signup");
                setSignupError("");
                setLoginError("");
              }}
              className={cn(
                "flex-1 py-3.5 text-[16px] md:text-[18px] font-black rounded-xl transition-all min-h-[48px]",
                tab === "signup"
                  ? "bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300",
              )}
            >
              회원가입
            </button>
          </div>

          {tab === "login" ? (
            <form
              onSubmit={handleLogin}
              className="flex flex-col gap-5 animate-in fade-in slide-in-from-left-4 duration-300"
            >
              <div className="flex flex-col gap-1.5">
                <label className="text-[14px] font-bold text-gray-700 dark:text-gray-300 ml-1">
                  휴대폰 번호
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="'-' 없이 숫자만"
                  value={loginPhone}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9]/g, "");
                    setLoginPhone(val);
                    setLoginError("");
                  }}
                  className={inputClasses(!!loginError)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[14px] font-bold text-gray-700 dark:text-gray-300 ml-1">
                  비밀번호
                </label>
                <input
                  type="password"
                  placeholder="비밀번호 입력"
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    setLoginError("");
                  }}
                  className={inputClasses(!!loginError)}
                />
              </div>

              {loginError && (
                <p className="text-red-500 font-bold text-[15px] pl-2 -mt-2">
                  {loginError}
                </p>
              )}

              <label className="flex items-center gap-3 mt-1 cursor-pointer p-2 -ml-2 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700/50 active:bg-gray-100 dark:active:bg-slate-700 transition-colors w-max select-none">
                <input
                  type="checkbox"
                  checked={autoLogin}
                  onChange={(e) => setAutoLogin(e.target.checked)}
                  className="w-6 h-6 rounded-md border-gray-300 dark:border-slate-500 text-main-deep dark:text-[#4ADE80] focus:ring-main-deep dark:bg-slate-800 accent-main-deep shrink-0 outline-none cursor-pointer"
                />
                <span className="text-[16px] md:text-[18px] font-bold text-gray-700 dark:text-gray-300">
                  자동 로그인
                </span>
              </label>

              <button
                type="submit"
                className="w-full bg-main-deep text-white font-black text-[18px] md:text-[20px] tracking-wide min-h-[64px] py-4 rounded-2xl mt-4 active:scale-95 transition-all shadow-[0_4px_20px_rgb(21,71,36,0.3)] hover:bg-main-deep/90 break-keep flex items-center justify-center"
              >
                로그인 하기
              </button>

              <div className="mt-4 flex justify-center items-center">
                <button
                  type="button"
                  onClick={() => {
                    setTab("signup");
                    setSignupError("");
                    setLoginError("");
                  }}
                  className="text-[16px] font-bold text-gray-500 dark:text-gray-400 hover:text-main-deep dark:text-[#4ADE80] transition-colors p-4 min-h-[48px] active:scale-95"
                >
                  계정이 없으신가요? 회원가입
                </button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={handleSignup}
              className="flex flex-col gap-5 animate-in fade-in slide-in-from-right-4 duration-300"
            >
              <div className="flex flex-col gap-1.5">
                <label className="text-[14px] font-bold text-gray-700 dark:text-gray-300 ml-1">
                  이름 (또는 농장 이름)
                </label>
                <input
                  type="text"
                  placeholder="이름 입력"
                  value={signupName}
                  onChange={(e) => {
                    setSignupName(e.target.value);
                    setSignupError("");
                  }}
                  className={inputClasses(!!signupError)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[14px] font-bold text-gray-700 dark:text-gray-300 ml-1">
                  휴대폰 번호
                </label>
                <div className="flex flex-col gap-[12px]">
                  <input
                    type="tel"
                    inputMode="numeric"
                    placeholder="'-' 없이 숫자만"
                    value={signupPhone}
                    disabled={signupStep === 2}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9]/g, "");
                      setSignupPhone(val);
                      setSignupError("");
                    }}
                    className={cn(inputClasses(!!signupError), "w-full")}
                  />
                  <button
                    type="button"
                    onClick={handleRequestCode}
                    disabled={timer > 0 || signupPhone.length < 10}
                    className="auth-button w-full px-4 py-4 min-h-[56px] rounded-2xl flex flex-row justify-center items-center gap-2 transition-all"
                  >
                    {timer > 0 ? (
                      <>
                        <span className="text-[18px] font-black leading-tight">
                          재전송
                        </span>
                        <span className="text-[18px] font-black leading-tight border-l border-white/30 pl-2 ml-1">
                          {formatTime(timer)}
                        </span>
                      </>
                    ) : (
                      <span className="text-[18px] font-black">
                        인증번호 받기
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {signupStep === 2 && (
                <div className="flex flex-col gap-1.5 animate-in slide-in-from-top-2">
                  <label className="text-[14px] font-bold text-gray-700 dark:text-gray-300 ml-1">
                    인증번호
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    placeholder="6자리 입력"
                    maxLength={6}
                    value={signupCode}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9]/g, "");
                      setSignupCode(val);
                      setSignupError("");
                    }}
                    className={cn(
                      inputClasses(!!signupError),
                      "tracking-[0.5em]",
                    )}
                  />
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-[14px] font-bold text-gray-700 dark:text-gray-300 ml-1">
                  비밀번호
                </label>
                <input
                  type="password"
                  placeholder="비밀번호 설정"
                  value={signupPassword}
                  onChange={(e) => {
                    setSignupPassword(e.target.value);
                    setSignupError("");
                  }}
                  className={inputClasses(!!signupError)}
                />
              </div>

              {signupError && (
                <p className="text-red-500 font-bold text-[15px] pl-2 -mt-2">
                  {signupError}
                </p>
              )}

              <button
                type="submit"
                className="w-full bg-main-deep text-white font-black text-[18px] md:text-[20px] tracking-wide min-h-[64px] py-4 rounded-2xl mt-4 active:scale-95 transition-all shadow-[0_4px_20px_rgb(21,71,36,0.3)] hover:bg-main-deep/90 break-keep flex items-center justify-center disable:opacity-50"
              >
                회원가입 완료
              </button>
            </form>
          )}
        </div>

        <Link
          to="/"
          className="mt-8 mb-4 md:mb-12 flex items-center justify-center gap-2 text-gray-500 dark:text-[#FFFFFF] font-bold hover:text-gray-900 transition-colors shrink-0 text-[16px] md:text-[18px] break-keep bg-white/70 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl py-4 shadow-sm border border-gray-100 dark:border-slate-600 active:scale-95 min-h-[56px]"
        >
          <Home className="w-5 h-5 shrink-0" /> 홈으로 돌아가기
        </Link>
      </div>

      {toastMessage && (
        <div
          className={cn(
            "fixed bottom-[60px] left-1/2 -translate-x-1/2 z-[300] bg-[rgba(0,0,0,0.8)] text-[#FFFFFF] font-bold px-6 py-3.5 rounded-full shadow-2xl flex items-center justify-center pointer-events-none w-auto whitespace-nowrap shadow-[0_4px_12px_rgba(0,0,0,0.5)]",
            isToastFading
              ? "animate-out fade-out slide-out-to-bottom-2 duration-300 fill-mode-forwards"
              : "animate-in fade-in slide-in-from-bottom-5 duration-300",
          )}
        >
          <span className="text-[16px] tracking-tight">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
