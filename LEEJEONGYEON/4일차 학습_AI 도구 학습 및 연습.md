## 📌 학습 주제
라이브 시간에 배운 AI 툴(Cursor, Gemini, Amazon Q을 학습하고 세팅함. 

---

## 📝 학습 내용 정리

## 0) 빠른 선택 가이드

-   **속도/품질 밸런스 + 프론트 실전**: **Cursor**(추천)
-   **문서요약/검색·설명형 보조**: **VS Code Gemini** (Cursor와 병행
    설치해도 충돌 없음)

------------------------------------------------------------------------

## 1) Cursor: 10분 설치 → 바로 쓰는 셋업

1)  설치\

-   https://www.cursor.com → OS별 설치 → GitHub로 로그인\
-   기존 VS Code 확장 대부분 호환 (ESLint, Prettier 등)

2)  기본 설정\

-   Settings → "AI" 검색
    -   **Codebase Indexing**: On (프로젝트 컨텍스트 학습)\
    -   **Inline Autocomplete**: On (Tab으로 자동완성)\
    -   **Model**: 기본(General)로 시작, 느리면 Lightweight, 깊게
        리팩터링 시 Advanced로 스위칭

3)  폴더 권한/비밀정보\

-   `.env*`는 **인덱싱 제외**: Cursor → Settings → Ignore paths에 추가\
-   사내·민감 문서 폴더도 제외

------------------------------------------------------------------------

## 2) Cursor 실전 루틴 (React + Chakra 전용)

### A. "/edit"로 코드 조각 리팩토링

-   파일에서 블록 선택 → `Cmd/Ctrl + K` → **Edit with AI**

-   프롬프트 예시

        이 Button 컴포넌트를 Chakra UI v3 스타일 가이드에 맞춰 리팩토링해줘.
        - 변형: solid/outline/ghost
        - size: sm/md/lg
        - 색 토큰은 brand.* 사용
        - a11y: aria-label/role 처리
        - Storybook 예시도 생성

### B. "/chat"로 새 컴포넌트 생성

-   프로젝트 루트에서 `Cmd/Ctrl + L` (Chat) →

        Chakra UI v3로 반응형 헤더 만들자.
        - 좌: 로고
        - 우: 메뉴 5개 + 모바일에선 Drawer
        - Zustand로 isOpen 전역 상태 관리
        - React Router에 맞춰 NavLink 제공
        - 테스트: React Testing Library 스켈레톤 생성
        파일 구조/경로까지 제안해줘.

### C. "/composer"로 파일 여러 개 한 번에

-   "Create Files" → 요구사항 던지면 폴더/파일까지 생성 제안

        다음 구조로 생성:
        src/components/layout/Header.tsx
        src/store/ui.ts
        src/theme/index.ts (customTheme)
        src/routes/index.tsx
        Chakra 기본 테마 확장 포함

------------------------------------------------------------------------

## 3) 즉시 붙여 쓰는 스니펫 모음

### (1) Chakra 커스텀 테마 스켈레톤

``` ts
// src/theme/index.ts
import { extendTheme } from "@chakra-ui/react";

const colors = {
  brand: {
    50:  "#f5f3ff",
    100: "#ede9fe",
    200: "#ddd6fe",
    300: "#c4b5fd",
    400: "#a78bfa",
    500: "#8b5cf6", // 메인
    600: "#7c3aed",
    700: "#6d28d9",
    800: "#5b21b6",
    900: "#4c1d95",
  },
};

const components = {
  Button: {
    baseStyle: {
      rounded: "2xl",
      fontWeight: 600,
    },
    variants: {
      solid: { bg: "brand.500", color: "white", _hover: { bg: "brand.600" } },
      outline: { borderColor: "brand.500", color: "brand.600", _hover: { bg: "brand.50" } },
      ghost: { color: "brand.600", _hover: { bg: "brand.50" } },
    },
    defaultProps: { variant: "solid", size: "md" },
  },
};

export const theme = extendTheme({ colors, components });
```

### (2) Zustand 전역 UI 스토어

``` ts
// src/store/ui.ts
import { create } from "zustand";

type UIState = {
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
};

export const useUI = create<UIState>((set) => ({
  isDrawerOpen: false,
  openDrawer: () => set({ isDrawerOpen: true }),
  closeDrawer: () => set({ isDrawerOpen: false }),
  toggleDrawer: () => set((s) => ({ isDrawerOpen: !s.isDrawerOpen })),
}));
```

### (3) TanStack Query 기본 세팅 + 예시 훅

``` ts
// src/lib/queryClient.ts
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
```

``` ts
// src/hooks/useProducts.ts
import { useQuery } from "@tanstack/react-query";

async function fetchProducts() {
  const res = await fetch("/api/products");
  if (!res.ok) throw new Error("Failed");
  return res.json();
}

export function useProducts() {
  return useQuery({ queryKey: ["products"], queryFn: fetchProducts });
}
```

### (4) 반응형 헤더 (Chakra + Zustand)

``` tsx
// src/components/layout/Header.tsx
import { Box, Flex, HStack, IconButton, useColorModeValue, Drawer, DrawerOverlay, DrawerContent, DrawerBody, Button } from "@chakra-ui/react";
import { Menu } from "lucide-react";
import { useUI } from "@/store/ui";

const nav = [
  { label: "금융", to: "/finance" },
  { label: "주식", to: "/stocks" },
  { label: "지식", to: "/edu" },
  { label: "저축", to: "/saving" },
  { label: "커뮤니티", to: "/community" },
];

export default function Header() {
  const bg = useColorModeValue("white", "gray.800");
  const { isDrawerOpen, openDrawer, closeDrawer } = useUI();

  return (
    <Box position="sticky" top={0} zIndex={100} bg={bg} borderBottomWidth="1px">
      <Flex h={16} align="center" px={{ base: 4, md: 8 }} justify="space-between">
        <Box fontWeight="bold">로고</Box>

        <HStack display={{ base: "none", md: "flex" }} spacing={4}>
          {nav.map((n) => (
            <Button key={n.to} as="a" href={n.to} variant="ghost" size="sm">{n.label}</Button>
          ))}
        </HStack>

        <IconButton
          aria-label="Open menu"
          icon={<Menu size={18} />}
          display={{ base: "inline-flex", md: "none" }}
          onClick={openDrawer}
          variant="ghost"
        />
      </Flex>

      <Drawer isOpen={isDrawerOpen} placement="right" onClose={closeDrawer}>
        <DrawerOverlay />
        <DrawerContent>
          <DrawerBody display="flex" flexDir="column" gap={2} mt={6}>
            {nav.map((n) => (
              <Button key={n.to} as="a" href={n.to} onClick={closeDrawer} variant="ghost">{n.label}</Button>
            ))}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Box>
  );
}
```

------------------------------------------------------------------------

## 4) VS Code Gemini: "설명·문서화·테스트" 보조로 딱!

-   확장 설치 → 좌측 패널 Gemini 열기 → 다음 같은 작업에 효율적
    -   **문서 요약/코드 설명**: "이 훅의 책임과 사이드이펙트 요약해줘"\
    -   **오류 로그 해석**: "React 18 StrictMode에서 이 경고
        원인/대책?"\
    -   **테스트 생성**: "Header 컴포넌트 RTL 테스트 스켈레톤 만들어줘.
        라우팅/드로어 토글 검증 포함"

프롬프트 예시:

    이 PR의 변경점 요약하고, 브레이킹 체인지/리스크/테스트 포인트를 bullet로 정리해줘.

------------------------------------------------------------------------

## 5) 프롬프트 레시피

### React + Chakra 컴포넌트 생성

    다음 요구사항을 충족하는 Chakra UI v3 CardList 컴포넌트와 스토리북을 생성해줘.
    - props: items[{id,title,desc,ctaLabel,href}], columns: {base:1, md:2, lg:3}
    - 라이트/다크 모드 대응, 포커스 링, 키보드 내비게이션
    - 연산 비싼 부분은 useMemo
    - a11y: aria-labelledby, role="list/item" 적절 적용
    - 파일: src/components/common/CardList.tsx, CardList.stories.tsx

### TanStack Query 패턴 점검

    다음 useProducts 훅을 v5 베스트 프랙티스에 맞게 개선해줘.
    - queryKey 분리 규칙, select/placeholderData 활용, 오류/로딩 UI 헬퍼
    - 캐시/동기화 전략 설명 주석 추가
    코드와 함께 변경 이유도 달아줘.

### Zustand 설계 고도화

    현재 UI store에 isDrawerOpen만 있는데,
    - 모달/토스트/스낵바 등 UI 이벤트 큐를 확장할 수 있는 아키텍처로 리팩토링해줘.
    - immer 없이 불변성 유지, middleware로 devtools/persist 적용
    - 타입 안전한 action 생성 패턴도 포함

------------------------------------------------------------------------

## 6) "AI 코드, 이렇게 검증하면 안전해요"

-   **a11y**: Tab/Enter/Space 포커스, aria-\* 속성 자동 제안은 꼭 수동
    검증\
-   **성능**: 무분별한 `useEffect`, dependency 누락, memoization 과/부족
    점검\
-   **보안**: fetch/Axios 예제의 에러 처리, 토큰 노출, CORS 헤더 확인\
-   **상태/캐시**: TanStack Query의 `queryKey` 일관성, `select`로 과도한
    렌더 줄이기\
-   **테스트**: 최소 RTL 스냅샷 + 상호작용 1--2개\
-   **스타일 통일**: 테마 토큰(brand.\*)만 사용, 임의 hex 지양

------------------------------------------------------------------------

## 7) 미니 작업 흐름

1)  **요구사항**을 Chat에 한국어로 또렷하게(입력/출력/제한/파일 구조)\
2)  **/composer**로 초기 파일 셋 생성\
3)  **/edit**로 리팩토링/정리(접근성·주석·테스트 추가)\
4)  로컬에서 **수동 리뷰**(a11y/성능/보안/캐시)\
5)  **Gemini**로 문서화/PR 설명/테스트 보완
