## 📌 학습 주제
React 라이브러리에 대해 공부하고 React + JavaScript 기초를 학습함.

---

## 📝 학습 내용 정리
# React + JavaScript 학습 정리

## 1. React 기본 철학
- **Vue**: 프레임워크 (라우터/스토어 내장)
- **React**: 라이브러리 (UI 중심, 라우터/스토어는 별도)

👉 React는 자유도가 높고, JavaScript 덕분에 컴포넌트 간 데이터 타입을 엄격히 관리 가능.

---

## 2. JSX 문법
- Vue: HTML 템플릿 안에 {{}}로 데이터 바인딩.
- React: JSX라는 JavaScript 확장 문법을 씀 → HTML과 JS가 한 파일에 섞여있음.

```
// React
function App() {
  const name = "Jenny";
  return <h1>Hello, {name}!</h1>;
}

👉 Vue의 <template> + <script>를 합쳐놓은 느낌.
```

---

## 3. 컴포넌트 & Props
- Vue: `props: { text: String }`
- React: `type` 혹은 `interface`로 Props 정의

```tsx
type ButtonProps = {
  text: string;
};

function Button({ text }: ButtonProps) {
  return <button>{text}</button>;
}
```

---

## 4. 상태 관리 (State)
- Vue: `ref(0)`
- React: `useState` + 제네릭

```tsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState<number>(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

---

## 5. 이벤트 처리
- Vue: `@click="fn"`
- React: `onClick={fn}` + 이벤트 타입 지정

```tsx
const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  console.log("clicked!");
};

<button onClick={handleClick}>Click</button>
```

---

## 6. 양방향 바인딩
- Vue: `v-model`
- React: `value + onChange` (TS에서 이벤트 타입 필수)

```tsx
function InputBox() {
  const [text, setText] = useState<string>("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
  };

  return <input value={text} onChange={handleChange} />;
}
```

---

## 7. Lifecycle → useEffect
- Vue: `onMounted`, `onUnmounted`
- React: `useEffect`

```tsx
import { useEffect } from "react";

useEffect(() => {
  console.log("mounted");
  return () => console.log("unmounted");
}, []);
```

---

## 8. 조건부 렌더링 & 반복
- Vue: `v-if`, `v-for`
- React: JS 문법 (`&&`, `map`)

```tsx
{isVisible && <p>보인다!</p>}

{items.map((item: string, idx: number) => (
  <li key={idx}>{item}</li>
))}
```

---

## 9. 스타일링
- Vue: `<style scoped>`
- React: CSS Modules, Tailwind, styled-components 등 선택 가능

```tsx
import styles from "./App.module.css";

function App() {
  return <h1 className={styles.title}>Hello</h1>;
}
```

---

## 10. 라우터 & 전역 상태
- Vue: Vue Router, Pinia
- React: React Router, Redux/Zustand/Recoil

---

## 📊 Vue ↔ React + TS 비교표

| Vue.js                  | React + TypeScript                 |
|--------------------------|-------------------------------------|
| `ref(0)`                 | `useState<number>(0)`              |
| `props: { msg: String }` | `type Props = { msg: string }`     |
| `v-model="input"`        | `value={input} onChange={fn}`      |
| `@click="fn"`            | `onClick={(e) => fn(e)}`           |
| `onMounted`              | `useEffect(() => {...}, [])`       |
| `onUnmounted`            | `useEffect cleanup return`         |
| `v-if="ok"`              | `{ok && <div>...</div>}`           |
| `v-for="item in items"`  | `{items.map(...)} `                |
| Vue Router               | React Router                       |
| Pinia                    | Redux / Zustand / Recoil           |

---

# React 스타일링: Bootstrap vs Tailwind

## Bootstrap 사용하기
```bash
npm install bootstrap
```

```tsx
// index.tsx
import "bootstrap/dist/css/bootstrap.min.css";

function App() {
  return <button className="btn btn-primary">버튼</button>;
}
```

또는 **React-Bootstrap** 라이브러리 사용:
```bash
npm install react-bootstrap bootstrap
```

```tsx
import Button from "react-bootstrap/Button";

function App() {
  return <Button variant="primary">버튼</Button>;
}
```

---

# Tailwind CSS 사용하기 (React + TS)

## 설치
```bash
npm i -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**tailwind.config.js**
```js
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#6c9bcf', dark: '#1d2b50' },
      },
      fontFamily: { sans: ['Noto Sans KR', 'ui-sans-serif', 'system-ui'] },
    },
  },
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/typography')],
}
```

**index.css**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## 예시: 기본 컴포넌트
```tsx
export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 p-6 dark:bg-gray-900">
      <div className="mx-auto max-w-md rounded-2xl bg-white p-6 shadow dark:bg-gray-800">
        <h1 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white">
          Tailwind 시작 🎉
        </h1>
        <button className="w-full rounded-lg bg-brand px-4 py-2 font-medium text-white hover:bg-brand/90 active:scale-[.98]">
          기본 버튼
        </button>
      </div>
    </div>
  );
}
```

---

## Tailwind 자주 쓰는 패턴
- 반응형: `md:grid-cols-2 lg:grid-cols-3`
- 상태: `hover:`, `focus:`, `active:`
- 조건부 클래스: `clsx` 라이브러리 활용
- 그룹 상태: `group-hover`, `peer-checked`

---

## 다크모드 토글
```tsx
export function DarkModeToggle() {
  const toggle = () => document.documentElement.classList.toggle('dark');
  return (
    <button onClick={toggle} className="rounded border px-3 py-1 dark:border-gray-700">
      다크모드 토글
    </button>
  );
}
```

---


