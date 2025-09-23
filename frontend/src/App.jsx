import React, { useState } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Box } from '@chakra-ui/react';
import NavBar from './components/NavBar';
import reactLogo from './assets/react.svg';
import viteLogo from '/vite.svg';
import './App.css';
import Button from './components/Button.jsx';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// 페이지들 (각 파일이 따로 있다면 거기서 임포트하세요)
import Home from './pages/Home';
import Trend from './pages/Trend.jsx';
import Board from './pages/Board.jsx';
import TechStackSearch from './pages/TechStackSearch.jsx';
import TechDetail from './pages/TechDetail.jsx';
import SignIn from './pages/SignIn.jsx';
import Signup from './pages/Signup.jsx';

// 데모 홈을 그대로 쓰고 싶다면 컴포넌트로 감싸 홈 라우트에 배치
function HomeDemo() {
  const [count, setCount] = useState(0);
  const [palette, setPalette] = useState('primary');
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoDisabled, setDemoDisabled] = useState(false);
  console.log("jenkins test1");
  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>

      <h1>Vite + React</h1>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 16 }}>
        <Button>Primary</Button>
        <Button variant="outline">Primary Outline</Button>
        <Button variant="ghost">Primary Ghost</Button>
        <Button colorPalette="accent">Accent</Button>
        <Button colorPalette="accent" variant="outline">
          Accent Outline
        </Button>
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button borderRadius="full">Pill</Button>
      </div>

      <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label>
            <input
              type="radio"
              name="palette"
              value="primary"
              checked={palette === 'primary'}
              onChange={() => setPalette('primary')}
            />
            primary
          </label>
          <label>
            <input
              type="radio"
              name="palette"
              value="accent"
              checked={palette === 'accent'}
              onChange={() => setPalette('accent')}
            />
            accent
          </label>
          <label style={{ marginLeft: 12 }}>
            <input
              type="checkbox"
              checked={demoLoading}
              onChange={(e) => setDemoLoading(e.target.checked)}
            />
            loading
          </label>
          <label>
            <input
              type="checkbox"
              checked={demoDisabled}
              onChange={(e) => setDemoDisabled(e.target.checked)}
            />
            disabled
          </label>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Button colorPalette={palette} isLoading={demoLoading} isDisabled={demoDisabled}>
            Demo {palette}
          </Button>
          <Button
            colorPalette={palette}
            variant="outline"
            isLoading={demoLoading}
            isDisabled={demoDisabled}
          >
            Demo {palette} outline
          </Button>
          <Button
            colorPalette={palette}
            variant="ghost"
            isLoading={demoLoading}
            isDisabled={demoDisabled}
          >
            Demo {palette} ghost
          </Button>
        </div>
      </div>

      <div className="card">
        <button onClick={() => setCount((c) => c + 1)}>count is {count}</button>
        <p>
          Edit <code>src/App.jsx</code> and save to test HMR
        </p>
      </div>

      <p className="read-the-docs">Click on the Vite and React logos to learn more</p>
    </>
  );
}

export default function App() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/signup' || location.pathname === '/signin';

  return (
    <>
      {/* ✅ 인증 페이지가 아닐 때만 NavBar 표시 */}
      {!isAuthPage && <NavBar />}
      {/* ✅ 전역 토스트 컨테이너: 한 번만 */}
        <ToastContainer
          position="top-center"
          autoClose={3000}
          newestOnTop
          closeOnClick
          pauseOnHover
          bodyClassName={'toast-body'}
          toastStyle={{
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
          }}
        />

      {/* ✅ 페이지 영역 */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/trend" element={<Trend />} />
        <Route path="/board" element={<Board />} />
        <Route path="/stacks/search" element={<TechStackSearch />} />
        <Route path="/stacks/:id" element={<TechDetail />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </>
  );
}
