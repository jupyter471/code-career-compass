// src/components/Trend.jsx
import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  Box,
  Button,
  Text,
  Spinner,
  useBreakpointValue,
  VisuallyHidden,
  Heading,
  VStack,
} from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link as RouterLink } from 'react-router-dom';
import boardBg from '../assets/background.png';
import api from '../api/axios'; // 👈 axios 인스턴스 import

/* ── Quadtree (충돌 후보만 검사) ────────────────────────────── */
// Quadtree 클래스는 변경되지 않았으므로 그대로 유지합니다.
class Quadtree {
  constructor(bound, cap = 6, depth = 0, maxDepth = 10) {
    this.bound = bound;
    this.cap = cap;
    this.depth = depth;
    this.maxDepth = maxDepth;
    this.items = [];
    this.divided = false;
  }
  _subdivide() {
    const { x, y, w, h } = this.bound,
      hw = w / 2,
      hh = h / 2;
    this.nw = new Quadtree({ x, y, w: hw, h: hh }, this.cap, this.depth + 1, this.maxDepth);
    this.ne = new Quadtree({ x: x + hw, y, w: hw, h: hh }, this.cap, this.depth + 1, this.maxDepth);
    this.sw = new Quadtree({ x, y: y + hh, w: hw, h: hh }, this.cap, this.depth + 1, this.maxDepth);
    this.se = new Quadtree(
      { x: x + hw, y: y + hh, w: hw, h: hh },
      this.cap,
      this.depth + 1,
      this.maxDepth,
    );
    this.divided = true;
  }
  _overlap(a, b) {
    return !(a.x + a.w <= b.x || a.x >= b.x + b.w || a.y + a.h <= b.y || a.y >= b.y + b.h);
  }
  insert(rect) {
    const b = this.bound;
    if (rect.x + rect.w < b.x || rect.x > b.x + b.w || rect.y + rect.h < b.y || rect.y > b.y + b.h)
      return false;
    if (this.items.length < this.cap || this.depth >= this.maxDepth) {
      this.items.push(rect);
      return true;
    }
    if (!this.divided) this._subdivide();
    return (
      this.nw.insert(rect) || this.ne.insert(rect) || this.sw.insert(rect) || this.se.insert(rect)
    );
  }
  query(range, out = []) {
    const b = this.bound;
    if (
      range.x + range.w < b.x ||
      range.x > b.x + b.w ||
      range.y + range.h < b.y ||
      range.y > b.y + b.h
    )
      return out;
    for (const it of this.items) if (this._overlap(range, it)) out.push(it);
    if (this.divided) {
      this.nw.query(range, out);
      this.ne.query(range, out);
      this.sw.query(range, out);
      this.se.query(range, out);
    }
    return out;
  }
}

/* ---------- 단어 컴포넌트: 처음 한 번만 등장 애니메이션 ---------- */
// Word 컴포넌트는 변경되지 않았으므로 그대로 유지합니다.
const Word = React.memo(function Word({ node, index, onEnter, onLeave }) {
  const didAnimateRef = useRef(false);
  useEffect(() => {
    didAnimateRef.current = true;
  }, []);

  const initial = didAnimateRef.current ? false : { opacity: 0, y: -8 };

  const MotionBox = motion(Box);
  return (
    <MotionBox
      position="absolute"
      style={{ left: node._layout.x, top: node._layout.y, whiteSpace: 'nowrap' }}
      initial={initial}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.02 }}
      onMouseEnter={() => onEnter(node)}
      onMouseLeave={onLeave}
      whileHover={{ scale: 1.12, y: -4, zIndex: 10 }}
    >
      <Text
        fontFamily="'Pretendard Variable','Noto Sans KR',system-ui,sans-serif"
        fontWeight={800}
        fontSize={`${node._layout.fontSize}px`}
        color="white"
        lineHeight="1.2"
        letterSpacing="-0.02em"
        textShadow="0 2px 12px rgba(0,0,0,0.35)"
        userSelect="none"
      >
        {node.name}
      </Text>
    </MotionBox>
  );
});

/* ── WordCloud: 상대 크기 + 전역 스케일 이진탐색(모두 들어오게) ── */
// WordCloud 컴포넌트는 props로 데이터를 받으므로 변경할 필요가 없습니다.
function WordCloud({
  items,
  width,
  height,
  minFont,
  maxFont,
  fontFamily = "'Pretendard Variable','Noto Sans KR',system-ui,sans-serif",
}) {
  const canvasRef = useRef(null);
  if (!canvasRef.current) canvasRef.current = document.createElement('canvas');
  const ctx = canvasRef.current.getContext('2d');

  // ---- Tooltip state ----
  const [hoveredItem, setHoveredItem] = useState(null);
  const [tooltip, setTooltip] = useState(null);

  // 상대 크기(감마 보정)
  const relSized = useMemo(() => {
    if (!items.length) return [];
    // API 응답 데이터 형식에 맞게 'totalPost'를 참조하도록 유지합니다.
    const vals = items.map((d) => Math.max(1, d.totalPost || 1));
    const vmin = Math.min(...vals),
      vmax = Math.max(...vals);
    const gamma = 1.2;
    return items
      .map((d, i) => {
        const t = vmin === vmax ? 0.5 : (vals[i] - vmin) / (vmax - vmin);
        const rel = Math.pow(t, gamma);
        const relClamped = 0.3 + rel * 0.7; // 0.3 ~ 1.0
        return { ...d, rel: relClamped };
      })
      .sort((a, b) => b.rel - a.rel);
  }, [items]);

  // 글자 크기 측정(굵기/여유 포함)
  const measure = (text, fs) => {
    ctx.font = `800 ${fs}px ${fontFamily}`;
    const m = ctx.measureText(text);
    const w = Math.ceil(m.width);
    const asc =
      typeof m.actualBoundingBoxAscent === 'number' ? m.actualBoundingBoxAscent : fs * 0.85;
    const des =
      typeof m.actualBoundingBoxDescent === 'number' ? m.actualBoundingBoxDescent : fs * 0.25;
    const h = Math.ceil(Math.max(asc + des, fs * 1.2));
    return { w, h };
  };

  // 레이아웃 계산(이진 탐색 + 링 배치)
  const layout = useMemo(() => {
    console.log('WordCloud layout 계산 시작:', {
      width,
      height,
      relSizedLength: relSized.length,
      itemsLength: items.length,
    });

    if (!width || !height || !relSized.length) {
      console.log('WordCloud layout 조건 실패:', {
        width,
        height,
        relSizedLength: relSized.length,
      });
      return [];
    }

    class QT {
      // (간단 버전)
      constructor(b, cap = 6, d = 0, md = 10) {
        this.b = b;
        this.c = cap;
        this.d = d;
        this.md = md;
        this.i = [];
        this.dv = false;
      }
      _sv() {
        const { x, y, w, h } = this.b,
          hw = w / 2,
          hh = h / 2;
        this.nw = new QT({ x, y, w: hw, h: hh }, this.c, this.d + 1, this.md);
        this.ne = new QT({ x: x + hw, y, w: hw, h: hh }, this.c, this.d + 1, this.md);
        this.sw = new QT({ x, y: y + hh, w: hw, h: hh }, this.c, this.d + 1, this.md);
        this.se = new QT({ x: x + hw, y: y + hh, w: hw, h: hh }, this.c, this.d + 1, this.md);
        this.dv = true;
      }
      _ov(a, b) {
        return !(a.x + a.w <= b.x || a.x >= b.x + b.w || a.y + a.h <= b.y || a.y >= b.y + b.h);
      }
      _cn(b, r) {
        return !(r.x + r.w < b.x || r.x > b.x + b.w || r.y + r.h < b.y || r.y > b.y + b.h);
      }
      insert(r) {
        if (!this._cn(this.b, r)) return false;
        if (this.i.length < this.c || this.d >= this.md) {
          this.i.push(r);
          return true;
        }
        if (!this.dv) this._sv();
        return this.nw.insert(r) || this.ne.insert(r) || this.sw.insert(r) || this.se.insert(r);
      }
      query(r, f = []) {
        if (!this._cn(this.b, r)) return f;
        for (const it of this.i) if (this._ov(r, it)) f.push(it);
        if (this.dv) {
          this.nw.query(r, f);
          this.ne.query(r, f);
          this.sw.query(r, f);
          this.se.query(r, f);
        }
        return f;
      }
    }

    const PAD = 0.12,
      RING = 0.03,
      SLOT_BASE = 36;
    const cx = width / 2,
      cy = height / 2;

    const placeAllWithScale = (g) => {
      const qt = new QT({ x: 0, y: 0, w: width, h: height }, 6, 0, 9);
      const out = new Array(relSized.length);
      const noOverlap = (box) => {
        const near = qt.query({ x: box.x - 6, y: box.y - 6, w: box.w + 12, h: box.h + 12 });
        return near.every(
          (b) =>
            !(b.x + b.w > box.x && b.x < box.x + box.w && b.y + b.h > box.y && b.y < box.y + box.h),
        );
      };

      const ringStep = Math.max(16, Math.round(Math.min(width, height) * RING));
      const maxR = Math.sqrt(cx * cx + cy * cy);

      for (let idx = 0; idx < relSized.length; idx++) {
        const d = relSized[idx];
        const base = minFont + d.rel * (maxFont - minFont);
        const fs = Math.max(10, Math.round(base * g));
        const { w, h } = measure(d.name, fs);
        const pad = Math.max(8, Math.round(fs * PAD));
        let placed = null;

        for (let r = 0; r <= maxR; r += ringStep) {
          const circ = 2 * Math.PI * (r + 1);
          const slots = Math.max(10, Math.floor(circ / Math.max(SLOT_BASE, w + pad * 1.4)));
          for (let i = 0; i < slots; i++) {
            const theta = (i / slots) * Math.PI * 2 + (r % 360) * 0.017;
            const x = Math.round(cx + r * Math.cos(theta) - w / 2);
            const y = Math.round(cy + r * Math.sin(theta) - h / 2);
            const box = { x: x - pad, y: y - pad, w: w + pad * 2, h: h + pad * 2 };
            if (box.x < 0 || box.y < 0 || box.x + box.w > width || box.y + box.h > height) continue;
            if (!noOverlap(box)) continue;
            QT.prototype.insert.call(qt, box);
            placed = { x: box.x + pad, y: box.y + pad, w, h, fs };
            break;
          }
          if (placed) break;
        }
        if (!placed) return null;
        out[idx] = placed;
      }
      return out;
    };

    let lo = 0.3,
      hi = 1.6,
      best = null;
    for (let k = 0; k < 18; k++) {
      const mid = (lo + hi) / 2;
      const attempt = placeAllWithScale(mid);
      if (attempt) {
        best = attempt;
        lo = mid;
      } else {
        hi = mid;
      }
    }
    const placed = best ?? placeAllWithScale(lo) ?? [];

    const result = relSized.map((d, i) => ({
      ...d,
      _layout: placed[i]
        ? { x: placed[i].x, y: placed[i].y, w: placed[i].w, h: placed[i].h, fontSize: placed[i].fs }
        : null,
    }));

    console.log('WordCloud layout 계산 완료:', {
      placedCount: placed.length,
      resultCount: result.length,
      withLayoutCount: result.filter((item) => item._layout).length,
    });

    return result;
  }, [relSized, width, height, minFont, maxFont]);

  /* ---------- 툴팁/리더라인 위치 계산: 보드 내부로 플립 + 클램프 ---------- */
  const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
  const computeTooltip = useCallback(
    (node) => {
      if (!node || !node._layout) return null;
      const W = 260,
        H = 90,
        GAP = 12,
        MARGIN = 8;
      const { x, y, w, h } = node._layout;
      const cxw = x + w / 2;

      const enoughBottom = y + h + GAP + H <= height - MARGIN;
      let topY = enoughBottom ? y + h + GAP : y - GAP - H;
      const leftX = clamp(cxw - W / 2, MARGIN, width - W - MARGIN);

      const fromX = cxw;
      const fromY = enoughBottom ? y + h : y;
      const toX = clamp(cxw, leftX + 10, leftX + W - 10);
      const toY = enoughBottom ? topY : topY + H;

      return { x: leftX, y: topY, w: W, h: H, fromX, fromY, toX, toY };
    },
    [width, height],
  );

  const handleEnter = useCallback(
    (node) => {
      setHoveredItem(node);
      setTooltip(computeTooltip(node));
    },
    [computeTooltip],
  );

  const handleLeave = useCallback(() => {
    setHoveredItem(null);
    setTooltip(null);
  }, []);

  return (
    <Box position="relative" w={width} h={height} overflow="hidden">
      {layout
        .filter((d) => d._layout)
        .map((d, i) => (
          <Word key={d.name} node={d} index={i} onEnter={handleEnter} onLeave={handleLeave} />
        ))}

      {/* 리더라인 & 툴팁 */}
      <AnimatePresence>
        {hoveredItem && tooltip && (
          <>
            <Box position="absolute" inset={0} pointerEvents="none" zIndex={10}>
              <motion.svg width="100%" height="100%">
                <motion.path
                  d={`M${tooltip.fromX},${tooltip.fromY} L${tooltip.toX},${tooltip.toY}`}
                  stroke="rgba(255,255,255,0.85)"
                  strokeWidth="2"
                  fill="none"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  exit={{ pathLength: 0 }}
                  transition={{ duration: 0.25 }}
                />
              </motion.svg>
            </Box>
            <motion.div
              style={{
                position: 'absolute',
                top: tooltip.y,
                left: tooltip.x,
                width: tooltip.w,
                height: tooltip.h,
                zIndex: 11,
                pointerEvents: 'none',
              }}
              initial={{ opacity: 0, scale: 0.96, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 4 }}
              transition={{ duration: 0.18 }}
            >
              <Box
                bg="rgba(33,37,43,0.94)"
                p={4}
                borderRadius="12px"
                boxShadow="0 10px 24px rgba(0,0,0,0.35), inset 0 0 0 1px rgba(255,255,255,0.12)"
              >
                <Text fontSize="lg" fontWeight="bold" color="font.offWhite" noOfLines={1}>
                  {hoveredItem.name}
                </Text>
                <Text fontSize="sm" color="whiteAlpha.700">
                  Total Posts: {hoveredItem.totalPost.toLocaleString()}
                </Text>
              </Box>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Box>
  );
}

/* ── YearTabs (top=20, 가운데 정렬, active 캡슐) ───────────────── */
const MotionBox2 = motion(Box);
function YearTabs({ value, onChange }) {
  // 👈 API 스펙에 맞게 2020년부터 2025년까지의 연도를 포함하도록 수정
  const years = [2020, 2021, 2022, 2023, 2024, 2025, 'ALL'];
  return (
    <Box
      position="absolute"
      top="20px"
      left="0"
      right="0"
      display="flex"
      justifyContent="center"
      gap={{ base: 2, md: 3 }}
      zIndex={2}
      pointerEvents="none"
    >
      {years.map((y) => {
        const active = value === y;
        return (
          <Box key={y} position="relative" pointerEvents="auto">
            {active && (
              <MotionBox2
                layoutId="tabActivePill"
                position="absolute"
                inset="-8px -12px"
                borderRadius="18px"
                bg="colorPalette.accent.11"
                boxShadow="0 10px 24px rgba(0,0,0,0.35), inset 0 0 0 1px rgba(255,255,255,0.12)"
              />
            )}
            <Button
              variant="ghost"
              onClick={() => onChange(y)}
              px={{ base: 3, md: 4 }}
              h={{ base: 8, md: 10 }}
              borderRadius="14px"
              color="font.offWhite"
              _hover={{ color: 'font.offWhite' }}
              bg="transparent"
              position="relative"
              zIndex={1}
            >
              {y === 'ALL' ? (
                <Text fontSize={{ base: 'sm', md: 'md' }} fontWeight={800}>
                  ALL
                </Text>
              ) : (
                <Text fontSize={{ base: 'md', md: 'lg' }} fontWeight={700}>
                  {y}
                </Text>
              )}
              <VisuallyHidden>{active ? '선택됨' : ''}</VisuallyHidden>
            </Button>
          </Box>
        );
      })}
    </Box>
  );
}

/* ── Main (Trend) ───────────────────────────────────────────── */
export default function Trend() {
  const [tab, setTab] = useState('ALL');
  const [trendData, setTrendData] = useState([]); // 👈 API 데이터를 저장할 state
  const [isLoading, setIsLoading] = useState(true); // 👈 로딩 상태를 관리할 state

  const boardRef = useRef(null);
  const [rect, setRect] = useState({ w: 0, h: 0 });

  const cloudPadding = useBreakpointValue({ base: 13, md: 20, lg: 32 }) ?? 20;
  const minFont = useBreakpointValue({ base: 12, md: 16 }) ?? 12;
  const maxFont = useBreakpointValue({ base: 80, md: 120 }) ?? 120;

  // 👈 Board 크기 측정을 위한 useEffect
  useEffect(() => {
    if (!boardRef.current) {
      console.log('boardRef.current가 없습니다');
      return;
    }
    const ro = new ResizeObserver(([e]) => {
      const r = e.contentRect;
      const newRect = { w: Math.round(r.width), h: Math.round(r.height) };
      console.log('ResizeObserver 측정:', newRect);
      setRect(newRect);
    });
    ro.observe(boardRef.current);
    console.log('ResizeObserver 시작됨');
    return () => {
      console.log('ResizeObserver 정리됨');
      ro.disconnect();
    };
  }, []);

  // 👈 API 연동을 위한 useEffect
  useEffect(() => {
    const fetchTrendData = async () => {
      setIsLoading(true);
      try {
        const params = {
          type: tab === 'ALL' ? 'all' : 'select',
        };
        if (tab !== 'ALL') {
          params.year = tab;
        }

        const response = await api.get('/boards', { params });

        // API 응답 데이터가 { trends: [...] } 형태일 수 있으므로 trends 키를 우선적으로 확인합니다.
        // 그렇지 않으면 응답 데이터 자체를 사용합니다.
        const data = response.data.trends || response.data;

        // 데이터 형식이 배열인지 확인하고, 아니라면 빈 배열로 설정하여 에러를 방지합니다.
        setTrendData(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Failed to fetch trend data:', error);
        setTrendData([]); // 에러 발생 시 데이터를 비웁니다.
      } finally {
        setIsLoading(false);
      }
    };

    fetchTrendData();
  }, [tab]); // tab이 변경될 때마다 데이터를 다시 불러옵니다.

  return (
    <Box textAlign="center" w="100%">
      {/* 헤더 */}
      <Box p={8} maxW="1200px" mx="auto">
        <VStack spacing={8} align="stretch">
          <Box textAlign="center">
            <Heading size="2xl" fontWeight="700" mb={4}>
              IT 트렌드 보드
            </Heading>
            <VStack spacing={2} align="center">
              <Text fontSize="xl" color="gray.600" fontWeight="500">
                현재 개발자들에게 가장 핫한 IT 트렌드를 확인해보세요
              </Text>
            </VStack>
          </Box>
          <Box height="1px" bg="gray.200" my={4} />
        </VStack>
      </Box>

      {/* 트렌드 보드 본체 */}
      <Box
        ref={boardRef}
        position="relative"
        w="100%"
        h={{ base: '420px', md: '520px', lg: '560px' }}
        borderRadius="24px"
        overflow="hidden"
        boxShadow="xl"
        px={cloudPadding}
        py={cloudPadding}
        bgImage={`linear-gradient(180deg, rgba(0,0,0,0.20), rgba(0,0,0,0.55)), url(${boardBg})`}
        bgSize="cover"
        bgPosition="center"
        bgRepeat="no-repeat"
        mb={8}
      >
        <YearTabs value={tab} onChange={setTab} />

        <Box
          position="absolute"
          top={{ base: '70px', md: '80px' }}
          left="0"
          right="0"
          zIndex={2}
          textAlign="center"
          color="whiteAlpha.700"
          fontSize={{ base: 'lg', md: 'lg' }}
          fontWeight="bold"
        >
          관심있는 키워드에 마우스를 올려보세요
        </Box>

        {/* 👈 로딩 및 데이터 상태에 따른 조건부 렌더링 */}
        {(() => {
          console.log('워드클라우드 렌더링 조건 체크:', {
            isLoading,
            rectW: rect.w,
            rectH: rect.h,
            trendDataLength: trendData.length,
            cloudPadding,
            calculatedWidth: Math.max(0, rect.w - cloudPadding * 2),
            calculatedHeight: Math.max(0, rect.h - cloudPadding * 2),
            shouldRender: !!rect.w && !!rect.h && trendData.length > 0,
          });
          return null;
        })()}
        {isLoading ? (
          <Box
            position="absolute"
            inset={0}
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <Spinner color="font.offWhite" size="xl" />
          </Box>
        ) : !!rect.w && !!rect.h && trendData.length > 0 ? (
          <Box
            position="absolute"
            inset={0}
            display="flex"
            alignItems="flex-end"
            justifyContent="center"
            pb={36}
          >
            <WordCloud
              items={trendData}
              width={Math.max(0, rect.w - cloudPadding * 2)}
              height={Math.max(0, rect.h - cloudPadding * 2)}
              minFont={minFont}
              maxFont={maxFont}
              onRender={() => {
                console.log('WordCloud 렌더링 완료!', {
                  itemsCount: trendData.length,
                  width: Math.max(0, rect.w - cloudPadding * 2),
                  height: Math.max(0, rect.h - cloudPadding * 2),
                  minFont,
                  maxFont,
                  firstItem: trendData[0],
                });
              }}
            />
          </Box>
        ) : (
          // 데이터가 없는 경우를 대비한 UI (로딩이 끝났지만 데이터가 없을 때)
          <Box
            position="absolute"
            inset={0}
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <Text color="whiteAlpha.700">데이터를 불러오지 못했습니다.</Text>
          </Box>
        )}
      </Box>

      {/* 아래쪽 안내문구 + 버튼 */}
      <Text fontWeight="bold" fontSize="lg" mb={1} color="font.darkNavy">
        개발자 취업 준비중이신가요?
      </Text>
      <Text color="font.purpleGray" mb={4}>
        희망 기업 · 직무 선택하고 우대사항 기술 스택을 파악해보세요.
      </Text>
      <Button
        as={RouterLink}
        to="/board"
        bgImage={`linear-gradient(180deg, rgba(0,0,0,0.20), rgba(0,0,0,0.55)), url(${boardBg})`}
        bgSize="cover"
        bgPosition="center"
        bgRepeat="no-repeat"
        color="font.offWhite"
        px={7}
        py={3}
        borderRadius="full"
        boxShadow="md"
        _hover={{
          bgImage: `linear-gradient(180deg, rgba(0,0,0,0.10), rgba(0,0,0,0.45)), url(${boardBg})`,
          transform: 'translateY(-2px)',
          boxShadow: 'lg',
        }}
        _active={{
          bgImage: `linear-gradient(180deg, rgba(0,0,0,0.30), rgba(0,0,0,0.65)), url(${boardBg})`,
          transform: 'translateY(0px)',
        }}
        transition="all 0.2s ease-in-out"
      >
        내 기술 스택 보러가기
      </Button>
    </Box>
  );
}
