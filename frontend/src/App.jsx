import { useState } from 'react';
import { Box, VStack, Heading } from '@chakra-ui/react';
import reactLogo from './assets/react.svg';
import viteLogo from '/vite.svg';
import './App.css';
import Button from './components/Button.jsx';
import AuthInput from './components/AuthInput.jsx';
import SearchInput from './components/SearchInput.jsx';
import CardExamples from './components/CardExamples.jsx';
import DropdownExamples from './components/DropdownExamples.jsx';

function App() {
  const [count, setCount] = useState(0);
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [palette, setPalette] = useState('primary');
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoDisabled, setDemoDisabled] = useState(false);

  // ✅ SearchInput 테스트용 더미 state/handler
  const [keyword, setKeyword] = useState('');
  const handleSearchChange = (v) => setKeyword(v);
  const handleSearchSubmit = (v) => {
    console.log('검색 실행:', v);
  };
  const handleSearchClear = () => setKeyword('');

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

      {/* ✅ SearchInput Test */}
      <Box maxW="360px" mx="auto" mt={8} p={4}>
        <Heading as="h2" size="md" mb={4}>
          SearchInput Test
        </Heading>
        <SearchInput
          value={keyword}
          onChange={handleSearchChange}
          onSubmit={handleSearchSubmit}
          onClear={handleSearchClear}
          autoFocus
        />
      </Box>

      {/* AuthInput quick test */}
      <Box maxW="360px" mx="auto" mt={8} p={4}>
        <Heading as="h2" size="md" mb={4}>
          AuthInput Test
        </Heading>
        <VStack gap={3} align="stretch">
          <AuthInput
            label="Email"
            name="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            isRequired
          />
          <AuthInput
            label="Nickname"
            name="nickname"
            placeholder="nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
          <AuthInput
            label="Password"
            name="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            isRequired
          />
          <Button onClick={() => console.log({ email, nickname, password })}>Sign Up</Button>
        </VStack>
      </Box>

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
        <button onClick={() => setCount((count) => count + 1)}>count is {count}</button>
        <p>
          Edit <code>src/App.jsx</code> and save to test HMR
        </p>
      </div>

      <p className="read-the-docs">Click on the Vite and React logos to learn more</p>

      {/* Card 컴포넌트 예시 */}
      <Box mt={16}>
        <CardExamples />
      </Box>

      {/* Dropdown 컴포넌트 예시 */}
      <Box mt={16}>
        <DropdownExamples />
      </Box>
    </>
  );
}

export default App;
