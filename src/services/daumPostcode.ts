const POSTCODE_SCRIPT_URL = "https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";

export type DaumAddress = {
  zonecode: string;
  roadAddress: string;
  jibunAddress: string;
  userSelectedType: "R" | "J";
};

type PostcodeConstructor = new (options: {
  oncomplete: (data: DaumAddress) => void;
  onclose: () => void;
}) => { open: () => void };

declare global {
  interface Window { daum?: { Postcode: PostcodeConstructor }; }
}

let scriptPromise: Promise<void> | null = null;

function loadPostcodeScript() {
  if (window.daum?.Postcode) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${POSTCODE_SCRIPT_URL}"]`);
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener("error", () => {
      scriptPromise = null;
      reject(new Error("주소 검색 서비스를 불러오지 못했습니다."));
    }, { once: true });
    if (!existing) {
      script.src = POSTCODE_SCRIPT_URL;
      script.async = true;
      document.head.appendChild(script);
    }
  });
  return scriptPromise;
}

export async function openDaumPostcode() {
  await loadPostcodeScript();
  return new Promise<DaumAddress | null>((resolve, reject) => {
    const Postcode = window.daum?.Postcode;
    if (!Postcode) {
      reject(new Error("주소 검색 서비스를 사용할 수 없습니다."));
      return;
    }
    new Postcode({
      oncomplete: resolve,
      onclose: () => resolve(null),
    }).open();
  });
}
